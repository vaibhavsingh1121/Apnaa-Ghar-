/**
 * Type definitions for file storage service
 */

export type StorageProvider = 'aws-s3' | 'cloudinary';

export type FileType = 'property-image' | 'meal-plan-image' | 'maintenance-image' | 'document' | 'avatar';

export interface UploadOptions {
  folder?: string;
  fileName?: string;
  optimize?: boolean;
  resize?: ResizeOptions;
  quality?: number; // 1-100
}

export interface ResizeOptions {
  width?: number;
  height?: number;
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
}

export interface UploadResult {
  url: string;
  publicId: string;
  size: number;
  format: string;
  width?: number;
  height?: number;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface StorageConfig {
  provider: StorageProvider;
  maxImageSize: number;
  maxDocumentSize: number;
  allowedImageTypes: string[];
  allowedDocumentTypes: string[];
}
