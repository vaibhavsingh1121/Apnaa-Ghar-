/**
 * NextAuth.js v5 Middleware
 * 
 * This middleware provides comprehensive authentication and authorization:
 * - Protects routes that require authentication
 * - Redirects unauthenticated users to login with callback URL preservation
 * - Redirects authenticated users away from auth pages to their role-specific dashboard
 * - Implements role-based route protection with granular access control
 * - Handles session expiration gracefully with automatic re-authentication flow
 * - Enforces role-specific access control preventing unauthorized cross-role access
 * - Manages inactive account detection and appropriate error redirects
 * 
 * Requirements: 
 * - 6.5 (Role-specific dashboard redirect)
 * - 6.7 (Re-authentication after session expiration)
 * - 6.1-6.4 (Role-based authentication)
 */

import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";

/**
 * Define role-to-route mappings for access control
 * Maps each user role to their designated dashboard path
 * 
 * Requirement 6.5: Role-specific dashboard redirect after successful authentication
 */
const ROLE_ROUTE_MAP = {
  [UserRole.TENANT]: "/dashboard/tenant",
  [UserRole.LANDLORD]: "/dashboard/landlord",
  [UserRole.FOOD_VENDOR]: "/dashboard/food_vendor",
  [UserRole.ADMIN]: "/dashboard/admin",
  [UserRole.SUPER_ADMIN]: "/dashboard/super_admin",
} as const;

/**
 * Define which roles can access which route prefixes
 * Provides granular access control for protected routes
 * 
 * Note: SUPER_ADMIN can access ADMIN routes but not vice versa
 * Note: All authenticated users can access /chat routes
 * 
 * Requirement 6.5: Role-based route protection
 */
const PROTECTED_ROUTES: Record<string, UserRole[]> = {
  "/dashboard/tenant": [UserRole.TENANT],
  "/dashboard/landlord": [UserRole.LANDLORD],
  "/dashboard/food_vendor": [UserRole.FOOD_VENDOR],
  "/dashboard/admin": [UserRole.ADMIN, UserRole.SUPER_ADMIN], // Super admin can access admin routes
  "/dashboard/super_admin": [UserRole.SUPER_ADMIN],
  "/chat": [
    UserRole.TENANT,
    UserRole.LANDLORD,
    UserRole.FOOD_VENDOR,
    UserRole.ADMIN,
    UserRole.SUPER_ADMIN,
  ], // All authenticated users can chat
};

/**
 * Get the appropriate dashboard path for a user's role
 */
function getDashboardPathForRole(role: UserRole): string {
  return ROLE_ROUTE_MAP[role] || "/";
}

/**
 * Check if user has access to a specific route
 */
function hasAccessToRoute(userRole: UserRole, pathname: string): boolean {
  // Find the most specific matching protected route
  const matchingRoute = Object.keys(PROTECTED_ROUTES).find((route) =>
    pathname.startsWith(route)
  );

  if (!matchingRoute) {
    // Route not in protected routes list - allow by default
    return true;
  }

  // Check if user's role is in the allowed roles for this route
  return PROTECTED_ROUTES[matchingRoute].includes(userRole);
}

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth?.user;
  const user = req.auth?.user;

  // Define route patterns
  const isAuthPage = nextUrl.pathname.startsWith("/auth");
  const isPublicPage =
    nextUrl.pathname === "/" ||
    nextUrl.pathname.startsWith("/properties") ||
    nextUrl.pathname.startsWith("/food-vendors");
  const isProtectedRoute = Object.keys(PROTECTED_ROUTES).some((route) =>
    nextUrl.pathname.startsWith(route)
  );

  // 1. Redirect logged-in users away from auth pages to their role-specific dashboard
  // Requirements: 6.5 (Role-specific dashboard redirect)
  if (isLoggedIn && isAuthPage && user?.role) {
    const dashboardPath = getDashboardPathForRole(user.role);
    return NextResponse.redirect(new URL(dashboardPath, nextUrl));
  }

  // 2. Handle session expiration - redirect unauthenticated users from protected routes to login
  // Requirements: 6.7 (Re-authentication after session expiration)
  if (!isLoggedIn && isProtectedRoute) {
    // Store the intended destination to redirect back after login
    const loginUrl = new URL("/auth/role-selection", nextUrl);
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 3. Enforce role-based route protection
  // Requirements: 6.5 (Role-specific dashboard access)
  if (isLoggedIn && user?.role && isProtectedRoute) {
    const hasAccess = hasAccessToRoute(user.role, nextUrl.pathname);

    if (!hasAccess) {
      // User is logged in but doesn't have permission for this route
      // Redirect to their appropriate dashboard
      const dashboardPath = getDashboardPathForRole(user.role);

      // Check if they're already being redirected to their own dashboard to prevent loops
      if (nextUrl.pathname !== dashboardPath) {
        const response = NextResponse.redirect(new URL(dashboardPath, nextUrl));
        
        // Add a custom header to indicate unauthorized access attempt
        response.headers.set("X-Unauthorized-Access", "true");
        
        return response;
      }
    }
  }

  // 4. Check if user is inactive and redirect to error page
  if (isLoggedIn && user && !user.active && !isAuthPage) {
    return NextResponse.redirect(
      new URL("/auth/error?error=AccountInactive", nextUrl)
    );
  }

  // 5. Allow public pages
  if (isPublicPage) {
    return NextResponse.next();
  }

  // 6. Allow all other requests
  return NextResponse.next();
});

// Configure which routes to run middleware on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (auth API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)",
  ],
};
