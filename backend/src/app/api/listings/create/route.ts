import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { createListingSchema } from '@/lib/listingValidation';
import { requireAuth } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * POST /api/listings/create
 * Create a new listing
 */
export async function POST(request: NextRequest) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    // Check authentication
    const authError = requireAuth(request);
    if (authError) {
      return authError;
    }

    // Parse request body
    const body = await request.json();

    // Validate request body
    const validationResult = createListingSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid listing data',
            correlationId,
            details: validationResult.error.errors,
          },
        },
        { status: 400 }
      );
    }

    const listingData = validationResult.data;

    // Get user ID from session cookie
    // Note: In production, extract from proper session middleware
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

    // For now, use a placeholder user ID
    // In production, this would come from the session
    const userId = 'user-placeholder';

    // Create listing
    const listing = await prisma.listing.create({
      data: {
        ownerId: userId,
        name: listingData.name,
        description: listingData.description,
        category: listingData.category,
        dailyPrice: listingData.dailyPrice,
        depositAmount: listingData.depositAmount,
        location: listingData.location,
        minRentalDays: listingData.minRentalDays,
        maxRentalDays: listingData.maxRentalDays,
        isActive: true,
      },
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

    Logger.info('Listing created', { correlationId, listingId: listing.id, userId });

    return NextResponse.json(
      {
        success: true,
        data: listing,
        message: 'Listing created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    Logger.error('Failed to create listing', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create listing',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
