# Password Utilities Documentation

This module provides secure password hashing and validation utilities for the Nestify platform using bcryptjs.

## Requirements Fulfilled

- **7.2-7.4**: Registration with password
- **33.4**: Password strength validation (min 8 chars, uppercase, lowercase, number, special char)

## Installation

The required dependencies are already installed:
- `bcryptjs` - Password hashing library
- `@types/bcryptjs` - TypeScript types

## Functions

### `hashPassword(password: string): Promise<string>`

Hashes a plain text password using bcrypt with 12 salt rounds.

**Parameters:**
- `password` - Plain text password to hash

**Returns:**
- Promise resolving to bcrypt hash (60 characters)

**Example:**
```typescript
import { hashPassword } from '@/lib/password';

const hashedPassword = await hashPassword('MySecure123!');
// Returns: '$2a$12$...' (60 character bcrypt hash)
```

**Throws:**
- Error if password is empty, null, or undefined

---

### `comparePassword(password: string, hashedPassword: string): Promise<boolean>`

Compares a plain text password with a hashed password.

**Parameters:**
- `password` - Plain text password to verify
- `hashedPassword` - Bcrypt hash to compare against

**Returns:**
- Promise resolving to `true` if passwords match, `false` otherwise

**Example:**
```typescript
import { comparePassword } from '@/lib/password';

const isValid = await comparePassword('MySecure123!', user.passwordHash);
if (isValid) {
  console.log('Password is correct');
}
```

---

### `validatePasswordStrength(password: string): PasswordValidationResult`

Validates password strength according to platform requirements.

**Requirements (33.4):**
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)

**Parameters:**
- `password` - Password to validate

**Returns:**
```typescript
{
  isValid: boolean;  // true if all requirements met
  errors: string[];  // Array of validation error messages
}
```

**Example:**
```typescript
import { validatePasswordStrength } from '@/lib/password';

const result = validatePasswordStrength('MySecure123!');
if (result.isValid) {
  console.log('Password is strong');
} else {
  console.log('Errors:', result.errors);
  // Errors: [
  //   'Password must be at least 8 characters long',
  //   'Password must contain at least one uppercase letter',
  //   ...
  // ]
}
```

---

### `validateAndHashPassword(password: string): Promise<{ hash: string; validation: PasswordValidationResult }>`

Validates and hashes a password in one step. Useful for registration flows.

**Parameters:**
- `password` - Plain text password to validate and hash

**Returns:**
```typescript
{
  hash: string;                          // Bcrypt hash
  validation: PasswordValidationResult;  // Validation result
}
```

**Example:**
```typescript
import { validateAndHashPassword } from '@/lib/password';

try {
  const { hash } = await validateAndHashPassword('MySecure123!');
  // Store hash in database
  await prisma.user.create({
    data: {
      email: 'user@example.com',
      passwordHash: hash,
      // ... other fields
    }
  });
} catch (error) {
  console.error(error.message);
  // "Password validation failed: Password must be at least 8 characters long, ..."
}
```

**Throws:**
- Error if password validation fails (includes all validation errors)

---

### `shouldRehashPassword(hashedPassword: string): boolean`

Checks if a password hash needs to be rehashed (e.g., when salt rounds are increased).

**Parameters:**
- `hashedPassword` - Existing bcrypt hash

**Returns:**
- `true` if password should be rehashed, `false` otherwise

**Example:**
```typescript
import { shouldRehashPassword, hashPassword } from '@/lib/password';

// Check during login
if (shouldRehashPassword(user.passwordHash)) {
  // Rehash password with current salt rounds
  const newHash = await hashPassword(password);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: newHash }
  });
}
```

---

## Usage Examples

### User Registration Flow

```typescript
import { validateAndHashPassword } from '@/lib/password';
import prisma from '@/lib/prisma';

async function registerUser(email: string, password: string) {
  try {
    // Validate and hash password
    const { hash } = await validateAndHashPassword(password);
    
    // Create user in database
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: hash,
        role: 'TENANT',
        // ... other fields
      }
    });
    
    return { success: true, user };
  } catch (error) {
    if (error.message.includes('Password validation failed')) {
      return { success: false, error: error.message };
    }
    throw error;
  }
}
```

