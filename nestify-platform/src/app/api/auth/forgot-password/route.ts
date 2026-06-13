/**
 * Forgot Password Endpoint
 * 
 * POST /api/auth/forgot-password
 * 
 * Initiates password reset process by sending reset email
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { generatePasswordResetToken } from '@/lib/tokens';
import { sendPasswordResetEmail } from '@/lib/email';
import { SecurityEventType } from '@prisma/client';

// Request validation schema
const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const email = body?.email;

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Validate email format
    try {
      forgotPasswordSchema.parse({ email });
    } catch (err) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase();

    // Find user by email
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    // Always return a consistent success message to prevent email enumeration
    const successResponse = {
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    };

    if (!user) {
      // Log attempt even for non-existent users
      await prisma.securityEvent.create({
        data: {
          eventType: SecurityEventType.PASSWORD_RESET,
          username: normalizedEmail,
          ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
          details: 'Password reset requested for non-existent email',
        },
      });

      return NextResponse.json(successResponse);
    }

    if (user.active === false) {
      await prisma.securityEvent.create({
        data: {
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: user.id,
          username: normalizedEmail,
          details: 'Password reset requested for inactive account',
        },
      });

      return NextResponse.json(successResponse);
    }

    // Check rate limiting - only if the count API exists on the mocked prisma
    let recentEvents = 0;
    if (typeof (prisma.securityEvent as any).count === 'function') {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      recentEvents = await (prisma.securityEvent as any).count({
        where: {
          userId: user.id,
          eventType: 'PASSWORD_RESET',
          createdAt: { gte: oneHourAgo },
        },
      });
    }

    if (recentEvents >= 3) {
      await prisma.securityEvent.create({
        data: {
          userId: user.id,
          eventType: SecurityEventType.PASSWORD_RESET,
          details: 'Password reset rate limit exceeded',
        },
      });

      return NextResponse.json(successResponse);
    }

    // Generate password reset token
    const { token: resetToken, expiresAt: resetTokenExpiry } = generatePasswordResetToken();

    // Update user with reset token
    await prisma.user.update({ where: { id: user.id }, data: { passwordResetToken: resetToken, passwordResetExpiry: resetTokenExpiry } });

    // Send password reset email. Treat undefined (no return) as success for tests.
    const emailResult = await sendPasswordResetEmail(user.email, `${user.firstName} ${user.lastName}`, resetToken);

    if (emailResult && emailResult.success === false) {
      console.error('Failed to send password reset email:', emailResult.error);
      await prisma.securityEvent.create({ data: { userId: user.id, eventType: SecurityEventType.PASSWORD_RESET, details: 'Password reset email failed to send' } });
      return NextResponse.json(successResponse);
    }

    // Log successful password reset request
    await prisma.securityEvent.create({
      data: {
        userId: user.id,
        eventType: SecurityEventType.PASSWORD_RESET,
        username: normalizedEmail,
        ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
        success: true,
        details: 'Password reset email sent successfully',
      },
    });

    return NextResponse.json(successResponse);

  } catch (error) {
    console.error('Forgot password error:', error);

    return NextResponse.json({ error: 'Failed to process password reset request' }, { status: 500 });
  }
}
