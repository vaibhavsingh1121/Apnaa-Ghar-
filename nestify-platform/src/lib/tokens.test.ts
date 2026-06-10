/**
 * Token Generation Utilities Tests
 * 
 * Tests for secure token generation functions
 */

import { describe, it, expect } from "@jest/globals";
import {
  generateSecureToken,
  generateEmailVerificationToken,
  generatePasswordResetToken,
  generatePhoneVerificationCode,
  isTokenExpired,
  generateVerificationUrl,
  generatePasswordResetUrl,
  TOKEN_EXPIRATION,
} from "./tokens";

describe("generateSecureToken", () => {
  it("should generate a 64-character hex string by default", () => {
    const token = generateSecureToken();
    expect(token).toHaveLength(64);
    expect(/^[0-9a-f]{64}$/.test(token)).toBe(true);
  });

  it("should generate tokens of custom length", () => {
    const token = generateSecureToken(16);
    expect(token).toHaveLength(32); // 16 bytes = 32 hex characters
    expect(/^[0-9a-f]{32}$/.test(token)).toBe(true);
  });

  it("should generate unique tokens", () => {
    const token1 = generateSecureToken();
    const token2 = generateSecureToken();
    expect(token1).not.toBe(token2);
  });
});

describe("generateEmailVerificationToken", () => {
  it("should generate token and expiry", () => {
    const result = generateEmailVerificationToken();

    expect(result.token).toBeDefined();
    expect(result.token).toHaveLength(64);
    expect(result.expiresAt).toBeInstanceOf(Date);
  });

  it("should set expiry to 24 hours in future", () => {
    const result = generateEmailVerificationToken();
    const now = Date.now();
    const expiryTime = result.expiresAt.getTime();

    // Should expire in approximately 24 hours (allow 1 minute margin)
    const twentyThreeHours = 23 * 60 * 60 * 1000;
    const twentyFiveHours = 25 * 60 * 60 * 1000;

    expect(expiryTime).toBeGreaterThan(now + twentyThreeHours);
    expect(expiryTime).toBeLessThan(now + twentyFiveHours);
  });
});

describe("generatePasswordResetToken", () => {
  it("should generate token and expiry", () => {
    const result = generatePasswordResetToken();

    expect(result.token).toBeDefined();
    expect(result.token).toHaveLength(64);
    expect(result.expiresAt).toBeInstanceOf(Date);
  });

  it("should set expiry to 1 hour in future", () => {
    const result = generatePasswordResetToken();
    const now = Date.now();
    const expiryTime = result.expiresAt.getTime();

    // Should expire in approximately 1 hour (allow 1 minute margin)
    const fiftyNineMinutes = 59 * 60 * 1000;
    const sixtyOneMinutes = 61 * 60 * 1000;

    expect(expiryTime).toBeGreaterThan(now + fiftyNineMinutes);
    expect(expiryTime).toBeLessThan(now + sixtyOneMinutes);
  });
});

describe("generatePhoneVerificationCode", () => {
  it("should generate 6-digit code and expiry", () => {
    const result = generatePhoneVerificationCode();

    expect(result.code).toBeDefined();
    expect(result.code).toHaveLength(6);
    expect(/^\d{6}$/.test(result.code)).toBe(true);
    expect(result.expiresAt).toBeInstanceOf(Date);
  });

  it("should generate unique codes", () => {
    const result1 = generatePhoneVerificationCode();
    const result2 = generatePhoneVerificationCode();

    // While there's a small chance they could be equal, it's very unlikely
    expect(result1.code).not.toBe(result2.code);
  });

  it("should set expiry to 10 minutes in future", () => {
    const result = generatePhoneVerificationCode();
    const now = Date.now();
    const expiryTime = result.expiresAt.getTime();

    // Should expire in approximately 10 minutes
    const nineMinutes = 9 * 60 * 1000;
    const elevenMinutes = 11 * 60 * 1000;

    expect(expiryTime).toBeGreaterThan(now + nineMinutes);
    expect(expiryTime).toBeLessThan(now + elevenMinutes);
  });
});

describe("isTokenExpired", () => {
  it("should return false for future dates", () => {
    const futureDate = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now
    expect(isTokenExpired(futureDate)).toBe(false);
  });

  it("should return true for past dates", () => {
    const pastDate = new Date(Date.now() - 60 * 60 * 1000); // 1 hour ago
    expect(isTokenExpired(pastDate)).toBe(true);
  });
});

describe("generateVerificationUrl", () => {
  it("should generate correct verification URL", () => {
    const baseUrl = "https://example.com";
    const token = "abc123";
    const url = generateVerificationUrl(baseUrl, token);

    expect(url).toBe("https://example.com/api/auth/verify-email?token=abc123");
  });

  it("should handle base URL with trailing slash", () => {
    const baseUrl = "https://example.com/";
    const token = "abc123";
    const url = generateVerificationUrl(baseUrl, token);

    expect(url).toContain("/api/auth/verify-email?token=abc123");
  });
});

describe("generatePasswordResetUrl", () => {
  it("should generate correct reset URL", () => {
    const baseUrl = "https://example.com";
    const token = "xyz789";
    const url = generatePasswordResetUrl(baseUrl, token);

    expect(url).toBe("https://example.com/auth/reset-password?token=xyz789");
  });

  it("should handle base URL with trailing slash", () => {
    const baseUrl = "https://example.com/";
    const token = "xyz789";
    const url = generatePasswordResetUrl(baseUrl, token);

    expect(url).toContain("/auth/reset-password?token=xyz789");
  });
});

describe("TOKEN_EXPIRATION constants", () => {
  it("should have correct expiration times", () => {
    expect(TOKEN_EXPIRATION.EMAIL_VERIFICATION).toBe(24 * 60 * 60 * 1000); // 24 hours
    expect(TOKEN_EXPIRATION.PASSWORD_RESET).toBe(1 * 60 * 60 * 1000); // 1 hour
    expect(TOKEN_EXPIRATION.PHONE_VERIFICATION).toBe(10 * 60 * 1000); // 10 minutes
  });
});
