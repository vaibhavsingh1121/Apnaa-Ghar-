/**
 * Reset Password API Route Tests
 * 
 * Tests password reset completion functionality including:
 * - Token validation
 * - Token expiration checks
 * - Password strength validation
 * - Password update
 * - Security event logging
 */

import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { POST } from "./route";
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { SecurityEventType } from "@prisma/client";

// Mock dependencies
jest.mock("@/lib/prisma", () => ({
  __esModule: true,
  default: {
    user: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    securityEvent: {
      create: jest.fn(),
    },
  },
}));

jest.mock("@/lib/password", () => ({
  hashPassword: jest.fn().mockResolvedValue("hashed-password-123"),
  validatePasswordStrength: jest.fn((password: string) => {
    if (password === "WeakPass1!") {
      return {
        isValid: true,
        errors: [],
      };
    }
    return {
      isValid: false,
      errors: ["Password must be at least 8 characters long"],
    };
  }),
}));

jest.mock("@/lib/tokens", () => ({
  isTokenExpired: jest.fn((expiresAt: Date) => {
    return expiresAt < new Date();
  }),
}));

describe("POST /api/auth/reset-password", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return 400 if token is missing", async () => {
    const request = new NextRequest("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ newPassword: "NewPass123!" }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Reset token is required");
  });

  it("should return 400 if newPassword is missing", async () => {
    const request = new NextRequest("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token: "valid-token" }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("New password is required");
  });

  it("should return 400 if password strength is weak", async () => {
    const request = new NextRequest("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        newPassword: "weak",
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Password does not meet strength requirements");
    expect(data.details).toContain("Password must be at least 8 characters long");
  });

  it("should return 400 if token is invalid", async () => {
    (prisma.user.findFirst as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "invalid-token",
        newPassword: "WeakPass1!",
      }),
      headers: {
        "x-forwarded-for": "192.168.1.1",
        "user-agent": "Mozilla/5.0",
      },
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Invalid or expired reset token");
    expect(prisma.securityEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eventType: SecurityEventType.PASSWORD_RESET,
          details: "Password reset attempted with invalid token",
        }),
      })
    );
  });

  it("should return 403 if account is inactive", async () => {
    (prisma.user.findFirst as jest.Mock).mockResolvedValue({
      id: "user-123",
      email: "inactive@example.com",
      firstName: "Inactive",
      lastName: "User",
      passwordResetToken: "valid-token",
      passwordResetExpiry: new Date(Date.now() + 1000 * 60 * 60),
      active: false,
    });

    const request = new NextRequest("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        newPassword: "WeakPass1!",
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(403);
    expect(data.error).toContain("Account is inactive");
    expect(prisma.securityEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: "user-123",
          details: "Password reset attempted on inactive account",
        }),
      })
    );
  });

  it("should return 400 if token is expired", async () => {
    const expiredDate = new Date(Date.now() - 1000 * 60 * 60);

    (prisma.user.findFirst as jest.Mock).mockResolvedValue({
      id: "user-123",
      email: "user@example.com",
      firstName: "Test",
      lastName: "User",
      passwordResetToken: "expired-token",
      passwordResetExpiry: expiredDate,
      active: true,
    });

    const request = new NextRequest("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "expired-token",
        newPassword: "WeakPass1!",
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toContain("Reset token has expired");
    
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

    expect(prisma.securityEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: "user-123",
          details: "Password reset attempted with expired token",
        }),
      })
    );
  });

  it("should successfully reset password with valid token", async () => {
    const futureDate = new Date(Date.now() + 1000 * 60 * 60);

    (prisma.user.findFirst as jest.Mock).mockResolvedValue({
      id: "user-123",
      email: "user@example.com",
      firstName: "John",
      lastName: "Doe",
      passwordResetToken: "valid-token",
      passwordResetExpiry: futureDate,
      active: true,
    });

    (prisma.user.update as jest.Mock).mockResolvedValue({});
    (prisma.securityEvent.create as jest.Mock).mockResolvedValue({});

    const request = new NextRequest("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        newPassword: "WeakPass1!",
      }),
      headers: {
        "x-forwarded-for": "192.168.1.1",
        "user-agent": "Mozilla/5.0",
      },
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.message).toContain("Password has been reset successfully");

    // Verify password was updated and token was cleared
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "user-123" },
        data: {
          passwordHash: "hashed-password-123",
          passwordResetToken: null,
          passwordResetExpiry: null,
        },
      })
    );

    // Verify security event was logged (Requirement 25.5)
    expect(prisma.securityEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: "user-123",
          username: "user@example.com",
          ipAddress: "192.168.1.1",
          userAgent: "Mozilla/5.0",
          details: "Password reset completed successfully",
        }),
      })
    );
  });

  it("should handle errors gracefully", async () => {
    (prisma.user.findFirst as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token: "valid-token",
        newPassword: "WeakPass1!",
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe("Failed to reset password");
  });
});
