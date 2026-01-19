# Setup Guide - Tournament Prediction Backend

## Quick Start

### 1. Install Dependencies
```bash
bun install
```

### 2. Configure Environment
Create a `.env` file in the root directory:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/prediction?schema=public"
JWT_SECRET="your-secret-key-here"
PORT=3001
```

**Important**: Replace `user`, `password`, and `5432` with your actual PostgreSQL credentials.

### 3. Create Database
If the database doesn't exist, create it:
```sql
CREATE DATABASE prediction;
```

### 4. Check Database Connection
```bash
bun run db:check
```

This will verify your database connection and show current data counts.

### 5. Generate Prisma Client
```bash
bun run db:generate
```

### 6. Run Database Migrations
```bash
bun run db:migrate
```

Or push schema directly (for development):
```bash
bun run db:push
```

### 7. Setup Default Users (Optional)
```bash
bun run db:setup
```

This creates:
- Admin user: `admin@example.com`
- Test user: `user@example.com` (with 1000 coins)

### 8. Start Server
```bash
bun run dev
```

Or:
```bash
bun run start
```

Server will start on `http://localhost:3001` (or PORT from .env)

### 9. Access Swagger Documentation
Open your browser:
```
http://localhost:3001/docs
```

## Troubleshooting

### Database Connection Issues

**Error: Authentication failed**
- Check your `DATABASE_URL` in `.env`
- Verify PostgreSQL username and password
- Ensure PostgreSQL is running

**Error: Database does not exist**
- Create the database: `CREATE DATABASE prediction;`
- Or update `DATABASE_URL` to point to an existing database

**Error: Connection refused**
- Make sure PostgreSQL is running
- Check if PostgreSQL is on a different port (default: 5432)
- Verify firewall settings

### Port Already in Use

If port 3001 is in use, either:
1. Stop the process using that port
2. Change PORT in `.env` file
3. Use: `$env:PORT=3002; bun run dev` (PowerShell)

### Prisma Client Generation Issues

If you see file lock errors on Windows:
1. Stop the server
2. Close any Prisma Studio instances
3. Run: `bun run db:generate`

## Running Tests

```bash
bun test
```

Or specifically:
```bash
bun test tests/workflow.test.ts
```

**Note**: Tests require a valid database connection. Make sure your `.env` is configured correctly.

## Available Scripts

- `bun run dev` - Start development server
- `bun run start` - Start production server
- `bun test` - Run test suite
- `bun run db:check` - Check database connection
- `bun run db:setup` - Setup default users
- `bun run db:generate` - Generate Prisma client
- `bun run db:migrate` - Run database migrations
- `bun run db:push` - Push schema to database
- `bun run db:studio` - Open Prisma Studio

## Next Steps

1. ✅ Server running on http://localhost:3001
2. ✅ Swagger docs at http://localhost:3001/docs
3. ✅ Test the API endpoints using Swagger UI
4. ✅ Run tests to verify everything works

## API Testing

Use Swagger UI at `/docs` to test all endpoints. The API requires authentication (JWT), but for testing, the middleware currently sets a demo user.

To test with different users, modify `src/middlewares/auth.ts` or implement proper JWT authentication.
