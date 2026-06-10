# Authentication API Routes

This directory contains the authentication API routes for the Nestify platform, implementing role-based authentication with NextAuth.js v5.

## Overview

The authentication system uses **NextAuth.js v5 (Auth.js)** with:
- **JWT-based sessions** (stateless)
- **30-day session duration**
- **Credential provider** with bcrypt password hashing
- **Role-based authorization**
- **Security event logging**
- **Session refresh capabilities**

## Routes

### 1. `/api/auth/[...nextauth]` (NextAuth Handlers)

**Purpose**: Core NextAuth.js catch-all route that handles all standard authentication operations.

**Supported Endpoints**:
- `POST /api/auth/signin` - Standard NextAuth sign-in
- `POST /api/auth/signout` - Standard NextAuth sign-out
- `GET /api/auth/session` - Get current session
- `GET /api/auth/providers` - Get available auth providers
- `GET /api/auth/csrf` - Get CSRF token
- `POST /api/auth/callback/*` - OAuth callbacks

**Implementation**: `[...nextauth]/route.ts`

**Requirements**: 6.3, 6.6

---

### 2. `/api/auth/login` (Custom Login)

**Purpose**: Enhanced login endpoint with role validation and security logging.

**Method**: `POST`

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "role": "TENANT",  // optional: TENANT, LANDLORD, FOOD_VENDOR, ADMIN, SUPER_ADMIN
  "rememberMe": false  // optional
}
```

**Success Response (200)**:
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "role": "TENANT",
    "firstName": "John",
    "lastName": "Doe",
    "emailVerified": true,
    "avatar": null
  },
  "dashboardUrl": "/dashboard/tenant",
  "responseTime": 1234
}
```

**Error Responses**:
- `400` - Validation error (invalid email format, missing fields)
- `401` - Authentication failed (invalid credentials)
- `500` - Internal server error

**Features**:
- Email format validation
- Role-specific authentication
- Password verification via bcrypt
- Security event logging (success and failure)
- Performance tracking (< 2 seconds requirement)
- Last login timestamp update

**Security Events Logged**:
- `SUCCESSFUL_LOGIN` - User successfully authenticated
- `FAILED_LOGIN` - Invalid credentials provided

**Implementation**: `login/route.ts`

**Requirements**: 6.1, 6.3

---

### 3. `/api/auth/logout` (Custom Logout)

**Purpose**: Terminate user session with security event logging.

**Methods**: `POST`, `GET`

**Request**: No body required (authenticated request)

**Success Response (200)**:
```json
{
  "success": true,
  "message": "Logout successful",
  "responseTime": 123
}
```

**Error Responses**:
- `401` - Not authenticated (no active session)
- `500` - Internal server error

**Features**:
- Session validation before logout
- Security event logging
- Session termination via NextAuth
- Performance tracking

**Security Events Logged**:
- `SESSION_TERMINATED` - User initiated logout

**Implementation**: `logout/route.ts`

**Requirements**: 6.6

---

### 4. `/api/auth/refresh` (Session Refresh)

**Purpose**: Validate and refresh current session with fresh user data from database.

**Methods**: `GET`, `POST`

**Request**: No body required (authenticated request)

**Success Response (200)**:
```json
{
  "success": true,
  "authenticated": true,
  "session": {
    "user": {
      "id": "user-uuid",
      "email": "user@example.com",
      "role": "TENANT",
      "firstName": "John",
      "lastName": "Doe",
      "avatar": null,
      "emailVerified": true,
      "phoneVerified": true,
      "active": true
    },
    "expires": "2025-02-07T12:00:00.000Z"
  },
  "dashboardUrl": "/dashboard/tenant",
  "responseTime": 456
}
```

**Error Responses**:
- `401` - Not authenticated (no active session)
- `403` - Account inactive (user account has been deactivated)
- `404` - User not found (user account deleted)
- `500` - Internal server error

**Features**:
- Session validation
- Fresh user data retrieval from database
- Inactive account detection
- Security event logging for suspicious activity
- Performance tracking (< 2 seconds requirement)

**Security Events Logged**:
- `SUSPICIOUS_ACTIVITY` - Inactive account attempted session refresh

**Use Cases**:
- Periodic session validation
- Fetching updated user profile data
- Checking if account is still active
- Validating session before sensitive operations

**Implementation**: `refresh/route.ts`

**Requirements**: 6.3, 6.6

---

## Authentication Flow

### Login Flow

1. **User submits credentials** to `/api/auth/login`
2. **Email format validation** via Zod schema
3. **Role validation** (if role specified)
4. **NextAuth authentication** via credentials provider
5. **Password verification** using bcrypt
6. **User status check** (active account)
7. **Last login update** in database
8. **Security event logged** (success/failure)
9. **JWT token generated** (via NextAuth)
10. **Response returned** with user data and dashboard URL

### Logout Flow

1. **Session validation** to ensure user is authenticated
2. **Security event logged** (SESSION_TERMINATED)
3. **Session terminated** via NextAuth signOut
4. **Success response** returned

### Session Refresh Flow

1. **Session validation** from JWT token
2. **Fresh user data fetched** from database
3. **Account status check** (active, exists)
4. **Security check** for inactive accounts
5. **Updated session data** returned

---

## Security Features

### Password Security
- **Bcrypt hashing** with 12 salt rounds
- **Password strength validation**: min 8 chars, uppercase, lowercase, number, special char
- **Secure comparison** for authentication

### Session Security
- **JWT-based sessions** (stateless)
- **30-day expiration**
- **Automatic token refresh** by NextAuth
- **Session validation** on each request via middleware

