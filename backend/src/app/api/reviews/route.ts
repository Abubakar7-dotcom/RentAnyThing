import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { createReviewSchema } from '@/lib/reviewValidation';
import { NotFoundError, ConflictError, AuthorizationError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { createNotification, NotificationType } from '@/lib/notificationService';

const prisma = new PrismaClient();

/**
 * POST /api/reviews
 * Submit a review for a listing (authenticated users only)
 * Requires completed rental for the listing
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

    // Validate request body
    const validationResult = createReviewSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid review data',
            correlationId,
            details: validationResult.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const { listingId, rating, comment } = validationResult.data;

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

    // Verify listing exists
    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      select: { id: true, name: true, ownerId: true },
    });

    if (!listing) {
      throw new NotFoundError('Listing');
    }

    // Verify user has completed rental for this listing
    const completedRental = await prisma.rental.findFirst({
      where: {
        listingId,
        renterId: userId,
        status: 'COMPLETED',
      },
    });

    if (!completedRental) {
      throw new AuthorizationError(
        'You must have completed a rental for this listing to submit a review'
      );
    }

    // Check for duplicate review (database unique constraint will also prevent this)
    const existingReview = await prisma.review.findUnique({
      where: {
        listingId_userId: {
          listingId,
          userId,
        },
      },
    });

    if (existingReview) {
      throw new ConflictError('You have already reviewed this listing');
    }

    // Create review
    const newReview = await prisma.review.create({
      data: {
        listingId,
        userId,
        rating,
        comment: comment || null,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            profilePictureUrl: true,
          },
        },
      },
    });

    // Create notification for listing owner
    try {
      await createNotification(
        {
          userId: listing.ownerId,
          type: NotificationType.REVIEW_SUBMITTED,
          title: 'New Review',
          message: `Someone left a ${rating}-star review on "${listing.name}"`,
          relatedEntityType: 'REVIEW',
          relatedEntityId: newReview.id,
        },
        correlationId
      );
    } catch (notificationError) {
      Logger.warn('Failed to create review notification', notificationError, {
        correlationId,
        reviewId: newReview.id,
      });
    }

    Logger.info('Review created', {
      correlationId,
      reviewId: newReview.id,
      listingId,
      userId,
      rating,
    });

    return NextResponse.json(
      {
        success: true,
        data: newReview,
        message: 'Review submitted successfully',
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

    Logger.error('Failed to create review', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create review',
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
 * GET /api/reviews
 * Get reviews for a listing (no authentication required)
 * Supports sorting and pagination
 *
 * Query params:
 *   listingId  - required, UUID of the listing
 *   page       - page number (default 1)
 *   limit      - items per page (default 10, max 50)
 *   sortBy     - 'recent' | 'rating-high' | 'rating-low' | 'helpful' (default 'recent')
 */
export async function GET(request: NextRequest) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    const { searchParams } = new URL(request.url);
    const listingId = searchParams.get('listingId');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10', 10)));
    const sortBy = searchParams.get('sortBy') || 'recent';

    if (!listingId) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'listingId query parameter is required',
            correlationId,
          },
        },
        { status: 400 }
      );
    }

    // Validate sortBy
    const validSortOptions = ['recent', 'rating-high', 'rating-low', 'helpful'];
    if (!validSortOptions.includes(sortBy)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: `sortBy must be one of: ${validSortOptions.join(', ')}`,
            correlationId,
          },
        },
        { status: 400 }
      );
    }

    // Verify listing exists
    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      select: { id: true },
    });

    if (!listing) {
      throw new NotFoundError('Listing');
    }

    // Build orderBy clause based on sortBy
    type ReviewOrderBy =
      | { createdAt: 'asc' | 'desc' }
      | { rating: 'asc' | 'desc' }
      | { helpfulCount: 'asc' | 'desc' };

    let orderBy: ReviewOrderBy;
    switch (sortBy) {
      case 'rating-high':
        orderBy = { rating: 'desc' };
        break;
      case 'rating-low':
        orderBy = { rating: 'asc' };
        break;
      case 'helpful':
        orderBy = { helpfulCount: 'desc' };
        break;
      case 'recent':
      default:
        orderBy = { createdAt: 'desc' };
    }

    const offset = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { listingId },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              profilePictureUrl: true,
            },
          },
        },
        orderBy,
        take: limit,
        skip: offset,
      }),
      prisma.review.count({ where: { listingId } }),
    ]);

    const totalPages = Math.ceil(total / limit);

    Logger.info('Reviews retrieved', {
      correlationId,
      listingId,
      page,
      limit,
      sortBy,
      count: reviews.length,
      total,
    });

    return NextResponse.json(
      {
        success: true,
        data: reviews,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
        message: 'Reviews retrieved successfully',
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

    Logger.error('Failed to retrieve reviews', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve reviews',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
