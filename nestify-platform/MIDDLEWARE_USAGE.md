# Middleware Usage Examples

This document provides practical examples of how the authentication middleware works in different scenarios.

## Table of Contents

1. [Basic Authentication Flow](#basic-authentication-flow)
2. [Role-Based Access Examples](#role-based-access-examples)
3. [Session Expiration Scenarios](#session-expiration-scenarios)
4. [Adding New Protected Routes](#adding-new-protected-routes)
5. [Custom Route Protection](#custom-route-protection)
6. [Error Handling](#error-handling)

---

## Basic Authentication Flow

### Example 1: Public User Browsing Properties

**Scenario:** A visitor (not logged in) wants to browse properties

```
Request: GET /properties
↓
Middleware Check:
  - isLoggedIn: false
  - isPublicPage: true
↓
Result: Allow access (NextResponse.next())
Response: 200 OK - Property listing page
```

### Example 2: Tenant Logging In

**Scenario:** A tenant user completes login

```
Request: POST /api/auth/callback/credentials
↓
NextAuth creates session with role: TENANT
↓
Request: GET /auth/login
↓
Middleware Check:
  - isLoggedIn: true
  - isAuthPage: true
  - user.role: TENANT
↓
Result: Redirect to /dashboard/tenant
Response: 302 Redirect → /dashboard/tenant
```

---

## Role-Based Access Examples

### Example 3: Tenant Accessing Own Dashboard

**Scenario:** Logged-in tenant tries to access tenant dashboard

```
Request: GET /dashboard/tenant
↓
Middleware Check:
  - isLoggedIn: true
  - isProtectedRoute: true
  - user.role: TENANT
  - hasAccessToRoute("/dashboard/tenant", TENANT): true
↓
Result: Allow access
Response: 200 OK - Tenant dashboard
```

### Example 4: Tenant Trying to Access Landlord Dashboard

**Scenario:** Logged-in tenant tries to access landlord dashboard (unauthorized)

```
Request: GET /dashboard/landlord
↓
Middleware Check:
  - isLoggedIn: true
  - isProtectedRoute: true
  - user.role: TENANT
  - hasAccessToRoute("/dashboard/landlord", TENANT): false
↓
Result: Redirect to /dashboard/tenant
Response: 302 Redirect → /dashboard/tenant
Headers: X-Unauthorized-Access: true
```

### Example 5: Super Admin Accessing Admin Routes

**Scenario:** Super admin tries to access admin dashboard (allowed)

```
Request: GET /dashboard/admin
↓
Middleware Check:
  - isLoggedIn: true
  - isProtectedRoute: true
  - user.role: SUPER_ADMIN
  - hasAccessToRoute("/dashboard/admin", SUPER_ADMIN): true
    (PROTECTED_ROUTES["/dashboard/admin"] includes SUPER_ADMIN)
↓
Result: Allow access
Response: 200 OK - Admin dashboard
```

### Example 6: Admin Trying to Access Super Admin Routes

**Scenario:** Regular admin tries to access super admin dashboard (unauthorized)

```
Request: GET /dashboard/super_admin
↓
Middleware Check:
  - isLoggedIn: true
  - isProtectedRoute: true
  - user.role: ADMIN
  - hasAccessToRoute("/dashboard/super_admin", ADMIN): false
↓
Result: Redirect to /dashboard/admin
Response: 302 Redirect → /dashboard/admin
Headers: X-Unauthorized-Access: true
```

---

## Session Expiration Scenarios

### Example 7: Expired Session on Protected Route

**Scenario:** User's session expires while viewing tenant dashboard

```
Request: GET /dashboard/tenant/payments
↓
Middleware Check:
  - isLoggedIn: false (session expired)
  - isProtectedRoute: true
↓
Result: Redirect to login with callback URL
Response: 302 Redirect → /auth/role-selection?callbackUrl=%2Fdashboard%2Ftenant%2Fpayments
```

### Example 8: Re-authentication and Return

**Scenario:** User re-authenticates and should be returned to original page

```
Step 1: User redirected to login
URL: /auth/role-selection?callbackUrl=%2Fdashboard%2Ftenant%2Fpayments

Step 2: User logs in successfully
NextAuth reads callbackUrl from query parameters

Step 3: NextAuth redirects to callbackUrl
Request: GET /dashboard/tenant/payments
↓
Middleware Check:
  - isLoggedIn: true
  - user.role: TENANT
  - hasAccessToRoute: true
↓
Result: Allow access
Response: 200 OK - Original page restored
```

---

## Adding New Protected Routes

### Example 9: Adding a New Roommate Finder Route

**Scenario:** You want to add a new feature accessible only to tenants

**Step 1:** Add route to PROTECTED_ROUTES in middleware.ts

```typescript
const PROTECTED_ROUTES: Record<string, UserRole[]> = {
  // ... existing routes
  "/roommate-finder": [UserRole.TENANT],  // Only tenants can access
};
```

**Step 2:** Test the protection

```
Request: GET /roommate-finder
↓
If logged in as TENANT:
  - hasAccessToRoute("/roommate-finder", TENANT): true
  - Result: Allow access

If logged in as LANDLORD:
  - hasAccessToRoute("/roommate-finder", LANDLORD): false
  - Result: Redirect to /dashboard/landlord
```

### Example 10: Multi-Role Route Access

**Scenario:** A feature that both tenants and landlords can access

```typescript
const PROTECTED_ROUTES: Record<string, UserRole[]> = {
  // ... existing routes
  "/marketplace": [UserRole.TENANT, UserRole.LANDLORD],
};
```

**Test:**

```
Request: GET /marketplace

If logged in as TENANT or LANDLORD:
  - hasAccessToRoute("/marketplace", TENANT): true
  - hasAccessToRoute("/marketplace", LANDLORD): true
  - Result: Allow access

If logged in as FOOD_VENDOR:
  - hasAccessToRoute("/marketplace", FOOD_VENDOR): false
  - Result: Redirect to /dashboard/food_vendor
```

---

## Custom Route Protection

### Example 11: Nested Route Protection

**Scenario:** Protecting nested routes under a dashboard

```
All routes under /dashboard/landlord/* are automatically protected

/dashboard/landlord
/dashboard/landlord/properties
/dashboard/landlord/properties/edit/123
/dashboard/landlord/tenants
/dashboard/landlord/financials/report

All use the same rule:
  PROTECTED_ROUTES["/dashboard/landlord"] = [UserRole.LANDLORD]
```

**How it works:**

```typescript
function hasAccessToRoute(userRole: UserRole, pathname: string): boolean {
  // pathname.startsWith(route) matches nested routes
  const matchingRoute = Object.keys(PROTECTED_ROUTES).find((route) =>
    pathname.startsWith(route)
  );
  // ...
}
```

### Example 12: Chat Access for All Authenticated Users

**Scenario:** Chat should be accessible to all logged-in users

```typescript
const PROTECTED_ROUTES: Record<string, UserRole[]> = {
  "/chat": [
    UserRole.TENANT,
    UserRole.LANDLORD,
    UserRole.FOOD_VENDOR,
    UserRole.ADMIN,
    UserRole.SUPER_ADMIN,
  ],
};
```

**Test any role:**

```
Request: GET /chat/conversation-123
↓
If logged in (any role):
  - hasAccessToRoute("/chat", ANY_ROLE): true
  - Result: Allow access

If not logged in:
  - isLoggedIn: false
  - Result: Redirect to /auth/role-selection?callbackUrl=%2Fchat%2Fconversation-123
```

---

## Error Handling

### Example 13: Inactive Account Access

**Scenario:** User account has been deactivated

```
Request: GET /dashboard/tenant
↓
Middleware Check:
  - isLoggedIn: true
  - user.active: false
  - isAuthPage: false
↓
Result: Redirect to error page
Response: 302 Redirect → /auth/error?error=AccountInactive
```

**Error page handles display:**

```typescript
// pages/auth/error.tsx
const errorParam = searchParams.get('error');

if (errorParam === 'AccountInactive') {
  return (
    <div>
      <h1>Account Inactive</h1>
      <p>Your account has been deactivated. Please contact support.</p>
    </div>
  );
}
```

### Example 14: Preventing Infinite Redirect Loop

**Scenario:** Inactive user on error page shouldn't be redirected again

```
Request: GET /auth/error?error=AccountInactive
↓
Middleware Check:
  - isLoggedIn: true
  - user.active: false
  - isAuthPage: true  ← Important!
↓
Result: Allow access (prevent loop)
Response: 200 OK - Error page displayed
```

---

## Advanced Scenarios

### Example 15: Custom Authorization Header Tracking

**Scenario:** Monitoring unauthorized access attempts

```typescript
// In middleware.ts
if (!hasAccess) {
  const response = NextResponse.redirect(new URL(dashboardPath, nextUrl));
  response.headers.set("X-Unauthorized-Access", "true");
  return response;
}
```

**Usage in analytics:**

```typescript
// In middleware or separate monitoring middleware
export function middleware(request: NextRequest) {
  // ... auth middleware runs first
  
  const response = NextResponse.next();
  
  if (response.headers.get("X-Unauthorized-Access") === "true") {
    // Log to analytics
    analytics.track({
      event: "unauthorized_access_attempt",
      userId: request.auth?.user?.id,
      attemptedPath: request.nextUrl.pathname,
      userRole: request.auth?.user?.role,
      timestamp: new Date().toISOString(),
    });
  }
  
  return response;
}
```

### Example 16: Role Hierarchy Implementation

**Scenario:** Super admin inherits admin permissions

```typescript
// Current implementation
const PROTECTED_ROUTES: Record<string, UserRole[]> = {
  "/dashboard/admin": [UserRole.ADMIN, UserRole.SUPER_ADMIN],
};

// This means:
// - ADMIN can access /dashboard/admin
// - SUPER_ADMIN can access /dashboard/admin (inherited)
// - SUPER_ADMIN can access /dashboard/super_admin (own)
// - ADMIN cannot access /dashboard/super_admin
```

**Alternative approach with role hierarchy helper:**

```typescript
function getRoleHierarchy(role: UserRole): UserRole[] {
  const hierarchy: Record<UserRole, UserRole[]> = {
    [UserRole.SUPER_ADMIN]: [UserRole.SUPER_ADMIN, UserRole.ADMIN],
    [UserRole.ADMIN]: [UserRole.ADMIN],
    [UserRole.TENANT]: [UserRole.TENANT],
    [UserRole.LANDLORD]: [UserRole.LANDLORD],
    [UserRole.FOOD_VENDOR]: [UserRole.FOOD_VENDOR],
  };
  
  return hierarchy[role];
}

function hasAccessToRoute(userRole: UserRole, pathname: string): boolean {
  const matchingRoute = Object.keys(PROTECTED_ROUTES).find((route) =>
    pathname.startsWith(route)
  );

  if (!matchingRoute) return true;

  const userRoles = getRoleHierarchy(userRole);
  const allowedRoles = PROTECTED_ROUTES[matchingRoute];
  
  return userRoles.some(role => allowedRoles.includes(role));
}
```

---

## Debugging Tips

### Viewing Middleware Execution in Development

Add console logs temporarily:

```typescript
export default auth((req) => {
  if (process.env.NODE_ENV === 'development') {
    console.log('🔒 Middleware:', {
      path: req.nextUrl.pathname,
      isLoggedIn: !!req.auth?.user,
      role: req.auth?.user?.role,
      action: 'processing'
    });
  }
  
  // ... middleware logic
});
```

### Testing Specific Routes

Use curl or Postman to test:

```bash
# Test without authentication
curl -i http://localhost:3000/dashboard/tenant
# Should get 302 redirect to login

# Test with session cookie
curl -i -H "Cookie: next-auth.session-token=YOUR_TOKEN" \
  http://localhost:3000/dashboard/tenant
# Should get 200 OK
```

### Inspecting Response Headers

Check for authorization headers:

```bash
curl -i http://localhost:3000/dashboard/admin
# Look for X-Unauthorized-Access header in response
```

---

## Common Patterns

### Pattern 1: Admin-Only Feature

```typescript
// Add route
const PROTECTED_ROUTES: Record<string, UserRole[]> = {
  "/admin/reports": [UserRole.ADMIN, UserRole.SUPER_ADMIN],
};
```

### Pattern 2: Public API with Private Endpoints

```typescript
// Public API
"/api/public/*" → No protection needed (not in PROTECTED_ROUTES)

// Private API (requires auth)
const PROTECTED_ROUTES: Record<string, UserRole[]> = {
  "/api/private": [UserRole.TENANT, UserRole.LANDLORD, UserRole.FOOD_VENDOR],
};
```

### Pattern 3: Conditional Feature Access

```typescript
// Some features available to multiple roles
const PROTECTED_ROUTES: Record<string, UserRole[]> = {
  "/analytics": [UserRole.LANDLORD, UserRole.FOOD_VENDOR, UserRole.ADMIN],
  "/reports": [UserRole.LANDLORD, UserRole.ADMIN, UserRole.SUPER_ADMIN],
};
```

---

## Integration with Components

### Client Component Protection

Even though middleware handles server-side protection, add client-side checks for UX:

```typescript
// components/ProtectedButton.tsx
import { useSession } from "next-auth/react";
import { UserRole } from "@prisma/client";

export function AdminOnlyButton() {
  const { data: session } = useSession();
  
  // Don't render if not admin
  if (session?.user?.role !== UserRole.ADMIN && 
      session?.user?.role !== UserRole.SUPER_ADMIN) {
    return null;
  }
  
  return <button>Admin Action</button>;
}
```

### Server Component Protection

```typescript
// app/dashboard/admin/page.tsx
import { requireRole } from "@/lib/auth-helpers";
import { UserRole } from "@prisma/client";

export default async function AdminDashboard() {
  // Double-check on server (middleware already did this)
  await requireRole(UserRole.ADMIN);
  
  return <div>Admin Dashboard</div>;
}
```

---

## Summary

The middleware provides:

✅ **Automatic authentication** for all routes
✅ **Role-based access control** with flexible configuration
✅ **Session expiration handling** with callback URLs
✅ **Inactive account management**
✅ **Unauthorized access tracking**
✅ **Redirect loop prevention**

For more details, refer to:
- [MIDDLEWARE_README.md](./MIDDLEWARE_README.md) - Comprehensive documentation
- [src/middleware.manual-test.md](./src/middleware.manual-test.md) - Testing guide
- [src/middleware.ts](./src/middleware.ts) - Source code
