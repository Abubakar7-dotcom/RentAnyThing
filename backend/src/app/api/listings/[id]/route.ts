import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/listings/:id
 * Get listing details by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    const { id } = params;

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
            averageRating: true,
            reviewCount: true,
          },
        },
        reviews: {
          orderBy: { createdAt: 'desc' },
          include: {
            reviewer: {
              select: {
                id: true,
                fullName: true,
                profilePictureUrl: true,
              },
            },
          },
        },
        questions: {
          orderBy: { createdAt: 'desc' },
          include: {
            asker: {
              select: {
                id: true,
                fullName: true,
              },
            },
            answer: {
              include: {
                answerer: {
                  select: {
                    id: true,
                    fullName: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!listing || listing.isDeleted) {
      throw new NotFoundError('Listing');
    }

    Logger.info('Listing fetched', { correlationId, listingId: id });

    return NextResponse.json(
      {
        success: true,
        data: listing,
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

    Logger.error('Failed to fetch listing', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch listing',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
