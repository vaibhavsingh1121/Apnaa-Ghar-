/**
 * Storage Helper Functions
 * Pre-configured upload functions for specific use cases
 */

import {
  uploadImage,
  uploadMultipleImages,
  validatePropertyImage,
  validateMealPlanImage,
  validateMaintenanceImage,
  type UploadOptions,
  type UploadResult,
  type ValidationResult,
} from './storage';

// ===========================
// Property Images
// ===========================

/**
 * Upload a single property image with optimization
 * Requirements: 9.8 (Property images)
 */
export async function uploadPropertyImage(
  file: File | Buffer,
  options?: Partial<UploadOptions>
): Promise<UploadResult> {
  // Validate file
  const validation = validatePropertyImage(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // Upload with property-specific optimizations
  return uploadImage(file, {
    folder: 'properties',
    optimize: true,
    resize: {
      width: 1920,
      height: 1080,
      fit: 'inside',
    },
    quality: 85,
    ...options,
  });
}

/**
 * Upload multiple property images
 * Requirements: 9.8 (Property images) - Max 20 images per property
 */
export async function uploadPropertyImages(
  files: (File | Buffer)[],
  options?: Partial<UploadOptions>
): Promise<UploadResult[]> {
  // Validate limit
  if (files.length > 20) {
    throw new Error('Maximum 20 images allowed per property');
  }

  // Validate each file
  for (const file of files) {
    const validation = validatePropertyImage(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
  }

  // Upload all images
  return uploadMultipleImages(files, {
    folder: 'properties',
    optimize: true,
    resize: {
      width: 1920,
      height: 1080,
      fit: 'inside',
    },
    quality: 85,
    ...options,
  });
}

/**
 * Upload property thumbnail (smaller version)
 */
export async function uploadPropertyThumbnail(
  file: File | Buffer,
  options?: Partial<UploadOptions>
): Promise<UploadResult> {
  const validation = validatePropertyImage(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  return uploadImage(file, {
    folder: 'properties/thumbnails',
    optimize: true,
    resize: {
      width: 400,
      height: 300,
      fit: 'cover',
    },
    quality: 80,
    ...options,
  });
}

// ===========================
// Meal Plan Images
// ===========================

/**
 * Upload a meal plan image with optimization
 * Requirements: 12.7 (Meal plan images)
 */
export async function uploadMealPlanImage(
  file: File | Buffer,
  options?: Partial<UploadOptions>
): Promise<UploadResult> {
  // Validate file (max 5MB)
  const validation = validateMealPlanImage(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // Upload with meal plan-specific optimizations
  return uploadImage(file, {
    folder: 'meal-plans',
    optimize: true,
    resize: {
      width: 1200,
      height: 800,
      fit: 'cover',
    },
    quality: 85,
    ...options,
  });
}

/**
 * Upload daily menu image
 * Requirements: 12.7 (Meal plan images) - Max 3MB per image
 */
export async function uploadDailyMenuImage(
  file: File | Buffer,
  options?: Partial<UploadOptions>
): Promise<UploadResult> {
  const validation = validateMealPlanImage(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  return uploadImage(file, {
    folder: 'daily-menus',
    optimize: true,
    resize: {
      width: 800,
      height: 600,
      fit: 'cover',
    },
    quality: 80,
    ...options,
  });
}

// ===========================
// Maintenance Images
// ===========================

/**
 * Upload maintenance request image
 * Requirements: 11.7 (Maintenance images) - Max 5 images per request
 */
export async function uploadMaintenanceImage(
  file: File | Buffer,
  options?: Partial<UploadOptions>
): Promise<UploadResult> {
  // Validate file (max 5MB)
  const validation = validateMaintenanceImage(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  // Upload with maintenance-specific optimizations
  return uploadImage(file, {
    folder: 'maintenance',
    optimize: true,
    resize: {
      width: 1200,
      height: 1200,
      fit: 'inside',
    },
    quality: 85,
    ...options,
  });
}

/**
 * Upload multiple maintenance request images
 * Requirements: 11.7 (Maintenance images) - Max 5 images per request
 */
export async function uploadMaintenanceImages(
  files: (File | Buffer)[],
  options?: Partial<UploadOptions>
): Promise<UploadResult[]> {
  // Validate limit
  if (files.length > 5) {
    throw new Error('Maximum 5 images allowed per maintenance request');
  }

  // Validate each file
  for (const file of files) {
    const validation = validateMaintenanceImage(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }
  }

  // Upload all images
  return uploadMultipleImages(files, {
    folder: 'maintenance',
    optimize: true,
    resize: {
      width: 1200,
      height: 1200,
      fit: 'inside',
    },
    quality: 85,
    ...options,
  });
}

// ===========================
// User Avatars
// ===========================

/**
 * Upload user avatar
 */
export async function uploadAvatar(
  file: File | Buffer,
  userId: string,
  options?: Partial<UploadOptions>
): Promise<UploadResult> {
  const validation = validateMealPlanImage(file); // Reuse validation (5MB limit)
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  return uploadImage(file, {
    folder: 'avatars',
    fileName: `avatar-${userId}-${Date.now()}`,
    optimize: true,
    resize: {
      width: 400,
      height: 400,
      fit: 'cover',
    },
    quality: 85,
    ...options,
  });
}

// ===========================
// Chat Attachments
// ===========================

/**
 * Upload chat image attachment
 * Requirements: 5.6 (Chat messages with images - max 5MB)
 */
export async function uploadChatImage(
  file: File | Buffer,
  options?: Partial<UploadOptions>
): Promise<UploadResult> {
  // Validate file (max 5MB)
  const validation = validateMealPlanImage(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  return uploadImage(file, {
    folder: 'chat',
    optimize: true,
    resize: {
      width: 1200,
      height: 1200,
      fit: 'inside',
    },
    quality: 80,
    ...options,
  });
}

// ===========================
// Validation Helpers
// ===========================

/**
 * Validate file before upload
 */
export function validateFileForUpload(
  file: File | Buffer,
  type: 'property' | 'meal-plan' | 'maintenance' | 'chat'
): ValidationResult {
  switch (type) {
    case 'property':
      return validatePropertyImage(file);
    case 'meal-plan':
      return validateMealPlanImage(file);
    case 'maintenance':
      return validateMaintenanceImage(file);
    case 'chat':
      return validateMealPlanImage(file); // Same limit as meal plans
    default:
      return { valid: false, error: 'Invalid file type' };
  }
}

/**
 * Get recommended image dimensions for a specific use case
 */
export function getRecommendedDimensions(
  type: 'property' | 'meal-plan' | 'maintenance' | 'avatar' | 'chat'
): { width: number; height: number } {
  switch (type) {
    case 'property':
      return { width: 1920, height: 1080 };
    case 'meal-plan':
      return { width: 1200, height: 800 };
    case 'maintenance':
      return { width: 1200, height: 1200 };
    case 'avatar':
      return { width: 400, height: 400 };
    case 'chat':
      return { width: 1200, height: 1200 };
    default:
      return { width: 1200, height: 1200 };
  }
}

/**
 * Get maximum file count for a specific use case
 */
export function getMaxFileCount(
  type: 'property' | 'meal-plan' | 'maintenance' | 'chat'
): number {
  switch (type) {
    case 'property':
      return 20; // Requirement 9.9
    case 'maintenance':
      return 5; // Requirement 11.7
    case 'meal-plan':
    case 'chat':
    default:
      return 1;
  }
}
