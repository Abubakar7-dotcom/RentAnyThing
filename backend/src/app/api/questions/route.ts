import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { createQuestionSchema } from '@/lib/qaValidation';
import { NotFoundError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { createNotification, NotificationType } from '@/lib/notificationService';

const prisma = new PrismaClient();

/**
 * POST /api/questions
 * Ask a question on a listing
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
    const validationResult = createQuestionSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid question data',
            correlationId,
            details: validationResult.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const { listingId, question } = validationResult.data;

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

    // Get listing
    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing) {
      throw new NotFoundError('Listing');
    }

    // Create question
    const newQuestion = await prisma.question.create({
      data: {
        listingId,
        askerId: userId,
        question,
      },
      include: {
        asker: {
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
          type: NotificationType.QUESTION_ASKED,
          title: 'New Question',
          message: `Someone asked a question on "${listing.name}"`,
          relatedEntityType: 'QUESTION',
          relatedEntityId: newQuestion.id,
        },
        correlationId
      );
    } catch (notificationError) {
      Logger.warn('Failed to create question notification', notificationError, {
        correlationId,
        questionId: newQuestion.id,
      });
    }

    Logger.info('Question created', {
      correlationId,
      questionId: newQuestion.id,
      listingId,
      userId,
    });

    return NextResponse.json(
      {
        success: true,
        data: newQuestion,
        message: 'Question posted successfully',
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

    Logger.error('Failed to create question', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create question',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
