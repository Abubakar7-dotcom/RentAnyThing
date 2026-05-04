import { PrismaClient, Decimal } from '@prisma/client';
import { Logger } from './errorHandler';

/**
 * Calculates the average rating for a set of review ratings
 * This is a pure function for testing and utility purposes
 * 
 * @param ratings - Array of rating values (1-5)
 * @returns The average rating rounded to 1 decimal place
 */
export function calculateAverageRating(ratings: number[]): number {
  if (ratings.length === 0) {
    return 0.0;
  }

  const sum = ratings.reduce((acc, rating) => acc + rating, 0);
  const average = sum / ratings.length;
  // Round to 1 decimal place
  return Math.round(average * 10) / 10;
}

/**
 * Validates that a rating is within the acceptable range (1-5)
 * 
 * @param rating - The rating value to validate
 * @returns true if valid, false otherwise
 */
export function isValidRating(rating: number): boolean {
  return Number.isInteger(rating) && rating >= 1 && rating <= 5;
}

// Database functions - only initialize PrismaClient when needed
let prisma: PrismaClient | null = null;

function getPrismaClient(): PrismaClient {
  if (!prisma) {
    prisma = new PrismaClient();
  }
  return prisma;
}


/**
 * Updates the average rating and review count for a listing
 * This function recalculates the aggregated values from all reviews
 * 
 * @param listingId - The ID of the listing to update
 * @returns The updated listing with new average_rating and review_count
 */
export async function updateListingRating(listingId: string) {
  try {
    const prismaClient = getPrismaClient();

    // Get all reviews for the listing
    const reviews = await prismaClient.review.findMany({
      where: { listingId },
      select: { rating: true },
    });

    // Calculate average rating
    let averageRating = new Decimal(0);
    if (reviews.length > 0) {
      const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
      const average = sum / reviews.length;
      // Round to 1 decimal place
      averageRating = new Decimal(Math.round(average * 10) / 10);
    }

    // Update listing with new rating and count
    const updatedListing = await prismaClient.listing.update({
      where: { id: listingId },
      data: {
        averageRating,
        reviewCount: reviews.length,
      },
      select: {
        id: true,
        averageRating: true,
        reviewCount: true,
      },
    });

    Logger.info('Listing rating updated', {
      listingId,
      averageRating: averageRating.toString(),
      reviewCount: reviews.length,
    });

    return updatedListing;
  } catch (error) {
    Logger.error('Failed to update listing rating', error, { listingId });
    throw error;
  }
}
