import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { NotFoundError, ConflictError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { getSessionUserId } from '@/lib/session';

const prisma = new PrismaClient();

/**
 * POST /api/reviews/:id/helpful
 * Toggle helpfulness vote for a review (authenticated users only)
 * - If user has not voted: adds vote and increments helpfulCount
 * - If user has already voted: removes vote and decrements helpfulCount
 * Users cannot vote on their own reviews.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    const authError = requireAuth(request);
    if (authError) return authError;

    const { id } = await params;
    const userId = getSessionUserId(request);

    if (!userId) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_AUTHENTICATED', message: 'Authentication required', correlationId } },
        { status: 401 }
      );
    }

    // Verify review exists
    const review = await prisma.review.findUnique({
      where: { id },
      select: { id: true, userId: true, helpfulCount: true },
    });

    if (!review) throw new NotFoundError('Review');

    // Prevent voting on own review
    if (review.userId === userId) {
      return NextResponse.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'You cannot vote on your own review', correlationId } },
        { status: 403 }
      );
    }

    // Check if user already voted
    const existingVote = await prisma.reviewHelpful.findUnique({
      where: { reviewId_userId: { reviewId: id, userId } },
    });

    let updatedReview;

    if (existingVote) {
      // Toggle OFF — remove vote
      await prisma.$transaction([
        prisma.reviewHelpful.delete({ where: { reviewId_userId: { reviewId: id, userId } } }),
        prisma.review.update({
          where: { id },
          data: { helpfulCount: { decrement: 1 } },
        }),
      ]);

      updatedReview = await prisma.review.findUnique({
        where: { id },
        include: { user: { select: { id: true, fullName: true, profilePictureUrl: true } } },
      });

      Logger.info('Helpful vote removed', { correlationId, reviewId: id, userId });

      return NextResponse.json(
        { success: true, data: { ...updatedReview, voted: false }, message: 'Vote removed' },
        { status: 200 }
      );
    } else {
      // Toggle ON — add vote
      await prisma.$transaction([
        prisma.reviewHelpful.create({ data: { reviewId: id, userId } }),
        prisma.review.update({
          where: { id },
          data: { helpfulCount: { increment: 1 } },
        }),
      ]);

      updatedReview = await prisma.review.findUnique({
        where: { id },
        include: { user: { select: { id: true, fullName: true, profilePictureUrl: true } } },
      });

      Logger.info('Helpful vote added', { correlationId, reviewId: id, userId });

      return NextResponse.json(
        { success: true, data: { ...updatedReview, voted: true }, message: 'Review marked as helpful' },
        { status: 200 }
      );
    }
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message, correlationId } },
        { status: 404 }
      );
    }

    Logger.error('Failed to toggle helpful vote', error, { correlationId });

    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to process vote', correlationId } },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
