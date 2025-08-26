@echo off
echo 🚀 Testing PostgreSQL connection...

REM Check if psql is installed
where psql >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Error: psql command not found. Please install PostgreSQL client tools.
    exit /b 1
)

REM Check if .env file exists
if not exist .env (
    echo ❌ Error: .env file not found
    exit /b 1
)

REM Extract DATABASE_URL from .env file
for /f "usebackq tokens=*" %%i in (`findstr /i "DATABASE_URL" .env`) do set %%i

if "%DATABASE_URL%"=="" (
    echo ❌ Error: DATABASE_URL not found in .env file
    exit /b 1
)

echo 🔗 Database connection string: %DATABASE_URL:~0,50%...

REM Test connection
echo 🔍 Testing connection...
psql "%DATABASE_URL%" -c "SELECT version();"

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to connect to the database
    exit /b 1
)

echo ✅ Successfully connected to the database

echo.
echo 📋 Listing tables...
psql "%DATABASE_URL%" -c "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';"

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to list tables
    exit /b 1
)

echo.
echo 👥 Checking users table...
psql "%DATABASE_URL%" -c "SELECT COUNT(*) as user_count FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users';" | findstr /i "user_count"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo 📊 Users in the database:
    psql "%DATABASE_URL%" -c "SELECT id, username, role, created_at FROM users LIMIT 5;"
) else (
    echo ❌ Users table does not exist
    
    echo.
    echo 🛠️  Creating users table...
    psql "%DATABASE_URL%" -c "
    CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid(),
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    "
    
    if %ERRORLEVEL% EQU 0 (
        echo ✅ Created users table
        
        set ADMIN_USER=admin
        set ADMIN_PASS=admin123
        
        echo.
        echo 👤 Creating admin user...
        psql "%DATABASE_URL%" -c "
        INSERT INTO users (username, password, role)
        VALUES ('%ADMIN_USER%', '%ADMIN_PASS%', 'admin')
        ON CONFLICT (username) DO NOTHING;
        "
        if %ERRORLEVEL% EQU 0 (
            echo ✅ Created admin user: %ADMIN_USER% / %ADMIN_PASS%
        ) else (
            echo ❌ Failed to create admin user
        )
    ) else (
        echo ❌ Failed to create users table
    )
)

echo.
echo ✅ Test completed
pause
