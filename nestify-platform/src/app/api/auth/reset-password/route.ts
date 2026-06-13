/**
 * Reset Password Endpoint
 * 
 * POST /api/auth/reset-password
 * 
 * Resets user password using reset token
 */

import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, validatePasswordStrength } from '@/lib/password';
import { SecurityEventType } from '@prisma/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // Load prisma lazily so Jest per-file mocks can override the module before import
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const prisma = (await import('@/lib/prisma')).default;
    const token = body?.token;
    const newPassword = body?.newPassword;

    if (!token) {
      return NextResponse.json({ error: 'Reset token is required' }, { status: 400 });
    }

    if (!newPassword) {
      return NextResponse.json({ error: 'New password is required' }, { status: 400 });
    }

    // Validate password strength using shared helper (tests mock this)
    const strength = validatePasswordStrength(newPassword);
    if (!strength.isValid) {
      return NextResponse.json(
        { error: 'Password does not meet strength requirements', details: strength.errors },
        { status: 400 }
      );
    }

    // Find user by reset token
    const user = await prisma.user.findFirst({
      where: { passwordResetToken: token },
    });


    if (!user) {
      await prisma.securityEvent.create({
        data: {
          eventType: SecurityEventType.PASSWORD_RESET,
          ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
          success: false,
          details: 'Password reset attempted with invalid token',
        },
      });

      return NextResponse.json({ error: 'Invalid or expired reset token' }, { status: 400 });
    }

    // Check account active
    if (user.active === false) {
      await prisma.securityEvent.create({
        data: {
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: user.id,
          ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
          success: false,
          details: 'Password reset attempted on inactive account',
        },
      });

      return NextResponse.json({ error: 'Account is inactive' }, { status: 403 });
    }

    // Check token expiry - tests may use `passwordResetExpiry` field
    const expiry = user.passwordResetExpiry || user.passwordResetTokenExpiry;
    if (expiry && new Date(expiry) < new Date()) {
      // Clear token
      await prisma.user.update({ where: { id: user.id }, data: { passwordResetToken: null, passwordResetExpiry: null } });

      await prisma.securityEvent.create({
        data: {
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: user.id,
          ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
          success: false,
          details: 'Password reset attempted with expired token',
        },
      });

      return NextResponse.json({ error: 'Reset token has expired' }, { status: 400 });
    }

    // Hash and update password
    const passwordHash = await hashPassword(newPassword);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash, passwordResetToken: null, passwordResetExpiry: null } });

    await prisma.securityEvent.create({
      data: {
        eventType: SecurityEventType.PASSWORD_RESET,
        userId: user.id,
        username: user.email,
        ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
        success: true,
        details: 'Password reset completed successfully',
      },
    });

    return NextResponse.json({ success: true, message: 'Password has been reset successfully. You can now login with your new password.' });

  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Failed to reset password' }, { status: 500 });
  }
}
