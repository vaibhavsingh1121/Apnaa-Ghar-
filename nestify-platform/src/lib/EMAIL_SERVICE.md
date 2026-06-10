# Email Service Documentation

## Overview

The Nestify email service provides a robust and modular email sending system using SendGrid. It supports multiple email templates for different use cases including verification emails, password resets, welcome messages, and more.

## Features

- ✅ **SendGrid Integration**: Industry-standard email delivery with 99.99% uptime
- ✅ **Template System**: Modular HTML email templates with responsive design
- ✅ **Type Safety**: Full TypeScript support with type-safe email data
- ✅ **Error Handling**: Comprehensive error handling with detailed error messages
- ✅ **Development Testing**: Built-in test script for verifying email configuration
- ✅ **HTML & Text**: HTML email templates with proper fallback text
- ✅ **Branding**: Professional email templates matching Nestify branding

## Email Templates

### 1. Verification Email
Sent when a user registers to verify their email address.

**Function**: `sendVerificationEmail(to, userName, verificationToken, role)`

**Features**:
- 24-hour token expiration notice
- Role-specific welcome message
- Branded HTML template
- Alternative link for button failures

**Example**:
```typescript
import { sendVerificationEmail } from '@/lib/email';

await sendVerificationEmail(
  'user@example.com',
  'John Doe',
  'verification-token-123',
  'TENANT'
);
```

### 2. Password Reset Email
Sent when a user requests to reset their password.

**Function**: `sendPasswordResetEmail(to, userName, resetToken)`

**Features**:
- 1-hour token expiration notice
- Security warnings
- Clear call-to-action
- Alternative link for button failures

**Example**:
```typescript
import { sendPasswordResetEmail } from '@/lib/email';

await sendPasswordResetEmail(
  'user@example.com',
  'John Doe',
  'reset-token-456'
);
```

### 3. Welcome Email
Sent after email verification is successful.

**Function**: `sendWelcomeEmail(to, userName, role)`

**Features**:
- Role-specific feature highlights
- Getting started guidance
- Dashboard link
- Support contact information

**Example**:
```typescript
import { sendWelcomeEmail } from '@/lib/email';

await sendWelcomeEmail(
  'user@example.com',
  'John Doe',
  'LANDLORD'
);
```

## Configuration

### Environment Variables

Add these variables to your `.env` file:

```bash
# SendGrid Configuration (Required)
SENDGRID_API_KEY="your-sendgrid-api-key-here"
SENDGRID_FROM_EMAIL="noreply@apnaaghar.com"

# Test Email Address (Optional - for development testing)
TEST_EMAIL="your-email@example.com"

# Base URL (Required)
NEXTAUTH_URL="http://localhost:3000"
```

### Getting a SendGrid API Key

1. **Sign up** for a free SendGrid account at [https://sendgrid.com/](https://sendgrid.com/)
   - Free tier: 100 emails/day (sufficient for development)
   - No credit card required

2. **Create an API Key**:
   - Go to Settings → API Keys
   - Click "Create API Key"
   - Choose "Restricted Access"
   - Enable "Mail Send" permission only
   - Copy the API key (you'll only see it once!)

3. **Verify Sender Identity** (Important for deliverability):
   - Go to Settings → Sender Authentication
   - Verify your sender email address
   - Follow SendGrid's verification process

4. **Add to .env**:
   ```bash
   SENDGRID_API_KEY="SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
   SENDGRID_FROM_EMAIL="noreply@yourdomain.com"
   ```

## Testing

### Running Unit Tests

```bash
npm test -- src/lib/email.test.ts
```

The test suite includes:
- ✅ Verification email sending
- ✅ Password reset email sending
- ✅ Welcome email with role-specific content
- ✅ Email link generation
- ✅ Error handling
- ✅ Configuration validation

### Testing Email Delivery

Test actual email delivery using the provided test script:

```bash
npm run test:email
```

This will:
1. Check if SendGrid is configured
2. Send test emails for all template types
3. Verify email delivery
4. Provide detailed feedback

**Before running**:
- Ensure `SENDGRID_API_KEY` is set in `.env`
- Set `TEST_EMAIL` to your email address
- Check your inbox (and spam folder)

## Usage in Application

### In API Routes

```typescript
// In /api/auth/register/route.ts
import { sendVerificationEmail } from '@/lib/email';

export async function POST(request: Request) {
  // ... registration logic ...
  
  const result = await sendVerificationEmail(
    user.email,
    user.name,
    verificationToken,
    user.role
  );
  
  if (!result.success) {
    console.error('Failed to send verification email:', result.error);
    // Handle error appropriately
  }
  
  return NextResponse.json({ success: true });
}
```

### In Server Actions

```typescript
// In server actions
'use server';

import { sendPasswordResetEmail } from '@/lib/email';

export async function forgotPassword(email: string) {
  // ... logic to find user and generate token ...
  
  const result = await sendPasswordResetEmail(
    user.email,
    user.name,
    resetToken
  );
  
  return result;
}
```

### Checking Configuration

```typescript
import { isEmailServiceConfigured } from '@/lib/email';

if (!isEmailServiceConfigured()) {
  console.error('Email service is not configured');
  // Redirect to setup page or show warning
}
```

## Adding New Email Templates

To add a new email template:

1. **Define the email data interface** in `src/lib/email.ts`:

```typescript
export interface MyNewEmailData extends BaseEmailData {
  type: 'my-new-email';
  userName: string;
  // Add any additional fields needed
  customField: string;
}
```

2. **Add the type to the EmailData union**:

```typescript
export type EmailData =
  | VerificationEmailData
  | PasswordResetEmailData
  | WelcomeEmailData
  | MyNewEmailData; // Add here
```

3. **Create the HTML template function**:

```typescript
function generateMyNewEmailHtml(data: MyNewEmailData): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <!-- Use existing template styles -->
    </head>
    <body>
      <div class="container">
        <!-- Your email content -->
      </div>
    </body>
    </html>
  `;
}
```

4. **Add to the generateEmailHtml switch statement**:

```typescript
function generateEmailHtml(data: EmailData): string {
  switch (data.type) {
    // ... existing cases ...
    case 'my-new-email':
      return generateMyNewEmailHtml(data);
    default:
      throw new Error(`Unsupported email template type: ${(data as any).type}`);
  }
}
```

5. **Create a helper function** (optional):

```typescript
export async function sendMyNewEmail(
  to: string,
  userName: string,
  customField: string
): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    type: 'my-new-email',
    to,
    subject: 'My New Email Subject',
    userName,
    customField,
  });
}
```

6. **Add tests** in `src/lib/email.test.ts`:

```typescript
describe('sendMyNewEmail', () => {
  it('should send my new email with correct data', async () => {
    // Test implementation
  });
});
```

## Email Template Design Guidelines

### HTML Structure
- Use inline CSS for maximum email client compatibility
- Keep max-width to 600px for readability
- Use tables for complex layouts (some email clients don't support flexbox)
- Test in multiple email clients (Gmail, Outlook, Apple Mail, etc.)

### Colors (Nestify Brand)
- Primary: `#2563eb` (Blue)
- Primary Hover: `#1d4ed8`
- Danger: `#dc2626` (Red for important actions)
- Success: `#10b981` (Green for confirmations)
- Background: `#f4f4f4`
- Text: `#333333`

