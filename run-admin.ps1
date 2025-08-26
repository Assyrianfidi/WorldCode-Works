# Requires PowerShell 5+
# Usage: run from project root:  .\run-admin.ps1
# Idempotent: stops any existing server instance (node dist/index.js) for this project, rebuilds, and starts fresh.

$ErrorActionPreference = "Stop"

function Write-Section($msg) {
  Write-Host "`n=== $msg ===" -ForegroundColor Cyan
}

function Stop-ExistingServer {
  try {
    Write-Section "Checking for existing server process"
    $root = (Get-Location).Path
    $matches = @(Get-CimInstance Win32_Process |
      Where-Object {
        $_.Name -match '^node(\.exe)?$' -and
        $_.CommandLine -ne $null -and
        $_.CommandLine -match 'dist\\index\.js' -and
        $_.CommandLine -match [Regex]::Escape($root)
      })
    if ($matches.Count -gt 0) {
      foreach ($p in $matches) {
        Write-Host "Stopping PID $($p.ProcessId): $($p.CommandLine)" -ForegroundColor Yellow
        Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
      }
      Start-Sleep -Milliseconds 300
    } else {
      Write-Host "No existing server process found." -ForegroundColor DarkGray
    }
  } catch {
    Write-Warning "Unable to check/stop existing server process: $($_.Exception.Message)"
  }
}

try {
  # Ensure we run from the script directory (project root)
  Set-Location -Path (Split-Path -Parent $MyInvocation.MyCommand.Path)

  Stop-ExistingServer

  # Ensure deps are installed (needed for runtime externals like express)
  Write-Section "Checking dependencies"
  $needInstall = $false
  if (-not (Test-Path -Path "node_modules")) { $needInstall = $true }
  else {
    $expressPath = Join-Path -Path "node_modules" -ChildPath "express"
    if (-not (Test-Path -Path $expressPath)) { $needInstall = $true }
  }
  if ($needInstall) {
    Write-Section "Installing dependencies (npm install)"
    npm install
  } else {
    Write-Host "Dependencies present." -ForegroundColor DarkGray
  }

  # Apply database schema (create tables) if DATABASE_URL is configured
  if ($env:DATABASE_URL -and $env:DATABASE_URL.Trim() -ne "") {
    Write-Section "Applying database schema (drizzle-kit push)"
    npm run db:push
  } else {
    Write-Host "DATABASE_URL not set in environment. Skipping db push." -ForegroundColor DarkYellow
  }

  Write-Section "Building project..."
  # Build client (to server/public) and bundle server (to dist/index.js)
  npm run build

  # Verify server bundle exists
  if (-not (Test-Path -Path "dist/index.js")) {
    throw "Server bundle not found at dist/index.js. Build may have failed."
  }

  # Set environment variables for this session
  Write-Section "Setting environment variables"
  $env:ADMIN_USERS = "admin"
  $env:PORT = "5001"
  $env:NODE_ENV = "production"
  Write-Host "ADMIN_USERS=$($env:ADMIN_USERS)" -ForegroundColor DarkGray
  Write-Host "PORT=$($env:PORT)" -ForegroundColor DarkGray
  Write-Host "NODE_ENV=$($env:NODE_ENV)" -ForegroundColor DarkGray

  Write-Section "Starting server..."
  Write-Host "Server will listen on http://127.0.0.1:$($env:PORT)" -ForegroundColor Green
  Write-Host "Press Ctrl+C to stop. Re-run this script to rebuild and restart." -ForegroundColor DarkGray

  # Run in foreground so logs (including listening port) are shown
  & node "dist/index.js"

} catch {
  Write-Error $_
  exit 1
}
