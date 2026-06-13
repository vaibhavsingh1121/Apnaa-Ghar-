/**
 * File Storage Service
 * Supports both AWS S3 and Cloudinary for file uploads
 * Includes image optimization, resizing, and validation
 */

import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl as getS3SignedUrl } from '@aws-sdk/s3-request-presigner';
import { v2 as cloudinary } from 'cloudinary';
import sharp from 'sharp';

// ===========================
// Types and Interfaces
// ===========================

export type StorageProvider = 'aws-s3' | 'cloudinary';

export interface UploadOptions {
  folder?: string;
  fileName?: string;
  optimize?: boolean;
  resize?: {
    width?: number;
    height?: number;
    fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
  };
  quality?: number; // 1-100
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

// ===========================
// Configuration
// ===========================

const STORAGE_PROVIDER: StorageProvider =
  (process.env.STORAGE_PROVIDER as StorageProvider) || 'aws-s3';

// File validation constants
const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];
const ALLOWED_DOCUMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

// Size limits in bytes
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB for property images
const MAX_SMALL_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB for meal plan images
const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024; // 10MB for documents

// AWS S3 Configuration
let s3Client: S3Client | null = null;

if (STORAGE_PROVIDER === 'aws-s3' && !process.env.JEST_WORKER_ID) {
  if (
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_SECRET_ACCESS_KEY &&
    process.env.AWS_REGION
  ) {
    s3Client = new S3Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });
  }
}

const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || 'nestify-uploads';

// Cloudinary Configuration
if (STORAGE_PROVIDER === 'cloudinary') {
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }
}

// ===========================
// Validation Functions
// ===========================

/**
 * Validate image file type and size
 */
export function validateImage(
  file: File | Buffer,
  maxSize: number = MAX_IMAGE_SIZE
): ValidationResult {
  if (file instanceof File) {
    // Validate file type
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return {
        valid: false,
        error: `Invalid file type. Allowed types: ${ALLOWED_IMAGE_TYPES.join(', ')}`,
      };
    }

    // Validate file size
    if (file.size > maxSize) {
      return {
        valid: false,
        error: `File size exceeds maximum allowed size of ${maxSize / (1024 * 1024)}MB`,
      };
    }
  } else {
    // For Buffer, only validate size
    if (file.length > maxSize) {
      return {
        valid: false,
        error: `File size exceeds maximum allowed size of ${maxSize / (1024 * 1024)}MB`,
      };
    }
  }

  return { valid: true };
}

/**
 * Validate document file type and size
 */
export function validateDocument(file: File | Buffer): ValidationResult {
  if (file instanceof File) {
    // Validate file type
    if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
      return {
        valid: false,
        error: `Invalid file type. Allowed types: ${ALLOWED_DOCUMENT_TYPES.join(', ')}`,
      };
    }

    // Validate file size
    if (file.size > MAX_DOCUMENT_SIZE) {
      return {
        valid: false,
        error: `File size exceeds maximum allowed size of ${MAX_DOCUMENT_SIZE / (1024 * 1024)}MB`,
      };
    }
  }

  return { valid: true };
}

/**
 * Validate property image (max 10MB)
 */
export function validatePropertyImage(file: File | Buffer): ValidationResult {
  return validateImage(file, MAX_IMAGE_SIZE);
}

/**
 * Validate meal plan image (max 5MB)
 */
export function validateMealPlanImage(file: File | Buffer): ValidationResult {
  return validateImage(file, MAX_SMALL_IMAGE_SIZE);
}

/**
 * Validate maintenance request image (max 5MB)
 */
export function validateMaintenanceImage(
  file: File | Buffer
): ValidationResult {
  return validateImage(file, MAX_SMALL_IMAGE_SIZE);
}

// ===========================
// Image Optimization
// ===========================

/**
 * Optimize and resize image using Sharp
 */
async function optimizeImage(
  buffer: Buffer,
  options: UploadOptions = {}
): Promise<Buffer> {
  let image = sharp(buffer);

  // Apply resizing if specified
  if (options.resize) {
    image = image.resize({
      width: options.resize.width,
      height: options.resize.height,
      fit: options.resize.fit || 'cover',
      withoutEnlargement: true,
    });
  }

  // Optimize image
  if (options.optimize !== false) {
    const metadata = await sharp(buffer).metadata();
    const format = metadata.format || 'jpeg';

    switch (format) {
      case 'jpeg':
      case 'jpg':
        image = image.jpeg({
          quality: options.quality || 85,
          progressive: true,
          mozjpeg: true,
        });
        break;
      case 'png':
        image = image.png({
          quality: options.quality || 85,
          compressionLevel: 9,
          progressive: true,
        });
        break;
      case 'webp':
        image = image.webp({
          quality: options.quality || 85,
        });
        break;
      default:
        // Keep original format
        break;
    }
  }

  return image.toBuffer();
}

// ===========================
// AWS S3 Functions
// ===========================

/**
 * Upload file to AWS S3
 */
