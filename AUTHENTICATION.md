# Authentication System Documentation

## Overview
This document provides a comprehensive guide to the authentication system implemented in the Guildford Programmer application. The system is designed with security, scalability, and user experience in mind.

## Features

### 1. JWT Authentication
- **RS256 Asymmetric Encryption**: Secure token signing using RSA keys
- **Short-lived Access Tokens**: 15-minute expiration
- **Refresh Token Rotation**: Enhanced security with token rotation on each use
- **Token Blacklisting**: Immediate invalidation of compromised tokens

### 2. Security Measures
- **CSRF Protection**: State-changing routes are protected
- **Rate Limiting**: Prevents brute force attacks
- **Account Lockout**: After multiple failed login attempts
- **Secure Cookies**: HTTP-only, Secure, and SameSite=Strict flags
- **Password Policies**: Enforced complexity requirements
- **HTTPS Enforcement**: All traffic is secured

### 3. User Management
- **Email Verification**: Required for account activation
- **Password Reset**: Secure flow with time-limited tokens
- **Session Management**: View and revoke active sessions
- **Two-Factor Authentication**: Optional 2FA support

## API Endpoints

### Authentication

#### `POST /api/auth/register`
Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "emailVerified": false
  }
}
```

#### `POST /api/auth/login`
Authenticate and receive tokens.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "emailVerified": true,
    "twoFactorEnabled": false
  },
  "token": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresAt": "2023-12-31T23:59:59.999Z"
  }
}
```

#### `POST /api/auth/refresh-token`
Refresh access token using a valid refresh token.

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "new-access-token",
    "refreshToken": "new-refresh-token",
    "expiresAt": "2023-12-31T23:59:59.999Z"
  }
}
```

#### `POST /api/auth/logout`
Invalidate the current session.

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

## Security Headers
The following security headers are automatically applied:
- `Strict-Transport-Security`
- `X-Content-Type-Options`
- `X-Frame-Options`
- `X-XSS-Protection`
- `Content-Security-Policy`
- `Referrer-Policy`
- `Permissions-Policy`

## Environment Variables

### Required
```
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-token-secret
COOKIE_SECRET=your-cookie-secret
NODE_ENV=development|production
```

### Optional
```
REDIS_URL=redis://localhost:6379
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100   # Max requests per window
MAX_LOGIN_ATTEMPTS=5          # Account lockout after X failed attempts
ACCOUNT_LOCKOUT_MINUTES=30    # Lockout duration
```

## Rate Limiting
- Authentication endpoints: 10 requests per 15 minutes
- API endpoints: 100 requests per 15 minutes
- Account lockout after 5 failed login attempts

## Error Handling
All error responses follow the format:
```json
{
  "success": false,
  "message": "Error message",
  "code": "ERROR_CODE",
  "details": {
    // Additional error details
  }
}
```

## Audit Logging
All security-relevant events are logged, including:
- Login attempts (success/failure)
- Token refreshes
- Account lockouts
- Password changes
- 2FA status changes

## Best Practices
1. Always use HTTPS in production
2. Store sensitive configuration in environment variables
3. Regularly rotate JWT secrets
4. Monitor failed login attempts
5. Keep dependencies up to date
6. Use secure password policies
7. Implement proper CORS policies

## Troubleshooting

### Common Issues
1. **Invalid Token**: Ensure tokens are correctly formatted and not expired
2. **CSRF Token Mismatch**: Verify the CSRF token is included in headers
3. **Rate Limited**: Wait for the rate limit window to reset
4. **Account Locked**: Wait for the lockout period or contact support

## Support
For assistance, please contact support@guildfordprogrammer.com
