Write-Host "=== CLI Weather Tool Setup (Windows) ===" -ForegroundColor Cyan

# check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js not found. Installing..." -ForegroundColor Yellow
    winget install OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
} else {
    Write-Host "Node.js found" -ForegroundColor Green
}

# refresh env
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine")

# check npm
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "npm not found. Something is wrong with Node install." -ForegroundColor Red
    exit 1
}

# init project if needed
if (-not (Test-Path package.json)) {
    Write-Host "Initializing npm project..." -ForegroundColor Yellow
    npm init -y | Out-Null
}

# install sqlite3
Write-Host "Installing sqlite3..." -ForegroundColor Yellow
npm install sqlite3

Write-Host "=== Setup complete. You can now run: node logic.js yerevan ===" -ForegroundColor Green
