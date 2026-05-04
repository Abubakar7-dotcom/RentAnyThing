import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireAuth } from '@/middleware/auth';
import { NotFoundError, AuthorizationError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { createNotification, NotificationType } from '@/lib/notificationService';
import { getSessionUserId } from '@/lib/session';

const prisma = new PrismaClient();

const responseSchema = z.object({
  response: z.string().min(1, 'Response cannot be empty').max(2000, 'Response must not exceed 2000 characters'),
});

/**
 * PUT /api/reviews/:id/response
 * Add or update an owner response to a review.
 * Only the listing owner may respond.
 */
export async function PUT(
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

    const body = await request.json();
    const validation = responseSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid response data', details: validation.error.issues, correlationId } },
        { status: 400 }
      );
    }

    // Fetch review with listing owner info
    const review = await prisma.review.findUnique({
      where: { id },
      include: {
        listing: { select: { ownerId: true, name: true } },
        user: { select: { id: true } },
      },
    });

    if (!review) throw new NotFoundError('Review');

    // Only listing owner can respond
    if (review.listing.ownerId !== userId) {
      throw new AuthorizationError('Only the listing owner can respond to reviews');
    }

    const updatedReview = await prisma.review.update({
      where: { id },
      data: {
        response: validation.data.response,
        responseDate: new Date(),
      },
      include: {
        user: { select: { id: true, fullName: true, profilePictureUrl: true } },
      },
    });

    // Notify the reviewer
    try {
      await createNotification(
        {
          userId: review.user.id,
          type: NotificationType.REVIEW_SUBMITTED, // reuse closest type
          title: 'Owner responded to your review',
          message: `The owner of "${review.listing.name}" responded to your review`,
          relatedEntityType: 'REVIEW',
          relatedEntityId: id,
        },
        correlationId
      );
    } catch (notifErr) {
      Logger.warn('Failed to send review response notification', notifErr, { correlationId });
    }

    Logger.info('Review response added', { correlationId, reviewId: id, userId });

    return NextResponse.json(
      { success: true, data: updatedReview, message: 'Response added successfully' },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message, correlationId } },
        { status: 404 }
      );
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        { success: false, error: { code: error.code, message: error.message, correlationId } },
        { status: 403 }
      );
    }

    Logger.error('Failed to add review response', error, { correlationId });
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to add response', correlationId } },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
