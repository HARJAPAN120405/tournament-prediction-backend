import type { Context } from 'hono'

export const errorHandler = async (c: Context, next: () => Promise<void>) => {
  try {
    await next()
  } catch (error) {
    console.error('Unhandled error:', error)
    
    if (error instanceof Error) {
      return c.json(
        {
          error: 'Internal Server Error',
          message: error.message,
          stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
        },
        500
      )
    }
    
    return c.json({ error: 'Internal Server Error' }, 500)
  }
}
