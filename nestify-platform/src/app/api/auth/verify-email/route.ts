/**
 * Email Verification Endpoint
 * 
 * GET /api/auth/verify-email?token=<verification_token>
 * 
 * Verifies user email address using token sent via email.
 * 
 * Features:
 * - Validates verification token
 * - Checks token expiration (24 hours)
 * - Marks user as verified
 * - Sends welcome email after successful verification
 * - Logs verification attempts for security
 * 
 * Requirements:
 * - 7.7 (Send verification email within 1 minute)
 * - 7.8 (Require email verification before full access)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendWelcomeEmail } from '@/lib/email';
import { isTokenExpired } from '@/lib/tokens';
import { z } from 'zod';

/**
 * Query parameter validation schema
 */
const verifyEmailQuerySchema = z.object({
  token: z.string().min(1, 'Verification token is required'),
});

/**
 * GET /api/auth/verify-email
 * 
 * Verify user email with token
 */
export async function GET(request: NextRequest) {
  try {
    // Extract token from query parameters
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    // Validate query parameters
    const validation = verifyEmailQuerySchema.safeParse({ token });
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid verification token',
          details: validation.error.errors,
        },
        { status: 400 }
      );
    }

    // Find user by verification token
    const user = await prisma.user.findFirst({
      where: {
        emailVerificationToken: token,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        emailVerified: true,
        emailVerificationExpiry: true,
      },
    });

    // Check if user exists with this token
    if (!user) {
      // Log failed verification attempt for security
      await logSecurityEvent(
        'FAILED_EMAIL_VERIFICATION',
        null,
        request,
        'Invalid verification token'
      );

      return NextResponse.json(
        {
          success: false,
          error: 'Invalid or expired verification token',
          message:
            'The verification link is invalid or has already been used. Please request a new verification email.',
        },
        { status: 400 }
      );
    }

    // Check if user is already verified
    if (user.emailVerified) {
      return NextResponse.json(
        {
          success: true,
          message: 'Email already verified',
          alreadyVerified: true,
        },
        { status: 200 }
      );
    }

    // Check if token has expired (24 hours)
    if (!user.emailVerificationExpiry || isTokenExpired(user.emailVerificationExpiry)) {
      // Log expired token attempt
      await logSecurityEvent(
        'EXPIRED_EMAIL_VERIFICATION',
        user.id,
        request,
        'Verification token expired'
      );

      return NextResponse.json(
        {
          success: false,
          error: 'Verification token has expired',
          message:
            'Your verification link has expired. Please request a new verification email.',
          expired: true,
        },
        { status: 400 }
      );
    }

    // Mark user as verified and clear token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiry: null,
        updatedAt: new Date(),
      },
    });

    // Log successful verification
    await logSecurityEvent(
      'SUCCESSFUL_EMAIL_VERIFICATION',
      user.id,
      request,
      'Email verified successfully'
    );

    // Send welcome email (async, don't wait)
    const userName = `${user.firstName} ${user.lastName}`;
    sendWelcomeEmail(user.email, userName, user.role)
      .then((result) => {
        if (result.success) {
          console.log(`✅ Welcome email sent to ${user.email}`);
        } else {
          console.error(`❌ Failed to send welcome email to ${user.email}:`, result.error);
        }
      })
      .catch((error) => {
        console.error('❌ Error sending welcome email:', error);
      });

    // Return success response
    return NextResponse.json(
      {
        success: true,
        message: 'Email verified successfully',
        data: {
          email: user.email,
          role: user.role,
          verified: true,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('❌ Email verification error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to verify email',
        message: 'An error occurred while verifying your email. Please try again.',
      },
      { status: 500 }
    );
  }
}

/**
 * Log security event for verification attempts
 */
async function logSecurityEvent(
  eventType: string,
  userId: string | null,
  request: NextRequest,
  details: string
): Promise<void> {
  try {
    // Get IP address from request
    const ipAddress =
      request.headers.get('x-forwarded-for')?.split(',')[0] ||
      request.headers.get('x-real-ip') ||
      'unknown';

    // Get user agent
    const userAgent = request.headers.get('user-agent') || 'unknown';

    // Create security event
    await prisma.securityEvent.create({
      data: {
        eventType: 'SUSPICIOUS_ACTIVITY', // Map to existing enum value
        userId: userId,
        ipAddress: ipAddress,
        userAgent: userAgent,
        details: `${eventType}: ${details}`,
      },
    });
  } catch (error) {
    console.error('Failed to log security event:', error);
    // Don't throw error, just log it
  }
}
