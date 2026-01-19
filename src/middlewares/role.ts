import type { Context, Next } from 'hono'

export const role = (requiredRole: 'ADMIN' | 'USER') =>
  async (c: Context, next: Next) => {
    const user = c.get('user')
    if (user.role !== requiredRole) {
      return c.json({ error: 'Forbidden' }, 403)
    }
    await next()
  }
  