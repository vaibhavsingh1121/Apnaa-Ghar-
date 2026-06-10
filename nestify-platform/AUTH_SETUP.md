# NextAuth.js v5 Authentication Setup

This document describes the authentication configuration for the Nestify Platform.

## Overview

The Nestify platform uses **NextAuth.js v5 (Auth.js)** with a **JWT-based session strategy** for stateless authentication. The system supports 5 distinct user roles with role-based access control.

## User Roles

The platform supports the following roles (defined in Prisma schema):

1. **TENANT** - Users seeking rental housing and food subscriptions
2. **LANDLORD** - Property owners managing rental listings
3. **FOOD_VENDOR** - Meal service providers offering subscription plans
4. **ADMIN** - Platform moderators handling verification and complaints
5. **SUPER_ADMIN** - Platform administrators with full system access

## Configuration Files

### 1. `/src/lib/auth.ts`

Main authentication configuration file containing:

- **JWT Strategy**: Stateless authentication with 30-day session duration
- **Credential Provider**: Email/password authentication
- **Custom Callbacks**:
  - `jwt()` - Adds user role and profile data to JWT token
  - `session()` - Exposes user data in session object
  - `authorized()` - Controls route access in middleware
- **Type Extensions**: Custom TypeScript types for session and JWT

### 2. `/src/app/api/auth/[...nextauth]/route.ts`

NextAuth.js API route handler that processes:
- Sign in requests (`/api/auth/signin`)
- Sign out requests (`/api/auth/signout`)
- Session retrieval (`/api/auth/session`)
- CSRF token generation (`/api/auth/csrf`)

### 3. `/src/middleware.ts`

Edge middleware that:
- Protects authenticated routes (dashboard pages)
- Redirects unauthenticated users to login
- Redirects authenticated users to their role-specific dashboard
- Allows public pages (landing, property listings, etc.)

### 4. `/src/lib/auth-helpers.ts`

Utility functions for authentication in server components and actions:

```typescript
// Get current user
const user = await getCurrentUser();

// Require authentication (throws error if not logged in)
const user = await requireAuth();

// Require authentication with redirect
const user = await requireAuthWithRedirect();

// Check roles
const isTenant = await hasRole(UserRole.TENANT);
const isStaff = await hasAnyRole([UserRole.ADMIN, UserRole.SUPER_ADMIN]);

// Require specific role (throws error if unauthorized)
const admin = await requireRole(UserRole.ADMIN);

// Get dashboard path for role
const dashboardPath = getDashboardPath(UserRole.TENANT); // "/dashboard/tenant"
```

## Authentication Flow

### Sign In Process

1. User visits `/auth/role-selection` and selects their role
2. User is redirected to role-specific login page (e.g., `/auth/tenant/login`)
3. User enters email and password
4. Credentials are sent to `/api/auth/signin` via `signIn()` function
5. NextAuth validates credentials:
   - Checks if user exists
   - Verifies account is active
   - Validates password with bcrypt
   - Checks role matches (if specified)
6. On success:
   - Updates `lastLoginAt` timestamp
   - Creates JWT token with user data
   - Redirects to role-specific dashboard
7. On failure:
   - Returns error message
   - User remains on login page

### Session Management

- **Strategy**: JWT (stateless)
- **Duration**: 30 days
- **Storage**: HTTP-only cookie
- **Refresh**: Automatic on page navigation

### Authorization Checks

```typescript
// In Server Components
import { requireAuth, requireRole } from "@/lib/auth-helpers";
import { UserRole } from "@prisma/client";

export default async function TenantDashboard() {
  // Ensure user is authenticated and is a tenant
  const user = await requireRole(UserRole.TENANT);
  
  return <div>Welcome, {user.firstName}!</div>;
}
```

```typescript
// In Server Actions
"use server";

import { requireRole } from "@/lib/auth-helpers";
import { UserRole } from "@prisma/client";

export async function createProperty(data: FormData) {
  // Only landlords can create properties
  const user = await requireRole(UserRole.LANDLORD);
  
  // Process property creation...
}
```

```typescript
// In API Routes
import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const session = await auth();
  
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  
  // Process request...
}
```

## Environment Variables

Required environment variables (already configured in `.env`):

```env
# NextAuth Configuration
NEXTAUTH_SECRET="development-secret-key-change-in-production-min-32-chars"
NEXTAUTH_URL="http://localhost:3000"

# Database URL (for Prisma)
DATABASE_URL="postgresql://..."
```

### Production Notes

- Generate a secure `NEXTAUTH_SECRET` (min 32 characters):
  ```bash
  openssl rand -base64 32
  ```
- Update `NEXTAUTH_URL` to production domain

## Session Object Structure

After authentication, the session object contains:

