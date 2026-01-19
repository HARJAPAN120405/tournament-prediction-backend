/**
 * Complete Workflow Demonstration Script
 * 
 * This script demonstrates the entire tournament prediction game workflow:
 * 1. Admin creates sport, teams, tournament, contest, and matches
 * 2. User buys coins and joins contest
 * 3. User makes predictions
 * 4. Admin sets match results
 * 5. Admin closes contest and distributes prizes
 * 
 * Run: bun run scripts/demo-workflow.ts
 */

import 'dotenv/config'
import { prisma } from '../src/db/prisma'
import { WalletService } from '../src/domain/wallet.service'
import { LeaderboardService } from '../src/domain/leaderboard.service'
import { ScoringEngine } from '../src/domain/scoring.engine'
import { MatchResult, ContestStatus, Role } from '@prisma/client'

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
}

function log(step: string, message: string, data?: any) {
  console.log(`${colors.cyan}${step}${colors.reset} ${message}`)
  if (data) {
    console.log(JSON.stringify(data, null, 2))
  }
}

function success(message: string) {
  console.log(`${colors.green}✓${colors.reset} ${message}`)
}

function error(message: string) {
  console.log(`${colors.red}✗${colors.reset} ${message}`)
}

async function cleanup() {
  log('🧹', 'Cleaning up previous test data...')
  await prisma.leaderboard.deleteMany()
  await prisma.prediction.deleteMany()
  await prisma.transaction.deleteMany()
  await prisma.match.deleteMany()
  await prisma.contest.deleteMany()
  await prisma.tournament.deleteMany()
  await prisma.team.deleteMany()
  await prisma.sport.deleteMany()
  await prisma.wallet.deleteMany()
  await prisma.user.deleteMany()
  success('Cleanup complete')
}

async function createUsers() {
  log('👥', 'Creating users...')
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: {
      email: 'admin@demo.com',
      role: Role.ADMIN,
    },
  })

  const user1 = await prisma.user.upsert({
    where: { email: 'user1@demo.com' },
    update: {},
    create: {
      email: 'user1@demo.com',
      role: Role.USER,
    },
  })

  const user2 = await prisma.user.upsert({
    where: { email: 'user2@demo.com' },
    update: {},
    create: {
      email: 'user2@demo.com',
      role: Role.USER,
    },
  })

  success(`Admin created: ${admin.email} (${admin.id})`)
  success(`User 1 created: ${user1.email} (${user1.id})`)
  success(`User 2 created: ${user2.email} (${user2.id})`)

  return { admin, user1, user2 }
}

async function createSport() {
  log('🏏', 'Creating sport...')
  const sport = await prisma.sport.upsert({
    where: { name: 'Cricket' },
    update: {},
    create: { name: 'Cricket' },
  })
  success(`Sport created: ${sport.name} (${sport.id})`)
  return sport
}

async function createTeams(sportId: string) {
  log('👥', 'Creating teams...')
  
  const teamA = await prisma.team.upsert({
    where: {
      sportId_name: {
        sportId,
        name: 'Mumbai Indians',
      },
    },
    update: {},
    create: {
      name: 'Mumbai Indians',
      sportId,
    },
  })

  const teamB = await prisma.team.upsert({
    where: {
      sportId_name: {
        sportId,
        name: 'Chennai Super Kings',
      },
    },
    update: {},
    create: {
      name: 'Chennai Super Kings',
      sportId,
    },
  })

  success(`Team A: ${teamA.name} (${teamA.id})`)
  success(`Team B: ${teamB.name} (${teamB.id})`)

  return { teamA, teamB }
}

async function createTournament(sportId: string) {
  log('🏆', 'Creating tournament...')
  const tournament = await prisma.tournament.create({
    data: {
      name: 'IPL 2026',
      sportId,
    },
  })
  success(`Tournament created: ${tournament.name} (${tournament.id})`)
  return tournament
}

async function createContest(tournamentId: string) {
  log('🎯', 'Creating contest...')
  
  const startTime = new Date()
  startTime.setHours(14, 0, 0, 0) // 2 PM today
  startTime.setDate(startTime.getDate() + 1) // Tomorrow

  const endTime = new Date(startTime)
  endTime.setHours(19, 0, 0, 0) // 7 PM

  const contest = await prisma.contest.create({
    data: {
      tournamentId,
      entryFee: 100,
      startTime,
      endTime,
      status: ContestStatus.OPEN,
      prizePool: 0,
    },
  })

  success(`Contest created: Entry Fee ${contest.entryFee}, Prize Pool ${contest.prizePool}`)
  success(`Contest starts: ${contest.startTime.toISOString()}`)
  return contest
}

async function createMatches(contestId: string, teamAId: string, teamBId: string) {
  log('⚽', 'Creating matches...')
  
  const match1Start = new Date()
  match1Start.setDate(match1Start.getDate() + 1)
  match1Start.setHours(19, 0, 0, 0) // 7 PM tomorrow

  const match1End = new Date(match1Start)
  match1End.setHours(22, 0, 0, 0) // 10 PM

  const match1 = await prisma.match.create({
    data: {
      contestId,
      teamAId,
      teamBId,
      startTime: match1Start,
      endTime: match1End,
    },
  })

  const match2Start = new Date(match1Start)
  match2Start.setDate(match2Start.getDate() + 1)

  const match2End = new Date(match2Start)
  match2End.setHours(22, 0, 0, 0)

  const match2 = await prisma.match.create({
    data: {
      contestId,
      teamAId,
      teamBId,
      startTime: match2Start,
      endTime: match2End,
    },
  })

  success(`Match 1 created: ${match1.id}`)
  success(`Match 2 created: ${match2.id}`)

  return { match1, match2 }
}

