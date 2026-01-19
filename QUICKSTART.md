# Quick Start Guide

## 🚀 Get Running in 5 Minutes

### Step 1: Configure Database

Edit your `.env` file with correct PostgreSQL credentials:

```env
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/prediction?schema=public"
JWT_SECRET="your-secret-key"
PORT=3001
```

**Replace:**
- `YOUR_USER` - Your PostgreSQL username
- `YOUR_PASSWORD` - Your PostgreSQL password
- `5432` - Your PostgreSQL port (if different)

### Step 2: Create Database (if needed)

```sql
CREATE DATABASE prediction;
```

### Step 3: Setup Database

```bash
# Check connection
bun run db:check

# Push schema to database
bun run db:push

# Setup default users (optional)
bun run db:setup
```

### Step 4: Start Server

```bash
bun run dev
```

### Step 5: Open Swagger UI

Visit: **http://localhost:3001/docs**

## ✅ Verification Checklist

- [ ] Database connection works (`bun run db:check`)
- [ ] Schema pushed to database (`bun run db:push`)
- [ ] Server starts without errors
- [ ] Swagger UI loads at `/docs`
- [ ] Health check works: `GET /health`

## 🧪 Test Everything

```bash
bun test
```

## 📚 Full Documentation

See `SETUP.md` for detailed setup instructions and troubleshooting.
