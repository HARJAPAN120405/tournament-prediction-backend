import { Hono } from 'hono'
import { prisma } from '../../db/prisma'

const teams = new Hono()

teams.post('/', async (c) => {
  const { name, sportId } = await c.req.json()

  const team = await prisma.team.create({
    data: { name, sportId },
  })

  return c.json(team)
})

export default teams