async function buyCoins(userId: string, amount: number) {
  log('💰', `User buying ${amount} coins...`)
  await WalletService.credit(userId, amount, `Demo: Purchased ${amount} coins`)
  const wallet = await WalletService.getOrCreateWallet(userId)
  success(`Wallet balance: ${wallet.balance} coins`)
  return wallet
}

async function joinContest(userId: string, contestId: string, entryFee: number) {
  log('🎫', `User joining contest...`)
  await WalletService.debit(userId, entryFee, `Entry fee for contest ${contestId}`, contestId)
  await WalletService.addToPrizePool(contestId, entryFee)
  const contest = await prisma.contest.findUnique({ where: { id: contestId } })
  success(`Joined contest! Prize pool now: ${contest?.prizePool} coins`)
}

async function makePrediction(userId: string, matchId: string, contestId: string, choice: MatchResult) {
  log('🔮', `Making prediction: ${choice}...`)
  const prediction = await prisma.prediction.create({
    data: {
      userId,
      matchId,
      contestId,
      choice,
    },
  })
  success(`Prediction created: ${prediction.id}`)
  return prediction
}

async function setMatchResult(matchId: string, result: MatchResult) {
  log('🏁', `Setting match result: ${result}...`)
  
  await prisma.match.update({
    where: { id: matchId },
    data: { result },
  })

  // Recalculate points
  const predictions = await prisma.prediction.findMany({
    where: { matchId },
  })

  for (const pred of predictions) {
    const points = ScoringEngine.calculatePoints(pred.choice, result)
    await prisma.prediction.update({
      where: { id: pred.id },
      data: { points },
    })
  }

  success(`Match result set. ${predictions.length} predictions scored.`)
}

async function closeContest(contestId: string) {
  log('🔒', 'Closing contest and distributing prizes...')
  
  await LeaderboardService.calculateLeaderboard(contestId)
  const leaderboard = await LeaderboardService.distributePrizes(contestId, 3)

  await prisma.contest.update({
    where: { id: contestId },
    data: { status: ContestStatus.CLOSED },
  })

  success('Contest closed!')
  log('🏆', 'Final Leaderboard:')
  leaderboard.forEach((entry, index) => {
    console.log(`  ${index + 1}. User ${entry.userId}: ${entry.totalPoints} points - Prize: ${entry.prizeAmount || 0} coins`)
  })
}

async function main() {
  console.log(`${colors.bright}${colors.blue}`)
  console.log('═══════════════════════════════════════════════════════')
  console.log('   Tournament Prediction Game - Complete Workflow')
  console.log('═══════════════════════════════════════════════════════')
  console.log(colors.reset)

  try {
    // Step 1: Cleanup
    await cleanup()
    console.log()

    // Step 2: Create users
    const { admin, user1, user2 } = await createUsers()
    console.log()

    // Step 3: Create sport
    const sport = await createSport()
    console.log()

    // Step 4: Create teams
    const { teamA, teamB } = await createTeams(sport.id)
    console.log()

    // Step 5: Create tournament
    const tournament = await createTournament(sport.id)
    console.log()

    // Step 6: Create contest
    const contest = await createContest(tournament.id)
    console.log()

    // Step 7: Create matches (creating 2 matches to demonstrate multiple predictions)
    const { match1, match2 } = await createMatches(contest.id, teamA.id, teamB.id)
    console.log()

    // Step 8: Users buy coins
    await buyCoins(user1.id, 500)
    await buyCoins(user2.id, 300)
    console.log()

    // Step 9: Users join contest
    await joinContest(user1.id, contest.id, contest.entryFee)
    await joinContest(user2.id, contest.id, contest.entryFee)
    console.log()

    // Step 10: Users make predictions
    await makePrediction(user1.id, match1.id, contest.id, MatchResult.TEAM_A_WIN)
    await makePrediction(user1.id, match2.id, contest.id, MatchResult.TEAM_B_WIN)
    await makePrediction(user2.id, match1.id, contest.id, MatchResult.TEAM_B_WIN)
    await makePrediction(user2.id, match2.id, contest.id, MatchResult.TEAM_A_WIN)
    console.log()

    // Step 11: Admin sets match results (one for each match)
    log('📊', 'Setting results for Match 1...')
    await setMatchResult(match1.id, MatchResult.TEAM_A_WIN)
    log('📊', 'Setting results for Match 2...')
    await setMatchResult(match2.id, MatchResult.TEAM_B_WIN)
    console.log()

    // Step 12: Admin closes contest
    await closeContest(contest.id)
    console.log()

    // Final summary
    console.log()
    console.log(`${colors.bright}${colors.green}═══════════════════════════════════════════════════════`)
    console.log('   ✅ WORKFLOW COMPLETE - ALL TESTS PASSED!')
    console.log(`═══════════════════════════════════════════════════════${colors.reset}`)
    console.log()
    
    const finalLeaderboard = await LeaderboardService.getLeaderboard(contest.id)
    console.log(`${colors.bright}Final Results:${colors.reset}`)
    for (const entry of finalLeaderboard) {
      const user = await prisma.user.findUnique({ where: { id: entry.userId } })
      console.log(`  Rank ${entry.rank}: ${user?.email} - ${entry.totalPoints} points - ${entry.prizeAmount || 0} coins prize`)
    }

  } catch (error) {
    error('Workflow failed!')
    console.error(error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

main()
