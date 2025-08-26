# Install dependencies
Write-Host "Installing dependencies..."
npm install --legacy-peer-deps

# Build the client
Write-Host "Building client..."
npx vite build --debug

# Check if build was successful
if ($LASTEXITCODE -ne 0) {
    Write-Error "Client build failed with exit code $LASTEXITCODE"
    exit $LASTEXITCODE
}

# Ensure server/public directory exists
$serverPublicDir = Join-Path $PSScriptRoot "..\server\public"
if (-not (Test-Path $serverPublicDir)) {
    New-Item -ItemType Directory -Path $serverPublicDir -Force | Out-Null
}

# Copy build output to server/public
$distDir = Join-Path $PSScriptRoot "dist"
if (Test-Path $distDir) {
    Copy-Item -Path "$distDir\*" -Destination $serverPublicDir -Recurse -Force
    Write-Host "Client build copied to $serverPublicDir"
} else {
    Write-Error "Build output not found at $distDir"
    exit 1
}

Write-Host "Client build completed successfully!"
