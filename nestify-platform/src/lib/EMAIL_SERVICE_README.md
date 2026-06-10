# Email Service Documentation

## Overview

The Email Service module provides email sending functionality for the Nestify platform using SendGrid. It supports various email templates for different use cases including verification emails, password resets, welcome messages, and transactional notifications.

## Features

- 🎨 **Beautiful HTML Templates**: Responsive, mobile-friendly email templates
- 📧 **Multiple Email Types**: Support for 8+ different email scenarios
- 🔒 **Secure**: Environment-based configuration with validation
- ✅ **Type-Safe**: Full TypeScript support with proper type definitions
- 🧪 **Tested**: Comprehensive unit test coverage
- 📊 **Error Handling**: Robust error handling with detailed error messages

## Setup

### 1. Install Dependencies

The required dependencies are already installed:
- `@sendgrid/mail` - SendGrid SDK for Node.js
- `@types/sendgrid` - TypeScript type definitions

### 2. Configure Environment Variables

Add the following to your `.env` file:

```env
# SendGrid Configuration
SENDGRID_API_KEY="your-sendgrid-api-key"
SENDGRID_FROM_EMAIL="noreply@apnaaghar.com"

# Required for email links
NEXTAUTH_URL="http://localhost:3000"  # Change to your domain in production
```

### 3. Get SendGrid API Key

1. Sign up for a free SendGrid account at https://sendgrid.com/
2. Navigate to Settings → API Keys
3. Create a new API key with "Mail Send" permissions
4. Copy the API key and add it to your `.env` file

**Free Tier Limits:**
- 100 emails per day (free forever)
- For production, upgrade to a paid plan

## Usage

### Import the Service

```typescript
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  isEmailServiceConfigured,
} from '@/lib/email';
```

### Send Verification Email

Used during user registration to verify email addresses.

```typescript
const result = await sendVerificationEmail(
  'user@example.com',
  'John Doe',
  'verification-token-123',
  'TENANT'
);

if (result.success) {
  console.log('Verification email sent successfully');
} else {
  console.error('Failed to send email:', result.error);
}
```

**Email Features:**
- ✅ Verification link with token
- ⏰ Expiration notice (24 hours)
- 🎨 Branded HTML template
- 📱 Mobile-responsive design
- 🔗 Alternative text link if button doesn't work

### Send Password Reset Email

Used when users request to reset their password.

```typescript
const result = await sendPasswordResetEmail(
  'user@example.com',
  'John Doe',
  'reset-token-456'
);

if (result.success) {
  console.log('Password reset email sent');
} else {
  console.error('Failed to send email:', result.error);
}
```

**Email Features:**
- 🔐 Password reset link with token
- ⏰ Expiration notice (1 hour)
- ⚠️ Security warning for unintended requests
- 🎨 Distinct styling with red accent for security

### Send Welcome Email

Sent after email verification is complete.

```typescript
const result = await sendWelcomeEmail(
  'user@example.com',
  'John Doe',
  'TENANT'
);

if (result.success) {
  console.log('Welcome email sent');
} else {
  console.error('Failed to send email:', result.error);
}
```

**Email Features:**
- 🎉 Celebration message
- 📋 Role-specific feature list (different for Tenant, Landlord, Food Vendor)
- 🔗 Dashboard link to get started
- 💡 Support information

### Check Service Configuration

Before attempting to send emails, check if the service is configured:

```typescript
if (isEmailServiceConfigured()) {
  // Send emails
  await sendVerificationEmail(...);
} else {
  console.warn('Email service not configured - skipping email');
  // Handle gracefully (log, queue for later, etc.)
}
```

## Email Templates

### Available Templates

1. **Verification Email** (`verification`)
   - Purpose: Verify user email during registration
   - Expiry: 24 hours
   - CTA: "Verify Email Address"

2. **Password Reset** (`password-reset`)
   - Purpose: Allow users to reset forgotten passwords
   - Expiry: 1 hour
   - CTA: "Reset Password"

3. **Welcome Email** (`welcome`)
   - Purpose: Welcome verified users and guide them
   - Features: Role-specific content
   - CTA: "Go to Dashboard"

### Template Structure

All templates follow a consistent structure:
- **Header**: Nestify logo and branding
- **Main Content**: Message body with clear hierarchy
- **CTA Button**: Primary action button
- **Alternative Link**: Text link as fallback
- **Footer**: Contact information and branding

### Template Customization

To customize templates, edit the template functions in `src/lib/email.ts`:
- `generateVerificationEmailHtml()`
- `generatePasswordResetEmailHtml()`
- `generateWelcomeEmailHtml()`

## API Reference

### `sendVerificationEmail(to, userName, verificationToken, role)`

Send an email verification link to a user.

**Parameters:**
- `to` (string): Recipient email address
- `userName` (string): User's full name
- `verificationToken` (string): Unique verification token
- `role` (string): User role (TENANT, LANDLORD, FOOD_VENDOR, etc.)

**Returns:** `Promise<{ success: boolean; error?: string }>`

---

### `sendPasswordResetEmail(to, userName, resetToken)`

Send a password reset link to a user.

