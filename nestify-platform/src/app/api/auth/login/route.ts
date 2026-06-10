/**
 * Custom Login API Route
 * 
 * Provides a custom login endpoint with role validation that complements
 * NextAuth.js signin functionality. This endpoint provides additional
 * validation and logging capabilities.
 * 
 * Requirements: 6.3 (Authentication within 2 seconds), 6.1 (Role validation)
 */

import { NextRequest, NextResponse } from "next/server";
import { signIn } from "@/lib/auth";
import { z } from "zod";
import prisma from "@/lib/prisma";

// Login request schema with role validation
const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["TENANT", "LANDLORD", "FOOD_VENDOR", "ADMIN", "SUPER_ADMIN"]).optional(),
  rememberMe: z.boolean().optional().default(false),
});

/**
 * POST /api/auth/login
 * 
 * Custom login handler with:
 * - Role validation
 * - Security event logging
 * - Response time tracking
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Parse and validate request body
    const body = await request.json();
    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Validation error",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { email, password, role, rememberMe } = validation.data;

    // Attempt authentication via NextAuth
    try {
      const result = await signIn("credentials", {
        email,
        password,
        role,
        redirect: false,
      });

      // If signIn throws an error, it will be caught by outer try-catch
      // If it succeeds, result will contain the sign-in information
    } catch (authError) {
      // Calculate response time
      const responseTime = Date.now() - startTime;

      // Log failed login attempt
      await prisma.securityEvent.create({
        data: {
          eventType: "FAILED_LOGIN",
          ipAddress:
            request.headers.get("x-forwarded-for") ||
            request.headers.get("x-real-ip") ||
            "unknown",
          userAgent: request.headers.get("user-agent") || "unknown",
          details: JSON.stringify({
            email,
            role,
            responseTime,
            error:
              authError instanceof Error
                ? authError.message
                : "Unknown error",
          }),
        },
      });

      return NextResponse.json(
        {
          error: "Authentication failed",
          message:
            authError instanceof Error
              ? authError.message
              : "Invalid email or password",
        },
        { status: 401 }
      );
    }

    // Calculate response time after successful auth
    const responseTime = Date.now() - startTime;

    // Successful login - fetch user details
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        emailVerified: true,
        avatar: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          error: "User not found",
        },
        { status: 404 }
      );
    }

    // Log successful login
    await prisma.securityEvent.create({
      data: {
        eventType: "SUCCESSFUL_LOGIN",
        userId: user.id,
        username: user.email,
        ipAddress:
          request.headers.get("x-forwarded-for") ||
          request.headers.get("x-real-ip") ||
          "unknown",
        userAgent: request.headers.get("user-agent") || "unknown",
        details: JSON.stringify({
          email,
          role: user.role,
          responseTime,
        }),
      },
    });

    // Return success response with user info
    return NextResponse.json(
      {
        success: true,
        message: "Login successful",
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          emailVerified: user.emailVerified,
          avatar: user.avatar,
        },
        dashboardUrl: `/dashboard/${user.role.toLowerCase()}`,
        responseTime,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login error:", error);

    // Log the error
    const responseTime = Date.now() - startTime;
    
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "An unexpected error occurred",
        responseTime,
      },
      { status: 500 }
    );
  }
}
