# Tenant Registration API

## Overview

The tenant registration endpoint allows new users to create a TENANT account on the Nestify platform. This endpoint handles validation, duplicate detection, password hashing, and email verification token generation.

## Endpoint

```
POST /api/auth/register
```

## Requirements

- **7.1-7.2**: Tenant registration with name, email, phone, and password
- **7.5**: Email and phone format validation
- **7.6**: Duplicate email/phone detection
- **7.7**: Email verification token generation

## Request Body

```typescript
{
  firstName: string;     // Min 2, Max 50 characters
  lastName: string;      // Min 2, Max 50 characters
  email: string;         // Valid email format
  phone: string;         // 10-digit Indian mobile (6-9 start), accepts +91 prefix
  password: string;      // Min 8 chars, must include: uppercase, lowercase, number, special char
  referralCode?: string; // Optional referral code from existing user
}
```

## Success Response (201 Created)

```json
{
  "success": true,
  "message": "Registration successful. Please check your email to verify your account.",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "TENANT"
  }
}
```

## Error Responses

### Validation Error (400 Bad Request)

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please enter a valid email address"
    },
    {
      "field": "password",
      "message": "Password must contain at least one uppercase letter"
    }
  ]
}
```

### Duplicate Email (409 Conflict)

```json
{
  "success": false,
  "message": "An account with this email already exists",
  "errors": [
    {
      "field": "email",
      "message": "This email is already registered"
    }
  ]
}
```

### Duplicate Phone (409 Conflict)

```json
{
  "success": false,
  "message": "An account with this phone number already exists",
  "errors": [
    {
      "field": "phone",
      "message": "This phone number is already registered"
    }
  ]
}
```

### Server Error (500 Internal Server Error)

```json
{
  "success": false,
  "message": "An error occurred during registration. Please try again."
}
```

## Validation Rules

### Email
- Required
- Must be valid email format (user@domain.tld)
- Case-insensitive (stored as lowercase)
- Must be unique

### Phone
- Required
- Must be 10-digit Indian mobile number starting with 6-9
- Accepts formats:
  - `9876543210`
  - `+919876543210`
  - `+91 9876543210`
- Normalized to 10 digits (country code removed)
- Must be unique

### Password
Password must meet the following strength requirements (33.4):
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)

### Name Fields
- First name: 2-50 characters, required
- Last name: 2-50 characters, required

### Referral Code
- Optional
- If provided but invalid, registration proceeds without referral link
- If valid, creates a referral record with PENDING status

## Features

### Password Security
- Passwords are hashed using bcrypt with 12 salt rounds
- Plain text passwords are never stored
- Password strength validation before hashing

### Email Verification
- Secure random token generated (64 hex characters)
- Token expires in 24 hours
- Stored in `emailVerificationToken` and `emailVerificationExpiry` fields
- Email sending will be implemented in Task 11.1

### Phone Normalization
- Country code (+91) and spaces automatically removed
- Stored in standard 10-digit format

### Referral System
- Valid referral codes create PENDING referral records
- Default reward amount: 100 (configurable)
- Invalid codes don't block registration

### Account Defaults
- Role: TENANT
- Email verified: false
- Phone verified: false
- Active: true
- Unique referral code auto-generated

## Usage Example

```typescript
const response = await fetch('/api/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+919876543210',
    password: 'SecurePass123!',
    referralCode: 'optional-code'
  }),
});

const data = await response.json();

if (data.success) {
  console.log('Registration successful:', data.user);
  // Redirect to email verification page or login
} else {
  console.error('Registration failed:', data.errors);
  // Display errors to user
}
```

## Database Schema

### User Table Fields (Relevant)
- `id`: UUID (auto-generated)
- `email`: String (unique, indexed)
- `phone`: String (unique, indexed)
- `passwordHash`: String
- `role`: UserRole (TENANT)
- `firstName`: String
- `lastName`: String
- `emailVerified`: Boolean (default: false)
- `emailVerificationToken`: String (nullable)
- `emailVerificationExpiry`: DateTime (nullable)
- `phoneVerified`: Boolean (default: false)
- `active`: Boolean (default: true)
- `referralCode`: String (unique, auto-generated UUID)
- `referredBy`: String (nullable, user ID)
- `createdAt`: DateTime (auto)
- `updatedAt`: DateTime (auto)

## Next Steps

1. **Task 11.1**: Set up email service (SendGrid/SES) to send verification emails
2. **Task 11.2**: Create email verification endpoint to validate tokens
3. **Task 13**: Build registration UI component

## Related Files

- **Route Handler**: `src/app/api/auth/register/route.ts`
- **Validation**: `src/lib/validation.ts`
- **Token Generation**: `src/lib/tokens.ts`
- **Password Utilities**: `src/lib/password.ts`
- **Tests**: `src/app/api/auth/register/route.test.ts`
- **Database Schema**: `prisma/schema.prisma`

## Testing

Run the test suite:

```bash
npm test -- src/app/api/auth/register/route.test.ts
```

Test coverage includes:
- ✅ Successful registration
- ✅ Phone number normalization
- ✅ Duplicate email detection
- ✅ Duplicate phone detection
- ✅ Email format validation
- ✅ Phone format validation
- ✅ Password strength validation
- ✅ Missing required fields
- ✅ Referral code handling (valid and invalid)
- ✅ Email verification token generation
