import { z } from 'zod';

/**
 * Date validation - must be in the future
 */
const futureDateSchema = z
  .date()
  .refine((date) => date > new Date(), 'Start date must be in the future');

/**
 * Create rental schema
 */
export const createRentalSchema = z
  .object({
    listingId: z.string().uuid('Invalid listing ID'),
    startDate: futureDateSchema,
    endDate: z.date(),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: 'End date must be after start date',
    path: ['endDate'],
  })
  .refine((data) => {
    const days = Math.ceil(
      (data.endDate.getTime() - data.startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    return days >= 1 && days <= 90;
  }, {
    message: 'Rental duration must be between 1 and 90 days',
    path: ['endDate'],
  });

/**
 * Date overlap detection utility
 */
export function hasDateOverlap(
  start1: Date,
  end1: Date,
  start2: Date,
  end2: Date
): boolean {
  return start1 < end2 && end1 > start2;
}

/**
 * Calculate rental cost
 */
export function calculateRentalCost(
  startDate: Date,
  endDate: Date,
  dailyPrice: number,
  depositAmount: number
): { rentalCost: number; totalCost: number } {
  const days = Math.ceil(
    (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  const rentalCost = days * dailyPrice;
  const totalCost = rentalCost + depositAmount;

  return { rentalCost, totalCost };
}

/**
 * Type exports
 */
export type CreateRentalInput = z.infer<typeof createRentalSchema>;
