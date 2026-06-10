/**
 * Validation Utilities
 * 
 * Provides validation schemas and utilities for user input validation.
 * 
 * Features:
 * - Email format validation
 * - Phone number format validation (Indian format)
 * - Zod schemas for request validation
 * 
 * Requirements:
 * - 7.5 (Email and phone format validation)
 * - 7.6 (Duplicate email/phone detection)
 */

import { z } from "zod";

/**
 * Email validation regex
 * Validates standard email format: user@domain.tld
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Indian phone number validation regex
 * Accepts formats:
 * - 10 digits: 9876543210
 * - With country code: +919876543210
 * - With country code and space: +91 9876543210
 */
const PHONE_REGEX = /^(\+91[\s]?)?[6-9]\d{9}$/;

/**
 * Validate email format
 * 
 * @param email - Email address to validate
 * @returns True if email is valid, false otherwise
 * 
 * @example
 * isValidEmail('user@example.com'); // true
 * isValidEmail('invalid-email'); // false
 */
export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

/**
 * Validate Indian phone number format
 * 
 * @param phone - Phone number to validate
 * @returns True if phone is valid, false otherwise
 * 
 * @example
 * isValidPhone('9876543210'); // true
 * isValidPhone('+919876543210'); // true
 * isValidPhone('+91 9876543210'); // true
 * isValidPhone('1234567890'); // false (doesn't start with 6-9)
 */
export function isValidPhone(phone: string): boolean {
  return PHONE_REGEX.test(phone);
}

/**
 * Normalize phone number to standard format (without country code or spaces)
 * 
 * @param phone - Phone number to normalize
 * @returns Normalized 10-digit phone number
 * 
 * @example
 * normalizePhone('+919876543210'); // '9876543210'
 * normalizePhone('+91 9876543210'); // '9876543210'
 * normalizePhone('9876543210'); // '9876543210'
 */
export function normalizePhone(phone: string): string {
  // Remove country code (+91) and spaces
  return phone.replace(/^\+91[\s]?/, "").trim();
}

/**
 * Zod schema for email validation
 */
export const emailSchema = z
  .string()
  .min(1, "Email is required")
  .email("Invalid email format")
  .refine((email) => isValidEmail(email), {
    message: "Please enter a valid email address",
  });

/**
 * Zod schema for phone validation
 */
export const phoneSchema = z
  .string()
  .min(1, "Phone number is required")
  .refine((phone) => isValidPhone(phone), {
    message:
      "Invalid phone number. Please enter a valid 10-digit Indian mobile number",
  });

/**
 * Zod schema for tenant registration
 * Requirements: 7.2 (Tenant registration fields)
 */
export const tenantRegistrationSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must not exceed 50 characters"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must not exceed 50 characters"),
  email: emailSchema,
  phone: phoneSchema,
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters long"),
  referralCode: z.string().optional(),
});

/**
 * Type for tenant registration data
 */
export type TenantRegistrationData = z.infer<typeof tenantRegistrationSchema>;

/**
 * Zod schema for landlord registration
 * Requirements: 7.3 (Landlord registration with documents)
 */
export const landlordRegistrationSchema = tenantRegistrationSchema.extend({
  // Landlord-specific fields will be added in Task 10.2
});

/**
 * Zod schema for food vendor registration
 * Requirements: 7.4 (Vendor registration with licenses)
 */
export const foodVendorRegistrationSchema = z.object({
  // Owner information
  firstName: z
    .string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must not exceed 50 characters"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must not exceed 50 characters"),
  email: emailSchema,
  phone: phoneSchema,
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters long"),

  // Business information
  businessName: z
    .string()
    .min(1, "Business name is required")
    .min(3, "Business name must be at least 3 characters")
    .max(100, "Business name must not exceed 100 characters"),
  description: z
    .string()
    .min(1, "Business description is required")
    .min(20, "Description must be at least 20 characters")
    .max(500, "Description must not exceed 500 characters"),

  // Address
  address: z
    .string()
    .min(1, "Address is required")
    .min(10, "Address must be at least 10 characters"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  pincode: z
    .string()
    .min(1, "Pincode is required")
    .regex(/^\d{6}$/, "Pincode must be 6 digits"),

  // License information
  licenseNumber: z.string().min(1, "License number is required"),
});

/**
 * Type for food vendor registration data
 */
export type FoodVendorRegistrationData = z.infer<
  typeof foodVendorRegistrationSchema
>;
