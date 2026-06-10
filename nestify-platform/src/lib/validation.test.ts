/**
 * Validation Utilities Tests
 * 
 * Tests for email/phone validation and normalization functions
 */

import { describe, it, expect } from "@jest/globals";
import {
  isValidEmail,
  isValidPhone,
  normalizePhone,
  tenantRegistrationSchema,
} from "./validation";

describe("Email Validation", () => {
  it("should validate correct email formats", () => {
    expect(isValidEmail("user@example.com")).toBe(true);
    expect(isValidEmail("test.user@example.co.in")).toBe(true);
    expect(isValidEmail("john+tag@domain.org")).toBe(true);
  });

  it("should reject invalid email formats", () => {
    expect(isValidEmail("invalid")).toBe(false);
    expect(isValidEmail("@example.com")).toBe(false);
    expect(isValidEmail("user@")).toBe(false);
    expect(isValidEmail("user@domain")).toBe(false);
    expect(isValidEmail("")).toBe(false);
  });
});

describe("Phone Validation", () => {
  it("should validate correct Indian phone numbers", () => {
    expect(isValidPhone("9876543210")).toBe(true);
    expect(isValidPhone("8765432109")).toBe(true);
    expect(isValidPhone("7654321098")).toBe(true);
    expect(isValidPhone("6543210987")).toBe(true);
  });

  it("should validate phone numbers with +91 country code", () => {
    expect(isValidPhone("+919876543210")).toBe(true);
    expect(isValidPhone("+91 9876543210")).toBe(true);
  });

  it("should reject invalid phone formats", () => {
    expect(isValidPhone("1234567890")).toBe(false); // Doesn't start with 6-9
    expect(isValidPhone("5432109876")).toBe(false); // Doesn't start with 6-9
    expect(isValidPhone("987654321")).toBe(false); // Too short
    expect(isValidPhone("98765432100")).toBe(false); // Too long
    expect(isValidPhone("")).toBe(false);
  });
});

describe("Phone Normalization", () => {
  it("should normalize phone numbers with country code", () => {
    expect(normalizePhone("+919876543210")).toBe("9876543210");
    expect(normalizePhone("+91 9876543210")).toBe("9876543210");
  });

  it("should leave already normalized numbers unchanged", () => {
    expect(normalizePhone("9876543210")).toBe("9876543210");
  });
});

describe("Tenant Registration Schema", () => {
  it("should accept valid tenant registration data", () => {
    const validData = {
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      phone: "9876543210",
      password: "SecurePass123!",
    };

    const result = tenantRegistrationSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("should reject data with missing required fields", () => {
    const invalidData = {
      firstName: "John",
      // Missing lastName, email, phone, password
    };

    const result = tenantRegistrationSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it("should reject invalid email", () => {
    const invalidData = {
      firstName: "John",
      lastName: "Doe",
      email: "invalid-email",
      phone: "9876543210",
      password: "SecurePass123!",
    };

    const result = tenantRegistrationSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it("should reject invalid phone", () => {
    const invalidData = {
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      phone: "123", // Too short
      password: "SecurePass123!",
    };

    const result = tenantRegistrationSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it("should reject short names", () => {
    const invalidData = {
      firstName: "J", // Too short
      lastName: "D", // Too short
      email: "john@example.com",
      phone: "9876543210",
      password: "SecurePass123!",
    };

    const result = tenantRegistrationSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it("should accept optional referral code", () => {
    const validData = {
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      phone: "9876543210",
      password: "SecurePass123!",
      referralCode: "some-code",
    };

    const result = tenantRegistrationSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});
