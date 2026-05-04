import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/rentals/my-requests
 * Get rental requests for listings owned by user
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

    const ownerId = 'user-placeholder';

    // Parse pagination
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    // Query rental requests
    const [rentals, total] = await Promise.all([
      prisma.rental.findMany({
        where: { ownerId },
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
              profilePictureUrl: true,
            },
          },
          payment: true,
          deposit: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.rental.count({ where: { ownerId } }),
    ]);

    const totalPages = Math.ceil(total / limit);

    Logger.info('My requests fetched', { correlationId, ownerId, count: rentals.length });

    return NextResponse.json(
      {
        success: true,
        data: {
          items: rentals,
          total,
          page,
          limit,
          totalPages,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Failed to fetch requests', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch requests',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
