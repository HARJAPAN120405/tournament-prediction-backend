import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../../db/prisma'

const sports = new Hono()

const createSportSchema = z.object({
  name: z.string().min(1),
})

sports.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const data = createSportSchema.parse(body)

    const sport = await prisma.sport.create({
      data: { name: data.name },
    })

    return c.json(sport, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation error', details: error.issues }, 400)
    }
    
    // Log the actual error for debugging
    console.error('Error creating sport:', error)
    
    // Check for unique constraint violation
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      return c.json({ error: 'Sport with this name already exists' }, 409)
    }
    
    return c.json({ error: 'Failed to create sport', message: error instanceof Error ? error.message : 'Unknown error' }, 500)
  }
})

sports.get('/', async (c) => {
  try {
    const sports = await prisma.sport.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    })
    return c.json(sports)
  } catch (error) {
    console.error('Error fetching sports:', error)
    return c.json({ error: 'Failed to fetch sports' }, 500)
  }
})

export default sports