### User Login Flow

```typescript
import { comparePassword } from '@/lib/password';
import prisma from '@/lib/prisma';

async function loginUser(email: string, password: string) {
  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      active: true,
    }
  });
  
  if (!user) {
    throw new Error('Invalid email or password');
  }
  
  if (!user.active) {
    throw new Error('Account is inactive');
  }
  
  // Verify password
  const isValid = await comparePassword(password, user.passwordHash);
  if (!isValid) {
    throw new Error('Invalid email or password');
  }
  
  return { success: true, user };
}
```

### Password Change Flow

```typescript
import { comparePassword, validateAndHashPassword } from '@/lib/password';
import prisma from '@/lib/prisma';

async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
) {
  // Get current password hash
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true }
  });
  
  if (!user) {
    throw new Error('User not found');
  }
  
  // Verify current password
  const isValid = await comparePassword(currentPassword, user.passwordHash);
  if (!isValid) {
    throw new Error('Current password is incorrect');
  }
  
  // Validate and hash new password
  const { hash } = await validateAndHashPassword(newPassword);
  
  // Update password
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: hash }
  });
  
  return { success: true };
}
```

### Client-Side Form Validation

```typescript
import { validatePasswordStrength } from '@/lib/password';

function validateRegistrationForm(formData: {
  email: string;
  password: string;
  confirmPassword: string;
}) {
  const errors: Record<string, string[]> = {};
  
  // Email validation
  if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.email = ['Please enter a valid email address'];
  }
  
  // Password validation
  const passwordValidation = validatePasswordStrength(formData.password);
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.errors;
  }
  
  // Confirm password
  if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = ['Passwords do not match'];
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
```

## Security Best Practices

### ✅ DO:
- Use `hashPassword()` to hash passwords before storing in database
- Use `comparePassword()` for password verification
- Use `validatePasswordStrength()` on client and server side
- Store only password hashes, never plain text passwords
- Use `validateAndHashPassword()` for registration flows
- Check `shouldRehashPassword()` during login to upgrade old hashes

### ❌ DON'T:
- Don't store plain text passwords
- Don't use MD5 or SHA1 for password hashing
- Don't reduce salt rounds below 12
- Don't skip password validation
- Don't log or display password hashes
- Don't send passwords in URLs or GET requests

## Salt Rounds Configuration

The module uses **12 salt rounds** by default, which provides a good balance between security and performance.

**Hash time benchmarks:**
- 10 rounds: ~100ms
- 12 rounds: ~250ms (current)
- 14 rounds: ~1000ms

If you need to adjust salt rounds in the future, modify the `SALT_ROUNDS` constant in `src/lib/password.ts`.

## Testing

The password utilities have comprehensive test coverage (40 tests):

```bash
npm test -- password.test.ts
```

**Test categories:**
- Password hashing
- Password comparison
- Password strength validation
- Combined validation and hashing
- Rehashing detection
- Integration tests

## Integration with NextAuth.js

The password utilities are already integrated with NextAuth.js authentication:

```typescript
// In src/lib/auth.ts
import { comparePassword } from "@/lib/password";

// Used in credential provider
const isPasswordValid = await comparePassword(
  credentials.password as string,
  user.passwordHash
);
```

## TypeScript Types

```typescript
interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
}
```

## Error Messages

The validation function returns user-friendly error messages:

- "Password is required"
- "Password must be at least 8 characters long"
- "Password must contain at least one uppercase letter"
- "Password must contain at least one lowercase letter"
- "Password must contain at least one number"
- "Password must contain at least one special character"

These messages can be displayed directly to users in forms.

## Related Files

- `src/lib/password.ts` - Main implementation
- `src/lib/password.test.ts` - Test suite
- `src/lib/auth.ts` - NextAuth.js integration
- `src/lib/auth-helpers.ts` - Authentication helpers

## Support

For questions or issues with password utilities, refer to:
- Requirement 33.4 in requirements.md
- Task 9.3 in tasks.md
- NextAuth.js documentation: https://next-auth.js.org/
