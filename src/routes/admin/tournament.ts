import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../../db/prisma'

const tournaments = new Hono()

const createTournamentSchema = z.object({
  name: z.string().min(1),
  sportId: z.string().uuid(),
})

// POST /admin/tournaments
tournaments.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const data = createTournamentSchema.parse(body)

    // Verify sport exists
    const sport = await prisma.sport.findUnique({
      where: { id: data.sportId },
    })

    if (!sport) {
      return c.json({ error: 'Sport not found' }, 404)
    }

    const tournament = await prisma.tournament.create({
      data: {
        name: data.name,
        sportId: data.sportId,
      },
      include: {
        sport: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return c.json(tournament, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ 
        error: 'Validation error', 
        details: error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message,
        }))
      }, 400)
    }
    
    // Log the actual error for debugging
    console.error('Error creating tournament:', error)
    
    // Check for foreign key constraint violation
    if (error && typeof error === 'object' && 'code' in error) {
      if (error.code === 'P2003') {
        return c.json({ error: 'Invalid sportId. Sport does not exist.' }, 400)
      }
    }
    
    return c.json({ 
      error: 'Failed to create tournament',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500)
  }
})

// GET /admin/tournaments
tournaments.get('/', async (c) => {
  try {
    const tournaments = await prisma.tournament.findMany({
      include: {
        sport: {
          select: {
            id: true,
            name: true,
          },
        },
        contests: {
          select: {
            id: true,
            status: true,
            entryFee: true,
            prizePool: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return c.json(tournaments)
  } catch (error) {
    return c.json({ error: 'Failed to fetch tournaments' }, 500)
  }
})

export default tournaments
