import { z } from 'zod';
import { ListingCategory } from '../types/listing';

/**
 * Listing name validation
 * 3-255 characters
 */
const listingNameSchema = z
  .string()
  .min(3, 'Listing name must be at least 3 characters')
  .max(255, 'Listing name must not exceed 255 characters');

/**
 * Listing description validation
 * 20-5000 characters
 */
const listingDescriptionSchema = z
  .string()
  .min(20, 'Description must be at least 20 characters')
  .max(5000, 'Description must not exceed 5000 characters');

/**
 * Daily price validation
 * Positive number with up to 2 decimal places
 */
const dailyPriceSchema = z
  .number()
  .positive('Daily price must be greater than 0')
  .multipleOf(0.01, 'Daily price must have at most 2 decimal places');

/**
 * Deposit amount validation
 * Non-negative number with up to 2 decimal places
 */
const depositAmountSchema = z
  .number()
  .nonnegative('Deposit amount must be non-negative')
  .multipleOf(0.01, 'Deposit amount must have at most 2 decimal places');

/**
 * Category validation
 */
const categorySchema = z.enum(Object.values(ListingCategory) as [string, ...string[]]);

/**
 * Location validation
 */
const locationSchema = z
  .string()
  .min(3, 'Location must be at least 3 characters')
  .max(255, 'Location must not exceed 255 characters');

/**
 * Rental days validation
 */
const rentalDaysSchema = z
  .number()
  .int('Rental days must be an integer')
  .positive('Rental days must be greater than 0')
  .optional();

/**
 * Create listing schema
 */
export const createListingSchema = z.object({
  name: listingNameSchema,
  description: listingDescriptionSchema,
  category: categorySchema,
  dailyPrice: dailyPriceSchema,
  depositAmount: depositAmountSchema,
  location: locationSchema,
  minRentalDays: rentalDaysSchema.default(1),
  maxRentalDays: rentalDaysSchema.default(90),
});

/**
 * Update listing schema
 * All fields optional
 */
export const updateListingSchema = z.object({
  name: listingNameSchema.optional(),
  description: listingDescriptionSchema.optional(),
  category: categorySchema.optional(),
  dailyPrice: dailyPriceSchema.optional(),
  depositAmount: depositAmountSchema.optional(),
  location: locationSchema.optional(),
  minRentalDays: rentalDaysSchema,
  maxRentalDays: rentalDaysSchema,
});

/**
 * Listing filters schema
 */
export const listingFiltersSchema = z.object({
  search: z.string().optional(),
  category: categorySchema.optional(),
  minPrice: z.number().nonnegative().optional(),
  maxPrice: z.number().nonnegative().optional(),
  sortBy: z.enum(['newest', 'price-low', 'price-high', 'popular', 'rating']).optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

/**
 * Type exports
 */
export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type ListingFiltersInput = z.infer<typeof listingFiltersSchema>;