**Parameters:**
- `to` (string): Recipient email address
- `userName` (string): User's full name
- `resetToken` (string): Unique reset token

**Returns:** `Promise<{ success: boolean; error?: string }>`

---

### `sendWelcomeEmail(to, userName, role)`

Send a welcome email after successful verification.

**Parameters:**
- `to` (string): Recipient email address
- `userName` (string): User's full name
- `role` (string): User role for personalized content

**Returns:** `Promise<{ success: boolean; error?: string }>`

---

### `isEmailServiceConfigured()`

Check if the email service is properly configured.

**Returns:** `boolean` - True if SENDGRID_API_KEY is set

---

### `sendEmail(data)`

Generic email sending function (advanced use).

**Parameters:**
- `data` (EmailData): Email data object with type-specific fields

**Returns:** `Promise<{ success: boolean; error?: string }>`

## Error Handling

The email service provides graceful error handling:

```typescript
const result = await sendVerificationEmail(...);

if (!result.success) {
  switch (result.error) {
    case 'Email service not configured':
      // Handle missing API key
      break;
    case 'Invalid email data: missing required fields':
      // Handle validation errors
      break;
    default:
      // Handle SendGrid errors
      console.error('Email error:', result.error);
  }
}
```

## Testing

### Run Unit Tests

```bash
npm test email.test.ts
```

### Test Coverage

The test suite covers:
- ✅ Successful email sending
- ✅ Email content validation
- ✅ Link generation
- ✅ Role-specific content
- ✅ Error scenarios
- ✅ Configuration checks

### Manual Testing in Development

To test email sending in development:

1. **Use a test email service** (recommended):
   - [Mailtrap.io](https://mailtrap.io/) - Free email testing sandbox
   - [Ethereal Email](https://ethereal.email/) - Disposable test accounts

2. **Create a test script**:

```typescript
// scripts/test-email.ts
import { sendVerificationEmail } from '@/lib/email';

async function testEmail() {
  const result = await sendVerificationEmail(
    'test@example.com',
    'Test User',
    'test-token-123',
    'TENANT'
  );
  
  console.log('Result:', result);
}

testEmail();
```

3. **Run the test**:

```bash
ts-node scripts/test-email.ts
```

## Production Considerations

### 1. Email Deliverability

To ensure emails reach users' inboxes:

- **Verify your domain** with SendGrid
- **Set up SPF, DKIM, and DMARC** records
- **Use a custom domain** instead of generic addresses
- **Monitor bounce rates** and invalid addresses
- **Implement unsubscribe** links (for marketing emails)

### 2. Rate Limiting

SendGrid has rate limits based on your plan:
- **Free**: 100 emails/day
- **Essentials**: 40,000 emails/month
- **Pro**: 100,000+ emails/month

Implement queuing for high-volume scenarios:

```typescript
// Use a queue system like Bull or Agenda
import Queue from 'bull';

const emailQueue = new Queue('emails');

emailQueue.process(async (job) => {
  await sendEmail(job.data);
});

// Add to queue instead of sending directly
await emailQueue.add({ type: 'verification', ... });
```

### 3. Error Monitoring

Integrate with monitoring services:

```typescript
import * as Sentry from '@sentry/node';

try {
  await sendEmail(data);
} catch (error) {
  Sentry.captureException(error);
  throw error;
}
```

### 4. Retry Logic

Implement retry logic for transient failures:

```typescript
async function sendEmailWithRetry(data: EmailData, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const result = await sendEmail(data);
    
    if (result.success) {
      return result;
    }
    
    if (attempt < maxRetries) {
      // Wait before retrying (exponential backoff)
      await new Promise(resolve => 
        setTimeout(resolve, Math.pow(2, attempt) * 1000)
      );
    }
  }
  
  return { success: false, error: 'Max retries exceeded' };
}
```

## Troubleshooting

### Emails Not Sending

1. **Check API Key**: Verify `SENDGRID_API_KEY` is set correctly
2. **Check Logs**: Look for error messages in console
3. **Verify Email**: Ensure sender email is verified in SendGrid
4. **Check Spam**: Test emails may land in spam folder

### Common Errors

**"Email service not configured"**
- Solution: Add `SENDGRID_API_KEY` to `.env`

**"Invalid email format"**
- Solution: Validate email addresses before sending

**"403 Forbidden"**
- Solution: Verify your API key has Mail Send permissions

**"Rate limit exceeded"**
- Solution: Upgrade your SendGrid plan or implement queuing

## Future Enhancements

Planned features for future implementation:

- [ ] Booking confirmation emails
- [ ] Payment receipt emails
- [ ] Maintenance request notifications
- [ ] Subscription expiry reminders
- [ ] Email analytics and tracking
- [ ] Unsubscribe management
- [ ] Email templates builder (admin panel)
- [ ] Multi-language support
- [ ] Email preferences per user

## Support

For issues or questions:
- **Email Service**: Check SendGrid documentation
- **Platform**: Contact support@apnaaghar.com
- **Code Issues**: Create an issue in the repository

## License

This email service module is part of the Nestify platform and follows the same license.
