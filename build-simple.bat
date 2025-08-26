@echo off
setlocal enabledelayedexpansion

echo Building client...

:: Set paths
set "CLIENT_DIR=%~dp0client"
set "SERVER_PUBLIC_DIR=%~dp0server\public"
set "DIST_DIR=%CLIENT_DIR%\dist"

:: Create server/public directory if it doesn't exist
if not exist "%SERVER_PUBLIC_DIR%" (
    mkdir "%SERVER_PUBLIC_DIR%"
)

:: Navigate to client directory
cd /d "%CLIENT_DIR%"

:: Install dependencies
echo Installing dependencies...
call npm install --legacy-peer-deps
if %ERRORLEVEL% NEQ 0 (
    echo Failed to install dependencies
    exit /b 1
)

:: Build the client
echo Building client...
call npx vite build
if %ERRORLEVEL% NEQ 0 (
    echo Client build failed
    exit /b 1
)

:: Check if build was successful
if not exist "%DIST_DIR%" (
    echo Error: Build output not found at %DIST_DIR%
    exit /b 1
)

:: Copy build output to server/public
echo Copying build output to server/public...
xcopy /E /Y "%DIST_DIR%\*" "%SERVER_PUBLIC_DIR%\" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Failed to copy build output
    exit /b 1
)

echo Client build completed successfully!
echo Build output copied to: %SERVER_PUBLIC_DIR%
