import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { NotFoundError, AuthorizationError, ConflictError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { refundDepositOnEarlyCancel, refundDepositOnLateCancel } from '@/lib/depositManagement';
import { notifyRentalCancelled } from '@/lib/notificationService';

const prisma = new PrismaClient();

/**
 * PUT /api/rentals/:id/cancel
 * Cancel a rental request (renter only, pending status only)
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
    });

    if (!rental) {
      throw new NotFoundError('Rental');
    }

    // Check authorization - only renter can cancel
    if (rental.renterId !== userId) {
      throw new AuthorizationError('You do not have permission to cancel this rental');
    }

    // Check status - only pending rentals can be cancelled
    if (rental.status !== 'PENDING') {
      throw new ConflictError('Only pending rentals can be cancelled');
    }

    // Determine if cancellation is before or after start date
    const now = new Date();
    const startDate = new Date(rental.startDate);
    const isBeforeStart = now < startDate;

    // Refund deposit based on cancellation timing
    let depositRefundResult;
    try {
      if (isBeforeStart) {
        depositRefundResult = await refundDepositOnEarlyCancel(id, correlationId);
      } else {
        depositRefundResult = await refundDepositOnLateCancel(id, correlationId);
      }
    } catch (depositError) {
      Logger.warn('Deposit refund failed during rental cancellation', depositError, {
        correlationId,
        rentalId: id,
      });
      // Continue with rental cancellation even if deposit refund fails
      depositRefundResult = null;
    }

    // Update rental status
    const updatedRental = await prisma.rental.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: {
        listing: {
          select: {
            id: true,
            name: true,
            dailyPrice: true,
            images: { take: 1 },
          },
        },
        renter: {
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
      await notifyRentalCancelled(
        rental.ownerId,
        id,
        updatedRental.listing.name,
        correlationId
      );
    } catch (notificationError) {
      Logger.warn('Failed to create rental cancelled notification', notificationError, {
        correlationId,
        rentalId: id,
      });
    }

    Logger.info('Rental cancelled with deposit refund', {
      correlationId,
      rentalId: id,
      userId,
      depositRefund: depositRefundResult?.refundAmount,
      refundReason: depositRefundResult?.reason,
    });

    return NextResponse.json(
      {
        success: true,
        data: updatedRental,
        message: 'Rental cancelled successfully',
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

    Logger.error('Failed to cancel rental', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to cancel rental',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
