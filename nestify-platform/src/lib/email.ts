/**
 * Email Service Module
 * 
 * Provides email sending functionality using SendGrid.
 * Supports different email templates for various use cases.
 * 
 * Environment Variables Required:
 * - SENDGRID_API_KEY: SendGrid API key
 * - SENDGRID_FROM_EMAIL: Sender email address
 * - NEXTAUTH_URL: Base URL for email links
 */

import sgMail from '@sendgrid/mail';

// Initialize SendGrid with API key
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || 'noreply@apnaaghar.com';
const BASE_URL = process.env.NEXTAUTH_URL || 'http://localhost:3000';

// Initialize SendGrid if API key is available
if (SENDGRID_API_KEY) {
  try {
    sgMail.setApiKey(SENDGRID_API_KEY);
  } catch (e) {
    console.warn('⚠️ Failed to set SendGrid API key:', e instanceof Error ? e.message : String(e));
  }
} else {
  console.warn('⚠️ SENDGRID_API_KEY is not configured. Email functionality will not work.');
}

/**
 * Email template types
 */
export type EmailType = 
  | 'verification'
  | 'password-reset'
  | 'welcome'
  | 'booking-confirmation'
  | 'payment-confirmation'
  | 'maintenance-request'
  | 'subscription-confirmation'
  | 'subscription-expiry';

/**
 * Base email template data
 */
interface BaseEmailData {
  to: string;
  subject: string;
}

/**
 * Verification email data
 */
export interface VerificationEmailData extends BaseEmailData {
  type: 'verification';
  userName: string;
  verificationToken: string;
  role: string;
}

/**
 * Password reset email data
 */
export interface PasswordResetEmailData extends BaseEmailData {
  type: 'password-reset';
  userName: string;
  resetToken: string;
}

/**
 * Welcome email data
 */
export interface WelcomeEmailData extends BaseEmailData {
  type: 'welcome';
  userName: string;
  role: string;
}

/**
 * Booking confirmation email data
 */
export interface BookingConfirmationEmailData extends BaseEmailData {
  type: 'booking-confirmation';
  userName: string;
  propertyName: string;
  visitDate: string;
  visitTime: string;
  landlordContact: string;
}

/**
 * Payment confirmation email data
 */
export interface PaymentConfirmationEmailData extends BaseEmailData {
  type: 'payment-confirmation';
  userName: string;
  amount: number;
  paymentType: string;
  transactionId: string;
  paymentDate: string;
}

/**
 * Maintenance request email data
 */
export interface MaintenanceRequestEmailData extends BaseEmailData {
  type: 'maintenance-request';
  landlordName: string;
  tenantName: string;
  propertyName: string;
  requestTitle: string;
  requestDescription: string;
  urgency: string;
}

/**
 * Subscription confirmation email data
 */
export interface SubscriptionConfirmationEmailData extends BaseEmailData {
  type: 'subscription-confirmation';
  userName: string;
  vendorName: string;
  planName: string;
  startDate: string;
  price: number;
}

/**
 * Subscription expiry reminder email data
 */
export interface SubscriptionExpiryEmailData extends BaseEmailData {
  type: 'subscription-expiry';
  userName: string;
  vendorName: string;
  planName: string;
  expiryDate: string;
}

/**
 * Union type for all email data types
 */
export type EmailData =
  | VerificationEmailData
  | PasswordResetEmailData
  | WelcomeEmailData
  | BookingConfirmationEmailData
  | PaymentConfirmationEmailData
  | MaintenanceRequestEmailData
  | SubscriptionConfirmationEmailData
  | SubscriptionExpiryEmailData;

/**
 * Generate verification email HTML template
 */
