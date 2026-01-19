/**
 * API Endpoint Test Script
 * 
 * Tests all API endpoints using HTTP requests
 * Run: bun run scripts/api-test.ts
 * 
 * Make sure server is running on http://localhost:3001
 */

import 'dotenv/config'

const BASE_URL = process.env.API_URL || 'http://localhost:3001'

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
}

async function test(endpoint: string, method: string = 'GET', body?: any) {
  try {
    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    }

    if (body) {
      options.body = JSON.stringify(body)
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options)
    const data = await response.json()

    if (response.ok) {
      console.log(`${colors.green}✓${colors.reset} ${method} ${endpoint} - ${response.status}`)
      return { success: true, data, status: response.status }
    } else {
      console.log(`${colors.red}✗${colors.reset} ${method} ${endpoint} - ${response.status}`)
      console.log(`  Error: ${JSON.stringify(data)}`)
      return { success: false, data, status: response.status }
    }
  } catch (error) {
    console.log(`${colors.red}✗${colors.reset} ${method} ${endpoint} - ERROR`)
    console.log(`  ${error instanceof Error ? error.message : String(error)}`)
    return { success: false, error }
  }
}

async function main() {
  console.log(`${colors.cyan}Testing API Endpoints...${colors.reset}`)
  console.log(`Base URL: ${BASE_URL}\n`)

  let sportId: string
  let teamAId: string
  let teamBId: string
  let tournamentId: string
  let contestId: string
  let matchId: string

  // Health check
  console.log(`${colors.yellow}1. Health Check${colors.reset}`)
  await test('/health')
  console.log()

  // Admin: Create Sport
  console.log(`${colors.yellow}2. Admin: Create Sport${colors.reset}`)
  const sportResult = await test('/admin/sports', 'POST', { name: 'Cricket' })
  sportId = sportResult.data?.id
  console.log()

  // Admin: Create Teams
  console.log(`${colors.yellow}3. Admin: Create Teams${colors.reset}`)
  const teamAResult = await test('/admin/teams', 'POST', { name: 'Mumbai Indians', sportId })
  teamAId = teamAResult.data?.id
  const teamBResult = await test('/admin/teams', 'POST', { name: 'Chennai Super Kings', sportId })
  teamBId = teamBResult.data?.id
  console.log()

  // Admin: Create Tournament
  console.log(`${colors.yellow}4. Admin: Create Tournament${colors.reset}`)
  const tournamentResult = await test('/admin/tournaments', 'POST', { name: 'IPL 2026', sportId })
  tournamentId = tournamentResult.data?.id
  console.log()

  // Admin: Create Contest
  console.log(`${colors.yellow}5. Admin: Create Contest${colors.reset}`)
  const startTime = new Date()
  startTime.setDate(startTime.getDate() + 1)
  startTime.setHours(14, 0, 0, 0)

  const endTime = new Date(startTime)
  endTime.setHours(19, 0, 0, 0)

  const contestResult = await test('/admin/contests', 'POST', {
    tournamentId,
    entryFee: 100,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
  })
  contestId = contestResult.data?.id
  console.log()

  // Admin: Create Match
  console.log(`${colors.yellow}6. Admin: Create Match${colors.reset}`)
  const matchStart = new Date(startTime)
  matchStart.setHours(19, 0, 0, 0)

  const matchEnd = new Date(matchStart)
  matchEnd.setHours(22, 0, 0, 0)

  const matchResult = await test('/admin/matches', 'POST', {
    contestId,
    teamAId,
    teamBId,
    startTime: matchStart.toISOString(),
    endTime: matchEnd.toISOString(),
  })
  matchId = matchResult.data?.id
  console.log()

  // User: Buy Coins
  console.log(`${colors.yellow}7. User: Buy Coins${colors.reset}`)
  await test('/wallet/buy', 'POST', { amount: 500 })
  console.log()

  // User: Get Wallet
  console.log(`${colors.yellow}8. User: Get Wallet${colors.reset}`)
  await test('/wallet')
  console.log()

  // User: List Contests
  console.log(`${colors.yellow}9. User: List Available Contests${colors.reset}`)
  await test('/contests')
  console.log()

  // User: Join Contest
  console.log(`${colors.yellow}10. User: Join Contest${colors.reset}`)
  await test(`/contests/${contestId}/join`, 'POST')
  console.log()

  // User: List Matches
  console.log(`${colors.yellow}11. User: List Available Matches${colors.reset}`)
  await test('/matches')
  console.log()

  // User: Make Prediction
  console.log(`${colors.yellow}12. User: Make Prediction${colors.reset}`)
  await test(`/matches/${matchId}/predict`, 'POST', {
    matchId,
    contestId,
    choice: 'TEAM_A_WIN',
  })
  console.log()

  // Admin: Set Match Result
  console.log(`${colors.yellow}13. Admin: Set Match Result${colors.reset}`)
  await test(`/admin/matches/${matchId}/result`, 'POST', {
    result: 'TEAM_A_WIN',
  })
  console.log()

  // Admin: Close Contest
  console.log(`${colors.yellow}14. Admin: Close Contest & Distribute Prizes${colors.reset}`)
  await test(`/admin/contests/${contestId}/close`, 'POST')
  console.log()

  // User: View Leaderboard
  console.log(`${colors.yellow}15. User: View Leaderboard${colors.reset}`)
  await test(`/contests/${contestId}/leaderboard`)
  console.log()

  console.log(`${colors.green}✅ All API tests completed!${colors.reset}`)
}

main().catch(console.error)
