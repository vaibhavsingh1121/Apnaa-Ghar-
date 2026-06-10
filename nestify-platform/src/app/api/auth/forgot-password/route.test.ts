/**
 * Forgot Password API Route Tests
 * 
 * Tests password reset request functionality including:
 * - Valid email handling
 * - Non-existent email handling
 * - Inactive account handling
 * - Token generation and storage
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
      findUnique: jest.fn(),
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

jest.mock("@/lib/tokens", () => ({
  generatePasswordResetToken: jest.fn(() => ({
    token: "mock-reset-token-123",
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  })),
}));

describe("POST /api/auth/forgot-password", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return 400 if email is missing", async () => {
    const request = new NextRequest("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({}),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Email is required");
  });

  it("should return 400 if email is not a string", async () => {
    const request = new NextRequest("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: 123 }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("Email is required");
  });

  it("should return success message for non-existent email (security)", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: "nonexistent@example.com" }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.message).toContain("If an account with that email exists");
    expect(prisma.securityEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eventType: SecurityEventType.PASSWORD_RESET,
          username: "nonexistent@example.com",
          details: "Password reset requested for non-existent email",
        }),
      })
    );
  });

  it("should return success message for inactive account (security)", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: "user-123",
      email: "inactive@example.com",
      firstName: "Inactive",
      lastName: "User",
      active: false,
    });

    const request = new NextRequest("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: "inactive@example.com" }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.message).toContain("If an account with that email exists");
    expect(prisma.securityEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: "user-123",
          details: "Password reset requested for inactive account",
        }),
      })
    );
  });

  it("should generate token and send email for valid active user", async () => {
    const mockUser = {
      id: "user-123",
      email: "active@example.com",
      firstName: "John",
      lastName: "Doe",
      active: true,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (prisma.user.update as jest.Mock).mockResolvedValue({});
    (prisma.securityEvent.create as jest.Mock).mockResolvedValue({});

    const request = new NextRequest("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: "active@example.com" }),
      headers: {
        "x-forwarded-for": "192.168.1.1",
        "user-agent": "Mozilla/5.0",
      },
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.message).toContain("If an account with that email exists");
    
    // Verify token was stored
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "user-123" },
        data: expect.objectContaining({
          passwordResetToken: "mock-reset-token-123",
          passwordResetExpiry: expect.any(Date),
        }),
      })
    );

    // Verify security event was logged (Requirement 25.5)
    expect(prisma.securityEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eventType: SecurityEventType.PASSWORD_RESET,
          userId: "user-123",
          username: "active@example.com",
          ipAddress: "192.168.1.1",
          userAgent: "Mozilla/5.0",
          details: "Password reset email sent successfully",
        }),
      })
    );
  });

  it("should normalize email to lowercase", async () => {
    const mockUser = {
      id: "user-123",
      email: "user@example.com",
      firstName: "Test",
      lastName: "User",
      active: true,
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    (prisma.user.update as jest.Mock).mockResolvedValue({});

    const request = new NextRequest("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: "USER@EXAMPLE.COM" }),
    });

    await POST(request);

    expect(prisma.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: "user@example.com" },
      })
    );
  });

  it("should handle errors gracefully", async () => {
    (prisma.user.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: "test@example.com" }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe("Failed to process password reset request");
  });
});
