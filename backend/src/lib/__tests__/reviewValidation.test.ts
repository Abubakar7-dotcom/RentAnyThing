import { describe, it, expect } from 'vitest';
import { createReviewSchema, updateReviewSchema } from '../reviewValidation';

/**
 * Review Validation Unit Tests
 * Tests for review schema validation
 */

describe('Review Validation Schemas', () => {
  describe('createReviewSchema', () => {
    it('should accept valid review data', () => {
      const validData = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 5,
        comment: 'Great item!',
      };

      const result = createReviewSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should accept review without comment', () => {
      const validData = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 4,
      };

      const result = createReviewSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should accept review with null comment', () => {
      const validData = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 3,
        comment: null,
      };

      const result = createReviewSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject invalid listing ID', () => {
      const invalidData = {
        listingId: 'not-a-uuid',
        rating: 5,
        comment: 'Great!',
      };

      const result = createReviewSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject rating below 1', () => {
      const invalidData = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 0,
        comment: 'Bad',
      };

      const result = createReviewSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject rating above 5', () => {
      const invalidData = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 6,
        comment: 'Too good',
      };

      const result = createReviewSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject non-integer rating', () => {
      const invalidData = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 4.5,
        comment: 'Good',
      };

      const result = createReviewSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject comment exceeding 2000 characters', () => {
      const longComment = 'a'.repeat(2001);
      const invalidData = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 5,
        comment: longComment,
      };

      const result = createReviewSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should accept comment with exactly 2000 characters', () => {
      const maxComment = 'a'.repeat(2000);
      const validData = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 5,
        comment: maxComment,
      };

      const result = createReviewSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject missing listingId', () => {
      const invalidData = {
        rating: 5,
        comment: 'Great!',
      };

      const result = createReviewSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject missing rating', () => {
      const invalidData = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        comment: 'Great!',
      };

      const result = createReviewSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('updateReviewSchema', () => {
    it('should accept valid update data', () => {
      const validData = {
        rating: 4,
        comment: 'Updated comment',
      };

      const result = updateReviewSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should accept partial update with only rating', () => {
      const validData = {
        rating: 3,
      };

      const result = updateReviewSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should accept partial update with only comment', () => {
      const validData = {
        comment: 'Updated comment',
      };

      const result = updateReviewSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should accept empty update object', () => {
      const validData = {};

      const result = updateReviewSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject invalid rating in update', () => {
      const invalidData = {
        rating: 10,
      };

      const result = updateReviewSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject comment exceeding 2000 characters in update', () => {
      const longComment = 'a'.repeat(2001);
      const invalidData = {
        comment: longComment,
      };

      const result = updateReviewSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('Review Rating Validation', () => {
    it('should accept all valid ratings 1-5', () => {
      for (let rating = 1; rating <= 5; rating++) {
        const data = {
          listingId: '550e8400-e29b-41d4-a716-446655440000',
          rating,
        };

        const result = createReviewSchema.safeParse(data);
        expect(result.success).toBe(true);
      }
    });

    it('should reject ratings outside 1-5 range', () => {
      const invalidRatings = [-1, 0, 6, 10, 100];

      for (const rating of invalidRatings) {
        const data = {
          listingId: '550e8400-e29b-41d4-a716-446655440000',
          rating,
        };

        const result = createReviewSchema.safeParse(data);
        expect(result.success).toBe(false);
      }
    });
  });

  describe('Review Comment Validation', () => {
    it('should accept empty comment', () => {
      const data = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 5,
        comment: '',
      };

      const result = createReviewSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should accept comment with special characters', () => {
      const data = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 5,
        comment: 'Great! 🎉 @#$%^&*() "quotes" \'apostrophes\'',
      };

      const result = createReviewSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should accept comment with newlines', () => {
      const data = {
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 5,
        comment: 'Line 1\nLine 2\nLine 3',
      };

      const result = createReviewSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });
});
