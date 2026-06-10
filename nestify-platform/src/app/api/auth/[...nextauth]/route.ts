/**
 * NextAuth.js v5 API Route Handler
 * 
 * This catch-all route handles all NextAuth.js authentication requests:
 * - /api/auth/signin - Sign in (handled by NextAuth)
 * - /api/auth/signout - Sign out (handled by NextAuth)
 * - /api/auth/session - Get current session
 * - /api/auth/providers - Get available providers
 * - /api/auth/csrf - Get CSRF token
 * - /api/auth/callback/* - OAuth callback handlers
 * 
 * Additional custom endpoints (not handled by this route):
 * - /api/auth/login - Custom login with enhanced role validation
 * - /api/auth/logout - Custom logout with security logging
 * - /api/auth/refresh - Session refresh and validation
 * 
 * Authentication Strategy:
 * - JWT-based sessions (stateless)
 * - 30-day session duration
 * - Credential-based authentication with bcrypt password hashing
 * - Role-based authorization callbacks
 * - Email verification support
 * 
 * Security Features:
 * - Failed login attempt tracking
 * - Session expiration handling
 * - Role validation during authentication
 * - Inactive account detection
 * 
 * Performance:
 * - Target: Authentication within 2 seconds (Requirement 6.3)
 * - Session checks are optimized with JWT verification
 * 
 * Requirements: 6.3 (Authentication within 2 seconds), 6.6 (Session management)
 */

import { handlers } from "@/lib/auth";

// Export NextAuth.js handlers for GET and POST requests
export const { GET, POST } = handlers;

/**
 * Runtime configuration
 * Edge runtime is not used due to Prisma dependency
 */
export const runtime = "nodejs";
