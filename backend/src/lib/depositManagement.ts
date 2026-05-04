import { PrismaClient, DepositStatus, RentalStatus } from '@prisma/client';
import { Logger } from './errorHandler';

const prisma = new PrismaClient();

/**
 * Deposit management service
 * Handles deposit lifecycle: held → refunded/forfeited
 */

/**
 * Deposit refund scenarios:
 * 1. Rental completed successfully → Full refund
 * 2. Cancelled before start_date → Full refund (rental cost + deposit)
 * 3. Cancelled after start_date → Deposit refunded only (rental cost non-refundable)
 * 4. Rental rejected by owner → Full refund
 */

export interface DepositRefundResult {
  success: boolean;
  depositStatus: DepositStatus;
  refundAmount: number;
  reason: string;
  transactionId: string;
}

/**
 * Refund deposit when rental is completed successfully
 * Scenario: Rental period ends, no issues
 */
export async function refundDepositOnCompletion(
  rentalId: string,
  correlationId: string
): Promise<DepositRefundResult> {
  try {
    // Get rental with deposit transaction
    const rental = await prisma.rental.findUnique({
      where: { id: rentalId },
      include: {
        depositTransactions: {
          where: { status: 'HELD' },
        },
      },
    });

    if (!rental) {
      throw new Error(`Rental ${rentalId} not found`);
    }

    if (rental.status !== 'ACTIVE' && rental.status !== 'COMPLETED') {
      throw new Error(`Cannot refund deposit for rental with status ${rental.status}`);
    }

    const heldDeposit = rental.depositTransactions[0];
    if (!heldDeposit) {
      throw new Error(`No held deposit found for rental ${rentalId}`);
    }

    // Update deposit transaction to REFUNDED
    const transactionId = `REFUND-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const updatedDeposit = await prisma.depositTransaction.update({
      where: { id: heldDeposit.id },
      data: {
        status: 'REFUNDED',
        releasedAt: new Date(),
        notes: `Deposit refunded on rental completion. Transaction ID: ${transactionId}`,
      },
    });

    Logger.info('Deposit refunded on completion', {
      correlationId,
      rentalId,
      depositAmount: heldDeposit.depositAmount.toString(),
      transactionId,
    });

    return {
      success: true,
      depositStatus: 'REFUNDED',
      refundAmount: Number(heldDeposit.depositAmount),
      reason: 'Rental completed successfully',
      transactionId,
    };
  } catch (error) {
    Logger.error('Failed to refund deposit on completion', error, { correlationId, rentalId });
    throw error;
  }
}

/**
 * Refund deposit when rental is cancelled before start date
 * Scenario: User cancels before rental starts
 * Result: Full refund (rental cost + deposit)
 */
export async function refundDepositOnEarlyCancel(
  rentalId: string,
  correlationId: string
): Promise<DepositRefundResult> {
  try {
    const rental = await prisma.rental.findUnique({
      where: { id: rentalId },
      include: {
        depositTransactions: {
          where: { status: 'HELD' },
        },
      },
    });

    if (!rental) {
      throw new Error(`Rental ${rentalId} not found`);
    }

    // Check if cancellation is before start date
    const now = new Date();
    const startDate = new Date(rental.startDate);
    
    if (now >= startDate) {
      throw new Error('Cannot use early cancel refund for rentals that have already started');
    }

    const heldDeposit = rental.depositTransactions[0];
    if (!heldDeposit) {
      throw new Error(`No held deposit found for rental ${rentalId}`);
    }

    // Update deposit transaction to REFUNDED
    const transactionId = `REFUND-EARLY-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const updatedDeposit = await prisma.depositTransaction.update({
      where: { id: heldDeposit.id },
      data: {
        status: 'REFUNDED',
        releasedAt: new Date(),
        notes: `Full refund issued for cancellation before rental start date. Transaction ID: ${transactionId}`,
      },
    });

    Logger.info('Deposit refunded on early cancellation', {
      correlationId,
      rentalId,
      depositAmount: heldDeposit.depositAmount.toString(),
      transactionId,
    });

    return {
      success: true,
      depositStatus: 'REFUNDED',
      refundAmount: Number(heldDeposit.depositAmount),
      reason: 'Cancelled before rental start date - full refund',
      transactionId,
    };
  } catch (error) {
    Logger.error('Failed to refund deposit on early cancellation', error, { correlationId, rentalId });
    throw error;
  }
}

/**
 * Refund deposit when rental is cancelled after start date
 * Scenario: User cancels after rental has started
 * Result: Deposit refunded only (rental cost is non-refundable)
 */
