/**
 * Token Generation Utilities
 * 
 * Provides utilities for generating secure verification and reset tokens.
 * 
 * Features:
 * - Email verification token generation
 * - Password reset token generation
 * - Secure random token generation using crypto
 * 
 * Requirements:
 * - 7.7 (Email verification token generation)
 * - 25.5 (Password reset tokens)
 */

import { randomBytes } from "crypto";

/**
 * Token type for tracking different token purposes
 */
export enum TokenType {
  EMAIL_VERIFICATION = "EMAIL_VERIFICATION",
  PASSWORD_RESET = "PASSWORD_RESET",
  PHONE_VERIFICATION = "PHONE_VERIFICATION",
}

/**
 * Token expiration times (in milliseconds)
 */
export const TOKEN_EXPIRATION = {
  EMAIL_VERIFICATION: 24 * 60 * 60 * 1000, // 24 hours
  PASSWORD_RESET: 24 * 60 * 60 * 1000, // 24 hours
  PHONE_VERIFICATION: 10 * 60 * 1000, // 10 minutes
} as const;

/**
 * Generate a secure random token
 * 
 * @param length - Length of the token in bytes (default: 32 bytes = 64 hex characters)
 * @returns Secure random token as hex string
 * 
 * @example
 * const token = generateSecureToken();
 * // Returns: 'a1b2c3d4e5f6...' (64 character hex string)
 */
export function generateSecureToken(length: number = 32): string {
  return randomBytes(length).toString("hex");
}

/**
 * Generate email verification token
 * 
 * @returns Email verification token and expiration timestamp
 * 
 * @example
 * const { token, expiresAt } = generateEmailVerificationToken();
 * // Store token and expiresAt in database
 * // Send token to user via email
 */
export function generateEmailVerificationToken(): {
  token: string;
  expiresAt: Date;
} {
  const token = generateSecureToken();
  const expiresAt = new Date(Date.now() + TOKEN_EXPIRATION.EMAIL_VERIFICATION);

  return { token, expiresAt };
}

/**
 * Generate password reset token
 * 
 * @returns Password reset token and expiration timestamp
 * 
 * @example
 * const { token, expiresAt } = generatePasswordResetToken();
 * // Store token and expiresAt in database
 * // Send reset link with token to user via email
 */
export function generatePasswordResetToken(): {
  token: string;
  expiresAt: Date;
} {
  const token = generateSecureToken();
  const expiresAt = new Date(Date.now() + TOKEN_EXPIRATION.PASSWORD_RESET);

  return { token, expiresAt };
}

/**
 * Generate phone verification code (6-digit numeric)
 * 
 * @returns 6-digit phone verification code and expiration timestamp
 * 
 * @example
 * const { code, expiresAt } = generatePhoneVerificationCode();
 * // Store code and expiresAt in database
 * // Send code to user via SMS
 */
export function generatePhoneVerificationCode(): {
  code: string;
  expiresAt: Date;
} {
  // Generate 6-digit random code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + TOKEN_EXPIRATION.PHONE_VERIFICATION);

  return { code, expiresAt };
}

/**
 * Check if a token has expired
 * 
 * @param expiresAt - Expiration timestamp
 * @returns True if token has expired, false otherwise
 * 
 * @example
 * if (isTokenExpired(user.emailVerificationExpiresAt)) {
 *   throw new Error('Verification token has expired');
 * }
 */
export function isTokenExpired(expiresAt: Date): boolean {
  return new Date() > expiresAt;
}

/**
 * Generate verification URL for email
 * 
 * @param baseUrl - Base URL of the application
 * @param token - Verification token
 * @returns Full verification URL
 * 
 * @example
 * const url = generateVerificationUrl('https://nestify.com', token);
 * // Returns: 'https://nestify.com/api/auth/verify-email?token=...'
 */
export function generateVerificationUrl(
  baseUrl: string,
  token: string
): string {
  return `${baseUrl}/api/auth/verify-email?token=${token}`;
}

/**
 * Generate password reset URL
 * 
 * @param baseUrl - Base URL of the application
 * @param token - Reset token
 * @returns Full password reset URL
 * 
 * @example
 * const url = generatePasswordResetUrl('https://nestify.com', token);
 * // Returns: 'https://nestify.com/auth/reset-password?token=...'
 */
export function generatePasswordResetUrl(
  baseUrl: string,
  token: string
): string {
  return `${baseUrl}/auth/reset-password?token=${token}`;
}
