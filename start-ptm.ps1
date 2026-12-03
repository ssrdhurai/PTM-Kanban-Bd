# PadhiOrugallu Task Manager (PTM) - 10 Telangana Battalion NCC
# Single Startup Script for Backend (Port 4000) and Frontend (Port 5173)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting PadhiOrugallu Task Manager (PTM)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; npm run dev"
Write-Host "Backend API: http://localhost:4000" -ForegroundColor Green
Write-Host "Frontend UI: http://localhost:5173" -ForegroundColor Green
