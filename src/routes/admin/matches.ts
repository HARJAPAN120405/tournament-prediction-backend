import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../../db/prisma'
import { MatchResult } from '@prisma/client'

const matches = new Hono()

const createMatchSchema = z.object({
  contestId: z.string().uuid(),
  teamAId: z.string().uuid(),
  teamBId: z.string().uuid(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
})

const setResultSchema = z.object({
  result: z.nativeEnum(MatchResult),
})

// POST /admin/matches
matches.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const data = createMatchSchema.parse(body)

    // Validate time order
    if (new Date(data.startTime) >= new Date(data.endTime)) {
      return c.json({ error: 'End time must be after start time' }, 400)
    }

    // Check if contest exists and is not closed
    const contest = await prisma.contest.findUnique({
      where: { id: data.contestId },
    })

    if (!contest) {
      return c.json({ error: 'Contest not found' }, 404)
    }

    if (contest.status === 'CLOSED') {
      return c.json({ error: 'Cannot add match to closed contest' }, 400)
    }

    const match = await prisma.match.create({
      data: {
        contestId: data.contestId,
        teamAId: data.teamAId,
        teamBId: data.teamBId,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
      },
      include: {
        teamA: {
          select: {
            id: true,
            name: true,
          },
        },
        teamB: {
          select: {
            id: true,
            name: true,
          },
        },
        contest: {
          select: {
            id: true,
            status: true,
          },
        },
      },
    })

    return c.json(match, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation error', details: error.errors }, 400)
    }
    return c.json({ error: 'Failed to create match' }, 500)
  }
})

// POST /admin/matches/:id/result
matches.post('/:id/result', async (c) => {
  try {
    const matchId = c.req.param('id')
    const body = await c.req.json()
    const data = setResultSchema.parse(body)

    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        contest: {
          select: {
            status: true,
          },
        },
      },
    })

    if (!match) {
      return c.json({ error: 'Match not found' }, 404)
    }

    if (match.result !== null) {
      return c.json({ error: 'Match result already set' }, 400)
    }

    // Update match result
    const updatedMatch = await prisma.match.update({
      where: { id: matchId },
      data: { result: data.result },
      include: {
        teamA: {
          select: {
            id: true,
            name: true,
          },
        },
        teamB: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    // Recalculate points for all predictions in this match
    const { ScoringEngine } = await import('../../domain/scoring.engine')
    const predictions = await prisma.prediction.findMany({
      where: { matchId },
    })

    await Promise.all(
      predictions.map(async (pred) => {
        const points = ScoringEngine.calculatePoints(pred.choice, data.result)
        await prisma.prediction.update({
          where: { id: pred.id },
          data: { points },
        })
      })
    )

    return c.json(updatedMatch)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation error', details: error.errors }, 400)
    }
    return c.json({ error: 'Failed to set match result' }, 500)
  }
})

export default matches
