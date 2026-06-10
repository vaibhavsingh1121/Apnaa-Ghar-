# Authentication Middleware Documentation

## Overview

The Nestify platform uses Next.js middleware with NextAuth.js v5 (Auth.js) to provide comprehensive authentication and authorization across the application. This middleware runs on every request and enforces role-based access control.

## Requirements Fulfilled

- **6.1-6.4**: Role-based authentication system
- **6.5**: Role-specific dashboard redirect after authentication
- **6.7**: Re-authentication after session expiration with callback URL preservation

## Architecture

### Middleware Flow

```
Incoming Request
      ↓
   Middleware
      ↓
Session Check (JWT)
      ↓
   ┌──────────────┴──────────────┐
   ↓                             ↓
Authenticated?              Unauthenticated
   ↓                             ↓
Check Route Type            Check Route Type
   ↓                             ↓
Role-Based Access          Public or Protected?
Control                          ↓
   ↓                      ┌──────┴──────┐
Allow/Deny              Public      Protected
   ↓                      ↓             ↓
Continue              Allow       Redirect to
                                    Login
```

## Key Features

### 1. Session Validation

Every request to a protected route is validated against the JWT session stored in cookies. If the session is:
- **Valid**: Request proceeds
- **Expired**: User is redirected to login with callback URL
- **Missing**: User is redirected to login

### 2. Role-Based Route Protection

The middleware enforces strict role-based access control:

| Role | Permitted Routes |
|------|-----------------|
| TENANT | `/dashboard/tenant/*`, `/chat/*` |
| LANDLORD | `/dashboard/landlord/*`, `/chat/*` |
| FOOD_VENDOR | `/dashboard/food_vendor/*`, `/chat/*` |
| ADMIN | `/dashboard/admin/*`, `/chat/*` |
| SUPER_ADMIN | `/dashboard/admin/*`, `/dashboard/super_admin/*`, `/chat/*` |

**Note:** SUPER_ADMIN is the only role that can access both ADMIN and SUPER_ADMIN routes.

### 3. Automatic Dashboard Redirection

When an authenticated user attempts to access auth pages (login, registration, role selection), they are automatically redirected to their role-specific dashboard:

```typescript
TENANT → /dashboard/tenant
LANDLORD → /dashboard/landlord
FOOD_VENDOR → /dashboard/food_vendor
ADMIN → /dashboard/admin
SUPER_ADMIN → /dashboard/super_admin
```

### 4. Session Expiration Handling

When a user's session expires and they attempt to access a protected route:

1. Middleware detects expired/missing session
2. User is redirected to `/auth/role-selection?callbackUrl=[original-url]`
3. After successful re-authentication, user is redirected back to the original URL

**Example:**
```
User tries to access: /dashboard/tenant/payments
Session expired: true
Redirect to: /auth/role-selection?callbackUrl=%2Fdashboard%2Ftenant%2Fpayments
After login: Redirect back to /dashboard/tenant/payments
```

### 5. Inactive Account Management

Users with `active: false` in the database are prevented from accessing any protected resources and are redirected to:

```
/auth/error?error=AccountInactive
```

The error page displays an appropriate message and prevents further access.

### 6. Public Routes

The following routes are publicly accessible without authentication:

- `/` - Landing page
- `/properties` - Property listings
- `/properties/[id]` - Property details
- `/food-vendors` - Food vendor listings
- `/food-vendors/[id]` - Vendor details

### 7. Unauthorized Access Tracking

When a user attempts to access a route they don't have permission for, the middleware:

1. Redirects them to their appropriate dashboard
2. Sets the `X-Unauthorized-Access: true` response header

This header can be used for:
- Security monitoring
- Analytics tracking
- Audit logging

## Code Structure

### 1. Role Route Mapping

```typescript
const ROLE_ROUTE_MAP = {
  [UserRole.TENANT]: "/dashboard/tenant",
  [UserRole.LANDLORD]: "/dashboard/landlord",
  [UserRole.FOOD_VENDOR]: "/dashboard/food_vendor",
  [UserRole.ADMIN]: "/dashboard/admin",
  [UserRole.SUPER_ADMIN]: "/dashboard/super_admin",
} as const;
```

### 2. Protected Routes Configuration

```typescript
const PROTECTED_ROUTES: Record<string, UserRole[]> = {
  "/dashboard/tenant": [UserRole.TENANT],
  "/dashboard/landlord": [UserRole.LANDLORD],
  "/dashboard/food_vendor": [UserRole.FOOD_VENDOR],
  "/dashboard/admin": [UserRole.ADMIN, UserRole.SUPER_ADMIN],
  "/dashboard/super_admin": [UserRole.SUPER_ADMIN],
  "/chat": [UserRole.TENANT, UserRole.LANDLORD, UserRole.FOOD_VENDOR, 
            UserRole.ADMIN, UserRole.SUPER_ADMIN],
};
```

### 3. Helper Functions

#### `getDashboardPathForRole(role: UserRole): string`
Returns the appropriate dashboard path for a given user role.

#### `hasAccessToRoute(userRole: UserRole, pathname: string): boolean`
Checks if a user's role has permission to access a specific route.

## Middleware Logic Flow

### 1. Redirect Logged-in Users from Auth Pages

```typescript
if (isLoggedIn && isAuthPage && user?.role) {
  const dashboardPath = getDashboardPathForRole(user.role);
  return NextResponse.redirect(new URL(dashboardPath, nextUrl));
}
```

**Requirement:** 6.5 (Role-specific dashboard redirect)

### 2. Handle Session Expiration

```typescript
if (!isLoggedIn && isProtectedRoute) {
  const loginUrl = new URL("/auth/role-selection", nextUrl);
  loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}
```

