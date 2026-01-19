import { Hono } from 'hono'
import { z } from 'zod'
import { WalletService } from '../../domain/wallet.service'

const wallet = new Hono()

const buyCoinsSchema = z.object({
  amount: z.number().int().positive(),
})

// GET /wallet
wallet.get('/', async (c) => {
  try {
    const user = c.get('user') as { id: string; role: string } | undefined
    
    if (!user || !user.id) {
      return c.json({ error: 'User not authenticated' }, 401)
    }

    const wallet = await WalletService.getOrCreateWallet(user.id)

    return c.json({
      wallet: {
        id: wallet.id,
        balance: wallet.balance,
        userId: wallet.userId,
      },
    })
  } catch (error) {
    console.error('Error fetching wallet:', error)
    return c.json({ 
      error: 'Failed to fetch wallet',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500)
  }
})

// POST /wallet/buy
wallet.post('/buy', async (c) => {
  try {
    const user = c.get('user') as { id: string; role: string } | undefined
    
    if (!user || !user.id) {
      return c.json({ error: 'User not authenticated' }, 401)
    }

    const body = await c.req.json()
    const data = buyCoinsSchema.parse(body)

    const wallet = await WalletService.credit(
      user.id,
      data.amount,
      `Purchased ${data.amount} coins`
    )

    return c.json({
      message: 'Coins purchased successfully',
      wallet: {
        id: wallet.id,
        balance: wallet.balance,
      },
    })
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
    
    console.error('Error purchasing coins:', error)
    return c.json({ 
      error: 'Failed to purchase coins',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500)
  }
})

export default wallet
