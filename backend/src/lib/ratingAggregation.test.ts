import { describe, it, expect } from 'vitest';
import { calculateAverageRating, isValidRating } from './ratingAggregation';

/**
 * Unit tests for rating aggregation functions
 * **Validates: Requirements 5.1.3, Property 13**
 */

describe('Rating Aggregation', () => {
  describe('calculateAverageRating', () => {
    it('should return 0.0 when no reviews exist', () => {
      const result = calculateAverageRating([]);
      expect(result).toBe(0.0);
    });

    it('should return the rating when only one review exists', () => {
      expect(calculateAverageRating([5])).toBe(5.0);
      expect(calculateAverageRating([1])).toBe(1.0);
      expect(calculateAverageRating([3])).toBe(3.0);
    });

    it('should calculate average correctly with two reviews', () => {
      // 5 + 3 = 8, 8 / 2 = 4.0
      expect(calculateAverageRating([5, 3])).toBe(4.0);
      // 1 + 1 = 2, 2 / 2 = 1.0
      expect(calculateAverageRating([1, 1])).toBe(1.0);
      // 5 + 5 = 10, 10 / 2 = 5.0
      expect(calculateAverageRating([5, 5])).toBe(5.0);
    });

    it('should calculate average correctly with three reviews', () => {
      // 5 + 3 + 4 = 12, 12 / 3 = 4.0
      expect(calculateAverageRating([5, 3, 4])).toBe(4.0);
      // 1 + 2 + 3 = 6, 6 / 3 = 2.0
      expect(calculateAverageRating([1, 2, 3])).toBe(2.0);
    });

    it('should round to one decimal place correctly', () => {
      // 5 + 3 + 3 = 11, 11 / 3 = 3.666..., rounds to 3.7
      expect(calculateAverageRating([5, 3, 3])).toBe(3.7);
      // 1 + 1 + 2 = 4, 4 / 3 = 1.333..., rounds to 1.3
      expect(calculateAverageRating([1, 1, 2])).toBe(1.3);
      // 4 + 4 + 4 = 12, 12 / 3 = 4.0
      expect(calculateAverageRating([4, 4, 4])).toBe(4.0);
    });

    it('should handle rounding edge cases correctly', () => {
      // 1 + 2 = 3, 3 / 2 = 1.5
      expect(calculateAverageRating([1, 2])).toBe(1.5);
      // 2 + 3 = 5, 5 / 2 = 2.5
      expect(calculateAverageRating([2, 3])).toBe(2.5);
      // 3 + 4 = 7, 7 / 2 = 3.5
      expect(calculateAverageRating([3, 4])).toBe(3.5);
    });

    it('should calculate average with many reviews', () => {
      // All 5s: 5 * 10 = 50, 50 / 10 = 5.0
      expect(calculateAverageRating([5, 5, 5, 5, 5, 5, 5, 5, 5, 5])).toBe(5.0);
      // All 1s: 1 * 10 = 10, 10 / 10 = 1.0
      expect(calculateAverageRating([1, 1, 1, 1, 1, 1, 1, 1, 1, 1])).toBe(1.0);
      // Mixed: 5+4+3+2+1 = 15, 15 / 5 = 3.0
      expect(calculateAverageRating([5, 4, 3, 2, 1])).toBe(3.0);
    });

    it('should handle all valid rating values (1-5)', () => {
      for (let i = 1; i <= 5; i++) {
        const result = calculateAverageRating([i]);
        expect(result).toBe(i);
      }
    });

    it('should maintain precision with decimal rounding', () => {
      // 1 + 1 + 1 + 1 + 2 = 6, 6 / 5 = 1.2
      expect(calculateAverageRating([1, 1, 1, 1, 2])).toBe(1.2);
      // 5 + 5 + 5 + 5 + 4 = 24, 24 / 5 = 4.8
      expect(calculateAverageRating([5, 5, 5, 5, 4])).toBe(4.8);
    });

    it('should handle rounding up correctly', () => {
      // 1 + 1 + 2 = 4, 4 / 3 = 1.333..., rounds to 1.3
      expect(calculateAverageRating([1, 1, 2])).toBe(1.3);
      // 2 + 2 + 3 = 7, 7 / 3 = 2.333..., rounds to 2.3
      expect(calculateAverageRating([2, 2, 3])).toBe(2.3);
    });

    it('should handle rounding down correctly', () => {
      // 1 + 2 + 2 = 5, 5 / 3 = 1.666..., rounds to 1.7
      expect(calculateAverageRating([1, 2, 2])).toBe(1.7);
      // 3 + 3 + 4 = 10, 10 / 3 = 3.333..., rounds to 3.3
      expect(calculateAverageRating([3, 3, 4])).toBe(3.3);
    });
  });

  describe('isValidRating', () => {
    it('should accept valid ratings (1-5)', () => {
      expect(isValidRating(1)).toBe(true);
      expect(isValidRating(2)).toBe(true);
      expect(isValidRating(3)).toBe(true);
      expect(isValidRating(4)).toBe(true);
      expect(isValidRating(5)).toBe(true);
    });

    it('should reject ratings below 1', () => {
      expect(isValidRating(0)).toBe(false);
      expect(isValidRating(-1)).toBe(false);
      expect(isValidRating(-5)).toBe(false);
    });

    it('should reject ratings above 5', () => {
      expect(isValidRating(6)).toBe(false);
      expect(isValidRating(10)).toBe(false);
      expect(isValidRating(100)).toBe(false);
    });

    it('should reject non-integer ratings', () => {
      expect(isValidRating(1.5)).toBe(false);
      expect(isValidRating(2.7)).toBe(false);
      expect(isValidRating(3.14)).toBe(false);
    });

    it('should reject non-numeric values', () => {
      expect(isValidRating(NaN)).toBe(false);
      expect(isValidRating(Infinity)).toBe(false);
      expect(isValidRating(-Infinity)).toBe(false);
    });
  });

  describe('Property 13: Average rating calculation', () => {
    /**
     * **Validates: Property 13**
     * For any set of reviews with ratings 1-5, the calculated average should equal
     * SUM(ratings) / COUNT(reviews), rounded to 1 decimal place
     */
    it('should satisfy the average rating property for various inputs', () => {
      const testCases = [
        { ratings: [5], expected: 5.0 },
        { ratings: [1, 5], expected: 3.0 },
        { ratings: [1, 2, 3, 4, 5], expected: 3.0 },
        { ratings: [5, 5, 5], expected: 5.0 },
        { ratings: [1, 1, 1], expected: 1.0 },
        { ratings: [3, 3, 3, 3], expected: 3.0 },
        { ratings: [2, 3, 4], expected: 3.0 },
        { ratings: [1, 1, 1, 1, 5], expected: 1.8 },
        { ratings: [5, 5, 5, 5, 1], expected: 4.2 },
        { ratings: [2, 2, 2, 2, 2], expected: 2.0 },
      ];

      testCases.forEach(({ ratings, expected }) => {
        const result = calculateAverageRating(ratings);
        expect(result).toBe(expected);

        // Verify the calculation manually
        const sum = ratings.reduce((a, b) => a + b, 0);
        const manualAverage = Math.round((sum / ratings.length) * 10) / 10;
        expect(result).toBe(manualAverage);
      });
    });

    it('should handle edge case: single review', () => {
      for (let rating = 1; rating <= 5; rating++) {
        const result = calculateAverageRating([rating]);
        expect(result).toBe(rating);
      }
    });

    it('should handle edge case: no reviews', () => {
      const result = calculateAverageRating([]);
      expect(result).toBe(0.0);
    });

    it('should handle edge case: all same ratings', () => {
      for (let rating = 1; rating <= 5; rating++) {
        const ratings = Array(10).fill(rating);
        const result = calculateAverageRating(ratings);
        expect(result).toBe(rating);
      }
    });

    it('should handle edge case: alternating min and max ratings', () => {
      // [1, 5, 1, 5] = 12 / 4 = 3.0
      expect(calculateAverageRating([1, 5, 1, 5])).toBe(3.0);
      // [1, 5, 1, 5, 1] = 13 / 5 = 2.6
      expect(calculateAverageRating([1, 5, 1, 5, 1])).toBe(2.6);
    });
  });
});
