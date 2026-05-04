import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { updateListingSchema } from '@/lib/listingValidation';
import { requireAuth } from '@/middleware/auth';
import { NotFoundError, AuthorizationError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * PUT /api/listings/:id/update
 * Update a listing
 */
export async function PUT(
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

    // Parse request body
    const body = await request.json();

    // Validate request body
    const validationResult = updateListingSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid listing data',
            correlationId,
            details: validationResult.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const updateData = validationResult.data;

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
    });

    if (!listing || listing.isDeleted) {
      throw new NotFoundError('Listing');
    }

    // Check authorization
    if (listing.ownerId !== userId) {
      throw new AuthorizationError('You do not have permission to update this listing');
    }

    // Update listing
    const updatedListing = await prisma.listing.update({
      where: { id },
      data: updateData,
      include: {
        images: true,
        owner: {
          select: {
            id: true,
            fullName: true,
            profilePictureUrl: true,
          },
        },
      },
    });

    Logger.info('Listing updated', { correlationId, listingId: id, userId });

    return NextResponse.json(
      {
        success: true,
        data: updatedListing,
        message: 'Listing updated successfully',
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

    Logger.error('Failed to update listing', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to update listing',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