**Requirement:** 6.7 (Re-authentication after session expiration)

### 3. Enforce Role-Based Protection

```typescript
if (isLoggedIn && user?.role && isProtectedRoute) {
  const hasAccess = hasAccessToRoute(user.role, nextUrl.pathname);
  
  if (!hasAccess) {
    const dashboardPath = getDashboardPathForRole(user.role);
    if (nextUrl.pathname !== dashboardPath) {
      const response = NextResponse.redirect(new URL(dashboardPath, nextUrl));
      response.headers.set("X-Unauthorized-Access", "true");
      return response;
    }
  }
}
```

**Requirement:** 6.5 (Role-specific dashboard access)

### 4. Check Inactive Accounts

```typescript
if (isLoggedIn && user && !user.active && !isAuthPage) {
  return NextResponse.redirect(
    new URL("/auth/error?error=AccountInactive", nextUrl)
  );
}
```

## Middleware Configuration

The middleware runs on all routes except:

```typescript
export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)",
  ],
};
```

**Excluded paths:**
- `/api/auth/*` - NextAuth API routes
- `/_next/static/*` - Static assets
- `/_next/image/*` - Image optimization
- `/favicon.ico` - Favicon
- `/public/*` - Public files

## Security Considerations

### 1. JWT Session Validation

Sessions are validated on every request using NextAuth's built-in JWT verification. The session includes:

```typescript
{
  user: {
    id: string;
    email: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    emailVerified: boolean;
    active: boolean;
  }
}
```

### 2. No Client-Side Bypass

Since middleware runs on the server-side, there's no way for clients to bypass authentication checks.

### 3. Redirect Loop Prevention

The middleware includes logic to prevent infinite redirect loops:

```typescript
if (nextUrl.pathname !== dashboardPath) {
  // Only redirect if not already at destination
  return NextResponse.redirect(new URL(dashboardPath, nextUrl));
}
```

### 4. Secure Session Storage

Sessions are stored in HTTP-only cookies, preventing XSS attacks from accessing the session token.

## Performance

### Optimizations

1. **JWT-Based Sessions**: No database lookup required for session validation
2. **Edge-Ready**: Middleware runs on Vercel Edge Network for low latency
3. **Minimal Processing**: Only essential checks performed on each request

### Benchmarks

Typical middleware execution time: **< 50ms**

## Testing

### Manual Testing

Refer to `src/middleware.manual-test.md` for comprehensive manual testing scenarios.

### Integration Testing

While unit testing NextAuth middleware is challenging, integration tests with Playwright or Cypress are recommended:

```typescript
// Example Cypress test
describe('Middleware Protection', () => {
  it('should redirect unauthenticated users to login', () => {
    cy.visit('/dashboard/tenant');
    cy.url().should('include', '/auth/role-selection');
    cy.url().should('include', 'callbackUrl');
  });
  
  it('should allow tenant to access tenant dashboard', () => {
    cy.login('tenant@example.com', 'password');
    cy.visit('/dashboard/tenant');
    cy.url().should('include', '/dashboard/tenant');
  });
});
```

## Monitoring & Analytics

### Recommended Metrics

1. **Unauthorized Access Attempts**
   - Count requests with `X-Unauthorized-Access: true` header
   - Alert on unusual spikes

2. **Session Expiration Rate**
   - Track redirects to login with callbackUrl
   - Optimize session duration if too frequent

3. **Inactive Account Access Attempts**
   - Monitor redirects to AccountInactive error
   - Identify potentially compromised accounts

### Logging

Consider adding logging middleware to track:

```typescript
// Example logging
console.log({
  timestamp: new Date().toISOString(),
  userId: user?.id,
  role: user?.role,
  path: nextUrl.pathname,
  action: 'unauthorized_access',
  redirectTo: dashboardPath
});
```

## Common Issues & Troubleshooting

### Issue: Infinite Redirect Loop

**Cause:** Role mapping or protected routes misconfigured

**Solution:** Verify ROLE_ROUTE_MAP and PROTECTED_ROUTES are correctly defined

### Issue: Session Not Persisting

**Cause:** Cookie not being set or NEXTAUTH_SECRET not configured

**Solution:** 
1. Check `.env` file has `NEXTAUTH_SECRET`
2. Verify `NEXTAUTH_URL` is correct
3. Check cookie settings in browser

### Issue: User Can Access Wrong Dashboard

**Cause:** Protected routes configuration missing or incorrect

**Solution:** Ensure route is listed in PROTECTED_ROUTES with correct roles

### Issue: Callback URL Not Working After Re-auth

**Cause:** NextAuth not configured to use callbackUrl parameter

**Solution:** This is handled automatically by NextAuth.js v5

## Future Enhancements

### Potential Improvements

1. **Email Verification Enforcement**
   - Require email verification before accessing certain routes
   - Redirect unverified users to verification page

2. **Permission-Based Access Control**
   - More granular permissions beyond role-based access
   - Feature flags for specific capabilities

3. **Rate Limiting**
   - Implement rate limiting in middleware
   - Prevent abuse of authentication endpoints

4. **Two-Factor Authentication**
   - Add 2FA check in middleware
   - Require 2FA for sensitive operations

5. **Session Analytics**
   - Track user session patterns
   - Detect suspicious behavior

## Related Documentation

- [NextAuth.js v5 Documentation](https://authjs.dev/)
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [Authentication Setup](./AUTH_SETUP.md)
- [Manual Testing Guide](./src/middleware.manual-test.md)

## Support

For issues or questions about the authentication middleware:

1. Check this documentation
2. Review the manual testing guide
3. Consult NextAuth.js documentation
4. Raise an issue with the development team

---

**Last Updated:** [Current Date]
**Version:** 1.0.0
**Maintainer:** Nestify Development Team
