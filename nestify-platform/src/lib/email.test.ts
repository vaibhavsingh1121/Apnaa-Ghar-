/**
 * Email Service Tests
 */

import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import type { Mock } from 'jest-mock';

// Mock SendGrid before importing the email module
const mockSend = jest.fn();
const mockSetApiKey = jest.fn();

jest.mock('@sendgrid/mail', () => ({
  __esModule: true,
  default: {
    setApiKey: mockSetApiKey,
    send: mockSend,
  },
  setApiKey: mockSetApiKey,
  send: mockSend,
}));

describe('Email Service', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    // Reset environment variables
    process.env = { ...originalEnv };
    process.env.SENDGRID_API_KEY = 'test-api-key';
    process.env.SENDGRID_FROM_EMAIL = 'test@apnaaghar.com';
    process.env.NEXTAUTH_URL = 'http://localhost:3000';

    // Clear all mocks
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Restore original environment
    process.env = originalEnv;
  });

  describe('sendVerificationEmail', () => {
    it('should send verification email with correct data', async () => {
      // Import after mocking
      const { sendVerificationEmail } = await import('./email');

      mockSend.mockResolvedValueOnce([{ statusCode: 202 }]);

      const result = await sendVerificationEmail(
        'user@example.com',
        'John Doe',
        'test-token-123',
        'TENANT'
      );

      expect(result.success).toBe(true);
      expect(mockSend).toHaveBeenCalledTimes(1);

      const callArgs = (mockSend as Mock).mock.calls[0][0] as any;
      expect(callArgs.to).toBe('user@example.com');
      expect(callArgs.from).toBe('test@apnaaghar.com');
      expect(callArgs.subject).toBe('Verify Your Email - Nestify');
      expect(callArgs.html).toContain('John Doe');
      expect(callArgs.html).toContain('test-token-123');
      expect(callArgs.html).toContain('TENANT');
    });

    it('should include verification link in email', async () => {
      const { sendVerificationEmail } = await import('./email');

      mockSend.mockResolvedValueOnce([{ statusCode: 202 }]);

      await sendVerificationEmail(
        'user@example.com',
        'John Doe',
        'test-token-123',
        'TENANT'
      );

      const callArgs = (mockSend as Mock).mock.calls[0][0] as any;
      expect(callArgs.html).toContain('http://localhost:3000/api/auth/verify-email?token=test-token-123');
    });

    it('should return error when SendGrid fails', async () => {
      const { sendVerificationEmail } = await import('./email');

      mockSend.mockRejectedValueOnce(new Error('SendGrid error'));

      const result = await sendVerificationEmail(
        'user@example.com',
        'John Doe',
        'test-token-123',
        'TENANT'
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('SendGrid error');
    });
  });

  describe('sendPasswordResetEmail', () => {
    it('should send password reset email with correct data', async () => {
      const { sendPasswordResetEmail } = await import('./email');

      mockSend.mockResolvedValueOnce([{ statusCode: 202 }]);

      const result = await sendPasswordResetEmail(
        'user@example.com',
        'John Doe',
        'reset-token-456'
      );

      expect(result.success).toBe(true);
      expect(mockSend).toHaveBeenCalledTimes(1);

      const callArgs = (mockSend as Mock).mock.calls[0][0] as any;
      expect(callArgs.to).toBe('user@example.com');
      expect(callArgs.subject).toBe('Reset Your Password - Nestify');
      expect(callArgs.html).toContain('John Doe');
      expect(callArgs.html).toContain('reset-token-456');
    });

    it('should include reset link in email', async () => {
      const { sendPasswordResetEmail } = await import('./email');

      mockSend.mockResolvedValueOnce([{ statusCode: 202 }]);

      await sendPasswordResetEmail(
        'user@example.com',
        'John Doe',
        'reset-token-456'
      );

      const callArgs = (mockSend as Mock).mock.calls[0][0] as any;
      expect(callArgs.html).toContain('http://localhost:3000/auth/reset-password?token=reset-token-456');
    });
  });

  describe('sendWelcomeEmail', () => {
    it('should send welcome email with correct data', async () => {
      const { sendWelcomeEmail } = await import('./email');

      mockSend.mockResolvedValueOnce([{ statusCode: 202 }]);

      const result = await sendWelcomeEmail(
        'user@example.com',
        'John Doe',
        'TENANT'
      );

      expect(result.success).toBe(true);
      expect(mockSend).toHaveBeenCalledTimes(1);

      const callArgs = (mockSend as Mock).mock.calls[0][0] as any;
      expect(callArgs.to).toBe('user@example.com');
      expect(callArgs.subject).toBe('Welcome to Nestify - Get Started!');
      expect(callArgs.html).toContain('John Doe');
      expect(callArgs.html).toContain('TENANT');
    });

    it('should include role-specific features for tenant', async () => {
      const { sendWelcomeEmail } = await import('./email');

      mockSend.mockResolvedValueOnce([{ statusCode: 202 }]);

      await sendWelcomeEmail('user@example.com', 'John Doe', 'TENANT');

      const callArgs = (mockSend as Mock).mock.calls[0][0] as any;
      expect(callArgs.html).toContain('Search and filter properties');
      expect(callArgs.html).toContain('Book property visits');
    });

    it('should include role-specific features for landlord', async () => {
      const { sendWelcomeEmail } = await import('./email');

      mockSend.mockResolvedValueOnce([{ statusCode: 202 }]);

      await sendWelcomeEmail('user@example.com', 'John Doe', 'LANDLORD');

      const callArgs = (mockSend as Mock).mock.calls[0][0] as any;
      expect(callArgs.html).toContain('List and manage your properties');
      expect(callArgs.html).toContain('Review tenant applications');
    });

    it('should include role-specific features for food vendor', async () => {
      const { sendWelcomeEmail } = await import('./email');

      mockSend.mockResolvedValueOnce([{ statusCode: 202 }]);

      await sendWelcomeEmail('user@example.com', 'John Doe', 'FOOD_VENDOR');

      const callArgs = (mockSend as Mock).mock.calls[0][0] as any;
      expect(callArgs.html).toContain('Create and manage meal plans');
      expect(callArgs.html).toContain('Manage subscribers and orders');
    });
  });

  describe('isEmailServiceConfigured', () => {
    it('should return true when API key is configured', async () => {
      process.env.SENDGRID_API_KEY = 'test-api-key';
      
      // Clear module cache to reload with new env
      jest.resetModules();
      const { isEmailServiceConfigured } = await import('./email');

      expect(isEmailServiceConfigured()).toBe(true);
    });

    it('should return false when API key is not configured', async () => {
      delete process.env.SENDGRID_API_KEY;
      
      // Clear module cache to reload with new env
      jest.resetModules();
      const { isEmailServiceConfigured } = await import('./email');

      expect(isEmailServiceConfigured()).toBe(false);
    });
  });

  describe('sendEmail error handling', () => {
    it('should return error when API key is not configured', async () => {
      delete process.env.SENDGRID_API_KEY;
      
      // Clear module cache to reload with new env
      jest.resetModules();
      const { sendVerificationEmail } = await import('./email');

      const result = await sendVerificationEmail(
        'user@example.com',
        'John Doe',
        'test-token',
        'TENANT'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Email service not configured');
    });

    it('should return error for invalid email data', async () => {
      // Ensure API key is set for this test
      process.env.SENDGRID_API_KEY = 'test-api-key';
      
      // Clear module cache to reload with new env
      jest.resetModules();
      const { sendEmail } = await import('./email');

      const result = await sendEmail({
        type: 'verification',
        to: '',
        subject: '',
        userName: 'John Doe',
        verificationToken: 'token',
        role: 'TENANT',
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('missing required fields');
    });
  });
});
