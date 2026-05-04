import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { answerQuestionSchema } from '@/lib/qaValidation';
import { NotFoundError, AuthorizationError, ConflictError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { createNotification, NotificationType } from '@/lib/notificationService';

const prisma = new PrismaClient();

/**
 * PUT /api/questions/:id/answer
 * Answer a question (listing owner only)
 */
export async function PUT(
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

    const body = await request.json();

    // Validate request body
    const validationResult = answerQuestionSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid answer data',
            correlationId,
            details: validationResult.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const { answer } = validationResult.data;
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

    const userId = 'user-placeholder';

    // Get question with listing
    const question = await prisma.question.findUnique({
      where: { id },
      include: {
        listing: {
          select: {
            id: true,
            name: true,
            ownerId: true,
          },
        },
      },
    });

    if (!question) {
      throw new NotFoundError('Question');
    }

    // Check authorization - only listing owner can answer
    if (question.listing.ownerId !== userId) {
      throw new AuthorizationError('You do not have permission to answer this question');
    }

    // Check if already answered
    if (question.answer) {
      throw new ConflictError('This question has already been answered');
    }

    // Update question with answer
    const updatedQuestion = await prisma.question.update({
      where: { id },
      data: {
        answer,
        answererId: userId,
        answeredAt: new Date(),
      },
      include: {
        asker: {
          select: {
            id: true,
            fullName: true,
            profilePictureUrl: true,
          },
        },
        answerer: {
          select: {
            id: true,
            fullName: true,
            profilePictureUrl: true,
          },
        },
      },
    });

    // Create notification for question asker
    try {
      await createNotification(
        {
          userId: question.askerId,
          type: NotificationType.QUESTION_ANSWERED,
          title: 'Question Answered',
          message: `Your question on "${question.listing.name}" has been answered`,
          relatedEntityType: 'QUESTION',
          relatedEntityId: id,
        },
        correlationId
      );
    } catch (notificationError) {
      Logger.warn('Failed to create question answered notification', notificationError, {
        correlationId,
        questionId: id,
      });
    }

    Logger.info('Question answered', {
      correlationId,
      questionId: id,
      userId,
    });

    return NextResponse.json(
      {
        success: true,
        data: updatedQuestion,
        message: 'Question answered successfully',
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

    if (error instanceof AuthorizationError || error instanceof ConflictError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: error.code,
            message: error.message,
            correlationId,
          },
        },
        { status: error instanceof AuthorizationError ? 403 : 409 }
      );
    }

    Logger.error('Failed to answer question', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to answer question',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
