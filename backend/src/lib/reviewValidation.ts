import { z } from 'zod';

/**
 * Review rating validation
 * Must be an integer between 1 and 5
 */
const ratingSchema = z
  .number()
  .int('Rating must be an integer')
  .min(1, 'Rating must be at least 1')
  .max(5, 'Rating must be at most 5');

/**
 * Review comment validation
 * Optional, maximum 2000 characters
 */
const commentSchema = z
  .string()
  .max(2000, 'Comment must not exceed 2000 characters')
  .optional()
  .nullable();

/**
 * Create review schema
 * Validates rating and comment
 * Note: User must have completed rental for listing (checked in API endpoint)
 * Note: Duplicate reviews prevented by database unique constraint on (listingId, userId)
 */
export const createReviewSchema = z.object({
  listingId: z.string().uuid('Invalid listing ID'),
  rating: ratingSchema,
  comment: commentSchema,
});

/**
 * Update review schema
 * Allows updating rating and comment
 */
export const updateReviewSchema = z.object({
  rating: ratingSchema.optional(),
  comment: commentSchema,
});

/**
 * Type exports
 */
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
