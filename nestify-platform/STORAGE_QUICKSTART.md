# Storage Service Quick Start Guide

## Get Started in 3 Steps

### Step 1: Configure Environment Variables

Choose AWS S3 **OR** Cloudinary and add credentials to `.env`:

```env
# For AWS S3
STORAGE_PROVIDER="aws-s3"
AWS_ACCESS_KEY_ID="your-key"
AWS_SECRET_ACCESS_KEY="your-secret"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="apnaa-ghar-uploads"

# For Cloudinary
STORAGE_PROVIDER="cloudinary"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

### Step 2: Import and Use

```typescript
import { uploadPropertyImage } from '@/lib/storage-helpers';

// Upload a property image
const result = await uploadPropertyImage(file);

// Use the result
console.log(result.url);      // https://...
console.log(result.publicId); // properties/abc123.jpg
```

### Step 3: Handle in API Routes

```typescript
// app/api/properties/upload/route.ts
import { uploadPropertyImages } from '@/lib/storage-helpers';

export async function POST(request: Request) {
  const formData = await request.formData();
  const files = formData.getAll('files') as File[];
  
  // Upload with validation
  const results = await uploadPropertyImages(files);
  
  // Save URLs to database
  // ...
  
  return Response.json({ images: results });
}
```

## Common Use Cases

### Property Listing
```typescript
import { uploadPropertyImages } from '@/lib/storage-helpers';

// Upload up to 20 images
const images = await uploadPropertyImages(files);
// Save images[].url to database
```

### Meal Plan
```typescript
import { uploadMealPlanImage } from '@/lib/storage-helpers';

const image = await uploadMealPlanImage(file);
// Save image.url to database
```

### Maintenance Request
```typescript
import { uploadMaintenanceImages } from '@/lib/storage-helpers';

// Upload up to 5 images
const images = await uploadMaintenanceImages(files);
// Save images[].url to database
```

### User Avatar
```typescript
import { uploadAvatar } from '@/lib/storage-helpers';

const avatar = await uploadAvatar(file, userId);
// Save avatar.url to database
```

## Validation Before Upload

```typescript
import { validatePropertyImage } from '@/lib/storage';

const validation = validatePropertyImage(file);
if (!validation.valid) {
  throw new Error(validation.error);
}
```

## Delete Images

```typescript
import { deleteImage } from '@/lib/storage';

await deleteImage(publicId);
```

## File Size Limits

| Type | Max Size | Max Files |
|------|----------|-----------|
| Property | 10 MB | 20 |
| Meal Plan | 5 MB | 1 |
| Maintenance | 5 MB | 5 |
| Avatar | 5 MB | 1 |
| Chat | 5 MB | 1 |

## Need More?

- See `src/lib/STORAGE_SERVICE_README.md` for complete documentation
- Run tests: `npm test -- src/lib/storage.test.ts`
- Check example: `src/components/examples/ImageUploadExample.tsx`
