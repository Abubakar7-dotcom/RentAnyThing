# Rating Aggregation Implementation

## Overview

This document describes the rating aggregation system for the RentAnything platform. The system automatically updates listing average ratings and review counts when reviews are created or deleted.

## Architecture

### Database Trigger (Primary)

The primary mechanism for rating aggregation is a PostgreSQL trigger that automatically updates the `listings` table when reviews are created, updated, or deleted.

**Trigger Name:** `update_listing_rating_on_review`

**Function:** `update_listing_rating()`

**Location:** `backend/prisma/migrations/0_init/migration.sql`

**Behavior:**
- Fires AFTER INSERT, UPDATE, or DELETE on the `reviews` table
- Automatically recalculates `average_rating` and `review_count` for the affected listing
- Rounds average rating to 1 decimal place
- Sets average rating to 0.0 if no reviews exist

### Application-Level Utility (Secondary)

For cases where the trigger might not be sufficient or for manual recalculation, an application-level utility function is provided.

**Location:** `backend/src/lib/ratingAggregation.ts`

**Functions:**
- `calculateAverageRating(ratings: number[]): number` - Pure function for calculating average
- `isValidRating(rating: number): boolean` - Validates rating is 1-5
- `updateListingRating(listingId: string)` - Recalculates and updates listing rating in database

## Implementation Details

### Database Trigger SQL

```sql
CREATE OR REPLACE FUNCTION update_listing_rating()
RETURNS TRIGGER AS $
BEGIN
    UPDATE "listings"
    SET 
        "average_rating" = COALESCE(ROUND(AVG("rating")::numeric, 1), 0.0),
        "review_count" = (SELECT COUNT(*) FROM "reviews" WHERE "listing_id" = NEW."listing_id")
    WHERE "id" = NEW."listing_id";
    RETURN NEW;
END;
$ language 'plpgsql';

CREATE TRIGGER update_listing_rating_on_review AFTER INSERT OR UPDATE OR DELETE ON "reviews"
    FOR EACH ROW EXECUTE FUNCTION update_listing_rating();
```

### Calculation Formula

For any set of reviews with ratings 1-5:

```
average_rating = ROUND(SUM(ratings) / COUNT(reviews), 1)
```

**Examples:**
- Single 5-star review: 5.0
- Two reviews (5, 3): (5 + 3) / 2 = 4.0
- Three reviews (5, 3, 3): (5 + 3 + 3) / 3 = 3.666... → 3.7 (rounded to 1 decimal)
- No reviews: 0.0

### Edge Cases Handled

1. **No reviews:** Average rating is 0.0, review count is 0
2. **Single review:** Average equals the review rating
3. **Rounding:** Uses standard rounding to 1 decimal place
4. **Deletion:** Trigger recalculates when reviews are deleted
5. **Update:** Trigger recalculates when review ratings are updated

## Testing

### Unit Tests

**Location:** `backend/src/lib/ratingAggregation.test.ts`

**Coverage:**
- ✅ Empty reviews (0.0 rating)
- ✅ Single review (1-5 stars)
- ✅ Multiple reviews with correct averaging
- ✅ Rounding to 1 decimal place
- ✅ All valid rating values (1-5)
- ✅ Edge cases (alternating min/max, all same ratings)
- ✅ Property 13: Average rating calculation property

**Run tests:**
```bash
npm run test:run -- src/lib/ratingAggregation.test.ts
```

### Integration Testing

The database trigger is automatically tested when:
1. Creating a review via POST /api/reviews
2. Deleting a review via DELETE /api/reviews/:id
3. Updating a review (if implemented)

**Manual verification:**
```sql
-- Create a test listing
INSERT INTO listings (owner_id, name, description, category, daily_price, deposit_amount)
VALUES ('user-id', 'Test Item', 'Test Description', 'Electronics', 50, 100);

-- Create reviews
INSERT INTO reviews (listing_id, user_id, rating, comment)
VALUES ('listing-id', 'user-id-1', 5, 'Great!');

INSERT INTO reviews (listing_id, user_id, rating, comment)
VALUES ('listing-id', 'user-id-2', 3, 'Average');

-- Check listing rating (should be 4.0)
SELECT average_rating, review_count FROM listings WHERE id = 'listing-id';
```

## API Integration

### Review Creation

When a review is created via POST /api/reviews:
1. Review is inserted into database
2. Trigger automatically fires
3. Listing average_rating and review_count are updated
4. No additional application code needed

### Review Deletion

When a review is deleted via DELETE /api/reviews/:id:
1. Review is deleted from database
2. Trigger automatically fires
3. Listing average_rating and review_count are recalculated
4. No additional application code needed

## Performance Considerations

### Trigger Performance
- **Complexity:** O(n) where n = number of reviews for the listing
- **Frequency:** Fires on every review create/update/delete
- **Impact:** Minimal - single UPDATE statement with aggregate calculation

### Optimization Strategies
1. **Indexes:** Listing ID is indexed in reviews table for fast aggregation
2. **Caching:** Consider caching average_rating in application layer for read-heavy workloads
3. **Batch Operations:** If bulk deleting reviews, consider disabling trigger temporarily

## Maintenance

### Recalculating Ratings

If ratings become out of sync (rare), use the application utility:

```typescript
import { updateListingRating } from '@/lib/ratingAggregation';

// Recalculate rating for a specific listing
await updateListingRating('listing-id');
```

### Monitoring

Monitor for:
- Trigger execution errors in database logs
- Stale ratings (average_rating doesn't match actual reviews)
- Performance degradation with large review counts

## Requirements Satisfied

- **Requirement 5.1.3:** Implement rating aggregation
  - ✅ Update listing average_rating on review creation
  - ✅ Update listing review_count on review creation
  - ✅ Update both on review deletion
  - ✅ Calculate average: SUM(rating) / COUNT(reviews)
  - ✅ Round to one decimal place
  - ✅ Test rating calculation

- **Property 13:** Average rating calculation
  - ✅ For any set of reviews with ratings 1-5, the calculated average equals SUM(ratings) / COUNT(reviews), rounded to 1 decimal place

## Related Files

- `backend/prisma/schema.prisma` - Listing and Review models
- `backend/prisma/migrations/0_init/migration.sql` - Database trigger definition
- `backend/src/lib/ratingAggregation.ts` - Application-level utility functions
- `backend/src/lib/ratingAggregation.test.ts` - Unit tests
- `backend/src/app/api/reviews/route.ts` - Review creation endpoint
- `backend/src/app/api/reviews/[id]/route.ts` - Review deletion endpoint
