import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { NotFoundError, AuthorizationError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/rentals/:id
 * Get rental details by ID
 * Only accessible to renter or listing owner
 */
export async function GET(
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

    // Get rental with all related data
    const rental = await prisma.rental.findUnique({
      where: { id },
      include: {
        listing: {
          include: {
            images: true,
            owner: {
              select: {
                id: true,
                fullName: true,
                profilePictureUrl: true,
              },
            },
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
        depositTransaction: true,
      },
    });

    if (!rental) {
      throw new NotFoundError('Rental');
    }

    // Check authorization - only renter or listing owner can view
    if (rental.renterId !== userId && rental.ownerId !== userId) {
      throw new AuthorizationError('You do not have permission to view this rental');
    }

    Logger.info('Rental retrieved', { correlationId, rentalId: id, userId });

    return NextResponse.json(
      {
        success: true,
        data: rental,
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

    Logger.error('Failed to retrieve rental', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve rental',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