export async function refundDepositOnLateCancel(
  rentalId: string,
  correlationId: string
): Promise<DepositRefundResult> {
  try {
    const rental = await prisma.rental.findUnique({
      where: { id: rentalId },
      include: {
        depositTransactions: {
          where: { status: 'HELD' },
        },
      },
    });

    if (!rental) {
      throw new Error(`Rental ${rentalId} not found`);
    }

    // Check if cancellation is after start date
    const now = new Date();
    const startDate = new Date(rental.startDate);
    
    if (now < startDate) {
      throw new Error('Cannot use late cancel refund for rentals that have not started yet');
    }

    const heldDeposit = rental.depositTransactions[0];
    if (!heldDeposit) {
      throw new Error(`No held deposit found for rental ${rentalId}`);
    }

    // Update deposit transaction to REFUNDED
    const transactionId = `REFUND-LATE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const updatedDeposit = await prisma.depositTransaction.update({
      where: { id: heldDeposit.id },
      data: {
        status: 'REFUNDED',
        releasedAt: new Date(),
        notes: `Deposit refunded for cancellation after rental start date. Rental cost non-refundable. Transaction ID: ${transactionId}`,
      },
    });

    Logger.info('Deposit refunded on late cancellation', {
      correlationId,
      rentalId,
      depositAmount: heldDeposit.depositAmount.toString(),
      transactionId,
    });

    return {
      success: true,
      depositStatus: 'REFUNDED',
      refundAmount: Number(heldDeposit.depositAmount),
      reason: 'Cancelled after rental start date - deposit refunded, rental cost non-refundable',
      transactionId,
    };
  } catch (error) {
    Logger.error('Failed to refund deposit on late cancellation', error, { correlationId, rentalId });
    throw error;
  }
}

/**
 * Forfeit deposit when rental is rejected by owner
 * Scenario: Owner rejects rental request
 * Result: Deposit is released (not forfeited, just released)
 */
export async function releaseDepositOnRejection(
  rentalId: string,
  correlationId: string
): Promise<DepositRefundResult> {
  try {
    const rental = await prisma.rental.findUnique({
      where: { id: rentalId },
      include: {
        depositTransactions: {
          where: { status: 'HELD' },
        },
      },
    });

    if (!rental) {
      throw new Error(`Rental ${rentalId} not found`);
    }

    const heldDeposit = rental.depositTransactions[0];
    if (!heldDeposit) {
      throw new Error(`No held deposit found for rental ${rentalId}`);
    }

    // Update deposit transaction to RELEASED (not forfeited)
    const transactionId = `RELEASE-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const updatedDeposit = await prisma.depositTransaction.update({
      where: { id: heldDeposit.id },
      data: {
        status: 'RELEASED',
        releasedAt: new Date(),
        notes: `Deposit released due to rental rejection by owner. Transaction ID: ${transactionId}`,
      },
    });

    Logger.info('Deposit released on rental rejection', {
      correlationId,
      rentalId,
      depositAmount: heldDeposit.depositAmount.toString(),
      transactionId,
    });

    return {
      success: true,
      depositStatus: 'RELEASED',
      refundAmount: Number(heldDeposit.depositAmount),
      reason: 'Rental rejected by owner - deposit released',
      transactionId,
    };
  } catch (error) {
    Logger.error('Failed to release deposit on rejection', error, { correlationId, rentalId });
    throw error;
  }
}

/**
 * Forfeit deposit for damage or policy violation
 * Scenario: Owner reports damage or policy violation
 * Result: Deposit is forfeited
 */
export async function forfeitDeposit(
  rentalId: string,
  reason: string,
  correlationId: string
): Promise<DepositRefundResult> {
  try {
    const rental = await prisma.rental.findUnique({
      where: { id: rentalId },
      include: {
        depositTransactions: {
          where: { status: 'HELD' },
        },
      },
    });

    if (!rental) {
      throw new Error(`Rental ${rentalId} not found`);
    }

    const heldDeposit = rental.depositTransactions[0];
    if (!heldDeposit) {
      throw new Error(`No held deposit found for rental ${rentalId}`);
    }

    // Update deposit transaction to FORFEITED
    const transactionId = `FORFEIT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const updatedDeposit = await prisma.depositTransaction.update({
      where: { id: heldDeposit.id },
      data: {
        status: 'FORFEITED',
        releasedAt: new Date(),
        notes: `Deposit forfeited. Reason: ${reason}. Transaction ID: ${transactionId}`,
      },
    });

    Logger.info('Deposit forfeited', {
      correlationId,
      rentalId,
      depositAmount: heldDeposit.depositAmount.toString(),
      reason,
      transactionId,
    });

    return {
      success: true,
      depositStatus: 'FORFEITED',
      refundAmount: 0,
      reason: `Deposit forfeited: ${reason}`,
      transactionId,
    };
  } catch (error) {
    Logger.error('Failed to forfeit deposit', error, { correlationId, rentalId });
    throw error;
  }
}

/**
 * Get deposit status for a rental
 */
export async function getDepositStatus(rentalId: string) {
  try {
    const depositTransaction = await prisma.depositTransaction.findFirst({
      where: { rentalId },
      orderBy: { heldAt: 'desc' },
    });

    return depositTransaction || null;
  } catch (error) {
    Logger.error('Failed to get deposit status', error, { rentalId });
    throw error;
  }
}

/**
 * Get all deposit transactions for a user (as renter)
 */
export async function getUserDepositHistory(userId: string, limit = 20, offset = 0) {
  try {
    const deposits = await prisma.depositTransaction.findMany({
      where: {
        rental: {
          renterId: userId,
        },
      },
      include: {
        rental: {
          include: {
            listing: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { heldAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await prisma.depositTransaction.count({
      where: {
        rental: {
          renterId: userId,
        },
      },
    });

    return {
      deposits,
      total,
      limit,
      offset,
    };
  } catch (error) {
    Logger.error('Failed to get user deposit history', error, { userId });
    throw error;
  }
}

/**
 * Calculate refund amount based on cancellation timing
 */
export function calculateRefundAmount(
  rentalCost: number,
  depositAmount: number,
  startDate: Date,
  cancelledAt: Date = new Date()
): {
  rentalRefund: number;
  depositRefund: number;
  totalRefund: number;
  reason: string;
} {
  const startDateObj = new Date(startDate);
  
  if (cancelledAt < startDateObj) {
    // Cancelled before start date - full refund
    return {
      rentalRefund: rentalCost,
      depositRefund: depositAmount,
      totalRefund: rentalCost + depositAmount,
      reason: 'Cancelled before rental start date - full refund',
    };
  } else {
    // Cancelled after start date - deposit only
    return {
      rentalRefund: 0,
      depositRefund: depositAmount,
      totalRefund: depositAmount,
      reason: 'Cancelled after rental start date - rental cost non-refundable, deposit refundable',
    };
  }
}
