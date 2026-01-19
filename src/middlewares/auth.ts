import type { Context, Next } from 'hono'
import { prisma } from '../db/prisma'
import { Role } from '@prisma/client'

export const auth = async (c: Context, next: Next) => {
  try {
    // Check if this is an admin route
    const isAdminRoute = c.req.path.startsWith('/admin')
    
    // For demo/testing: Get or create appropriate user based on route
    // In production, this would decode JWT and get user from database
    const email = isAdminRoute ? 'admin@example.com' : 'user@example.com'
    const defaultRole = isAdminRoute ? Role.ADMIN : Role.USER
    
    let user = await prisma.user.findFirst({
      where: { email },
    })

    if (!user) {
      // Create user if it doesn't exist
      user = await prisma.user.create({
        data: {
          email,
          role: defaultRole,
        },
      })
    }

    c.set('user', { id: user.id, role: user.role })
    await next()
  } catch (error) {
    console.error('Auth middleware error:', error)
    // Fallback based on route
    const isAdminRoute = c.req.path.startsWith('/admin')
    c.set('user', { 
      id: isAdminRoute ? 'admin-user-id' : 'demo-user-id', 
      role: isAdminRoute ? 'ADMIN' : 'USER' 
    })
    await next()
  }
}
  