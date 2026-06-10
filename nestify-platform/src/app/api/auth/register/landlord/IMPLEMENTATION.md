# Landlord Registration Implementation

## Status: ✅ COMPLETED

### Implementation Summary

The landlord registration endpoint has been fully implemented at `/api/auth/register/landlord` with all required features from **Requirement 7.3**.

### Features Implemented

#### 1. **Endpoint Structure**
- **Route**: `POST /api/auth/register/landlord`
- **Content-Type**: `multipart/form-data` (for file uploads)
- **Location**: `src/app/api/auth/register/landlord/route.ts`

#### 2. **Form Data Handling**
The endpoint accepts the following fields:

**Required Fields:**
- `firstName`: string (2-50 characters)
- `lastName`: string (2-50 characters)
- `email`: string (valid email format)
- `phone`: string (valid Indian phone number)
- `password`: string (minimum 8 characters)
- `documents[]`: File[] (1-5 files required)

**Optional Fields:**
- `referralCode`: string (for referral program)

#### 3. **Document Upload Integration**
- Validates 1-5 ownership documents required
- Supported formats: PDF, JPEG, PNG
- Maximum file size: 10MB per document (using `validateDocument` from storage service)
- Documents are uploaded to storage service (AWS S3/Cloudinary)
- Document URLs are stored in the `Document` table
- Documents are linked to verification request

#### 4. **Verification Request Creation**
- Automatically creates a `VerificationRequest` record with:
  - `requestType`: "PROPERTY"
  - `status`: "PENDING"
  - `submittedBy`: user ID
  - `documents`: array of uploaded document URLs
- Admin can review the documents and approve/reject the landlord

#### 5. **User Account Creation**
- Creates user with role `LANDLORD`
- Stores hashed password using bcrypt
- Generates email verification token
- Sets `emailVerified` to false (requires email verification)
- Normalizes phone number (removes country code)
- Handles referral code if provided

#### 6. **Database Transactions**
All operations are wrapped in a Prisma transaction to ensure atomicity:
1. Create User record
2. Create Document records (one for each uploaded file)
3. Create VerificationRequest record
4. Create Referral record (if referral code is valid)

### Validation Rules

#### Form Validation
- **Email**: Valid email format (using Zod schema)
- **Phone**: Valid Indian phone number (10 digits, optionally with +91 prefix)
- **Password**: Minimum 8 characters, validated using `validateAndHashPassword`
- **First/Last Name**: 2-50 characters

#### Document Validation
- **Minimum**: 1 document required
- **Maximum**: 5 documents allowed
- **File Types**: PDF, JPEG, PNG (validated using `validateDocument`)
- **File Size**: Maximum 10MB per file

#### Duplicate Detection
- Checks for existing users with same email (case-insensitive)
- Checks for existing users with same phone number
- Returns 409 Conflict status if duplicate found

### Error Handling

The endpoint returns appropriate HTTP status codes:

- **201 Created**: Successful registration
- **400 Bad Request**: Validation errors, missing documents, invalid file types
- **409 Conflict**: Duplicate email or phone number
- **500 Internal Server Error**: Server errors, upload failures

### Response Format

#### Success Response (201)
```json
{
  "success": true,
  "message": "Registration successful. Your documents are under review. Please check your email to verify your account.",
  "user": {
    "id": "uuid",
    "email": "landlord@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "LANDLORD"
  }
}
```

#### Error Response (400/409/500)
```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "fieldName",
      "message": "Specific error message"
    }
  ]
}
```

### Testing

A comprehensive test suite is provided in `route.test.ts` with the following test categories:

1. **Successful Registration**: Tests valid registration with documents
2. **Validation Errors**: Tests various validation scenarios
3. **Duplicate Detection**: Tests email and phone duplication checks
4. **Document Upload**: Tests document upload failures
5. **Verification Request**: Tests verification request creation

### Integration with Other Components

#### Storage Service (`src/lib/storage.ts`)
- Uses `validateDocument()` for document validation
- Uses `uploadImage()` for document upload (supports both PDF and images)
- Configurable storage provider (AWS S3 or Cloudinary)

#### Token Generation (`src/lib/tokens.ts`)
- Uses `generateEmailVerificationToken()` for email verification
- Token expires in 24 hours

#### Password Validation (`src/lib/password.ts`)
- Uses `validateAndHashPassword()` for secure password handling
- Implements bcrypt hashing with salt rounds

#### Validation (`src/lib/validation.ts`)
- Uses `emailSchema` and `phoneSchema` for input validation
- Uses `normalizePhone()` to standardize phone number format

#### Database (`prisma/schema.prisma`)
- Creates records in `User`, `Document`, `VerificationRequest`, and optionally `Referral` tables
- Uses transaction for atomic operations

### Requirements Coverage

✅ **Requirement 7.3**: "WHEN a Landlord registers, THE Nestify_Platform SHALL capture name, email, phone number, password, and property ownership documents"
- All fields are captured and validated
- Documents are uploaded and stored
- Verification request is created automatically

✅ **Requirement 7.5**: "WHEN registration data is submitted, THE Nestify_Platform SHALL validate email format and phone number format"
- Email format validated using Zod schema
- Phone number format validated for Indian numbers

✅ **Requirement 7.6**: "WHEN a duplicate email is detected, THE Nestify_Platform SHALL display an error message and prevent registration"
- Duplicate detection for both email and phone
- Returns 409 status with error message

✅ **Requirement 7.7**: "WHEN registration is successful, THE Nestify_Platform SHALL send a verification email within 1 minute"
- Email verification token generated and stored
- TODO: Email sending will be implemented in Task 11.1

### Usage Example

```bash
# Using curl to test the endpoint
curl -X POST http://localhost:3000/api/auth/register/landlord \
  -F "firstName=John" \
  -F "lastName=Doe" \
  -F "email=john@example.com" \
  -F "phone=9876543210" \
  -F "password=SecurePass123" \
  -F "documents=@/path/to/ownership1.pdf" \
  -F "documents=@/path/to/ownership2.pdf"
```

### Next Steps

The following tasks are still pending:

1. **Task 11.1**: Set up email service to send verification emails
2. **Email Template**: Create landlord-specific email template mentioning document review
3. **Admin Dashboard**: Implement verification review interface for admins

### Notes

- The implementation follows the same pattern as tenant registration (`route.ts`)
- Documents are stored in the `ownership-documents` folder in the storage service
- The landlord cannot list properties until their account is verified by an admin
- Email verification is still required in addition to document verification
