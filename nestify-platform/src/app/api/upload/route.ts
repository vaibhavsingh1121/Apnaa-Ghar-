/**
 * File Upload API Route
 * Example implementation for handling file uploads
 */

import { NextRequest, NextResponse } from 'next/server';
import { uploadImage, validateImage } from '@/lib/storage';
import {
  uploadPropertyImage,
  uploadMealPlanImage,
  uploadMaintenanceImage,
  uploadAvatar,
  uploadChatImage,
} from '@/lib/storage-helpers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/upload
 * Upload a file based on the specified type
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string;
    const userId = formData.get('userId') as string | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!type) {
      return NextResponse.json(
        { error: 'Upload type not specified' },
        { status: 400 }
      );
    }

    // Validate file before processing
    const validation = validateImage(file);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Upload based on type
    let result;

    switch (type) {
      case 'property':
        result = await uploadPropertyImage(file);
        break;

      case 'meal-plan':
        result = await uploadMealPlanImage(file);
        break;

      case 'maintenance':
        result = await uploadMaintenanceImage(file);
        break;

      case 'avatar':
        if (!userId) {
          return NextResponse.json(
            { error: 'User ID required for avatar upload' },
            { status: 400 }
          );
        }
        result = await uploadAvatar(file, userId);
        break;

      case 'chat':
        result = await uploadChatImage(file);
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid upload type' },
          { status: 400 }
        );
    }

    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Upload failed',
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/upload
 * Check storage configuration status
 */
export async function GET() {
  const { isStorageConfigured, getStorageProvider } = await import(
    '@/lib/storage'
  );

  return NextResponse.json({
    configured: isStorageConfigured(),
    provider: getStorageProvider(),
  });
}
