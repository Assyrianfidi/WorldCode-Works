# Build script for Guildford Programmer

# Set error action preference
$ErrorActionPreference = "Stop"

# Define paths
$rootDir = $PSScriptRoot
$clientDir = Join-Path $rootDir "client"
$serverDir = Join-Path $rootDir "server"
$distDir = Join-Path $rootDir "dist"
$publicDir = Join-Path $serverDir "public"

# Create necessary directories
if (-not (Test-Path $distDir)) {
    New-Item -ItemType Directory -Path $distDir | Out-Null
}
if (-not (Test-Path $publicDir)) {
    New-Item -ItemType Directory -Path $publicDir | Out-Null
}

# Install Vite globally
Write-Host "Installing Vite globally..."
npm install -g vite

# Install client dependencies
Write-Host "Installing client dependencies..."
Set-Location $clientDir
npm install --legacy-peer-deps
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to install client dependencies"
    exit 1
}

# Build client
Write-Host "Building client..."
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Error "Client build failed"
    exit 1
}

# Copy client build to server public directory
Write-Host "Copying client build to server..."
$clientDist = Join-Path $clientDir "dist"
if (Test-Path $clientDist) {
    Copy-Item -Path "$clientDist\*" -Destination $publicDir -Recurse -Force
    Write-Host "Client build copied to $publicDir"
} else {
    Write-Error "Client build output not found at $clientDist"
    exit 1
}

# Build server
Write-Host "Building server..."
Set-Location $rootDir
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Error "Server build failed"
    exit 1
}

Write-Host "Build completed successfully!"
Write-Host "To start the server, run: npm start"