### Typography
- Font Family: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`
- Heading: 24-32px, color `#1e40af`
- Body: 16px, line-height 1.6
- Footer: 14px, color `#6b7280`

### Call-to-Action Buttons
- Minimum size: 44px height, 32px padding horizontal
- Border radius: 6px
- Use `<a>` tags with `display: inline-block`
- Include alternative text link below button

### Responsive Design
- Test on mobile devices (320px - 480px)
- Use responsive meta tag: `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- Buttons should be full-width on mobile

## Security Considerations

### Token Handling
- **Never log tokens** in production
- Use cryptographically secure random tokens
- Set appropriate expiration times:
  - Verification: 24 hours
  - Password reset: 1 hour
- Hash tokens before storing in database

### Email Content
- **Never include sensitive information** (passwords, full account details)
- Use generic language to prevent phishing assistance
- Include warning messages for unsolicited emails

### Rate Limiting
Implement rate limiting for email sending:
- Max 3 verification emails per hour per user
- Max 5 password reset requests per hour per user
- Track failed attempts in database

## Troubleshooting

### Emails Not Sending

1. **Check Configuration**:
   ```bash
   npm run test:email
   ```

2. **Verify API Key**:
   - Ensure key has "Mail Send" permission
   - Check key hasn't expired
   - Verify key is correctly set in `.env`

3. **Check SendGrid Dashboard**:
   - View activity log
   - Check for blocked emails
   - Verify sender authentication

### Emails Going to Spam

1. **Verify Sender Domain**:
   - Complete SendGrid sender authentication
   - Add SPF and DKIM records to DNS
   - Use a domain you own

2. **Email Content**:
   - Avoid spam trigger words
   - Include unsubscribe link (for marketing emails)
   - Balance text and images

3. **Warm Up Your Domain**:
   - Start with low volume
   - Gradually increase sending volume
   - Monitor bounce rates

### Development Testing

For development, consider using:
- **Mailtrap.io**: Email sandbox for testing (100 emails/month free)
- **Ethereal Email**: Free fake SMTP service
- **SendGrid Sandbox Mode**: Test mode that doesn't send actual emails

## Production Checklist

Before going to production:

- [ ] SendGrid account upgraded (if needed)
- [ ] Sender domain authenticated (SPF, DKIM, DMARC)
- [ ] Production API key created with minimal permissions
- [ ] Environment variables set in production environment
- [ ] Rate limiting implemented
- [ ] Email sending monitored (bounce rates, spam reports)
- [ ] Unsubscribe mechanism implemented (if sending marketing emails)
- [ ] Privacy policy updated with email handling details
- [ ] Backup email provider configured (optional but recommended)

## Support

### Resources
- [SendGrid Documentation](https://docs.sendgrid.com/)
- [Email Template Best Practices](https://sendgrid.com/blog/email-design-best-practices/)
- [Email on Acid Testing](https://www.emailonacid.com/) (for thorough email client testing)

### Getting Help
For issues with the email service:
1. Check the logs for error messages
2. Review the troubleshooting section above
3. Test with the provided test script
4. Check SendGrid activity dashboard
5. Contact support@apnaaghar.com

---

**Last Updated**: January 2025
**Maintainer**: Nestify Development Team