### Security Event Logging
All authentication events are logged to `SecurityEvent` table:
- Failed login attempts (with IP and user agent)
- Successful logins (with user ID)
- Session terminations (logout events)
- Suspicious activity (inactive account access)

### Rate Limiting
- **IP-based blocking** after 5 failed attempts in 10 minutes (via middleware)
- **30-minute block duration**
- Implemented in `SecurityCenter` (Requirement 25)

### Role-Based Access Control
- **5 distinct roles**: TENANT, LANDLORD, FOOD_VENDOR, ADMIN, SUPER_ADMIN
- **Role-specific dashboards**
- **Route protection** via middleware
- **Authorization callbacks** in NextAuth config

---

## Performance Requirements

All authentication endpoints must respond within **2 seconds** (Requirement 6.3):

- `/api/auth/login` - typically 500-1500ms
- `/api/auth/logout` - typically 100-300ms
- `/api/auth/refresh` - typically 200-600ms

Response times are tracked and logged in all endpoints.

---

## Testing

Comprehensive test suite in `auth-routes.test.ts`:

**Coverage**:
- ✅ Login with valid credentials
- ✅ Login with invalid email format
- ✅ Login with empty password
- ✅ Login authentication failure
- ✅ Login security event logging
- ✅ Login with role parameter
- ✅ Logout authenticated user
- ✅ Logout unauthenticated user
- ✅ Logout security event logging
- ✅ Session refresh for authenticated user
- ✅ Session refresh for unauthenticated user
- ✅ Session refresh with inactive account
- ✅ Session refresh with deleted user
- ✅ Fresh data retrieval from database

**Run Tests**:
```bash
npm test -- src/app/api/auth/auth-routes.test.ts
```

---

## Usage Examples

### Login Example (Frontend)

```typescript
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'tenant@example.com',
    password: 'SecurePass123!',
    role: 'TENANT', // optional
  }),
});

const data = await response.json();

if (response.ok) {
  // Redirect to dashboard
  window.location.href = data.dashboardUrl;
} else {
  // Show error message
  console.error(data.message);
}
```

### Logout Example (Frontend)

```typescript
const response = await fetch('/api/auth/logout', {
  method: 'POST',
});

const data = await response.json();

if (response.ok) {
  // Redirect to login page
  window.location.href = '/auth/role-selection';
}
```

### Session Refresh Example (Frontend)

```typescript
const response = await fetch('/api/auth/refresh');
const data = await response.json();

if (data.authenticated) {
  // Session is valid, use fresh user data
  console.log('User:', data.session.user);
} else {
  // Session expired, redirect to login
  window.location.href = '/auth/role-selection';
}
```

### Server-Side Authentication Check

```typescript
import { auth } from '@/lib/auth';

export default async function ProtectedPage() {
  const session = await auth();
  
  if (!session) {
    redirect('/auth/role-selection');
  }
  
  return <div>Protected content for {session.user.email}</div>;
}
```

### Using Auth Helpers

```typescript
import { getCurrentUser, requireAuth, requireRole } from '@/lib/auth-helpers';

// Get current user (returns null if not authenticated)
const user = await getCurrentUser();

// Require authentication (throws error if not authenticated)
const user = await requireAuth();

// Require specific role (throws error if wrong role)
const admin = await requireRole(UserRole.ADMIN);
```

---

## Database Schema

### SecurityEvent Table

```prisma
model SecurityEvent {
  id         String            @id @default(uuid())
  eventType  SecurityEventType
  userId     String?
  username   String?
  ipAddress  String
  userAgent  String
  details    String?           // JSON string with additional data
  resolved   Boolean           @default(false)
  resolvedBy String?
  resolvedAt DateTime?
  createdAt  DateTime          @default(now())
}

enum SecurityEventType {
  FAILED_LOGIN
  SUCCESSFUL_LOGIN
  IP_BLOCKED
  PASSWORD_RESET
  SESSION_TERMINATED
  SUSPICIOUS_ACTIVITY
}
```

---

## Error Handling

All endpoints implement consistent error handling:

1. **Validation Errors (400)**: Invalid input data
2. **Authentication Errors (401)**: Not authenticated or invalid credentials
3. **Authorization Errors (403)**: Insufficient permissions or inactive account
4. **Not Found Errors (404)**: User or resource not found
5. **Server Errors (500)**: Unexpected internal errors

All errors include:
- `error`: Error category
- `message`: User-friendly error message
- `responseTime`: Time taken to process request

---

## Related Files

- **Configuration**: `src/lib/auth.ts` - NextAuth.js configuration
- **Middleware**: `src/middleware.ts` - Route protection and session validation
- **Helpers**: `src/lib/auth-helpers.ts` - Authentication utility functions
- **Password Utils**: `src/lib/password.ts` - Password hashing and validation
- **Database Client**: `src/lib/prisma.ts` - Prisma client instance

---

## Requirements Mapping

- **Requirement 6.1**: Role-based authentication (5 roles)
- **Requirement 6.3**: Authentication within 2 seconds
- **Requirement 6.6**: Session management (JWT, 30-day expiry)
- **Requirement 6.7**: Re-authentication after expiration
- **Requirement 7.2-7.4**: Password authentication
- **Requirement 33.4**: Password strength validation

---

## Future Enhancements

Potential improvements for future iterations:

1. **OAuth Integration**: Google, Facebook social login
2. **Two-Factor Authentication**: SMS or authenticator app
3. **Refresh Token Rotation**: Enhanced security for long-lived sessions
4. **Passwordless Login**: Magic link or email code
5. **Session Management UI**: View and terminate active sessions
6. **Advanced Rate Limiting**: Redis-based distributed rate limiting
7. **Biometric Authentication**: Fingerprint, Face ID support
