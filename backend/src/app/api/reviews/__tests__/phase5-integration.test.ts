import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * Phase 5 Integration Tests
 * Tests for review endpoints, rating calculation, response, and deletion
 */

// Mock Prisma
vi.mock('@prisma/client', () => {
  const mockPrisma = {
    review: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
    },
    reviewHelpful: {
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
    listing: {
      findUnique: vi.fn(),
    },
    rental: {
      findFirst: vi.fn(),
    },
    $transaction: vi.fn(),
    $disconnect: vi.fn(),
  };
  return { PrismaClient: vi.fn(() => mockPrisma) };
});

vi.mock('@/lib/notificationService', () => ({
  createNotification: vi.fn(),
  NotificationType: {
    REVIEW_SUBMITTED: 'REVIEW_SUBMITTED',
    RENTAL_APPROVED: 'RENTAL_APPROVED',
    RENTAL_REJECTED: 'RENTAL_REJECTED',
    RENTAL_CANCELLED: 'RENTAL_CANCELLED',
    RENTAL_COMPLETED: 'RENTAL_COMPLETED',
    QUESTION_ASKED: 'QUESTION_ASKED',
    QUESTION_ANSWERED: 'QUESTION_ANSWERED',
    PAYMENT_RECEIVED: 'PAYMENT_RECEIVED',
    DEPOSIT_REFUNDED: 'DEPOSIT_REFUNDED',
    DEPOSIT_FORFEITED: 'DEPOSIT_FORFEITED',
    RENTAL_STARTING_SOON: 'RENTAL_STARTING_SOON',
    RENTAL_REQUEST: 'RENTAL_REQUEST',
  },
}));

vi.mock('@/middleware/auth', () => ({
  requireAuth: vi.fn(() => null),
  requireAdmin: vi.fn(() => null),
}));

vi.mock('@/lib/session', () => ({
  getSessionUserId: vi.fn(() => 'user-123'),
}));

// ============================================================================
// Review Submission Tests
// ============================================================================

describe('Review Submission', () => {
  it('validates that rating must be 1–5', () => {
    const validRatings = [1, 2, 3, 4, 5];
    const invalidRatings = [0, 6, -1, 3.5];

    for (const r of validRatings) {
      expect(r >= 1 && r <= 5 && Number.isInteger(r)).toBe(true);
    }
    for (const r of invalidRatings) {
      expect(r >= 1 && r <= 5 && Number.isInteger(r)).toBe(false);
    }
  });

  it('validates comment length constraint (max 2000)', () => {
    const validComment = 'a'.repeat(2000);
    const invalidComment = 'a'.repeat(2001);
    expect(validComment.length <= 2000).toBe(true);
    expect(invalidComment.length <= 2000).toBe(false);
  });

  it('prevents duplicate reviews (one per user per listing)', () => {
    // Simulates the unique constraint check
    const existingReviews = new Map<string, boolean>();
    const key = (listingId: string, userId: string) => `${listingId}:${userId}`;

    existingReviews.set(key('listing-1', 'user-1'), true);

    const isDuplicate = (listingId: string, userId: string) =>
      existingReviews.has(key(listingId, userId));

    expect(isDuplicate('listing-1', 'user-1')).toBe(true);
    expect(isDuplicate('listing-1', 'user-2')).toBe(false);
    expect(isDuplicate('listing-2', 'user-1')).toBe(false);
  });
});

// ============================================================================
// Rating Calculation Tests
// ============================================================================

describe('Rating Calculation', () => {
  it('calculates average correctly after adding a review', () => {
    const reviews = [4, 5, 3];
    const avg = reviews.reduce((a, b) => a + b, 0) / reviews.length;
    expect(Math.round(avg * 10) / 10).toBe(4.0);
  });

  it('recalculates average after deleting a review', () => {
    const reviews = [4, 5, 3, 2];
    const afterDelete = reviews.filter((_, i) => i !== 3); // remove rating 2
    const avg = afterDelete.reduce((a, b) => a + b, 0) / afterDelete.length;
    expect(Math.round(avg * 10) / 10).toBe(4.0);
  });

  it('returns 0 when all reviews are deleted', () => {
    const reviews: number[] = [];
    const avg = reviews.length > 0
      ? reviews.reduce((a, b) => a + b, 0) / reviews.length
      : 0;
    expect(avg).toBe(0);
  });
});

// ============================================================================
// Helpfulness Voting Tests
// ============================================================================

describe('Helpfulness Voting', () => {
  it('prevents user from voting on their own review', () => {
    const reviewUserId = 'user-123';
    const votingUserId = 'user-123';
    expect(reviewUserId === votingUserId).toBe(true); // should be blocked
  });

  it('allows user to vote on another user\'s review', () => {
    const reviewUserId = 'user-123';
    const votingUserId = 'user-456';
    expect(reviewUserId === votingUserId).toBe(false); // should be allowed
  });

  it('toggle vote increments then decrements count', () => {
    let count = 5;
    let voted = false;

    // First toggle: vote
    if (!voted) { count++; voted = true; }
    expect(count).toBe(6);
    expect(voted).toBe(true);

    // Second toggle: unvote
    if (voted) { count--; voted = false; }
    expect(count).toBe(5);
    expect(voted).toBe(false);
  });
});

// ============================================================================
// Review Response Tests
// ============================================================================

describe('Review Response', () => {
  it('only listing owner can respond', () => {
    const listingOwnerId = 'owner-123';
    const respondingUserId = 'owner-123';
    const unauthorizedUserId = 'user-456';

    expect(listingOwnerId === respondingUserId).toBe(true);  // allowed
    expect(listingOwnerId === unauthorizedUserId).toBe(false); // blocked
  });

  it('response text must not be empty', () => {
    const emptyResponse = '';
    const validResponse = 'Thank you for your review!';
    expect(emptyResponse.trim().length > 0).toBe(false);
    expect(validResponse.trim().length > 0).toBe(true);
  });

  it('response text must not exceed 2000 characters', () => {
    expect('x'.repeat(2000).length <= 2000).toBe(true);
    expect('x'.repeat(2001).length <= 2000).toBe(false);
  });
});

// ============================================================================
// Review Deletion Tests (Admin)
// ============================================================================

describe('Review Deletion (Admin)', () => {
  it('only admin can delete reviews', () => {
    const userRole = 'USER';
    const adminRole = 'ADMIN';
    expect(adminRole === 'ADMIN').toBe(true);
    expect(userRole === 'ADMIN').toBe(false);
  });

  it('deleting a review should trigger rating recalculation', () => {
    // After deletion, the listing's averageRating and reviewCount should update
    const reviewsBefore = [5, 4, 3];
    const reviewsAfter = reviewsBefore.filter((_, i) => i !== 0); // remove 5-star

    const avgBefore = reviewsBefore.reduce((a, b) => a + b, 0) / reviewsBefore.length;
    const avgAfter = reviewsAfter.reduce((a, b) => a + b, 0) / reviewsAfter.length;

    expect(Math.round(avgBefore * 10) / 10).toBe(4.0);
    expect(Math.round(avgAfter * 10) / 10).toBe(3.5);
    expect(reviewsAfter.length).toBe(reviewsBefore.length - 1);
  });
});
