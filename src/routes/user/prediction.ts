import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../../db/prisma'
import { MatchResult, ContestStatus } from '@prisma/client'

const prediction = new Hono()

const createPredictionSchema = z.object({
  matchId: z.string().uuid(),
  contestId: z.string().uuid(),
  choice: z.nativeEnum(MatchResult),
})

// GET /matches - List matches for predictions
prediction.get('/', async (c) => {
  try {
    const contestId = c.req.query('contestId')
    
    const where: any = {
      startTime: {
        gt: new Date(), // Only matches that haven't started
      },
    }
    
    if (contestId) {
      where.contestId = contestId
    }

    const matches = await prisma.match.findMany({
      where,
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
            startTime: true,
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    })

    return c.json({
      matches: matches.map((m) => ({
        id: m.id,
        contestId: m.contestId,
        teamA: m.teamA,
        teamB: m.teamB,
        startTime: m.startTime,
        endTime: m.endTime,
        result: m.result,
        contestStatus: m.contest.status,
      })),
    })
  } catch (error) {
    console.error('Error fetching matches:', error)
    return c.json({ error: 'Failed to fetch matches' }, 500)
  }
})

// POST /matches/:id/predict
prediction.post('/:id/predict', async (c) => {
  try {
    const matchId = c.req.param('id')
    const user = c.get('user') as { id: string; role: string } | undefined
    
    if (!user || !user.id) {
      return c.json({ error: 'User not authenticated' }, 401)
    }
    
    const body = await c.req.json()
    const data = createPredictionSchema.parse(body)

    // Verify matchId matches
    if (data.matchId !== matchId) {
      return c.json({ error: 'Match ID mismatch' }, 400)
    }

    // Get match and contest
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        contest: {
          select: {
            id: true,
            status: true,
            startTime: true,
            endTime: true,
          },
        },
      },
    })

    if (!match) {
      return c.json({ error: 'Match not found' }, 404)
    }

    // Verify contestId matches
    if (match.contestId !== data.contestId) {
      return c.json({ error: 'Match does not belong to this contest' }, 400)
    }

    // Check if contest is locked or closed
    if (match.contest.status === ContestStatus.LOCKED || match.contest.status === ContestStatus.CLOSED) {
      return c.json({ error: 'Contest is locked or closed' }, 400)
    }

    // Check if match has started
    if (new Date() >= match.startTime) {
      return c.json({ error: 'Cannot predict after match has started' }, 400)
    }

    // Check if user joined the contest
    const hasJoined = await prisma.transaction.findFirst({
      where: {
        userId: user.id,
        contestId: data.contestId,
        type: 'DEBIT',
      },
    })

    if (!hasJoined) {
      return c.json({ error: 'Must join contest before making predictions' }, 400)
    }

    // Check for duplicate prediction
    const existingPrediction = await prisma.prediction.findFirst({
      where: {
        userId: user.id,
        matchId,
      },
    })

    if (existingPrediction) {
      return c.json({ error: 'Prediction already exists for this match' }, 400)
    }

    // Create prediction
    const prediction = await prisma.prediction.create({
      data: {
        userId: user.id,
        matchId,
        contestId: data.contestId,
        choice: data.choice,
      },
      include: {
        match: {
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
        },
      },
    })

    return c.json({
      message: 'Prediction created successfully',
      prediction: {
        id: prediction.id,
        matchId: prediction.matchId,
        contestId: prediction.contestId,
        choice: prediction.choice,
        match: prediction.match,
      },
    }, 201)
  } catch (error) {
    console.error('Error creating prediction:', error)
    if (error instanceof z.ZodError) {
      return c.json({ 
        error: 'Validation error', 
        details: error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message,
        }))
      }, 400)
    }
    
    // Check for unique constraint violation
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      return c.json({ error: 'Prediction already exists for this match' }, 409)
    }
    
    return c.json({ 
      error: 'Failed to create prediction',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500)
  }
})

export default prediction
