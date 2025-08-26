-- Add new columns to users table
ALTER TABLE users
ADD COLUMN email TEXT UNIQUE,
ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN verification_token TEXT,
ADD COLUMN password_reset_token TEXT,
ADD COLUMN password_reset_expires TIMESTAMP,
ADD COLUMN two_factor_secret TEXT,
ADD COLUMN two_factor_enabled BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN last_login TIMESTAMP,
ADD COLUMN login_attempts INTEGER NOT NULL DEFAULT 0,
ADD COLUMN locked BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN locked_until TIMESTAMP,
ADD COLUMN last_password_change TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_verification_token ON users(verification_token);
CREATE INDEX IF NOT EXISTS idx_users_password_reset_token ON users(password_reset_token);
