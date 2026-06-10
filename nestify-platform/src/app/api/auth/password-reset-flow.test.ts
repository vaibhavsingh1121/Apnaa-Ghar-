/**
 * Password Reset Flow Integration Tests
 * 
 * Tests the complete password reset flow:
 * 1. Request password reset (forgot-password)
 * 2. Receive token
 * 3. Reset password with token
 * 4. Verify password was updated
 * 5. Verify security events were logged
 * 
 * Requirements:
 * - 25.5 (Password reset logging)
 */

import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { POST as forgotPasswordPOST } from "./forgot-password/route";
import { POST as resetPasswordPOST } from "./reset-password/route";
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { SecurityEventType } from "@prisma/client";
import * as passwordLib from "@/lib/password";

// Mock dependencies
jest.mock("@/lib/prisma", () => ({
  __esModule: true,
  default: {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    securityEvent: {
      create: jest.fn(),
    },
  },
}));

jest.mock("@/lib/email", () => ({
  sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
}));

// Don't mock tokens - use real implementation
jest.unmock("@/lib/tokens");

// Don't mock password - use real implementation for validation
jest.unmock("@/lib/password");

describe("Password Reset Flow Integration", () => {
  let resetToken: string;
  let tokenExpiry: Date;

  beforeEach(() => {
    jest.clearAllMocks();
    resetToken = "test-reset-token-123";
    tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
  });

  it("should complete full password reset flow successfully", async () => {
    const mockUser = {
      id: "user-123",
      email: "test@example.com",
      firstName: "Test",
      lastName: "User",
      active: true,
    };

    // Step 1: Request password reset
    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce(mockUser);
    (prisma.user.update as jest.Mock).mockResolvedValueOnce({
      ...mockUser,
      passwordResetToken: resetToken,
      passwordResetExpiry: tokenExpiry,
    });
    (prisma.securityEvent.create as jest.Mock).mockResolvedValue({});

    const forgotPasswordRequest = new NextRequest(
      "http://localhost:3000/api/auth/forgot-password",
      {
        method: "POST",
        body: JSON.stringify({ email: "test@example.com" }),
        headers: {
          "x-forwarded-for": "192.168.1.1",
          "user-agent": "Test Agent",
        },
      }
    );

    const forgotPasswordResponse = await forgotPasswordPOST(forgotPasswordRequest);
    expect(forgotPasswordResponse.status).toBe(200);

    // Verify token was stored
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "user-123" },
        data: expect.objectContaining({
          passwordResetToken: expect.any(String),
          passwordResetExpiry: expect.any(Date),
        }),
      })
    );

    // Verify security event was logged
    expect(prisma.securityEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: "user-123",
          details: "Password reset email sent successfully",
        }),
      })
    );

    // Step 2: Reset password with token
    (prisma.user.findFirst as jest.Mock).mockResolvedValueOnce({
      ...mockUser,
      passwordResetToken: resetToken,
      passwordResetExpiry: tokenExpiry,
    });

    const resetPasswordRequest = new NextRequest(
      "http://localhost:3000/api/auth/reset-password",
      {
        method: "POST",
        body: JSON.stringify({
          token: resetToken,
          newPassword: "NewSecure123!",
        }),
        headers: {
          "x-forwarded-for": "192.168.1.1",
          "user-agent": "Test Agent",
        },
      }
    );

    const resetPasswordResponse = await resetPasswordPOST(resetPasswordRequest);
    expect(resetPasswordResponse.status).toBe(200);

    const resetData = await resetPasswordResponse.json();
    expect(resetData.message).toContain("Password has been reset successfully");

    // Verify password was updated and token was cleared
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "user-123" },
        data: expect.objectContaining({
          passwordHash: expect.any(String),
          passwordResetToken: null,
          passwordResetExpiry: null,
        }),
      })
    );

    // Verify security event was logged for successful reset
    expect(prisma.securityEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: "user-123",
          details: "Password reset completed successfully",
        }),
      })
    );

    // Verify at least 2 security events were logged (request + completion)
    expect(prisma.securityEvent.create).toHaveBeenCalledTimes(2);
  });

  it("should prevent password reset with expired token", async () => {
    const expiredDate = new Date(Date.now() - 1000 * 60 * 60);
    const mockUser = {
      id: "user-123",
      email: "test@example.com",
      firstName: "Test",
      lastName: "User",
      passwordResetToken: "expired-token",
      passwordResetExpiry: expiredDate,
      active: true,
    };

    (prisma.user.findFirst as jest.Mock).mockResolvedValueOnce(mockUser);
    (prisma.user.update as jest.Mock).mockResolvedValue({});

    const request = new NextRequest("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "expired-token",
        newPassword: "NewSecure123!",
      }),
    });

    const response = await resetPasswordPOST(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toContain("expired");

    // Verify token was cleared
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "user-123" },
        data: {
          passwordResetToken: null,
          passwordResetExpiry: null,
        },
      })
    );
  });

  it("should enforce password strength requirements during reset", async () => {
    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const mockUser = {
      id: "user-123",
      email: "test@example.com",
      firstName: "Test",
      lastName: "User",
      passwordResetToken: "valid-token",
      passwordResetExpiry: futureDate,
      active: true,
    };

    (prisma.user.findFirst as jest.Mock).mockResolvedValueOnce(mockUser);

    const request = new NextRequest("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        newPassword: "weak", // Weak password
      }),
    });

    const response = await resetPasswordPOST(request);
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toContain("Password does not meet strength requirements");
    expect(data.details).toBeDefined();
    expect(Array.isArray(data.details)).toBe(true);

    // Password should not have been updated
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("should log security events for all password reset attempts", async () => {
    // Test invalid token attempt
    (prisma.user.findFirst as jest.Mock).mockResolvedValueOnce(null);

    const request = new NextRequest("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "invalid-token",
        newPassword: "NewSecure123!",
      }),
      headers: {
        "x-forwarded-for": "192.168.1.1",
        "user-agent": "Test Agent",
      },
    });

    const response = await resetPasswordPOST(request);
    expect(response.status).toBe(400);

    // Verify security event was logged for invalid token attempt
    expect(prisma.securityEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eventType: SecurityEventType.PASSWORD_RESET,
          ipAddress: "192.168.1.1",
          userAgent: "Test Agent",
          details: "Password reset attempted with invalid token",
        }),
      })
    );
  });

  it("should handle multiple reset requests for same user", async () => {
    const mockUser = {
      id: "user-123",
      email: "test@example.com",
      firstName: "Test",
      lastName: "User",
      active: true,
    };

    // First reset request
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (prisma.user.update as jest.Mock).mockResolvedValue({});

    const request1 = new NextRequest("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: "test@example.com" }),
    });

    const response1 = await forgotPasswordPOST(request1);
    expect(response1.status).toBe(200);

    // Second reset request (should generate new token)
    const request2 = new NextRequest("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: "test@example.com" }),
    });

    const response2 = await forgotPasswordPOST(request2);
    expect(response2.status).toBe(200);

    // Both should succeed and log security events
    expect(prisma.securityEvent.create).toHaveBeenCalledTimes(2);
  });
});
