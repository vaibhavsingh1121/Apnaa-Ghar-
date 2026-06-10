/**
 * Reset Password API Route
 * 
 * Handles password reset completion:
 * - Validates reset token and checks expiration
 * - Updates user password
 * - Clears reset token
 * - Logs security event
 * 
 * Requirements:
 * - 25.5 (Password reset logging)
 * - 33.4 (Password strength validation)
 * 
 * POST /api/auth/reset-password
 * Body: { token: string, newPassword: string }
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hashPassword, validatePasswordStrength } from "@/lib/password";
import { isTokenExpired } from "@/lib/tokens";
import { SecurityEventType } from "@prisma/client";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, newPassword } = body;

    // Validate input
    if (!token || typeof token !== "string") {
      return NextResponse.json(
        { error: "Reset token is required" },
        { status: 400 }
      );
    }

    if (!newPassword || typeof newPassword !== "string") {
      return NextResponse.json(
        { error: "New password is required" },
        { status: 400 }
      );
    }

    // Validate password strength (Requirement 33.4)
    const passwordValidation = validatePasswordStrength(newPassword);
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        {
          error: "Password does not meet strength requirements",
          details: passwordValidation.errors,
        },
        { status: 400 }
      );
    }

    // Find user by reset token
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: token,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        passwordResetToken: true,
        passwordResetExpiry: true,
        active: true,
      },
    });

    // Check if token exists
    if (!user) {
      // Log invalid token attempt
      await prisma.securityEvent.create({
        data: {
          eventType: SecurityEventType.PASSWORD_RESET,
          ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
          userAgent: request.headers.get("user-agent") || "unknown",
          details: "Password reset attempted with invalid token",
        },
      });

      return NextResponse.json(
        { error: "Invalid or expired reset token" },
        { status: 400 }
      );
    }

    // Check if user account is active
    if (!user.active) {
      // Log attempt on inactive account
      await prisma.securityEvent.create({
        data: {
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: user.id,
          username: user.email,
          ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
          userAgent: request.headers.get("user-agent") || "unknown",
          details: "Password reset attempted on inactive account",
        },
      });

      return NextResponse.json(
        { error: "Account is inactive. Please contact support." },
        { status: 403 }
      );
    }

    // Check if token has expired (24 hours)
    if (!user.passwordResetExpiry || isTokenExpired(user.passwordResetExpiry)) {
      // Clear expired token
      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordResetToken: null,
          passwordResetExpiry: null,
        },
      });

      // Log expired token attempt
      await prisma.securityEvent.create({
        data: {
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: user.id,
          username: user.email,
          ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
          userAgent: request.headers.get("user-agent") || "unknown",
          details: "Password reset attempted with expired token",
        },
      });

      return NextResponse.json(
        { error: "Reset token has expired. Please request a new one." },
        { status: 400 }
      );
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password and clear reset token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hashedPassword,
        passwordResetToken: null,
        passwordResetExpiry: null,
      },
    });

    // Log successful password reset (Requirement 25.5)
    await prisma.securityEvent.create({
      data: {
        eventType: SecurityEventType.PASSWORD_RESET,
        userId: user.id,
        username: user.email,
        ipAddress: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
        userAgent: request.headers.get("user-agent") || "unknown",
        details: "Password reset completed successfully",
      },
    });

    return NextResponse.json(
      {
        message: "Password has been reset successfully. You can now log in with your new password.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Reset password error:", error);

    return NextResponse.json(
      { error: "Failed to reset password" },
      { status: 500 }
    );
  }
}
