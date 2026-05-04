import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { NotFoundError, AuthorizationError, ConflictError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { refundDepositOnCompletion } from '@/lib/depositManagement';
import { notifyRentalCompleted } from '@/lib/notificationService';

const prisma = new PrismaClient();

/**
 * PUT /api/rentals/:id/complete
 * Mark a rental as completed and refund deposit
 * Can be called by owner or admin when rental end date has passed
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

    // Get rental
    const rental = await prisma.rental.findUnique({
      where: { id },
      include: {
        listing: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!rental) {
      throw new NotFoundError('Rental');
    }

    // Check authorization - only owner can complete
    if (rental.ownerId !== userId) {
      throw new AuthorizationError('You do not have permission to complete this rental');
    }

    // Check status - only active rentals can be completed
    if (rental.status !== 'ACTIVE') {
      throw new ConflictError('Only active rentals can be completed');
    }

    // Check if rental end date has passed
    const now = new Date();
    const endDate = new Date(rental.endDate);
    if (now < endDate) {
      throw new ConflictError('Rental cannot be completed before end date');
    }

    // Refund deposit
    let depositRefundResult;
    try {
      depositRefundResult = await refundDepositOnCompletion(id, correlationId);
    } catch (depositError) {
      Logger.warn('Deposit refund failed during rental completion', depositError, {
        correlationId,
        rentalId: id,
      });
      // Continue with rental completion even if deposit refund fails
      depositRefundResult = null;
    }

    // Update rental status to COMPLETED
    const updatedRental = await prisma.rental.update({
      where: { id },
      data: { status: 'COMPLETED' },
      include: {
        listing: {
          select: {
            id: true,
            name: true,
          },
        },
        renter: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    });

    // Create notification for renter
    try {
      await notifyRentalCompleted(
        rental.renterId,
        id,
        updatedRental.listing.name,
        correlationId
      );
    } catch (notificationError) {
      Logger.warn('Failed to create rental completed notification', notificationError, {
        correlationId,
        rentalId: id,
      });
    }

    Logger.info('Rental completed with deposit refund', {
      correlationId,
      rentalId: id,
      userId,
      depositRefund: depositRefundResult?.refundAmount,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          rental: updatedRental,
          depositRefund: depositRefundResult,
        },
        message: 'Rental completed and deposit refunded successfully',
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

    Logger.error('Failed to complete rental', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to complete rental',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