function generateVerificationEmailHtml(data: VerificationEmailData): string {
  const verificationLink = `${BASE_URL}/api/auth/verify-email?token=${data.verificationToken}`;
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your Email - Nestify</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f4f4f4;
    }
    .container {
      background-color: #ffffff;
      border-radius: 8px;
      padding: 40px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    .logo {
      text-align: center;
      margin-bottom: 30px;
    }
    .logo h1 {
      color: #2563eb;
      margin: 0;
      font-size: 32px;
    }
    h2 {
      color: #1e40af;
      margin-bottom: 20px;
    }
    .button {
      display: inline-block;
      background-color: #2563eb;
      color: #ffffff !important;
      text-decoration: none;
      padding: 14px 32px;
      border-radius: 6px;
      margin: 20px 0;
      font-weight: 600;
      text-align: center;
    }
    .button:hover {
      background-color: #1d4ed8;
    }
    .info-box {
      background-color: #eff6ff;
      border-left: 4px solid #2563eb;
      padding: 15px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .footer {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      font-size: 14px;
      color: #6b7280;
      text-align: center;
    }
    .alternative-link {
      word-break: break-all;
      color: #2563eb;
      font-size: 12px;
      margin-top: 15px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">
      <h1>🏠 Nestify</h1>
    </div>
    
    <h2>Welcome to Nestify, ${data.userName}!</h2>
    
    <p>Thank you for registering as a <strong>${data.role}</strong> on Nestify - your trusted platform for finding rental housing and food subscriptions in Meerut.</p>
    
    <p>To complete your registration and start using all features, please verify your email address by clicking the button below:</p>
    
    <center>
      <a href="${verificationLink}" class="button">Verify Email Address</a>
    </center>
    
    <div class="info-box">
      <strong>⏰ This verification link will expire in 24 hours.</strong><br>
      If you don't verify your email within this time, you'll need to request a new verification link.
    </div>
    
    <p>If the button doesn't work, copy and paste this link into your browser:</p>
    <div class="alternative-link">
      ${verificationLink}
    </div>
    
    <p>If you didn't create an account on Nestify, please ignore this email or contact our support team.</p>
    
    <div class="footer">
      <p><strong>Nestify Platform</strong><br>
      Connecting tenants with quality housing and food services in Meerut<br>
      LLRM Medical College & CCS University Area</p>
      <p>Need help? Contact us at support@apnaaghar.com</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Generate password reset email HTML template
 */
function generatePasswordResetEmailHtml(data: PasswordResetEmailData): string {
  const resetLink = `${BASE_URL}/auth/reset-password?token=${data.resetToken}`;
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password - Nestify</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f4f4f4;
    }
    .container {
      background-color: #ffffff;
      border-radius: 8px;
      padding: 40px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    .logo {
      text-align: center;
      margin-bottom: 30px;
    }
    .logo h1 {
      color: #2563eb;
      margin: 0;
      font-size: 32px;
    }
    h2 {
      color: #1e40af;
      margin-bottom: 20px;
    }
    .button {
      display: inline-block;
      background-color: #dc2626;
      color: #ffffff !important;
      text-decoration: none;
      padding: 14px 32px;
      border-radius: 6px;
      margin: 20px 0;
      font-weight: 600;
      text-align: center;
    }
    .button:hover {
      background-color: #b91c1c;
    }
    .warning-box {
      background-color: #fef2f2;
      border-left: 4px solid #dc2626;
      padding: 15px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .footer {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      font-size: 14px;
      color: #6b7280;
      text-align: center;
    }
    .alternative-link {
      word-break: break-all;
      color: #2563eb;
      font-size: 12px;
      margin-top: 15px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">
      <h1>🏠 Nestify</h1>
    </div>
    
    <h2>Password Reset Request</h2>
    
    <p>Hi ${data.userName},</p>
    
    <p>We received a request to reset your password for your Nestify account. Click the button below to create a new password:</p>
    
    <center>
      <a href="${resetLink}" class="button">Reset Password</a>
    </center>
    
    <div class="warning-box">
      <strong>⏰ This reset link will expire in 1 hour.</strong><br>
      For security reasons, this link can only be used once.
    </div>
    
    <p>If the button doesn't work, copy and paste this link into your browser:</p>
    <div class="alternative-link">
      ${resetLink}
    </div>
    
    <p><strong>If you didn't request a password reset, please ignore this email.</strong> Your password will remain unchanged, and you can continue using your account normally.</p>
    
    <div class="footer">
      <p><strong>Nestify Platform</strong><br>
      Security is our priority</p>
      <p>Need help? Contact us at support@apnaaghar.com</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Generate welcome email HTML template
 */
function generateWelcomeEmailHtml(data: WelcomeEmailData): string {
  const dashboardLink = `${BASE_URL}/dashboard`;
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Nestify</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f4f4f4;
    }
    .container {
      background-color: #ffffff;
      border-radius: 8px;
      padding: 40px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    .logo {
      text-align: center;
      margin-bottom: 30px;
    }
    .logo h1 {
      color: #2563eb;
      margin: 0;
      font-size: 32px;
    }
    h2 {
      color: #1e40af;
      margin-bottom: 20px;
    }
    .button {
      display: inline-block;
      background-color: #10b981;
      color: #ffffff !important;
      text-decoration: none;
      padding: 14px 32px;
      border-radius: 6px;
      margin: 20px 0;
      font-weight: 600;
      text-align: center;
    }
    .button:hover {
      background-color: #059669;
    }
    .feature-list {
      background-color: #f9fafb;
      padding: 20px;
      border-radius: 6px;
      margin: 20px 0;
    }
    .feature-list li {
      margin: 10px 0;
    }
    .footer {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      font-size: 14px;
      color: #6b7280;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">
      <h1>🏠 Nestify</h1>
    </div>
    
    <h2>Welcome Aboard, ${data.userName}! 🎉</h2>
    
    <p>Your email has been verified successfully, and your <strong>${data.role}</strong> account is now fully activated!</p>
    
    <p>You're now part of Nestify - the trusted platform connecting the Meerut community with quality housing and food services.</p>
    
    <div class="feature-list">
      <strong>Here's what you can do now:</strong>
      <ul>
        ${data.role === 'TENANT' ? `
          <li>🔍 Search and filter properties based on your preferences</li>
          <li>📅 Book property visits with landlords</li>
          <li>🍽️ Subscribe to meal plans from verified food vendors</li>
          <li>💬 Chat with landlords and vendors</li>
          <li>📊 Track your payments and maintenance requests</li>
        ` : data.role === 'LANDLORD' ? `
          <li>🏢 List and manage your properties</li>
          <li>👥 Review tenant applications</li>
          <li>📅 Manage visit bookings</li>
          <li>🔧 Handle maintenance requests</li>
          <li>💰 Track rental income and financials</li>
        ` : data.role === 'FOOD_VENDOR' ? `
          <li>🍕 Create and manage meal plans</li>
          <li>👥 Manage subscribers and orders</li>
          <li>📋 Update daily menus</li>
          <li>⭐ View and respond to customer reviews</li>
          <li>💰 Track revenue and payments</li>
        ` : ''}
      </ul>
    </div>
    
    <center>
      <a href="${dashboardLink}" class="button">Go to Dashboard</a>
    </center>
    
    <p>If you have any questions or need assistance, our support team is here to help!</p>
    
    <div class="footer">
      <p><strong>Nestify Platform</strong><br>
      Connecting tenants with quality housing and food services in Meerut</p>
      <p>Need help? Contact us at support@apnaaghar.com</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Generate email HTML based on template type
 */
function generateEmailHtml(data: EmailData): string {
  switch (data.type) {
    case 'verification':
      return generateVerificationEmailHtml(data);
    case 'password-reset':
      return generatePasswordResetEmailHtml(data);
    case 'welcome':
      return generateWelcomeEmailHtml(data);
    // Add more cases as needed for other email types
    default:
      throw new Error(`Unsupported email template type: ${(data as any).type}`);
  }
}

/**
 * Send email using SendGrid
 */
export async function sendEmail(data: EmailData): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if SendGrid is configured
    if (!SENDGRID_API_KEY) {
      console.error('❌ Cannot send email: SENDGRID_API_KEY not configured');
      return {
        success: false,
        error: 'Email service not configured'
      };
    }

    // Validate email data
    if (!data.to || !data.subject) {
      return {
        success: false,
        error: 'Invalid email data: missing required fields'
      };
    }

    // Generate email HTML
    const html = generateEmailHtml(data);

    // Send email via SendGrid
    const msg = {
      to: data.to,
      from: FROM_EMAIL,
      subject: data.subject,
      html: html,
    };

    await sgMail.send(msg);

    // Email sent successfully (silent in test runs)
    return { success: true };

  } catch (error) {
    console.error('❌ Error sending email:', error);
    
    // Extract meaningful error message
    let errorMessage = 'Failed to send email';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return {
      success: false,
      error: errorMessage
    };
  }
}

/**
 * Send verification email to user
 */
export async function sendVerificationEmail(
  to: string,
  userName: string,
  verificationToken: string,
  role: string
): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    type: 'verification',
    to,
    subject: 'Verify Your Email - Nestify',
    userName,
    verificationToken,
    role,
  });
}

/**
 * Send password reset email to user
 */
export async function sendPasswordResetEmail(
  to: string,
  userName: string,
  resetToken: string
): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    type: 'password-reset',
    to,
    subject: 'Reset Your Password - Nestify',
    userName,
    resetToken,
  });
}

/**
 * Send welcome email to user after verification
 */
export async function sendWelcomeEmail(
  to: string,
  userName: string,
  role: string
): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    type: 'welcome',
    to,
    subject: 'Welcome to Nestify - Get Started!',
    userName,
    role,
  });
}

/**
 * Check if email service is configured
 */
export function isEmailServiceConfigured(): boolean {
  return Boolean(SENDGRID_API_KEY);
}

export default {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  isEmailServiceConfigured,
};
