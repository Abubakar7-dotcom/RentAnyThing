import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { createRentalSchema, hasDateOverlap, calculateRentalCost } from '@/lib/rentalValidation';
import { requireAuth } from '@/middleware/auth';
import { NotFoundError, ConflictError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { notifyRentalRequest } from '@/lib/notificationService';

const prisma = new PrismaClient();

/**
 * POST /api/rentals
 * Create a new rental request
 */
export async function POST(request: NextRequest) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    // Check authentication
    const authError = requireAuth(request);
    if (authError) {
      return authError;
    }

    const body = await request.json();

    // Parse dates
    const rentalData = {
      ...body,
      startDate: new Date(body.startDate),
      endDate: new Date(body.endDate),
    };

    // Validate request body
    const validationResult = createRentalSchema.safeParse(rentalData);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid rental data',
            correlationId,
            details: validationResult.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const { listingId, startDate, endDate } = validationResult.data;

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

    const renterId = 'user-placeholder';

    // Get listing
    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing || listing.isDeleted) {
      throw new NotFoundError('Listing');
    }

    // Check date availability
    const conflictingRentals = await prisma.rental.findMany({
      where: {
        listingId,
        status: { in: ['PENDING', 'APPROVED', 'ACTIVE'] },
      },
    });

    for (const rental of conflictingRentals) {
      if (hasDateOverlap(startDate, endDate, rental.startDate, rental.endDate)) {
        throw new ConflictError('Dates are not available for this listing');
      }
    }

    // Calculate costs
    const { rentalCost, totalCost } = calculateRentalCost(
      startDate,
      endDate,
      listing.dailyPrice,
      listing.depositAmount
    );

    // Create rental with transaction
    const rental = await prisma.rental.create({
      data: {
        listingId,
        renterId,
        ownerId: listing.ownerId,
        startDate,
        endDate,
        totalCost,
        depositAmount: listing.depositAmount,
        status: 'PENDING',
      },
      include: {
        listing: {
          select: {
            id: true,
            name: true,
            dailyPrice: true,
            images: { take: 1 },
          },
        },
        renter: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    });

    // Create notification for owner
    try {
      await notifyRentalRequest(
        listing.ownerId,
        rental.id,
        listing.name,
        rental.renter.fullName,
        correlationId
      );
    } catch (notificationError) {
      Logger.warn('Failed to create rental request notification', notificationError, {
        correlationId,
        rentalId: rental.id,
      });
    }

    Logger.info('Rental created', { correlationId, rentalId: rental.id, renterId });

    return NextResponse.json(
      {
        success: true,
        data: rental,
        message: 'Rental request created successfully',
      },
      { status: 201 }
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

    Logger.error('Failed to create rental', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create rental',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
