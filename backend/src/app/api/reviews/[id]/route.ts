import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { NotFoundError, AuthorizationError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * DELETE /api/reviews/:id
 * Delete a review (admin only)
 */
export async function DELETE(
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

    // Check admin role
    const adminError = requireAdmin(request);
    if (adminError) {
      return adminError;
    }

    const { id } = await params;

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

    // Query review by ID
    const review = await prisma.review.findUnique({
      where: { id },
      select: { id: true, listingId: true },
    });

    if (!review) {
      throw new NotFoundError('Review');
    }

    // Delete review
    await prisma.review.delete({
      where: { id },
    });

    Logger.info('Review deleted', {
      correlationId,
      reviewId: id,
      listingId: review.listingId,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Review deleted successfully',
      },
      { status: 204 }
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

    Logger.error('Failed to delete review', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete review',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
