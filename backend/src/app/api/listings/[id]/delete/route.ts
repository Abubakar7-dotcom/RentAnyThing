import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { NotFoundError, AuthorizationError, ConflictError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { deleteFileLocally } from '@/lib/fileUpload';

const prisma = new PrismaClient();

/**
 * DELETE /api/listings/:id/delete
 * Delete a listing
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    // Check authentication
    const authError = requireAuth(request);
    if (authError) {
      return authError;
    }

    const { id } = await params;

    // Get user ID from session
    const sessionCookie = request.cookies.get('rentanything.sid');
    if (!sessionCookie) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_AUTHENTICATED',
            message: 'Authentication required',
            correlationId,
          },
        },
        { status: 401 }
      );
    }

    const userId = 'user-placeholder';

    // Get listing
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        images: true,
        rentals: {
          where: {
            status: { in: ['PENDING', 'ACTIVE', 'APPROVED'] },
          },
        },
      },
    });

    if (!listing || listing.status === 'DELETED') {
      throw new NotFoundError('Listing');
    }

    // Check authorization
    if (listing.ownerId !== userId) {
      throw new AuthorizationError('You do not have permission to delete this listing');
    }

    // Check for active rentals
    if (listing.rentals.length > 0) {
      throw new ConflictError('Cannot delete listing with active rentals');
    }

    // Delete images from storage
    for (const image of listing.images) {
      try {
        // Extract file path from URL
        const urlParts = image.imageUrl.split('/');
        const filename = urlParts[urlParts.length - 1];
        const filePath = `./uploads/listings/${filename}`;
        await deleteFileLocally(filePath);
      } catch (err) {
        Logger.warn('Failed to delete image file', { imageId: image.id, url: image.imageUrl });
      }
    }

    // Soft delete listing
    const deletedListing = await prisma.listing.update({
      where: { id },
      data: { status: 'DELETED' },
    });

    Logger.info('Listing deleted', { correlationId, listingId: id, userId });

    return NextResponse.json(
      {
        success: true,
        message: 'Listing deleted successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: error.code,
            message: error.message,
            correlationId,
          },
        },
        { status: 404 }
      );
    }

    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: error.code,
            message: error.message,
            correlationId,
          },
        },
        { status: 403 }
      );
    }

    if (error instanceof ConflictError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: error.code,
            message: error.message,
            correlationId,
          },
        },
        { status: 409 }
      );
    }

    Logger.error('Failed to delete listing', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete listing',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
