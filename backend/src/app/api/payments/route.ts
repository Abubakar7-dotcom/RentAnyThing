import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { NotFoundError, ConflictError } from '@/lib/errors';
import { Logger } from '@/lib/errorHandler';
import { notifyPaymentReceived } from '@/lib/notificationService';

const prisma = new PrismaClient();

/**
 * POST /api/payments
 * Process payment for a rental (simulated)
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
    const { rentalId } = body;

    if (!rentalId) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Rental ID is required',
            correlationId,
          },
        },
        { status: 400 }
      );
    }

    // Get rental
    const rental = await prisma.rental.findUnique({
      where: { id: rentalId },
    });

    if (!rental) {
      throw new NotFoundError('Rental');
    }

    if (rental.status !== 'APPROVED') {
      throw new ConflictError('Only approved rentals can be paid');
    }

    // Get payment
    const payment = await prisma.payment.findFirst({
      where: { rentalId },
    });

    if (!payment) {
      throw new NotFoundError('Payment');
    }

    if (payment.status === 'COMPLETED') {
      throw new ConflictError('Payment already completed');
    }

    // Simulate payment processing
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Update payment status
    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'COMPLETED',
        transactionId,
      },
    });

    // Update rental status to ACTIVE
    await prisma.rental.update({
      where: { id: rentalId },
      data: { status: 'ACTIVE' },
    });

    // Create notification for owner
    try {
      await notifyPaymentReceived(
        rental.ownerId,
        rentalId,
        'Rental',
        Number(updatedPayment.amount),
        correlationId
      );
    } catch (notificationError) {
      Logger.warn('Failed to create payment received notification', notificationError, {
        correlationId,
        rentalId,
      });
    }

    Logger.info('Payment processed', { correlationId, rentalId, transactionId });

    return NextResponse.json(
      {
        success: true,
        data: updatedPayment,
        message: 'Payment processed successfully',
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

    if (error instanceof ConflictError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: error.code,
            message: error.message,
            correlationId,
          },
        },
        { status: 409 }
      );
    }

    Logger.error('Failed to process payment', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to process payment',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
