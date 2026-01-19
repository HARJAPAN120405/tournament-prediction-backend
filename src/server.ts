import { app } from './app'

const port = Number(process.env.PORT ?? 3001)

const server = {
  port,
  fetch: app.fetch,
}

console.log(`🚀 Server starting on http://localhost:${port}`)
console.log(`📚 Swagger UI: http://localhost:${port}/docs`)
console.log(`❤️  Health check: http://localhost:${port}/health`)

export default server
