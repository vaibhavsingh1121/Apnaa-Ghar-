/**
 * Custom Logout API Route
 * 
 * Provides a custom logout endpoint that:
 * - Logs the logout action for security tracking
 * - Terminates the user session via NextAuth
 * - Provides response time tracking
 * 
 * Requirements: 6.6 (Session management)
 */

import { NextRequest, NextResponse } from "next/server";
import { signOut } from "@/lib/auth";
import { getCurrentUser } from "@/lib/auth-helpers";
import prisma from "@/lib/prisma";

/**
 * POST /api/auth/logout
 * 
 * Custom logout handler with:
 * - Security event logging
 * - Session termination via NextAuth
 * - Response time tracking
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Get current user before logout
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          error: "Not authenticated",
          message: "No active session found",
        },
        { status: 401 }
      );
    }

    // Log the logout event for security tracking
    await prisma.securityEvent.create({
      data: {
        eventType: "SESSION_TERMINATED",
        userId: user.id,
        username: user.email,
        ipAddress:
          request.headers.get("x-forwarded-for") ||
          request.headers.get("x-real-ip") ||
          "unknown",
        userAgent: request.headers.get("user-agent") || "unknown",
        details: "User initiated logout",
      },
    });

    // Sign out via NextAuth
    await signOut({ redirect: false });

    // Calculate response time
    const responseTime = Date.now() - startTime;

    // Return success response
    return NextResponse.json(
      {
        success: true,
        message: "Logout successful",
        responseTime,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Logout error:", error);

    const responseTime = Date.now() - startTime;

    return NextResponse.json(
      {
        error: "Internal server error",
        message:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred during logout",
        responseTime,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/auth/logout
 * 
 * Alternative logout handler for GET requests
 * (Some clients may prefer GET for logout)
 */
export async function GET(request: NextRequest) {
  return POST(request);
}
