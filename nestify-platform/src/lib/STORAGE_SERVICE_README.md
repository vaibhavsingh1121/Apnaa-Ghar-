# File Storage Service Documentation

## Overview

The Nestify Platform file storage service provides a unified interface for managing image and document uploads. It supports both **AWS S3** and **Cloudinary** as storage providers, with automatic image optimization, resizing, and validation.

## Features

- ✅ **Multiple Storage Providers**: AWS S3 and Cloudinary support
- ✅ **Image Optimization**: Automatic compression and format conversion
- ✅ **Image Resizing**: Configurable dimensions and fit modes
- ✅ **File Validation**: Type and size validation
- ✅ **Type Safety**: Full TypeScript support
- ✅ **Pre-configured Helpers**: Ready-to-use functions for common use cases
- ✅ **Requirements Coverage**: Implements requirements 9.8, 12.7, and 11.7

## Installation

The required dependencies are already installed:

```bash
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner cloudinary sharp
```

## Configuration

### Environment Variables

Add the following variables to your `.env` file:

#### Storage Provider Selection

```env
STORAGE_PROVIDER="aws-s3"  # or "cloudinary"
```

#### AWS S3 Configuration

```env
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="nestify-uploads"
```

#### Cloudinary Configuration

```env
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

## Usage

### Basic Upload

```typescript
import { uploadImage } from '@/lib/storage';

// Upload with default settings
const result = await uploadImage(file, {
  folder: 'properties',
  optimize: true,
  quality: 85,
});

console.log(result.url); // Public URL of uploaded image
console.log(result.publicId); // Unique identifier for the image
```

### Pre-configured Helpers

The service includes pre-configured functions for specific use cases:

#### Property Images (Requirement 9.8)

```typescript
import { uploadPropertyImage, uploadPropertyImages } from '@/lib/storage-helpers';

// Single property image (max 10MB, optimized to 1920x1080)
const result = await uploadPropertyImage(file);

// Multiple property images (max 20 images per property)
const results = await uploadPropertyImages([file1, file2, file3]);
```

#### Meal Plan Images (Requirement 12.7)

```typescript
import { uploadMealPlanImage, uploadDailyMenuImage } from '@/lib/storage-helpers';

// Meal plan image (max 5MB, optimized to 1200x800)
const result = await uploadMealPlanImage(file);

// Daily menu image (max 3MB, optimized to 800x600)
const result = await uploadDailyMenuImage(file);
```

#### Maintenance Images (Requirement 11.7)

```typescript
import { uploadMaintenanceImage, uploadMaintenanceImages } from '@/lib/storage-helpers';

// Single maintenance image (max 5MB)
const result = await uploadMaintenanceImage(file);

// Multiple maintenance images (max 5 images)
const results = await uploadMaintenanceImages([file1, file2]);
```

#### User Avatars

```typescript
import { uploadAvatar } from '@/lib/storage-helpers';

// User avatar (400x400, optimized)
const result = await uploadAvatar(file, userId);
```

#### Chat Images

```typescript
import { uploadChatImage } from '@/lib/storage-helpers';

// Chat attachment (max 5MB)
const result = await uploadChatImage(file);
```

### File Validation

Validate files before upload:

```typescript
import { validatePropertyImage, validateMealPlanImage } from '@/lib/storage';

// Validate property image
const validation = validatePropertyImage(file);
if (!validation.valid) {
  console.error(validation.error);
  return;
}

// Validate meal plan image
const validation2 = validateMealPlanImage(file);
if (!validation2.valid) {
  console.error(validation2.error);
  return;
}
```

### Advanced Options

```typescript
import { uploadImage } from '@/lib/storage';

const result = await uploadImage(file, {
  folder: 'properties',
  fileName: 'custom-name.jpg',
  optimize: true,
  resize: {
    width: 1920,
    height: 1080,
    fit: 'cover', // 'cover' | 'contain' | 'fill' | 'inside' | 'outside'
  },
  quality: 85, // 1-100
});
```

### Delete Images

```typescript
import { deleteImage, deleteMultipleImages } from '@/lib/storage';

// Delete single image
await deleteImage(publicId);

// Delete multiple images
await deleteMultipleImages([publicId1, publicId2, publicId3]);
```

### Generate Signed URLs (AWS S3 only)

```typescript
import { getSignedUrl } from '@/lib/storage';

