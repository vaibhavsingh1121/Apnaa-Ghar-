/**
 * Forgot Password API Route
 * 
 * Handles password reset request initiation:
 * - Generates secure reset token with 24-hour expiration
 * - Sends password reset email with secure link
 * - Logs security event
 * 
 * Requirements:
 * - 25.5 (Password reset logging)
 * 
 * POST /api/auth/forgot-password
 * Body: { email: string }
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generatePasswordResetToken } from "@/lib/tokens";
import { sendPasswordResetEmail } from "@/lib/email";
import { SecurityEventType } from "@prisma/client";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    // Validate email
    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        active: true,
      },
    });

    // For security, always return success even if user doesn't exist
    // This prevents email enumeration attacks
    if (!user) {
      // Log the attempt
      await prisma.securityEvent.create({
        data: {
          eventType: SecurityEventType.PASSWORD_RESET,
          username: normalizedEmail,
          ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
          userAgent: request.headers.get("user-agent") || "unknown",
          details: "Password reset requested for non-existent email",
        },
      });

      return NextResponse.json(
        {
          message: "If an account with that email exists, a password reset link has been sent.",
        },
        { status: 200 }
      );
    }

    // Check if user account is active
    if (!user.active) {
      // Log the attempt
      await prisma.securityEvent.create({
        data: {
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: user.id,
          username: user.email,
          ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
          userAgent: request.headers.get("user-agent") || "unknown",
          details: "Password reset requested for inactive account",
        },
      });

      return NextResponse.json(
        {
          message: "If an account with that email exists, a password reset link has been sent.",
        },
        { status: 200 }
      );
    }

    // Generate password reset token (24 hours expiration)
    const { token, expiresAt } = generatePasswordResetToken();

    // Store token in database
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: token,
        passwordResetExpiry: expiresAt,
      },
    });

    // Send password reset email
    const baseUrl = process.env.NEXTAUTH_URL || `${request.headers.get("x-forwarded-proto") || "http"}://${request.headers.get("host")}`;
    await sendPasswordResetEmail({
      to: user.email,
      name: `${user.firstName} ${user.lastName}`,
      resetToken: token,
      baseUrl,
    });

    // Log password reset request to SecurityEvent table (Requirement 25.5)
    await prisma.securityEvent.create({
      data: {
        eventType: SecurityEventType.PASSWORD_RESET,
        userId: user.id,
        username: user.email,
        ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
        userAgent: request.headers.get("user-agent") || "unknown",
        details: "Password reset email sent successfully",
      },
    });

    return NextResponse.json(
      {
        message: "If an account with that email exists, a password reset link has been sent.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot password error:", error);
    
    return NextResponse.json(
      { error: "Failed to process password reset request" },
      { status: 500 }
    );
  }
}
