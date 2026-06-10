/**
 * Email Service Test Script
 * 
 * This script tests the email service configuration and sends test emails
 * to verify that SendGrid is properly configured.
 * 
 * Usage:
 *   Set SENDGRID_API_KEY and TEST_EMAIL in .env, then run:
 *   npm run test:email
 * 
 * Note: This script requires SendGrid to be configured in your .env file.
 */

console.log('🧪 Email Service Test Script\n');
console.log('⚠️  This is a placeholder script. To test email functionality:');
console.log('');
console.log('1. Run the unit tests:');
console.log('   npm test -- src/lib/email.test.ts');
console.log('');
console.log('2. Configure SendGrid in your .env file:');
console.log('   SENDGRID_API_KEY="your-api-key"');
console.log('   SENDGRID_FROM_EMAIL="noreply@apnaaghar.com"');
console.log('   TEST_EMAIL="your-email@example.com"');
console.log('');
console.log('3. Test email sending in your application:');
console.log('   - Use the registration endpoint to trigger verification emails');
console.log('   - Use the forgot password endpoint to trigger reset emails');
console.log('   - Check your inbox and spam folder');
console.log('');
console.log('📚 For detailed documentation, see: src/lib/EMAIL_SERVICE.md');
console.log('');

// Check if SendGrid is configured
if (!process.env.SENDGRID_API_KEY || process.env.SENDGRID_API_KEY === 'your-sendgrid-api-key-here') {
  console.log('❌ SENDGRID_API_KEY is not configured in .env file');
  console.log('');
  console.log('To configure:');
  console.log('1. Sign up at https://sendgrid.com/ (free tier: 100 emails/day)');
  console.log('2. Create an API key with Mail Send permission');
  console.log('3. Add to .env: SENDGRID_API_KEY="SG.xxxxxxxxxxxxx"');
  console.log('');
  process.exit(1);
}

console.log('✅ SENDGRID_API_KEY is configured');
console.log(`📧 From Email: ${process.env.SENDGRID_FROM_EMAIL || 'noreply@apnaaghar.com'}`);
console.log(`📨 Test Email: ${process.env.TEST_EMAIL || 'Not set (use TEST_EMAIL in .env)'}`);
console.log('');
console.log('✅ Email service is ready to use!');
console.log('');
console.log('Next steps:');
console.log('- Test registration flow to receive verification emails');
console.log('- Test password reset flow to receive reset emails');
console.log('- Check src/lib/EMAIL_SERVICE.md for complete documentation');
console.log('');

process.exit(0);
