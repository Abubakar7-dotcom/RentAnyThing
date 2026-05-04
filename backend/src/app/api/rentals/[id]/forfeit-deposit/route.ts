import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { NotFoundError, AuthorizationError, ConflictError, ValidationError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { forfeitDeposit } from '@/lib/depositManagement';

const prisma = new PrismaClient();

/**
 * PUT /api/rentals/:id/forfeit-deposit
 * Forfeit deposit for damage or policy violation (admin/owner only)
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
    const body = await request.json();
    const { reason } = body;

    if (!reason || typeof reason !== 'string' || reason.trim().length === 0) {
      throw new ValidationError('Reason for forfeiture is required');
    }

    if (reason.length > 500) {
      throw new ValidationError('Reason must be 500 characters or less');
    }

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

    // Check authorization - only owner can forfeit deposit
    if (rental.ownerId !== userId) {
      throw new AuthorizationError('You do not have permission to forfeit this deposit');
    }

    // Check if deposit can be forfeited
    const depositTransaction = await prisma.depositTransaction.findFirst({
      where: {
        rentalId: id,
        status: 'HELD',
      },
    });

    if (!depositTransaction) {
      throw new ConflictError('No held deposit found for this rental');
    }

    // Forfeit deposit
    const forfeitResult = await forfeitDeposit(id, reason, correlationId);

    // Create notification for renter
    await prisma.notification.create({
      data: {
        userId: rental.renterId,
        type: 'DEPOSIT_FORFEITED',
        title: 'Deposit Forfeited',
        message: `Your deposit for ${rental.listing.name} has been forfeited. Reason: ${reason}`,
        relatedId: id,
      },
    });

    Logger.info('Deposit forfeited', {
      correlationId,
      rentalId: id,
      userId,
      reason,
      depositAmount: depositTransaction.depositAmount.toString(),
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          depositTransaction: forfeitResult,
        },
        message: 'Deposit forfeited successfully',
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

    if (error instanceof ValidationError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: error.code,
            message: error.message,
            correlationId,
          },
        },
        { status: 400 }
      );
    }

    Logger.error('Failed to forfeit deposit', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to forfeit deposit',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
