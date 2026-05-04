import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { NotFoundError, AuthorizationError, ConflictError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { notifyRentalApproved } from '@/lib/notificationService';

const prisma = new PrismaClient();

/**
 * PUT /api/rentals/:id/approve
 * Approve a rental request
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

    // Check authorization
    if (rental.ownerId !== userId) {
      throw new AuthorizationError('You do not have permission to approve this rental');
    }

    // Check status
    if (rental.status !== 'PENDING') {
      throw new ConflictError('Only pending rentals can be approved');
    }

    // Update rental status
    const updatedRental = await prisma.rental.update({
      where: { id },
      data: { status: 'APPROVED' },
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

    // Create payment record
    await prisma.payment.create({
      data: {
        rentalId: id,
        amount: rental.totalCost,
        status: 'PENDING',
      },
    });

    // Create deposit transaction
    await prisma.depositTransaction.create({
      data: {
        rentalId: id,
        amount: rental.depositAmount,
        status: 'HELD',
      },
    });

    // Create notification for renter
    try {
      await notifyRentalApproved(
        rental.renterId,
        id,
        updatedRental.listing.name,
        correlationId
      );
    } catch (notificationError) {
      Logger.warn('Failed to create rental approved notification', notificationError, {
        correlationId,
        rentalId: id,
      });
    }

    Logger.info('Rental approved', { correlationId, rentalId: id, userId });

    return NextResponse.json(
      {
        success: true,
        data: updatedRental,
        message: 'Rental approved successfully',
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

    Logger.error('Failed to approve rental', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to approve rental',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
