# Fix Prisma Client Generation Lock Error

## Problem
```
EPERM: operation not permitted, rename 'query_engine-windows.dll.node.tmp...'
```

This happens when a process is locking the Prisma query engine file.

## Quick Fix

### Option 1: Stop All Processes (Recommended)

1. **Stop the server** (if running):
   - Press `Ctrl+C` in the terminal running the server
   - Or close that terminal

2. **Close Prisma Studio** (if open):
   - Close the Prisma Studio window
   - Or kill the process

3. **Close your IDE/Editor** temporarily:
   - Close VS Code/Cursor
   - Or just the terminal/editor window

4. **Try again**:
   ```bash
   bun run db:generate
   ```

### Option 2: Use PowerShell Script

Run the PowerShell script to find and kill locking processes:

```powershell
.\scripts\kill-locks.ps1
```

This will:
- Find Bun/Node processes
- Ask if you want to kill them
- Then you can run `bun run db:generate`

### Option 3: Manual Process Kill

1. **Find processes**:
   ```powershell
   Get-Process | Where-Object {$_.ProcessName -like "*bun*"}
   ```

2. **Kill specific process**:
   ```powershell
   Stop-Process -Id <PID> -Force
   ```

3. **Try generate again**:
   ```bash
   bun run db:generate
   ```

### Option 4: Restart Computer

If nothing else works, restart your computer to release all file locks.

## After Fixing

Once generation succeeds, you should see:
```
✔ Generated Prisma Client
```

Then continue with:
```bash
bun run db:push
bun run dev
```

## Prevention

- Always stop the server before regenerating Prisma client
- Close Prisma Studio before generating
- Use `bun run db:generate:force` script which tries to handle locks
