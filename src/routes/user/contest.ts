import { Hono } from 'hono'
import { prisma } from '../../db/prisma'
import { WalletService } from '../../domain/wallet.service'
import { ContestStatus } from '@prisma/client'

const contest = new Hono()

// GET /contests - List available contests
contest.get('/', async (c) => {
  try {
    const contests = await prisma.contest.findMany({
      where: {
        status: 'OPEN',
        startTime: {
          gt: new Date(), // Only contests that haven't started
        },
      },
      include: {
        tournament: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    })

    return c.json({
      contests: contests.map((c) => ({
        id: c.id,
        tournament: c.tournament,
        entryFee: c.entryFee,
        prizePool: c.prizePool,
        startTime: c.startTime,
        endTime: c.endTime,
        status: c.status,
      })),
    })
  } catch (error) {
    console.error('Error fetching contests:', error)
    return c.json({ error: 'Failed to fetch contests' }, 500)
  }
})

// POST /contests/:id/join
contest.post('/:id/join', async (c) => {
  try {
    const contestId = c.req.param('id')
    const user = c.get('user') as { id: string; role: string } | undefined

    if (!user || !user.id) {
      return c.json({ error: 'User not authenticated' }, 401)
    }

    const contest = await prisma.contest.findUnique({
      where: { id: contestId },
      include: {
        tournament: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    if (!contest) {
      return c.json({ 
        error: 'Contest not found',
        hint: 'Use GET /contests to see available contests'
      }, 404)
    }

    // Check if contest is open
    if (contest.status !== ContestStatus.OPEN) {
      return c.json({ error: 'Contest is not open for joining' }, 400)
    }

    // Check if contest has started
    if (new Date() >= contest.startTime) {
      return c.json({ error: 'Cannot join contest after it has started' }, 400)
    }

    // Check if user already joined (has transactions for this contest)
    const existingTransaction = await prisma.transaction.findFirst({
      where: {
        userId: user.id,
        contestId,
        type: 'DEBIT',
      },
    })

    if (existingTransaction) {
      return c.json({ error: 'Already joined this contest' }, 400)
    }

    // Check wallet balance
    const hasBalance = await WalletService.hasSufficientBalance(user.id, contest.entryFee)
    if (!hasBalance) {
      return c.json({ error: 'Insufficient wallet balance' }, 400)
    }

    // Debit entry fee
    await WalletService.debit(
      user.id,
      contest.entryFee,
      `Entry fee for contest ${contestId}`,
      contestId
    )

    // Add to prize pool
    await WalletService.addToPrizePool(contestId, contest.entryFee)

    // Get updated contest with new prize pool
    const updatedContest = await prisma.contest.findUnique({
      where: { id: contestId },
      select: {
        id: true,
        entryFee: true,
        prizePool: true,
      },
    })

    return c.json({
      message: 'Successfully joined contest',
      contest: {
        id: updatedContest?.id || contest.id,
        entryFee: contest.entryFee,
        prizePool: updatedContest?.prizePool || contest.prizePool,
      },
    })
  } catch (error) {
    console.error('Error joining contest:', error)
    if (error instanceof Error && error.message === 'Insufficient balance') {
      return c.json({ error: error.message }, 400)
    }
    return c.json({ 
      error: 'Failed to join contest',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500)
  }
})

export default contest
