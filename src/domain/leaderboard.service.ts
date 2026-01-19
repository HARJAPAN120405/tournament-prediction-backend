import { prisma } from '../db/prisma'
import { ScoringEngine } from './scoring.engine'

export class LeaderboardService {
  /**
   * Calculate and update leaderboard for a contest
   */
  static async calculateLeaderboard(contestId: string) {
    // Get all predictions for this contest with match results
    const predictions = await prisma.prediction.findMany({
      where: { contestId },
      include: {
        match: {
          select: {
            result: true,
          },
        },
        user: {
          select: {
            id: true,
          },
        },
      },
    })

    // Group predictions by user
    const userPredictions = new Map<string, typeof predictions>()
    for (const pred of predictions) {
      if (!userPredictions.has(pred.userId)) {
        userPredictions.set(pred.userId, [])
      }
      userPredictions.get(pred.userId)!.push(pred)
    }

    // Calculate points for each user
    const userScores: Array<{ userId: string; totalPoints: number }> = []

    for (const [userId, preds] of userPredictions.entries()) {
      // Recalculate points for each prediction
      const updatedPredictions = await Promise.all(
        preds.map(async (pred) => {
          const points = ScoringEngine.calculatePoints(
            pred.choice,
            pred.match.result
          )

          // Update prediction points
          await prisma.prediction.update({
            where: { id: pred.id },
            data: { points },
          })

          return { choice: pred.choice, points }
        })
      )

      const totalPoints = ScoringEngine.calculateTotalPoints(updatedPredictions)

      userScores.push({ userId, totalPoints })
    }

    // Sort by total points (descending)
    userScores.sort((a, b) => b.totalPoints - a.totalPoints)

    // Create/update leaderboard entries
    const leaderboardEntries = await Promise.all(
      userScores.map(async (score, index) => {
        const rank = index + 1

        return await prisma.leaderboard.upsert({
          where: {
            contestId_userId: {
              contestId,
              userId: score.userId,
            },
          },
          create: {
            contestId,
            userId: score.userId,
            rank,
            totalPoints: score.totalPoints,
          },
          update: {
            rank,
            totalPoints: score.totalPoints,
          },
        })
      })
    )

    return leaderboardEntries
  }

  /**
   * Distribute prizes based on leaderboard
   * Prize split: 1st → 50%, 2nd → 30%, 3rd → 20%
   */
  static async distributePrizes(contestId: string, topN: number = 3) {
    const contest = await prisma.contest.findUnique({
      where: { id: contestId },
      select: { prizePool: true },
    })

    if (!contest) {
      throw new Error('Contest not found')
    }

    const leaderboard = await prisma.leaderboard.findMany({
      where: { contestId },
      orderBy: { rank: 'asc' },
      take: topN,
      include: {
        user: {
          select: { id: true },
        },
      },
    })

    const prizeSplit = [0.5, 0.3, 0.2] // 1st, 2nd, 3rd
    const totalPrizePool = contest.prizePool

    // Distribute prizes
    for (let i = 0; i < Math.min(leaderboard.length, prizeSplit.length); i++) {
      const entry = leaderboard[i]
      const prizeAmount = Math.floor(totalPrizePool * prizeSplit[i])

      if (prizeAmount > 0) {
        // Update leaderboard with prize amount
        await prisma.leaderboard.update({
          where: { id: entry.id },
          data: { prizeAmount },
        })

        // Update the entry in memory
        entry.prizeAmount = prizeAmount

        // Credit prize to user wallet
        const { WalletService } = await import('./wallet.service')
        await WalletService.credit(
          entry.userId,
          prizeAmount,
          `Prize for rank ${entry.rank} in contest ${contestId}`,
          contestId
        )
      }
    }

    // Fetch updated leaderboard with prize amounts
    const updatedLeaderboard = await prisma.leaderboard.findMany({
      where: { contestId },
      orderBy: { rank: 'asc' },
      take: topN,
      include: {
        user: {
          select: {
            id: true,
          },
        },
      },
    })

    return updatedLeaderboard
  }

  /**
   * Get leaderboard for a contest
   */
  static async getLeaderboard(contestId: string, limit: number = 100) {
    return await prisma.leaderboard.findMany({
      where: { contestId },
      orderBy: { rank: 'asc' },
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    })
  }
}
