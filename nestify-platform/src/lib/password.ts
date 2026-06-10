/**
 * Password Utility Functions
 * 
 * Provides secure password hashing and validation utilities using bcryptjs.
 * 
 * Features:
 * - Password hashing with bcrypt (salt rounds: 12)
 * - Password comparison for authentication
 * - Password strength validation
 * 
 * Requirements: 
 * - 7.2-7.4 (Registration with password)
 * - 33.4 (Password strength validation: min 8 chars, uppercase, lowercase, number, special char)
 */

import { hash as bcryptHash, compare as bcryptCompare } from "bcryptjs";

/**
 * Salt rounds for bcrypt hashing
 * Higher values increase security but take longer to compute
 * 12 rounds is a good balance between security and performance
 */
const SALT_ROUNDS = 12;

/**
 * Password validation result interface
 */
export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Hash a plain text password using bcrypt
 * 
 * @param password - Plain text password to hash
 * @returns Promise resolving to the hashed password
 * 
 * @example
 * const hashed = await hashPassword('MySecure123!');
 * // Returns: '$2a$12$...' (bcrypt hash)
 */
export async function hashPassword(password: string): Promise<string> {
  if (!password) {
    throw new Error("Password is required");
  }

  return bcryptHash(password, SALT_ROUNDS);
}

/**
 * Compare a plain text password with a hashed password
 * 
 * @param password - Plain text password to verify
 * @param hashedPassword - Bcrypt hash to compare against
 * @returns Promise resolving to true if passwords match, false otherwise
 * 
 * @example
 * const isValid = await comparePassword('MySecure123!', hashedPassword);
 * if (isValid) {
 *   // Password is correct
 * }
 */
export async function comparePassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  if (!password || !hashedPassword) {
    return false;
  }

  return bcryptCompare(password, hashedPassword);
}

/**
 * Validate password strength according to platform requirements
 * 
 * Requirements (33.4):
 * - Minimum 8 characters
 * - At least one uppercase letter (A-Z)
 * - At least one lowercase letter (a-z)
 * - At least one number (0-9)
 * - At least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)
 * 
 * @param password - Password to validate
 * @returns Validation result with isValid flag and error messages
 * 
 * @example
 * const result = validatePasswordStrength('weak');
 * if (!result.isValid) {
 *   console.log(result.errors); // ['Password must be at least 8 characters', ...]
 * }
 */
export function validatePasswordStrength(
  password: string
): PasswordValidationResult {
  const errors: string[] = [];

  // Check if password exists
  if (!password) {
    return {
      isValid: false,
      errors: ["Password is required"],
    };
  }

  // Check minimum length (8 characters)
  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }

  // Check for at least one uppercase letter
  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }

  // Check for at least one lowercase letter
  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }

  // Check for at least one number
  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one number");
  }

  // Check for at least one special character
  if (!/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
    errors.push("Password must contain at least one special character");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate and hash password in one step
 * Useful for registration flows
 * 
 * @param password - Plain text password to validate and hash
 * @returns Promise resolving to object with hash and validation result
 * @throws Error if password validation fails
 * 
 * @example
 * try {
 *   const { hash } = await validateAndHashPassword('MySecure123!');
 *   // Use hash to store in database
 * } catch (error) {
 *   console.error(error.message); // Validation error details
 * }
 */
export async function validateAndHashPassword(password: string): Promise<{
  hash: string;
  validation: PasswordValidationResult;
}> {
  const validation = validatePasswordStrength(password);

  if (!validation.isValid) {
    throw new Error(
      `Password validation failed: ${validation.errors.join(", ")}`
    );
  }

  const hash = await hashPassword(password);

  return {
    hash,
    validation,
  };
}

/**
 * Check if a password needs to be rehashed
 * Useful when salt rounds are increased over time
 * 
 * @param hashedPassword - Existing bcrypt hash
 * @returns True if password should be rehashed with current salt rounds
 * 
 * @example
 * if (shouldRehashPassword(user.passwordHash)) {
 *   // Rehash password on next successful login
 * }
 */
export function shouldRehashPassword(hashedPassword: string): boolean {
  // Handle empty or invalid hash
  if (!hashedPassword || typeof hashedPassword !== "string") {
    return true;
  }

  try {
    // Extract salt rounds from hash
    // Bcrypt hash format: $2a$rounds$salt+hash
    const parts = hashedPassword.split("$");
    
    // Valid bcrypt hash should have at least 4 parts: ["", "2a/2b", "rounds", "salt+hash"]
    if (parts.length < 4) {
      return true;
    }

    const rounds = parseInt(parts[2], 10);
    
    // If rounds is NaN or less than current salt rounds, rehash is needed
    if (isNaN(rounds)) {
      return true;
    }

    return rounds < SALT_ROUNDS;
  } catch {
    // If we can't parse the hash, consider it needing rehash
    return true;
  }
}
