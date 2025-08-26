# Test database connection and tables using .NET
Write-Host "🚀 Testing PostgreSQL connection..." -ForegroundColor Cyan

# Load environment variables from .env file
$envFile = Join-Path $PSScriptRoot ".env"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $name, $value = $_.Split('=', 2)
        if ($name -and $value) {
            [System.Environment]::SetEnvironmentVariable($name, $value.Trim('"'))
        }
    }
}

$dbUrl = [System.Environment]::GetEnvironmentVariable("DATABASE_URL")
if (-not $dbUrl) {
    Write-Host "❌ Error: DATABASE_URL is not set in .env file" -ForegroundColor Red
    exit 1
}

Write-Host "🔗 Database URL: $($dbUrl.Substring(0, [Math]::Min(30, $dbUrl.Length)))..."

# Install required module if not already installed
if (-not (Get-Module -Name Npgsql -ListAvailable)) {
    Write-Host "Installing Npgsql module..."
    Install-Module -Name Npgsql -Force -Scope CurrentUser
}

# Import the module
Import-Module Npgsql

# Create connection
$conn = New-Object Npgsql.NpgsqlConnection($dbUrl)

try {
    # Open connection
    $conn.Open()
    Write-Host "✅ Successfully connected to PostgreSQL database" -ForegroundColor Green
    
    # Get database version
    $cmd = $conn.CreateCommand()
    $cmd.CommandText = "SELECT version()"
    $version = $cmd.ExecuteScalar()
    Write-Host "📊 Database version: $version" -ForegroundColor Cyan
    
    # List all tables
    $cmd.CommandText = @"
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
"@
    
    $tables = New-Object System.Data.DataTable
    $adapter = New-Object Npgsql.NpgsqlDataAdapter($cmd)
    $adapter.Fill($tables) | Out-Null
    
    Write-Host "`n📋 Tables in database:" -ForegroundColor Cyan
    if ($tables.Rows.Count -gt 0) {
        $tables | Format-Table -AutoSize
        
        # Check if users table exists
        $usersTable = $tables | Where-Object { $_.table_name -eq 'users' }
        if ($usersTable) {
            Write-Host "`n👥 Checking users table..." -ForegroundColor Cyan
            $cmd.CommandText = "SELECT id, username, role, created_at FROM users ORDER BY created_at DESC LIMIT 5"
            $users = New-Object System.Data.DataTable
            $adapter = New-Object Npgsql.NpgsqlDataAdapter($cmd)
            $adapter.Fill($users) | Out-Null
            
            if ($users.Rows.Count -gt 0) {
                Write-Host "Found $($users.Rows.Count) users:"
                $users | Format-Table -AutoSize
            } else {
                Write-Host "No users found in the users table" -ForegroundColor Yellow
            }
        } else {
            Write-Host "`n❌ Users table does not exist" -ForegroundColor Red
            
            # Create users table
            Write-Host "`n🛠️  Creating users table..." -ForegroundColor Cyan
            try {
                $createTableCmd = $conn.CreateCommand()
                $createTableCmd.CommandText = @"
                CREATE TABLE IF NOT EXISTS users (
                    id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid(),
                    username TEXT NOT NULL UNIQUE,
                    password TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'user',
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                )
"@
                $createTableCmd.ExecuteNonQuery() | Out-Null
                Write-Host "✅ Created users table" -ForegroundColor Green
                
                # Create admin user
                $adminUser = [System.Environment]::GetEnvironmentVariable("ADMIN_USERNAME") ?? "admin"
                $adminPass = [System.Environment]::GetEnvironmentVariable("ADMIN_PASSWORD") ?? "admin123"
                
                # For demonstration - in production, use proper password hashing
                $hashedPassword = [System.Convert]::ToBase64String(
                    [System.Text.Encoding]::UTF8.GetBytes($adminPass)
                )
                
                $insertUserCmd = $conn.CreateCommand()
                $insertUserCmd.CommandText = @"
                INSERT INTO users (username, password, role)
                VALUES ('$adminUser', '$hashedPassword', 'admin')
                ON CONFLICT (username) DO NOTHING
                RETURNING id, username, role
"@
                $reader = $insertUserCmd.ExecuteReader()
                if ($reader.Read()) {
                    $userId = $reader["id"]
                    $username = $reader["username"]
                    $role = $reader["role"]
                    Write-Host "✅ Created admin user: $username (ID: $userId, Role: $role)" -ForegroundColor Green
                } else {
                    Write-Host "ℹ️  Admin user already exists" -ForegroundColor Yellow
                }
                $reader.Close()
                
            } catch {
                Write-Host "❌ Error creating tables: $_" -ForegroundColor Red
            }
        }
    } else {
        Write-Host "No tables found in the database" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "❌ Error: $_" -ForegroundColor Red
} finally {
    # Close connection
    if ($conn.State -eq [System.Data.ConnectionState]::Open) {
        $conn.Close()
    }
    $conn.Dispose()
}

Write-Host "`n✅ Test completed" -ForegroundColor Green
