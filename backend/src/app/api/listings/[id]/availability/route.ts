import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/listings/:id/availability
 * Get unavailable date ranges for a listing
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    const { id } = await params;

    // Get listing
    const listing = await prisma.listing.findUnique({
      where: { id },
    });

    if (!listing || listing.status === 'DELETED') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Listing not found',
            correlationId,
          },
        },
        { status: 404 }
      );
    }

    // Get unavailable date ranges
    const rentals = await prisma.rental.findMany({
      where: {
        listingId: id,
        status: { in: ['PENDING', 'ACTIVE'] },
      },
      select: {
        startDate: true,
        endDate: true,
      },
    });

    const unavailableDates = rentals.map((rental) => ({
      startDate: rental.startDate,
      endDate: rental.endDate,
    }));

    Logger.info('Availability fetched', {
      correlationId,
      listingId: id,
      unavailableCount: unavailableDates.length,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          listingId: id,
          unavailableDates,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Failed to fetch availability', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch availability',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
