import { Hono } from 'hono'
import { setupSwagger } from './docs/swagger.ts'
import { errorHandler } from './middlewares/error-handler'

// routes
import adminRoutes from './routes/admin/index'
import userRoutes from './routes/user/index'

export const app = new Hono()

// Global error handler
app.onError((err, c) => {
  console.error('Error:', err)
  return c.json(
    {
      error: 'Internal Server Error',
      message: err.message,
    },
    500
  )
})

// swagger
setupSwagger(app)

// health
app.get('/health', (c) => c.json({ status: 'ok' }))

// routes
app.route('/admin', adminRoutes)
app.route('/', userRoutes)
