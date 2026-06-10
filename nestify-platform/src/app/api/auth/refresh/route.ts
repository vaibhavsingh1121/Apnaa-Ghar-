/**
 * Session Refresh API Route
 * 
 * Provides a session refresh endpoint that:
 * - Validates the current session
 * - Fetches updated user data from database
 * - Returns refreshed session information
 * - Tracks refresh operations for security
 * 
 * Note: NextAuth v5 with JWT strategy automatically handles token refresh.
 * This endpoint is for explicit session validation and data refresh.
 * 
 * Requirements: 6.6 (Session management), 6.3 (Authentication within 2 seconds)
 */

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

/**
 * GET /api/auth/refresh
 * 
 * Refresh session handler with:
 * - Current session validation
 * - Fresh user data from database
 * - Response time tracking
 * - Security event logging for suspicious activity
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Get current authenticated user
    const sessionUser = await getCurrentUser();

    if (!sessionUser) {
      return NextResponse.json(
        {
          error: "Not authenticated",
          message: "No active session found",
          authenticated: false,
        },
        { status: 401 }
      );
    }

    // Fetch fresh user data from database to ensure we have latest information
    const user = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        avatar: true,
        emailVerified: true,
        phoneVerified: true,
        active: true,
        lastLoginAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          error: "User not found",
          message: "User account no longer exists",
          authenticated: false,
        },
        { status: 404 }
      );
    }

    // Check if user account is active
    if (!user.active) {
      // Log security event for inactive account access attempt
      await prisma.securityEvent.create({
        data: {
          eventType: "SUSPICIOUS_ACTIVITY",
          userId: user.id,
          username: user.email,
          ipAddress:
            request.headers.get("x-forwarded-for") ||
            request.headers.get("x-real-ip") ||
            "unknown",
          userAgent: request.headers.get("user-agent") || "unknown",
          details: "Inactive account attempted to refresh session",
        },
      });

      return NextResponse.json(
        {
          error: "Account inactive",
          message: "Your account has been deactivated. Please contact support.",
          authenticated: false,
        },
        { status: 403 }
      );
    }

    // Get the current session for token info
    const session = await auth();

    // Calculate response time
    const responseTime = Date.now() - startTime;

    // Ensure response time is within requirement (2 seconds)
    if (responseTime > 2000) {
      console.warn(
        `Session refresh took ${responseTime}ms, exceeding 2 second requirement`
      );
    }

    // Return refreshed session data
    return NextResponse.json(
      {
        success: true,
        authenticated: true,
        session: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            firstName: user.firstName,
            lastName: user.lastName,
            avatar: user.avatar,
            emailVerified: user.emailVerified,
            phoneVerified: user.phoneVerified,
            active: user.active,
          },
          expires: session?.expires,
        },
        dashboardUrl: `/dashboard/${user.role.toLowerCase()}`,
        responseTime,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Session refresh error:", error);

    const responseTime = Date.now() - startTime;

    return NextResponse.json(
      {
        error: "Internal server error",
        message:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred during session refresh",
        authenticated: false,
        responseTime,
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/auth/refresh
 * 
 * Alternative refresh handler for POST requests
 */
export async function POST(request: NextRequest) {
  return GET(request);
}
