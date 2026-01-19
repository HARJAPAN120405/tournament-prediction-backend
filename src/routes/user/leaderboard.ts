import { Hono } from 'hono'
import { LeaderboardService } from '../../domain/leaderboard.service'

const leaderboard = new Hono()

// GET /contests/:id/leaderboard
leaderboard.get('/:id/leaderboard', async (c) => {
  try {
    const contestId = c.req.param('id')
    const limit = parseInt(c.req.query('limit') || '100')

    const leaderboard = await LeaderboardService.getLeaderboard(contestId, limit)

    return c.json({
      contestId,
      leaderboard: leaderboard.map((entry) => ({
        rank: entry.rank,
        userId: entry.userId,
        userEmail: entry.user.email,
        totalPoints: entry.totalPoints,
        prizeAmount: entry.prizeAmount,
      })),
    })
  } catch (error) {
    return c.json({ error: 'Failed to fetch leaderboard' }, 500)
  }
})

export default leaderboard
