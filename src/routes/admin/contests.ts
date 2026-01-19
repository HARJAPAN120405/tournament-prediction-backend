import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../../db/prisma'
import { ContestStatus } from '@prisma/client'

const contests = new Hono()

const createContestSchema = z.object({
  tournamentId: z.string().uuid(),
  entryFee: z.number().int().positive(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
})

// POST /admin/contests
contests.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const data = createContestSchema.parse(body)

    // Validate time order
    if (new Date(data.startTime) >= new Date(data.endTime)) {
      return c.json({ error: 'End time must be after start time' }, 400)
    }

    const contest = await prisma.contest.create({
      data: {
        tournamentId: data.tournamentId,
        entryFee: data.entryFee,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        status: ContestStatus.OPEN,
        prizePool: 0,
      },
      include: {
        tournament: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return c.json(contest, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation error', details: error.errors }, 400)
    }
    return c.json({ error: 'Failed to create contest' }, 500)
  }
})

// POST /admin/contests/:id/close
contests.post('/:id/close', async (c) => {
  try {
    const contestId = c.req.param('id')

    const contest = await prisma.contest.findUnique({
      where: { id: contestId },
    })

    if (!contest) {
      return c.json({ error: 'Contest not found' }, 404)
    }

    if (contest.status === ContestStatus.CLOSED) {
      return c.json({ error: 'Contest already closed' }, 400)
    }

    // Calculate leaderboard
    const { LeaderboardService } = await import('../../domain/leaderboard.service')
    await LeaderboardService.calculateLeaderboard(contestId)

    // Distribute prizes
    await LeaderboardService.distributePrizes(contestId, 3)

    // Close contest
    const updatedContest = await prisma.contest.update({
      where: { id: contestId },
      data: { status: ContestStatus.CLOSED },
      include: {
        leaderboards: {
          orderBy: { rank: 'asc' },
          take: 10,
          include: {
            user: {
              select: {
                id: true,
                email: true,
              },
            },
          },
        },
      },
    })

    return c.json(updatedContest)
  } catch (error) {
    return c.json({ error: 'Failed to close contest' }, 500)
  }
})

export default contests
