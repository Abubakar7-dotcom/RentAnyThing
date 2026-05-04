import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/rentals/my-rentals
 * Get rentals where user is the renter
 */
export async function GET(request: NextRequest) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    // Check authentication
    const authError = requireAuth(request);
    if (authError) {
      return authError;
    }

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

    // Parse pagination
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    // Query rentals
    const [rentals, total] = await Promise.all([
      prisma.rental.findMany({
        where: { renterId },
        include: {
          listing: {
            select: {
              id: true,
              name: true,
              dailyPrice: true,
              images: { take: 1 },
              owner: {
                select: {
                  id: true,
                  fullName: true,
                  profilePictureUrl: true,
                },
              },
            },
          },
          payment: true,
          deposit: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.rental.count({ where: { renterId } }),
    ]);

    // Check if each rental has a review
    const rentalsWithReviewStatus = await Promise.all(
      rentals.map(async (rental) => {
        const review = await prisma.review.findUnique({
          where: {
            listingId_userId: {
              listingId: rental.listingId,
              userId: renterId,
            },
          },
          select: { id: true },
        });

        return {
          ...rental,
          hasReview: !!review,
        };
      })
    );

    const totalPages = Math.ceil(total / limit);

    Logger.info('My rentals fetched', { correlationId, renterId, count: rentals.length });

    return NextResponse.json(
      {
        success: true,
        data: {
          items: rentalsWithReviewStatus,
          total,
          page,
          limit,
          totalPages,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Failed to fetch rentals', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch rentals',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
