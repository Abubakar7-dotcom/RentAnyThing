import { NextRequest, NextResponse } from 'next/server';
import { saveFileLocally, validateFileType, validateFileSize, getFileSizeLimit } from '@/lib/fileUpload';

/**
 * POST /api/upload/image
 * Upload image file to local storage or Cloudinary
 */
export async function POST(request: NextRequest) {
  try {
    // Get form data
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = (formData.get('type') as string) || 'listing';

    // Validate file exists
    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NO_FILE',
            message: 'No file provided',
          },
        },
        { status: 400 }
      );
    }

    // Validate file type
    if (!validateFileType(file.type, file.name)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_FILE_TYPE',
            message: 'Invalid file type. Only JPEG, PNG, and WebP are allowed.',
          },
        },
        { status: 400 }
      );
    }

    // Validate file size
    if (!validateFileSize(file.size, type as 'listing' | 'profile')) {
      const limit = getFileSizeLimit(type as 'listing' | 'profile');
      const limitMB = limit / (1024 * 1024);
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: `File size exceeds ${limitMB}MB limit`,
          },
        },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Save file locally (development)
    // In production, this would upload to Cloudinary
    const uploadResult = await saveFileLocally(
      buffer,
      file.name,
      type === 'profile' ? 'profiles' : 'listings'
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          filename: uploadResult.filename,
          originalName: uploadResult.originalName,
          mimeType: uploadResult.mimeType,
          size: uploadResult.size,
          url: uploadResult.url,
        },
        message: 'File uploaded successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('File upload error:', error);

    const errorMessage = error instanceof Error ? error.message : 'File upload failed';

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'UPLOAD_ERROR',
          message: errorMessage,
        },
      },
      { status: 500 }
    );
  }
}
