/**
 * Unit tests for storage service
 */

import { describe, it, expect, beforeAll } from '@jest/globals';
import {
  validateImage,
  validateDocument,
  validatePropertyImage,
  validateMealPlanImage,
  validateMaintenanceImage,
  getStorageProvider,
  isStorageConfigured,
} from './storage';

describe('Storage Service - Validation', () => {
  describe('validateImage', () => {
    it('should accept valid JPEG file', () => {
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
      const result = validateImage(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should accept valid PNG file', () => {
      const file = new File(['test'], 'test.png', { type: 'image/png' });
      const result = validateImage(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should accept valid WebP file', () => {
      const file = new File(['test'], 'test.webp', { type: 'image/webp' });
      const result = validateImage(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject invalid file type', () => {
      const file = new File(['test'], 'test.txt', { type: 'text/plain' });
      const result = validateImage(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Invalid file type');
    });

    it('should reject file exceeding size limit', () => {
      // Create a file larger than 10MB
      const largeBuffer = Buffer.alloc(11 * 1024 * 1024);
      const file = new File([largeBuffer], 'large.jpg', {
        type: 'image/jpeg',
      });
      const result = validateImage(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('exceeds maximum');
    });

    it('should accept file within size limit', () => {
      // Create a file smaller than 10MB
      const smallBuffer = Buffer.alloc(1 * 1024 * 1024); // 1MB
      const file = new File([smallBuffer], 'small.jpg', {
        type: 'image/jpeg',
      });
      const result = validateImage(file);
      expect(result.valid).toBe(true);
    });
  });

  describe('validateDocument', () => {
    it('should accept PDF file', () => {
      const file = new File(['test'], 'document.pdf', {
        type: 'application/pdf',
      });
      const result = validateDocument(file);
      expect(result.valid).toBe(true);
    });

    it('should accept JPEG image as document', () => {
      const file = new File(['test'], 'scan.jpg', { type: 'image/jpeg' });
      const result = validateDocument(file);
      expect(result.valid).toBe(true);
    });

    it('should reject invalid document type', () => {
      const file = new File(['test'], 'doc.docx', {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      const result = validateDocument(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Invalid file type');
    });

    it('should reject document exceeding size limit', () => {
      const largeBuffer = Buffer.alloc(11 * 1024 * 1024);
      const file = new File([largeBuffer], 'large.pdf', {
        type: 'application/pdf',
      });
      const result = validateDocument(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('exceeds maximum');
    });
  });

  describe('validatePropertyImage', () => {
    it('should accept valid property image within 10MB limit', () => {
      const buffer = Buffer.alloc(5 * 1024 * 1024); // 5MB
      const file = new File([buffer], 'property.jpg', { type: 'image/jpeg' });
      const result = validatePropertyImage(file);
      expect(result.valid).toBe(true);
    });

    it('should reject property image exceeding 10MB', () => {
      const buffer = Buffer.alloc(11 * 1024 * 1024); // 11MB
      const file = new File([buffer], 'property.jpg', { type: 'image/jpeg' });
      const result = validatePropertyImage(file);
      expect(result.valid).toBe(false);
    });
  });

  describe('validateMealPlanImage', () => {
    it('should accept valid meal plan image within 5MB limit', () => {
      const buffer = Buffer.alloc(3 * 1024 * 1024); // 3MB
      const file = new File([buffer], 'meal.jpg', { type: 'image/jpeg' });
      const result = validateMealPlanImage(file);
      expect(result.valid).toBe(true);
    });

    it('should reject meal plan image exceeding 5MB', () => {
      const buffer = Buffer.alloc(6 * 1024 * 1024); // 6MB
      const file = new File([buffer], 'meal.jpg', { type: 'image/jpeg' });
      const result = validateMealPlanImage(file);
      expect(result.valid).toBe(false);
    });
  });

  describe('validateMaintenanceImage', () => {
    it('should accept valid maintenance image within 5MB limit', () => {
      const buffer = Buffer.alloc(4 * 1024 * 1024); // 4MB
      const file = new File([buffer], 'issue.jpg', { type: 'image/jpeg' });
      const result = validateMaintenanceImage(file);
      expect(result.valid).toBe(true);
    });

    it('should reject maintenance image exceeding 5MB', () => {
      const buffer = Buffer.alloc(6 * 1024 * 1024); // 6MB
      const file = new File([buffer], 'issue.jpg', { type: 'image/jpeg' });
      const result = validateMaintenanceImage(file);
      expect(result.valid).toBe(false);
    });
  });

  describe('validateImage with Buffer', () => {
    it('should accept valid buffer within size limit', () => {
      const buffer = Buffer.alloc(1 * 1024 * 1024); // 1MB
      const result = validateImage(buffer);
      expect(result.valid).toBe(true);
    });

    it('should reject buffer exceeding size limit', () => {
      const buffer = Buffer.alloc(11 * 1024 * 1024); // 11MB
      const result = validateImage(buffer);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('exceeds maximum');
    });
  });
});

describe('Storage Service - Configuration', () => {
  describe('getStorageProvider', () => {
    it('should return a valid storage provider', () => {
      const provider = getStorageProvider();
      expect(['aws-s3', 'cloudinary']).toContain(provider);
    });
  });

  describe('isStorageConfigured', () => {
    it('should return a boolean', () => {
      const configured = isStorageConfigured();
      expect(typeof configured).toBe('boolean');
    });
  });
});
