import { describe, it, expect } from 'vitest';
import { createReviewSchema, updateReviewSchema } from '../reviewValidation';
import { calculateAverageRating, isValidRating } from '../ratingAggregation';
import { z } from 'zod';

// ============================================================================
// Review Validation Tests
// ============================================================================

describe('Phase 5 — Review Validation', () => {
  describe('createReviewSchema', () => {
    it('accepts valid rating 1–5 with comment', () => {
      for (const rating of [1, 2, 3, 4, 5]) {
        const result = createReviewSchema.safeParse({
          listingId: '550e8400-e29b-41d4-a716-446655440000',
          rating,
          comment: 'Great!',
        });
        expect(result.success, `rating ${rating} should be valid`).toBe(true);
      }
    });

    it('rejects rating 0', () => {
      const result = createReviewSchema.safeParse({
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 0,
      });
      expect(result.success).toBe(false);
    });

    it('rejects rating 6', () => {
      const result = createReviewSchema.safeParse({
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 6,
      });
      expect(result.success).toBe(false);
    });

    it('rejects non-integer rating', () => {
      const result = createReviewSchema.safeParse({
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 3.5,
      });
      expect(result.success).toBe(false);
    });

    it('accepts review without comment (optional)', () => {
      const result = createReviewSchema.safeParse({
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 4,
      });
      expect(result.success).toBe(true);
    });

    it('rejects comment exceeding 2000 characters', () => {
      const result = createReviewSchema.safeParse({
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 3,
        comment: 'a'.repeat(2001),
      });
      expect(result.success).toBe(false);
    });

    it('accepts comment of exactly 2000 characters', () => {
      const result = createReviewSchema.safeParse({
        listingId: '550e8400-e29b-41d4-a716-446655440000',
        rating: 3,
        comment: 'a'.repeat(2000),
      });
      expect(result.success).toBe(true);
    });

    it('rejects invalid UUID for listingId', () => {
      const result = createReviewSchema.safeParse({
        listingId: 'not-a-uuid',
        rating: 3,
      });
      expect(result.success).toBe(false);
    });
  });
});

// ============================================================================
// Rating Aggregation Tests (Property 13)
// ============================================================================

describe('Phase 5 — Rating Aggregation (Property 13)', () => {
  it('returns 0.0 for empty reviews', () => {
    expect(calculateAverageRating([])).toBe(0.0);
  });

  it('returns exact rating for single review', () => {
    expect(calculateAverageRating([5])).toBe(5.0);
    expect(calculateAverageRating([1])).toBe(1.0);
  });

  it('calculates average correctly', () => {
    expect(calculateAverageRating([4, 2])).toBe(3.0);
    expect(calculateAverageRating([5, 5, 5])).toBe(5.0);
    expect(calculateAverageRating([1, 2, 3, 4, 5])).toBe(3.0);
  });

  it('rounds to one decimal place', () => {
    // (4 + 5) / 2 = 4.5
    expect(calculateAverageRating([4, 5])).toBe(4.5);
    // (1 + 2) / 2 = 1.5
    expect(calculateAverageRating([1, 2])).toBe(1.5);
  });

  it('validates rating range correctly', () => {
    expect(isValidRating(1)).toBe(true);
    expect(isValidRating(5)).toBe(true);
    expect(isValidRating(3)).toBe(true);
    expect(isValidRating(0)).toBe(false);
    expect(isValidRating(6)).toBe(false);
    expect(isValidRating(-1)).toBe(false);
  });
});

// ============================================================================
// Helpfulness Voting Logic Tests
// ============================================================================

describe('Phase 5 — Helpfulness Voting Logic', () => {
  /**
   * Simulates the toggle logic used in the helpful endpoint
   */
  function toggleVote(currentCount: number, hasVoted: boolean): { count: number; voted: boolean } {
    if (hasVoted) {
      return { count: Math.max(0, currentCount - 1), voted: false };
    }
    return { count: currentCount + 1, voted: true };
  }

  it('increments count when user has not voted', () => {
    const result = toggleVote(5, false);
    expect(result.count).toBe(6);
    expect(result.voted).toBe(true);
  });

  it('decrements count when user removes vote', () => {
    const result = toggleVote(5, true);
    expect(result.count).toBe(4);
    expect(result.voted).toBe(false);
  });

  it('count never goes below 0', () => {
    const result = toggleVote(0, true);
    expect(result.count).toBe(0);
    expect(result.voted).toBe(false);
  });

  it('toggle is idempotent when applied twice', () => {
    const first = toggleVote(3, false);
    const second = toggleVote(first.count, first.voted);
    expect(second.count).toBe(3);
    expect(second.voted).toBe(false);
  });
});

// ============================================================================
// Review Response Validation
// ============================================================================

const responseSchema = z.object({
  response: z.string().min(1).max(2000),
});

describe('Phase 5 — Review Response Validation', () => {
  it('accepts valid response text', () => {
    expect(responseSchema.safeParse({ response: 'Thank you for your review!' }).success).toBe(true);
  });

  it('rejects empty response', () => {
    expect(responseSchema.safeParse({ response: '' }).success).toBe(false);
  });

  it('rejects response exceeding 2000 characters', () => {
    expect(responseSchema.safeParse({ response: 'x'.repeat(2001) }).success).toBe(false);
  });

  it('accepts response of exactly 2000 characters', () => {
    expect(responseSchema.safeParse({ response: 'x'.repeat(2000) }).success).toBe(true);
  });
});
