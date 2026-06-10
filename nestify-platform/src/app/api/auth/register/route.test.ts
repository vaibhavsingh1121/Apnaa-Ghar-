/**
 * Tenant Registration API Tests
 * 
 * Tests for POST /api/auth/register endpoint
 * 
 * Requirements:
 * - 7.1-7.2 (Tenant registration)
 * - 7.5 (Email and phone validation)
 * - 7.6 (Duplicate detection)
 * - 7.7 (Verification token generation)
 */

import { describe, it, expect, beforeEach, afterEach } from "@jest/globals";
import { POST } from "./route";
import prisma from "@/lib/prisma";
import { NextRequest } from "next/server";

describe("POST /api/auth/register", () => {
  // Clean up test users after each test
  afterEach(async () => {
    // Delete referrals first to avoid foreign key constraint errors
    await prisma.referral.deleteMany({
      where: {
        referredUser: {
          email: {
            contains: "@test.com",
          },
        },
      },
    });

    // Then delete users
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: "@test.com",
        },
      },
    });
  });

  it("should successfully register a new tenant with valid data", async () => {
    const requestBody = {
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@test.com",
      phone: "9876543210",
      password: "SecurePass123!",
    };

    const request = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.message).toContain("Registration successful");
    expect(data.user).toBeDefined();
    expect(data.user.email).toBe("john.doe@test.com");
    expect(data.user.firstName).toBe("John");
    expect(data.user.lastName).toBe("Doe");
    expect(data.user.role).toBe("TENANT");

    // Verify user was created in database
    const user = await prisma.user.findUnique({
      where: { email: "john.doe@test.com" },
    });

    expect(user).toBeDefined();
    expect(user?.emailVerified).toBe(false);
    expect(user?.emailVerificationToken).toBeDefined();
    expect(user?.emailVerificationExpiry).toBeDefined();
    expect(user?.passwordHash).toBeDefined();
    expect(user?.phone).toBe("9876543210");
  });

  it("should normalize phone number with country code", async () => {
    const requestBody = {
      firstName: "Jane",
      lastName: "Smith",
      email: "jane.smith@test.com",
      phone: "+919876543210",
      password: "SecurePass123!",
    };

    const request = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);

    // Verify phone was normalized
    const user = await prisma.user.findUnique({
      where: { email: "jane.smith@test.com" },
    });

    expect(user?.phone).toBe("9876543210");
  });

  it("should reject registration with duplicate email", async () => {
    // Create first user
    const firstUser = {
      firstName: "First",
      lastName: "User",
      email: "duplicate@test.com",
      phone: "9876543210",
      password: "SecurePass123!",
    };

    const request1 = new NextRequest(
      "http://localhost:3000/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(firstUser),
      }
    );

    await POST(request1);

    // Try to create second user with same email
    const secondUser = {
      firstName: "Second",
      lastName: "User",
      email: "duplicate@test.com",
      phone: "8765432109",
      password: "SecurePass123!",
    };

    const request2 = new NextRequest(
      "http://localhost:3000/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(secondUser),
      }
    );

    const response = await POST(request2);
    const data = await response.json();

    expect(response.status).toBe(409);
    expect(data.success).toBe(false);
    expect(data.message).toContain("email already exists");
    expect(data.errors).toBeDefined();
    expect(data.errors[0].field).toBe("email");
  });

  it("should reject registration with duplicate phone", async () => {
    // Create first user
    const firstUser = {
      firstName: "First",
      lastName: "User",
      email: "first@test.com",
      phone: "9876543210",
      password: "SecurePass123!",
    };

    const request1 = new NextRequest(
      "http://localhost:3000/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(firstUser),
      }
    );

    await POST(request1);

    // Try to create second user with same phone
    const secondUser = {
      firstName: "Second",
      lastName: "User",
      email: "second@test.com",
      phone: "9876543210",
      password: "SecurePass123!",
    };

    const request2 = new NextRequest(
      "http://localhost:3000/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(secondUser),
      }
    );

    const response = await POST(request2);
    const data = await response.json();

    expect(response.status).toBe(409);
    expect(data.success).toBe(false);
    expect(data.message).toContain("phone number already exists");
    expect(data.errors).toBeDefined();
    expect(data.errors[0].field).toBe("phone");
  });

  it("should reject registration with invalid email format", async () => {
    const requestBody = {
      firstName: "John",
      lastName: "Doe",
      email: "invalid-email",
      phone: "9876543210",
      password: "SecurePass123!",
    };

    const request = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.message).toBe("Validation failed");
    expect(data.errors).toBeDefined();
    expect(data.errors.some((e: any) => e.field === "email")).toBe(true);
  });

  it("should reject registration with invalid phone format", async () => {
    const requestBody = {
      firstName: "John",
      lastName: "Doe",
      email: "john@test.com",
      phone: "123", // Too short
      password: "SecurePass123!",
    };

    const request = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.message).toBe("Validation failed");
    expect(data.errors).toBeDefined();
    expect(data.errors.some((e: any) => e.field === "phone")).toBe(true);
  });

  it("should reject registration with weak password", async () => {
    const requestBody = {
      firstName: "John",
      lastName: "Doe",
      email: "john@test.com",
      phone: "9876543210",
      password: "weak", // No uppercase, number, or special char
    };

    const request = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.errors).toBeDefined();
    expect(data.errors[0].field).toBe("password");
  });

  it("should reject registration with missing required fields", async () => {
    const requestBody = {
      firstName: "John",
      // Missing lastName, email, phone, password
    };

    const request = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.message).toBe("Validation failed");
    expect(data.errors).toBeDefined();
    expect(data.errors.length).toBeGreaterThan(1);
  });

  it("should handle referral code if provided and valid", async () => {
    // Create referrer user first
    const referrer = await prisma.user.create({
      data: {
        email: "referrer@test.com",
        phone: "8765432109",
        passwordHash: "hashedPassword",
        role: "TENANT",
        firstName: "Referrer",
        lastName: "User",
      },
    });

    const requestBody = {
      firstName: "Referred",
      lastName: "User",
      email: "referred@test.com",
      phone: "9876543210",
      password: "SecurePass123!",
      referralCode: referrer.referralCode,
    };

    const request = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);

    // Verify referral was created
    const referral = await prisma.referral.findFirst({
      where: {
        referrerId: referrer.id,
        referredUserId: data.user.id,
      },
    });

    expect(referral).toBeDefined();
    expect(referral?.status).toBe("PENDING");
  });

  it("should proceed with registration even if referral code is invalid", async () => {
    const requestBody = {
      firstName: "John",
      lastName: "Doe",
      email: "john@test.com",
      phone: "9876543210",
      password: "SecurePass123!",
      referralCode: "INVALID_CODE",
    };

    const request = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);

    // Verify no referral was created
    const referral = await prisma.referral.findFirst({
      where: {
        referredUserId: data.user.id,
      },
    });

    expect(referral).toBeNull();
  });

  it("should store email verification token with expiry", async () => {
    const requestBody = {
      firstName: "John",
      lastName: "Doe",
      email: "john@test.com",
      phone: "9876543210",
      password: "SecurePass123!",
    };

    const request = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);

    // Verify token was generated
    const user = await prisma.user.findUnique({
      where: { email: "john@test.com" },
    });

    expect(user?.emailVerificationToken).toBeDefined();
    expect(user?.emailVerificationToken?.length).toBeGreaterThan(0);
    expect(user?.emailVerificationExpiry).toBeDefined();
    expect(user?.emailVerificationExpiry).toBeInstanceOf(Date);

    // Verify expiry is in the future (should be ~24 hours)
    const expiryTime = user?.emailVerificationExpiry?.getTime() || 0;
    const now = Date.now();
    const twentyThreeHours = 23 * 60 * 60 * 1000;
    const twentyFiveHours = 25 * 60 * 60 * 1000;

    expect(expiryTime).toBeGreaterThan(now + twentyThreeHours);
    expect(expiryTime).toBeLessThan(now + twentyFiveHours);
  });
});
