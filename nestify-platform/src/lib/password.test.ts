/**
 * Password Utility Tests
 * 
 * Tests for password hashing, comparison, and validation functions.
 * 
 * Requirements tested:
 * - 7.2-7.4 (Registration with password)
 * - 33.4 (Password strength validation)
 */

import { describe, it, expect } from "@jest/globals";
import {
  hashPassword,
  comparePassword,
  validatePasswordStrength,
  validateAndHashPassword,
  shouldRehashPassword,
  type PasswordValidationResult,
} from "./password";

describe("Password Utilities", () => {
  describe("hashPassword", () => {
    it("should hash a valid password", async () => {
      const password = "TestPass123!";
      const hash = await hashPassword(password);

      // Bcrypt hashes always start with $2a$ or $2b$
      expect(hash).toMatch(/^\$2[ab]\$/);
      // Bcrypt hashes are 60 characters long
      expect(hash.length).toBe(60);
    });

    it("should generate different hashes for the same password", async () => {
      const password = "TestPass123!";
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);

      // Due to random salt, hashes should be different
      expect(hash1).not.toBe(hash2);
    });

    it("should throw error when password is empty", async () => {
      await expect(hashPassword("")).rejects.toThrow("Password is required");
    });

    it("should throw error when password is null", async () => {
      // @ts-expect-error - Testing invalid input
      await expect(hashPassword(null)).rejects.toThrow("Password is required");
    });

    it("should throw error when password is undefined", async () => {
      // @ts-expect-error - Testing invalid input
      await expect(hashPassword(undefined)).rejects.toThrow(
        "Password is required"
      );
    });

    it("should handle special characters in password", async () => {
      const password = "P@ssw0rd!#$%^&*()";
      const hash = await hashPassword(password);

      expect(hash).toMatch(/^\$2[ab]\$/);
      expect(hash.length).toBe(60);
    });

    it("should handle unicode characters in password", async () => {
      const password = "Pässw0rd123!";
      const hash = await hashPassword(password);

      expect(hash).toMatch(/^\$2[ab]\$/);
      expect(hash.length).toBe(60);
    });
  });

  describe("comparePassword", () => {
    it("should return true for matching password and hash", async () => {
      const password = "TestPass123!";
      const hash = await hashPassword(password);

      const isMatch = await comparePassword(password, hash);
      expect(isMatch).toBe(true);
    });

    it("should return false for non-matching password and hash", async () => {
      const password = "TestPass123!";
      const wrongPassword = "WrongPass456!";
      const hash = await hashPassword(password);

      const isMatch = await comparePassword(wrongPassword, hash);
      expect(isMatch).toBe(false);
    });

    it("should return false when password is empty", async () => {
      const hash = await hashPassword("TestPass123!");
      const isMatch = await comparePassword("", hash);
      expect(isMatch).toBe(false);
    });

    it("should return false when hash is empty", async () => {
      const isMatch = await comparePassword("TestPass123!", "");
      expect(isMatch).toBe(false);
    });

    it("should return false when both password and hash are empty", async () => {
      const isMatch = await comparePassword("", "");
      expect(isMatch).toBe(false);
    });

    it("should be case-sensitive", async () => {
      const password = "TestPass123!";
      const hash = await hashPassword(password);

      const isMatchLower = await comparePassword("testpass123!", hash);
      expect(isMatchLower).toBe(false);

      const isMatchUpper = await comparePassword("TESTPASS123!", hash);
      expect(isMatchUpper).toBe(false);
    });

    it("should handle special characters correctly", async () => {
      const password = "P@ss!#$%^&*()123";
      const hash = await hashPassword(password);

      const isMatch = await comparePassword(password, hash);
      expect(isMatch).toBe(true);
    });
  });

  describe("validatePasswordStrength", () => {
    describe("valid passwords", () => {
      it("should accept password meeting all requirements", () => {
        const result = validatePasswordStrength("ValidPass123!");
        expect(result.isValid).toBe(true);
        expect(result.errors).toEqual([]);
      });

      it("should accept password with minimum length", () => {
        const result = validatePasswordStrength("Pass123!");
        expect(result.isValid).toBe(true);
        expect(result.errors).toEqual([]);
      });

      it("should accept password with multiple special characters", () => {
        const result = validatePasswordStrength("Pass123!@#$%");
        expect(result.isValid).toBe(true);
        expect(result.errors).toEqual([]);
      });

      it("should accept password with numbers in middle", () => {
        const result = validatePasswordStrength("Pass123Word!");
        expect(result.isValid).toBe(true);
        expect(result.errors).toEqual([]);
      });
    });

    describe("invalid passwords - length", () => {
      it("should reject password with less than 8 characters", () => {
        const result = validatePasswordStrength("Pass1!");
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain(
          "Password must be at least 8 characters long"
        );
      });

      it("should reject empty password", () => {
        const result = validatePasswordStrength("");
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain("Password is required");
      });
    });

    describe("invalid passwords - missing character types", () => {
      it("should reject password without uppercase letter", () => {
        const result = validatePasswordStrength("password123!");
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain(
          "Password must contain at least one uppercase letter"
        );
      });

      it("should reject password without lowercase letter", () => {
        const result = validatePasswordStrength("PASSWORD123!");
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain(
          "Password must contain at least one lowercase letter"
        );
      });

      it("should reject password without number", () => {
        const result = validatePasswordStrength("Password!");
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain(
          "Password must contain at least one number"
        );
      });

      it("should reject password without special character", () => {
        const result = validatePasswordStrength("Password123");
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain(
          "Password must contain at least one special character"
        );
      });
    });

    describe("invalid passwords - multiple missing requirements", () => {
      it("should return all errors for completely invalid password", () => {
        const result = validatePasswordStrength("pass");
        expect(result.isValid).toBe(false);
        expect(result.errors.length).toBeGreaterThan(1);
        expect(result.errors).toContain(
          "Password must be at least 8 characters long"
        );
        expect(result.errors).toContain(
          "Password must contain at least one uppercase letter"
        );
        expect(result.errors).toContain(
          "Password must contain at least one number"
        );
        expect(result.errors).toContain(
          "Password must contain at least one special character"
        );
      });

      it("should reject password missing multiple requirements", () => {
        const result = validatePasswordStrength("password");
        expect(result.isValid).toBe(false);
        expect(result.errors.length).toBe(3);
      });
    });

    describe("edge cases", () => {
      it("should handle null password", () => {
        // @ts-expect-error - Testing invalid input
        const result = validatePasswordStrength(null);
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain("Password is required");
      });

      it("should handle undefined password", () => {
        // @ts-expect-error - Testing invalid input
        const result = validatePasswordStrength(undefined);
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain("Password is required");
      });

      it("should accept exactly 8 characters", () => {
        const result = validatePasswordStrength("Pass123!");
        expect(result.isValid).toBe(true);
      });

      it("should accept very long password", () => {
        const result = validatePasswordStrength(
          "VeryLongPassword123!WithManyCharacters"
        );
        expect(result.isValid).toBe(true);
      });
    });
  });

  describe("validateAndHashPassword", () => {
    it("should validate and hash a valid password", async () => {
      const password = "ValidPass123!";
      const result = await validateAndHashPassword(password);

      expect(result.validation.isValid).toBe(true);
      expect(result.validation.errors).toEqual([]);
      expect(result.hash).toMatch(/^\$2[ab]\$/);
      expect(result.hash.length).toBe(60);
    });

    it("should throw error for invalid password", async () => {
      const password = "weak";
      await expect(validateAndHashPassword(password)).rejects.toThrow(
        "Password validation failed"
      );
    });

    it("should include all validation errors in thrown error", async () => {
      const password = "weak";
      try {
        await validateAndHashPassword(password);
        fail("Should have thrown an error");
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toContain("Password validation failed");
        expect((error as Error).message).toContain("at least 8 characters");
      }
    });

    it("should hash password correctly after validation", async () => {
      const password = "ValidPass123!";
      const { hash } = await validateAndHashPassword(password);

      const isMatch = await comparePassword(password, hash);
      expect(isMatch).toBe(true);
    });
  });

  describe("shouldRehashPassword", () => {
    it("should return false for hash with current salt rounds", async () => {
      const password = "TestPass123!";
      const hash = await hashPassword(password);

      const needsRehash = shouldRehashPassword(hash);
      expect(needsRehash).toBe(false);
    });

    it("should return true for hash with lower salt rounds", () => {
      // Mock hash with 10 rounds (current is 12)
      const lowRoundHash = "$2a$10$abcdefghijklmnopqrstuvwxyz1234567890123456789012";
      const needsRehash = shouldRehashPassword(lowRoundHash);
      expect(needsRehash).toBe(true);
    });

    it("should return true for invalid hash format", () => {
      const invalidHash = "not-a-valid-hash";
      const needsRehash = shouldRehashPassword(invalidHash);
      expect(needsRehash).toBe(true);
    });

    it("should return true for empty hash", () => {
      const needsRehash = shouldRehashPassword("");
      expect(needsRehash).toBe(true);
    });
  });

  describe("integration tests", () => {
    it("should complete full password lifecycle", async () => {
      // 1. Validate and hash password during registration
      const password = "UserPass123!";
      const { hash, validation } = await validateAndHashPassword(password);
      expect(validation.isValid).toBe(true);

      // 2. Verify password during login
      const isValid = await comparePassword(password, hash);
      expect(isValid).toBe(true);

      // 3. Check if rehash is needed
      const needsRehash = shouldRehashPassword(hash);
      expect(needsRehash).toBe(false);
    });

    it("should reject wrong password in full lifecycle", async () => {
      const password = "UserPass123!";
      const wrongPassword = "WrongPass456!";
      const { hash } = await validateAndHashPassword(password);

      const isValid = await comparePassword(wrongPassword, hash);
      expect(isValid).toBe(false);
    });
  });
});
