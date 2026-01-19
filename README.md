# Tournament Prediction Game Backend

A production-ready backend for a Tournament-based Prediction Game built with Bun, Hono, Prisma, and PostgreSQL.

## Tech Stack

- **Runtime**: Bun
- **Framework**: Hono
- **ORM**: Prisma
- **Database**: PostgreSQL
- **API Docs**: Swagger UI (OpenAPI 3.0)

## Features

- ✅ Admin-controlled tournaments & contests
- ✅ Time-based contest locking
- ✅ User predictions with automated scoring
- ✅ Wallet / coin system with transactions
- ✅ Automated leaderboard & prize distribution
- ✅ Role-based permissions (Admin / User)
- ✅ Comprehensive Swagger documentation
- ✅ Complete test suite

## Setup

### Prerequisites

- Bun installed ([bun.sh](https://bun.sh))
- PostgreSQL database running

### Quick Start

See [QUICKSTART.md](./QUICKSTART.md) for a 5-minute setup guide.

### Detailed Setup

1. **Install dependencies:**
```bash
bun install
```

2. **Configure environment:**
Create `.env` file:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/prediction?schema=public"
JWT_SECRET="your-secret-key"
PORT=3001
```

3. **Check database connection:**
```bash
bun run db:check
```

4. **Setup database:**
```bash
bun run db:push
bun run db:setup  # Optional: creates default users
```

5. **Start server:**
```bash
bun run dev
```

The server will start on `http://localhost:3001` (or PORT from .env)

### Available Scripts

- `bun run dev` - Start development server
- `bun run start` - Start production server
- `bun test` - Run test suite
- `bun run db:check` - Check database connection
- `bun run db:setup` - Setup default users
- `bun run db:generate` - Generate Prisma client
- `bun run db:migrate` - Run database migrations
- `bun run db:push` - Push schema to database
- `bun run db:studio` - Open Prisma Studio

## API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:3001/docs
- **OpenAPI JSON**: http://localhost:3001/docs/openapi.json

## API Endpoints

### Health Check
- `GET /health` - Health check endpoint

### Admin APIs

#### Tournaments
- `POST /admin/tournaments` - Create tournament
- `GET /admin/tournaments` - List tournaments

#### Sports & Teams
- `POST /admin/sports` - Create sport
- `GET /admin/sports` - List sports
- `POST /admin/teams` - Create team

#### Contests & Matches
- `POST /admin/contests` - Create contest
- `POST /admin/contests/:id/close` - Close contest and distribute prizes
- `POST /admin/matches` - Create match
- `POST /admin/matches/:id/result` - Set match result

### User APIs

#### Contest
- `POST /contests/:id/join` - Join contest

#### Predictions
- `POST /matches/:id/predict` - Make prediction

#### Wallet
- `GET /wallet` - Get wallet balance
- `POST /wallet/buy` - Buy coins

#### Leaderboard
- `GET /contests/:id/leaderboard` - Get contest leaderboard

## Business Rules

### Scoring Rules
- **Correct Prediction**: +4 points
- **Wrong Prediction**: 0 points
- **Tie / No Result**: +2 points

### Wallet Rules
- User must have sufficient balance to join contest
- Entry fee is deducted and added to prize pool
- All transactions are recorded

### Prize Distribution
- **1st Place**: 50% of prize pool
- **2nd Place**: 30% of prize pool
- **3rd Place**: 20% of prize pool

### Time-based Rules
- Cannot join contest after it starts
- Cannot predict after match starts
- Contest locks when matches start

## Testing

Run the comprehensive test suite:

```bash
bun test tests/workflow.test.ts
```

The test suite covers:
- Complete workflow from tournament creation to prize distribution
- Edge cases (duplicate predictions, insufficient balance, etc.)
- Scoring engine validation
- Leaderboard calculation
- Prize distribution

## Project Structure

```
src/
├── app.ts                 # Main application setup
├── server.ts              # Server configuration
├── config/
│   └── env.ts            # Environment variables
├── db/
│   └── prisma.ts         # Prisma client
├── domain/
│   ├── scoring.engine.ts      # Scoring logic
│   ├── leaderboard.service.ts # Leaderboard calculations
│   └── wallet.service.ts      # Wallet operations
├── middlewares/
│   ├── auth.ts           # Authentication middleware
│   └── role.ts           # Role-based access control
├── routes/
│   ├── admin/            # Admin routes
│   │   ├── tournaments.ts
│   │   ├── contests.ts
│   │   ├── matches.ts
│   │   ├── sports.ts
│   │   └── teams.ts
│   └── user/             # User routes
│       ├── contest.ts
│       ├── prediction.ts
│       ├── wallet.ts
│       └── leaderboard.ts
└── docs/
    └── swagger.ts        # Swagger/OpenAPI setup

prisma/
└── schema.prisma         # Database schema

tests/
└── workflow.test.ts      # Comprehensive test suite
```

## Database Schema

The schema includes:
- **User** - Users with roles (ADMIN/USER)
- **Wallet** - User wallet with balance
- **Sport** - Sports (Cricket, Football, etc.)
- **Team** - Teams belonging to sports
- **Tournament** - Tournaments in sports
- **Contest** - Contests in tournaments with entry fees
- **Match** - Matches between teams
- **Prediction** - User predictions for matches
- **Transaction** - Wallet transaction history
- **Leaderboard** - Contest leaderboard with rankings

## Edge Cases Handled

- ✅ Joining contest after lock time
- ✅ Predicting after match start
- ✅ Duplicate predictions
- ✅ Insufficient wallet balance
- ✅ Admin changing result twice
- ✅ Contest already closed

## Development

### Generate Prisma Client
```bash
bunx prisma generate
```

### Run Migrations
```bash
bunx prisma migrate dev
```

### View Database
```bash
bunx prisma studio
```

## License

MIT
