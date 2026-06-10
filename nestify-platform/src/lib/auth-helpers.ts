/**
 * Authentication Helper Functions
 * 
 * Utility functions for authentication and authorization:
 * - Getting current session
 * - Checking user roles
 * - Protecting server actions
 * - Role-based access control
 * 
 * Requirements: 6.1-6.7 (Role-based authentication)
 */

import { auth } from "@/lib/auth";
import { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";

/**
 * Get the current authenticated user's session
 * Returns null if not authenticated
 */
export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

/**
 * Require authentication - throws error if not authenticated
 * Use in server actions and API routes
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized - Authentication required");
  }
  return user;
}

/**
 * Require authentication and redirect to login if not authenticated
 * Use in page components
 */
export async function requireAuthWithRedirect() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/role-selection");
  }
  return user;
}

/**
 * Check if user has a specific role
 */
export async function hasRole(role: UserRole): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === role;
}

/**
 * Check if user has any of the specified roles
 */
export async function hasAnyRole(roles: UserRole[]): Promise<boolean> {
  const user = await getCurrentUser();
  return user ? roles.includes(user.role) : false;
}

/**
 * Require specific role - throws error if user doesn't have the role
 */
export async function requireRole(role: UserRole) {
  const user = await requireAuth();
  if (user.role !== role) {
    throw new Error(`Forbidden - ${role} role required`);
  }
  return user;
}

/**
 * Require any of the specified roles
 */
export async function requireAnyRole(roles: UserRole[]) {
  const user = await requireAuth();
  if (!roles.includes(user.role)) {
    throw new Error(
      `Forbidden - One of these roles required: ${roles.join(", ")}`
    );
  }
  return user;
}

/**
 * Check if user is a tenant
 */
export async function isTenant(): Promise<boolean> {
  return hasRole(UserRole.TENANT);
}

/**
 * Check if user is a landlord
 */
export async function isLandlord(): Promise<boolean> {
  return hasRole(UserRole.LANDLORD);
}

/**
 * Check if user is a food vendor
 */
export async function isFoodVendor(): Promise<boolean> {
  return hasRole(UserRole.FOOD_VENDOR);
}

/**
 * Check if user is an admin
 */
export async function isAdmin(): Promise<boolean> {
  return hasRole(UserRole.ADMIN);
}

/**
 * Check if user is a super admin
 */
export async function isSuperAdmin(): Promise<boolean> {
  return hasRole(UserRole.SUPER_ADMIN);
}

/**
 * Check if user is any type of admin (ADMIN or SUPER_ADMIN)
 */
export async function isAnyAdmin(): Promise<boolean> {
  return hasAnyRole([UserRole.ADMIN, UserRole.SUPER_ADMIN]);
}

/**
 * Get role-specific dashboard path
 */
export function getDashboardPath(role: UserRole): string {
  return `/dashboard/${role.toLowerCase()}`;
}

/**
 * Check if email is verified
 */
export async function isEmailVerified(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.emailVerified ?? false;
}

/**
 * Require email verification
 */
export async function requireEmailVerification() {
  const user = await requireAuth();
  if (!user.emailVerified) {
    throw new Error("Email verification required");
  }
  return user;
}