```typescript
{
  user: {
    id: string;              // User UUID
    email: string;           // User email
    role: UserRole;          // TENANT | LANDLORD | FOOD_VENDOR | ADMIN | SUPER_ADMIN
    firstName: string;       // User first name
    lastName: string;        // User last name
    avatar?: string | null;  // Avatar URL
    emailVerified: boolean;  // Email verification status
    active: boolean;         // Account active status
  };
  expires: string;           // Session expiration timestamp
}
```

## Client-Side Usage

For client components, use the `useSession` hook:

```typescript
"use client";

import { useSession } from "next-auth/react";

export function UserProfile() {
  const { data: session, status } = useSession();
  
  if (status === "loading") {
    return <div>Loading...</div>;
  }
  
  if (status === "unauthenticated") {
    return <div>Please sign in</div>;
  }
  
  return (
    <div>
      <p>Welcome, {session.user.firstName}!</p>
      <p>Role: {session.user.role}</p>
    </div>
  );
}
```

## Protected Route Patterns

### Middleware Protection

Routes are protected by middleware configuration in `middleware.ts`:

```typescript
// Protected by middleware
/dashboard/*        → Requires authentication
/auth/*             → Only accessible when NOT authenticated

// Public routes
/                   → Landing page
/properties/*       → Property listings
/food-vendors/*     → Food vendor listings
```

### Component-Level Protection

```typescript
// Server Component
import { requireAuthWithRedirect } from "@/lib/auth-helpers";

export default async function DashboardPage() {
  // Redirect to login if not authenticated
  const user = await requireAuthWithRedirect();
  
  return <DashboardContent user={user} />;
}
```

## Role-Based Redirects

After successful login, users are redirected based on their role:

- **TENANT** → `/dashboard/tenant`
- **LANDLORD** → `/dashboard/landlord`
- **FOOD_VENDOR** → `/dashboard/food_vendor`
- **ADMIN** → `/dashboard/admin`
- **SUPER_ADMIN** → `/dashboard/super_admin`

## Security Features

1. **Password Hashing**: bcryptjs with salt rounds
2. **JWT Tokens**: Signed with NEXTAUTH_SECRET
3. **HTTP-Only Cookies**: Prevents XSS attacks
4. **CSRF Protection**: Built-in CSRF token validation
5. **Session Expiration**: 30-day automatic expiry
6. **Active Account Check**: Inactive accounts cannot sign in
7. **Role Validation**: Ensures user role matches login attempt
8. **Last Login Tracking**: Updates timestamp on each login

## Testing Authentication

### Test Users

The database is seeded with test users (password: `password123`):

```typescript
// Tenant
tenant@test.com / password123

// Landlord
landlord@test.com / password123

// Food Vendor
vendor@test.com / password123

// Admin
admin@test.com / password123

// Super Admin
superadmin@test.com / password123
```

### Testing Sign In

```typescript
import { signIn } from "next-auth/react";

// Client-side sign in
await signIn("credentials", {
  email: "tenant@test.com",
  password: "password123",
  role: "TENANT",
  redirect: true,
  callbackUrl: "/dashboard/tenant",
});
```

## Next Steps

After completing this task, the following authentication features can be built:

1. **Task 9.2**: Create authentication API routes
2. **Task 9.3**: Implement password hashing utilities (bcrypt already installed)
3. **Task 9.4**: Create authentication middleware for additional protection
4. **Task 10**: Build user registration flows
5. **Task 11**: Implement email verification
6. **Task 12**: Add password reset functionality
7. **Task 13**: Create authentication UI components

## Requirements Mapping

This implementation satisfies the following requirements:

- **6.1**: Role selection display (pages to be built in Task 13)
- **6.2**: Role-specific login pages (pages to be built in Task 13)
- **6.3**: Authentication within 2 seconds (JWT strategy is fast)
- **6.4**: Error display on failed login (error handling in authorize callback)
- **6.5**: Role-specific dashboard redirect (middleware + callbacks)
- **6.6**: Session management (JWT with 30-day expiry)
- **6.7**: Re-authentication after expiration (automatic via NextAuth)

## Troubleshooting

### Common Issues

**Issue**: "Invalid email or password" error
- **Solution**: Verify user exists in database, check password is hashed correctly

**Issue**: Redirect loop after login
- **Solution**: Check middleware configuration, ensure dashboard routes exist

**Issue**: Session not persisting
- **Solution**: Verify NEXTAUTH_SECRET is set, check cookie settings

**Issue**: Type errors with session
- **Solution**: Restart TypeScript server to pick up type extensions

## References

- [NextAuth.js v5 Documentation](https://authjs.dev/)
- [NextAuth.js Credentials Provider](https://authjs.dev/getting-started/providers/credentials)
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
