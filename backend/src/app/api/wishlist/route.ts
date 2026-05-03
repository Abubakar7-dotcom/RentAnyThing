import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/wishlist
 * Get user's wishlist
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

    const userId = 'user-placeholder';

    // Query wishlist items
    const wishlistItems = await prisma.wishlist.findMany({
      where: { userId },
      include: {
        listing: {
          include: {
            images: {
              orderBy: { displayOrder: 'asc' },
              take: 1,
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    Logger.info('Wishlist fetched', { correlationId, userId, count: wishlistItems.length });

    return NextResponse.json(
      {
        success: true,
        data: wishlistItems.map((item) => item.listing),
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Failed to fetch wishlist', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch wishlist',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * POST /api/wishlist
 * Add listing to wishlist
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
    const { listingId } = body;

    if (!listingId) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Listing ID is required',
            correlationId,
          },
        },
        { status: 400 }
      );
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

    const userId = 'user-placeholder';

    // Check if already in wishlist
    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_listingId: { userId, listingId },
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'CONFLICT',
            message: 'Listing already in wishlist',
            correlationId,
          },
        },
        { status: 409 }
      );
    }

    // Add to wishlist
    await prisma.wishlist.create({
      data: { userId, listingId },
    });

    Logger.info('Added to wishlist', { correlationId, userId, listingId });

    return NextResponse.json(
      {
        success: true,
        message: 'Added to wishlist',
      },
      { status: 201 }
    );
  } catch (error) {
    Logger.error('Failed to add to wishlist', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to add to wishlist',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