async function uploadToS3(
  buffer: Buffer,
  fileName: string,
  contentType: string,
  folder?: string
): Promise<UploadResult> {
  if (!s3Client) {
    throw new Error('AWS S3 client not configured');
  }

  const key = folder ? `${folder}/${fileName}` : fileName;

  const command = new PutObjectCommand({
    Bucket: AWS_S3_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  });

  await s3Client.send(command);

  // Get metadata
  const metadata = await sharp(buffer).metadata();

  return {
    url: `https://${AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
    publicId: key,
    size: buffer.length,
    format: metadata.format || 'unknown',
    width: metadata.width,
    height: metadata.height,
  };
}

/**
 * Delete file from AWS S3
 */
async function deleteFromS3(publicId: string): Promise<void> {
  if (!s3Client) {
    throw new Error('AWS S3 client not configured');
  }

  const command = new DeleteObjectCommand({
    Bucket: AWS_S3_BUCKET,
    Key: publicId,
  });

  await s3Client.send(command);
}

/**
 * Generate signed URL for private S3 object
 */
async function getSignedS3Url(
  publicId: string,
  expiresIn: number = 3600
): Promise<string> {
  if (!s3Client) {
    throw new Error('AWS S3 client not configured');
  }

  const command = new GetObjectCommand({
    Bucket: AWS_S3_BUCKET,
    Key: publicId,
  });

  return getS3SignedUrl(s3Client, command, { expiresIn });
}

// ===========================
// Cloudinary Functions
// ===========================

/**
 * Upload file to Cloudinary
 */
async function uploadToCloudinary(
  buffer: Buffer,
  fileName: string,
  folder?: string
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder || 'nestify',
        public_id: fileName.replace(/\.[^/.]+$/, ''), // Remove extension
        resource_type: 'auto',
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else if (result) {
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            size: result.bytes,
            format: result.format,
            width: result.width,
            height: result.height,
          });
        } else {
          reject(new Error('Upload failed: No result returned'));
        }
      }
    );

    uploadStream.end(buffer);
  });
}

/**
 * Delete file from Cloudinary
 */
async function deleteFromCloudinary(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

// ===========================
// Public Storage Service API
// ===========================

/**
 * Upload an image to the configured storage provider
 */
export async function uploadImage(
  file: File | Buffer,
  options: UploadOptions = {}
): Promise<UploadResult> {
  // Convert File to Buffer if needed
  let buffer: Buffer;
  let contentType: string;
  let fileName: string;

  if (file instanceof File) {
    const arrayBuffer = await file.arrayBuffer();
    buffer = Buffer.from(arrayBuffer);
    contentType = file.type;
    fileName = options.fileName || file.name;
  } else {
    buffer = file;
    contentType = 'image/jpeg'; // Default
    fileName = options.fileName || `image-${Date.now()}.jpg`;
  }

  // Optimize image if requested
  if (options.optimize !== false || options.resize) {
    buffer = await optimizeImage(buffer, options);
  }

  // Upload to the configured provider
  if (STORAGE_PROVIDER === 'aws-s3') {
    return uploadToS3(buffer, fileName, contentType, options.folder);
  } else {
    return uploadToCloudinary(buffer, fileName, options.folder);
  }
}

/**
 * Delete an image from the configured storage provider
 */
export async function deleteImage(publicId: string): Promise<void> {
  if (STORAGE_PROVIDER === 'aws-s3') {
    return deleteFromS3(publicId);
  } else {
    return deleteFromCloudinary(publicId);
  }
}

/**
 * Get a signed/temporary URL for a private image
 * (Only applicable for S3, Cloudinary URLs are public by default)
 */
export async function getSignedUrl(
  publicId: string,
  expiresIn: number = 3600
): Promise<string> {
  if (STORAGE_PROVIDER === 'aws-s3') {
    return getSignedS3Url(publicId, expiresIn);
  } else {
    // For Cloudinary, return the public URL
    // In production, you might want to implement signed URLs for Cloudinary as well
    return cloudinary.url(publicId);
  }
}

/**
 * Upload multiple images
 */
export async function uploadMultipleImages(
  files: (File | Buffer)[],
  options: UploadOptions = {}
): Promise<UploadResult[]> {
  const uploadPromises = files.map((file) => uploadImage(file, options));
  return Promise.all(uploadPromises);
}

/**
 * Delete multiple images
 */
export async function deleteMultipleImages(
  publicIds: string[]
): Promise<void> {
  const deletePromises = publicIds.map((id) => deleteImage(id));
  await Promise.all(deletePromises);
}

// ===========================
// Utility Functions
// ===========================

/**
 * Get storage provider name
 */
export function getStorageProvider(): StorageProvider {
  return STORAGE_PROVIDER;
}

/**
 * Check if storage service is configured
 */
export function isStorageConfigured(): boolean {
  if (STORAGE_PROVIDER === 'aws-s3') {
    return s3Client !== null;
  } else {
    return (
      !!process.env.CLOUDINARY_CLOUD_NAME &&
      !!process.env.CLOUDINARY_API_KEY &&
      !!process.env.CLOUDINARY_API_SECRET
    );
  }
}
