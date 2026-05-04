import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/questions/listing/:listingId
 * Get all questions for a listing
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    const { listingId } = await params;

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    // Validate pagination
    if (page < 1 || limit < 1 || limit > 100) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid pagination parameters',
            correlationId,
          },
        },
        { status: 400 }
      );
    }

    const offset = (page - 1) * limit;

    // Get questions
    const [questions, total] = await Promise.all([
      prisma.question.findMany({
        where: { listingId },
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
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.question.count({ where: { listingId } }),
    ]);

    Logger.info('Questions retrieved', {
      correlationId,
      listingId,
      count: questions.length,
      total,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          questions,
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
          },
        },
        message: 'Questions retrieved successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Failed to retrieve questions', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve questions',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
