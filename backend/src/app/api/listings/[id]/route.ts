import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/listings/:id
 * Get listing details by ID, including owner aggregate rating
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    const { id } = await params;

    // Query listing with all details
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { displayOrder: 'asc' },
        },
        owner: {
          select: {
            id: true,
            fullName: true,
            profilePictureUrl: true,
          },
        },
        questions: {
          orderBy: { createdAt: 'desc' },
          include: {
            asker: {
              select: { id: true, fullName: true },
            },
            answerer: {
              select: { id: true, fullName: true },
            },
          },
        },
      },
    });

    if (!listing || listing.status === 'DELETED') {
      throw new NotFoundError('Listing');
    }

    // Calculate owner aggregate rating across all their listings
    const ownerStats = await prisma.review.aggregate({
      where: {
        listing: { ownerId: listing.ownerId },
      },
      _avg: { rating: true },
      _count: { id: true },
    });

    const ownerAverageRating = ownerStats._avg.rating
      ? Math.round(ownerStats._avg.rating * 10) / 10
      : 0;
    const ownerReviewCount = ownerStats._count.id;

    Logger.info('Listing fetched', { correlationId, listingId: id });

    return NextResponse.json(
      {
        success: true,
        data: {
          ...listing,
          owner: {
            ...listing.owner,
            averageRating: ownerAverageRating,
            reviewCount: ownerReviewCount,
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message, correlationId } },
        { status: 404 }
      );
    }

    Logger.error('Failed to fetch listing', error, { correlationId });

    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch listing', correlationId } },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
