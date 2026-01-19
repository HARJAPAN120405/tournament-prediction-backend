# PowerShell script to kill processes that might be locking Prisma files
# Run: .\scripts\kill-locks.ps1

Write-Host "🔍 Finding processes that might lock Prisma files..." -ForegroundColor Yellow

# Find Bun processes
$bunProcesses = Get-Process | Where-Object { $_.ProcessName -like "*bun*" }
if ($bunProcesses) {
    Write-Host "Found Bun processes:" -ForegroundColor Cyan
    $bunProcesses | ForEach-Object {
        Write-Host "  - $($_.ProcessName) (PID: $($_.Id))" -ForegroundColor White
    }
    $response = Read-Host "Kill these processes? (y/n)"
    if ($response -eq 'y') {
        $bunProcesses | Stop-Process -Force
        Write-Host "✅ Killed Bun processes" -ForegroundColor Green
    }
}

# Find Node processes in node_modules
$nodeProcesses = Get-Process | Where-Object { 
    $_.Path -like "*node_modules*" -or 
    $_.Path -like "*\.prisma*"
}
if ($nodeProcesses) {
    Write-Host "Found Node processes in node_modules:" -ForegroundColor Cyan
    $nodeProcesses | ForEach-Object {
        Write-Host "  - $($_.ProcessName) (PID: $($_.Id))" -ForegroundColor White
    }
    $response = Read-Host "Kill these processes? (y/n)"
    if ($response -eq 'y') {
        $nodeProcesses | Stop-Process -Force
        Write-Host "✅ Killed Node processes" -ForegroundColor Green
    }
}

Write-Host "`n✅ Done! Now try: bun run db:generate" -ForegroundColor Green
