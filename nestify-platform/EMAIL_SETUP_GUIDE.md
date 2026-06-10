# Email Service Setup Guide

This guide will walk you through setting up the email service for the Nestify platform using SendGrid.

## 📋 Overview

The Nestify platform uses SendGrid to send transactional emails including:
- ✉️ Email verification for new users
- 🔑 Password reset emails
- 👋 Welcome emails after verification
- 📬 Notification emails (future)

## 🚀 Quick Start

### Step 1: Create a SendGrid Account

1. Go to [https://sendgrid.com/](https://sendgrid.com/)
2. Click "Start for Free"
3. Fill out the registration form
4. Verify your email address
5. Complete the onboarding process

**Free Tier Benefits:**
- 100 emails per day (forever free)
- No credit card required
- Full API access

### Step 2: Create an API Key

1. Log in to your SendGrid account
2. Navigate to **Settings** → **API Keys**
3. Click **Create API Key**
4. Name: `Nestify Development` (or any descriptive name)
5. Choose **Restricted Access**
6. Enable only **Mail Send** permission (Full Access)
7. Click **Create & View**
8. **IMPORTANT**: Copy the API key immediately (you won't see it again!)

Example API key format: `SG.xxxxxxxxxxxxxxxxxxxx.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

### Step 3: Configure Environment Variables

1. Open your `.env` file in the project root
2. Update the following variables:

```bash
# Email Service Configuration
SENDGRID_API_KEY="SG.your-actual-api-key-here"
SENDGRID_FROM_EMAIL="noreply@apnaaghar.com"
TEST_EMAIL="your-email@example.com"
```

**Important Notes:**
- Replace `SG.your-actual-api-key-here` with your actual API key from Step 2
- Use a sender email you own (for testing, any email works, but for production see Step 4)
- Set `TEST_EMAIL` to your personal email for testing

### Step 4: Verify Sender Identity (Recommended for Production)

For better email deliverability and to avoid spam folders:

1. In SendGrid, go to **Settings** → **Sender Authentication**
2. Choose **Single Sender Verification** (easiest) or **Domain Authentication** (best)

#### Option A: Single Sender Verification (Quick)
1. Click **Verify a Single Sender**
2. Fill in your details:
   - From Name: `Nestify Platform`
   - From Email: `noreply@yourdomain.com`
   - Reply To: `support@yourdomain.com`
   - Company: Your company/project name
3. Check your email and click the verification link
4. Update `.env` with the verified email:
   ```bash
   SENDGRID_FROM_EMAIL="noreply@yourdomain.com"
   ```

#### Option B: Domain Authentication (Production-Ready)
1. Click **Authenticate Your Domain**
2. Enter your domain (e.g., `apnaaghar.com`)
3. Add the provided DNS records to your domain registrar
4. Wait for DNS propagation (can take up to 48 hours)
5. Return to SendGrid to verify

**Benefits of Domain Authentication:**
- Better email deliverability
- Branded emails from your domain
- Reduced chance of emails going to spam

## ✅ Testing

### Run Unit Tests

Verify the email service implementation:

```bash
npm test -- src/lib/email.test.ts
```

Expected output: All 13 tests should pass ✅

### Check Configuration

Run the configuration check:

```bash
npm run test:email
```

This will verify:
- ✅ SendGrid API key is set
- ✅ From email is configured
- ✅ Test email is set

### Test Email Sending

To test actual email delivery:

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Test Verification Email:**
   - Register a new user account
   - Check the email inbox (and spam folder)
   - You should receive a verification email

3. **Test Password Reset Email:**
   - Go to forgot password page
   - Enter your email
   - Check inbox for reset email

4. **Test Welcome Email:**
   - Click the verification link from step 2
   - Check inbox for welcome email

## 📚 Documentation

For detailed information about the email service:

- **Implementation Details**: See `src/lib/email.ts`
- **Unit Tests**: See `src/lib/email.test.ts`
- **Complete Documentation**: See `src/lib/EMAIL_SERVICE.md`

## 🔧 Troubleshooting

### Emails Not Being Sent

**Problem**: Emails are not being sent when testing

**Solutions**:
1. Check that `SENDGRID_API_KEY` is correctly set in `.env`
2. Verify the API key has "Mail Send" permission in SendGrid
3. Check the application logs for error messages
4. Ensure you're not hitting the free tier limit (100 emails/day)

### Emails Going to Spam

**Problem**: Emails are delivered but go to spam folder

**Solutions**:
1. Complete Sender Authentication in SendGrid (see Step 4)
2. Use a domain you own for the sender email
3. Add SPF and DKIM records to your domain's DNS
4. Avoid spam trigger words in email content
5. Ask recipients to mark emails as "Not Spam"

### API Key Permission Error

**Problem**: Error message about insufficient permissions

**Solution**:
1. Go to SendGrid → Settings → API Keys
2. Find your API key and click the gear icon
3. Edit permissions to enable "Mail Send" (Full Access)
4. Save and update your `.env` file if the key changed

### Invalid API Key Error

**Problem**: SendGrid returns "Unauthorized" or "Invalid API Key"

**Solutions**:
1. Verify the API key is copied correctly (no extra spaces)
2. Check that the key starts with `SG.`
3. Ensure the key hasn't been deleted in SendGrid dashboard
4. Create a new API key if needed

### Rate Limit Exceeded

**Problem**: Error about too many requests

**Solution**:
- Free tier: 100 emails per day
- Wait for the daily limit to reset (midnight UTC)
- Consider upgrading to a paid plan if needed
- Implement email queueing for high-volume use cases

## 🔒 Security Best Practices

### Protecting Your API Key

1. **Never commit `.env` file to Git**
   - Already added to `.gitignore`
   - Double-check before committing

2. **Use different keys for environments**
   - Development: Separate API key
   - Production: Different API key with stricter controls
   - Never use production keys in development

3. **Rotate keys regularly**
   - Rotate keys every 90 days
   - Rotate immediately if exposed

4. **Restrict permissions**
   - Only enable "Mail Send" permission
   - Never use API keys with full account access

### Production Deployment

When deploying to production:

1. **Create a production API key** in SendGrid
2. **Set environment variables** in your hosting platform:
   - Vercel: Project Settings → Environment Variables
   - Heroku: Config Vars
   - AWS: Secrets Manager or Parameter Store
3. **Complete domain authentication** (see Step 4, Option B)
4. **Set up monitoring**:
   - Monitor SendGrid activity dashboard
   - Track bounce rates and spam reports
   - Set up alerts for delivery issues

## 📊 Monitoring & Analytics

### SendGrid Dashboard

Monitor email performance:

1. Go to SendGrid → Activity Feed
2. View:
   - Emails sent
   - Delivery status
   - Opens (if enabled)
   - Clicks (if enabled)
   - Bounces
   - Spam reports

### Email Metrics to Track

- **Delivery Rate**: Should be > 95%
- **Bounce Rate**: Should be < 5%
- **Spam Report Rate**: Should be < 0.1%

## 🆘 Getting Help

### Resources

- [SendGrid Documentation](https://docs.sendgrid.com/)
- [SendGrid Support](https://support.sendgrid.com/)
- [Email Best Practices](https://sendgrid.com/blog/email-design-best-practices/)

### Contact

For issues with the Nestify email service:
- Check `src/lib/EMAIL_SERVICE.md` for detailed documentation
- Review unit tests in `src/lib/email.test.ts`
- Contact the development team

## ✨ Next Steps

After setting up email service:

1. ✅ Complete user registration flow testing
2. ✅ Test password reset functionality
3. ✅ Verify email deliverability
4. 🔄 Implement additional email templates as needed:
   - Booking confirmations
   - Payment receipts
   - Maintenance request notifications
   - Subscription confirmations

## 📝 Checklist

Before considering email setup complete:

- [ ] SendGrid account created
- [ ] API key created with Mail Send permission
- [ ] Environment variables configured in `.env`
- [ ] Sender identity verified (for production)
- [ ] Unit tests passing
- [ ] Verification email tested
- [ ] Password reset email tested
- [ ] Welcome email tested
- [ ] Emails not going to spam
- [ ] Production API key ready (if deploying)
- [ ] Domain authentication completed (for production)

---

**Last Updated**: January 2025  
**Status**: ✅ Complete and Ready for Use