// Get temporary URL (expires in 1 hour by default)
const url = await getSignedUrl(publicId, 3600);
```

## API Routes

### Upload Endpoint

```typescript
// POST /api/upload
const formData = new FormData();
formData.append('file', file);
formData.append('type', 'property'); // 'property' | 'meal-plan' | 'maintenance' | 'avatar' | 'chat'
formData.append('userId', userId); // Required for avatar uploads

const response = await fetch('/api/upload', {
  method: 'POST',
  body: formData,
});

const result = await response.json();
console.log(result.data.url); // Public URL
```

### Check Configuration

```typescript
// GET /api/upload
const response = await fetch('/api/upload');
const { configured, provider } = await response.json();

console.log(`Storage configured: ${configured}`);
console.log(`Provider: ${provider}`);
```

## File Size Limits

| Use Case | Maximum Size | Max Files |
|----------|--------------|-----------|
| Property Images | 10 MB | 20 per property |
| Meal Plan Images | 5 MB | 1 per plan |
| Daily Menu Images | 3 MB | 1 per menu |
| Maintenance Images | 5 MB | 5 per request |
| Chat Images | 5 MB | 1 per message |
| User Avatars | 5 MB | 1 per user |
| Documents | 10 MB | Varies |

## Image Optimization

All images are automatically optimized:

- **JPEG**: Quality 85, progressive encoding, mozjpeg compression
- **PNG**: Quality 85, compression level 9, progressive encoding
- **WebP**: Quality 85

### Recommended Dimensions

| Use Case | Dimensions | Fit Mode |
|----------|------------|----------|
| Property Images | 1920x1080 | inside |
| Property Thumbnails | 400x300 | cover |
| Meal Plan Images | 1200x800 | cover |
| Daily Menu Images | 800x600 | cover |
| Maintenance Images | 1200x1200 | inside |
| User Avatars | 400x400 | cover |
| Chat Images | 1200x1200 | inside |

## Allowed File Types

### Images
- `image/jpeg`
- `image/jpg`
- `image/png`
- `image/webp`
- `image/gif`

### Documents
- `application/pdf`
- `image/jpeg` (scanned documents)
- `image/png` (scanned documents)

## Error Handling

```typescript
try {
  const result = await uploadPropertyImage(file);
  console.log('Upload successful:', result.url);
} catch (error) {
  if (error instanceof Error) {
    console.error('Upload failed:', error.message);
    // Handle specific errors:
    // - "Invalid file type"
    // - "File size exceeds maximum allowed size"
    // - "AWS S3 client not configured"
    // - "Maximum 20 images allowed per property"
  }
}
```

## Storage Provider Comparison

### AWS S3
- **Pros**: Lower cost, full control, better for large files
- **Cons**: Requires more configuration, manual CDN setup
- **Best for**: Production deployments, large scale

### Cloudinary
- **Pros**: Built-in CDN, easy setup, automatic transformations
- **Cons**: Higher cost at scale, vendor lock-in
- **Best for**: Development, rapid prototyping, small to medium scale

## Testing

Run the storage service tests:

```bash
npm test -- src/lib/storage.test.ts
```

Tests cover:
- ✅ File validation (type and size)
- ✅ Property image validation (10MB limit)
- ✅ Meal plan image validation (5MB limit)
- ✅ Maintenance image validation (5MB limit)
- ✅ Document validation
- ✅ Configuration checks

## Production Checklist

Before deploying to production:

1. ✅ Set `STORAGE_PROVIDER` environment variable
2. ✅ Configure AWS S3 or Cloudinary credentials
3. ✅ Set up CDN for S3 (if using AWS)
4. ✅ Enable CORS on S3 bucket (if using AWS)
5. ✅ Set up backup strategy for uploaded files
6. ✅ Monitor storage usage and costs
7. ✅ Implement rate limiting on upload endpoints
8. ✅ Add authentication checks to upload routes

## Requirements Coverage

This implementation satisfies the following requirements:

- **Requirement 9.8**: Property images with 10MB limit and 20 images per property
- **Requirement 12.7**: Meal plan images with 5MB limit
- **Requirement 11.7**: Maintenance images with 5MB limit and 5 images per request

## Support

For issues or questions:
1. Check environment variables are correctly configured
2. Verify storage provider credentials
3. Check file size and type constraints
4. Review error messages in console logs

## Future Enhancements

Potential improvements:
- [ ] Video upload support
- [ ] Batch upload with progress tracking
- [ ] Image transformation API
- [ ] Automatic thumbnail generation
- [ ] Image metadata extraction
- [ ] Duplicate detection
- [ ] Storage analytics dashboard
