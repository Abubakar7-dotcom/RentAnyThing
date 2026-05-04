# Phase 5 — Reviews & Ratings API Documentation

## Overview

The Reviews & Ratings system allows users who have completed a rental to submit reviews, vote on helpfulness, and enables listing owners to respond. Admins can moderate reviews via a dedicated endpoint.

---

## Endpoints

### POST /api/reviews
Submit a review for a listing.

**Auth:** Required (renter with completed rental)

**Body:**
```json
{ "listingId": "uuid", "rating": 1-5, "comment": "optional, max 2000 chars" }
```

**Responses:** `201 Created` | `400 Validation Error` | `403 No completed rental` | `409 Already reviewed`

---

### GET /api/reviews
Get reviews for a listing with sorting and pagination.

**Auth:** None required

**Query params:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `listingId` | UUID | required | Listing to fetch reviews for |
| `page` | int | 1 | Page number |
| `limit` | int | 10 | Items per page (max 50) |
| `sortBy` | string | `recent` | `recent` \| `rating-high` \| `rating-low` \| `helpful` |

**Response:** `200 OK` with `data[]` and `pagination` object

---

### DELETE /api/reviews/:id
Delete a review (admin only). Triggers rating recalculation via DB trigger.

**Auth:** Admin required

**Response:** `200 OK`

---

### POST /api/reviews/:id/helpful
Toggle helpfulness vote for a review.

**Auth:** Required (cannot vote on own review)

**Behaviour:** If user has not voted → adds vote and increments `helpfulCount`. If already voted → removes vote and decrements `helpfulCount`.

**Response:** `200 OK` with `{ voted: boolean }`

---

### PUT /api/reviews/:id/response
Add or update an owner response to a review.

**Auth:** Required (listing owner only)

**Body:**
```json
{ "response": "string, 1–2000 chars" }
```

**Response:** `200 OK` with updated review

---

### GET /api/admin/reviews
List all reviews for admin moderation.

**Auth:** Admin required

**Query params:** `page`, `limit`, `search` (searches listing name or user name)

**Response:** `200 OK` with `data[]` and `pagination`

---

## Rating Aggregation

Listing `averageRating` and `reviewCount` are updated automatically via a PostgreSQL trigger (`update_listing_rating_on_review`) on every INSERT, UPDATE, or DELETE on the `reviews` table.

The trigger computes:
```sql
average_rating = ROUND(AVG(rating)::numeric, 1)
review_count   = COUNT(*)
```

---

## Database Schema Changes (Phase 5)

### Review model additions
- `response TEXT` — owner's response text (nullable)
- `responseDate TIMESTAMPTZ` — when the response was added (nullable)

### New: ReviewHelpful model
Tracks which users have voted on which reviews (prevents duplicate votes).

```
ReviewHelpful {
  id        UUID PK
  reviewId  UUID FK → Review
  userId    UUID FK → User
  createdAt TIMESTAMPTZ
  UNIQUE(reviewId, userId)
}
```

---

## Frontend Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `ReviewsSection` | `frontend/src/components/ReviewsSection.tsx` | Full reviews section with sort, pagination, helpful voting, owner response |
| `ReviewModal` | `frontend/src/components/ReviewModal.tsx` | Modal for submitting a new review |
| `StarRating` | `frontend/src/components/StarRating.tsx` | Interactive star rating input |
| `AdminReviewsPage` | `frontend/src/pages/AdminReviewsPage.tsx` | Admin review moderation page |

## Frontend Hooks

| Hook | Purpose |
|------|---------|
| `useListingReviews` | Infinite query for paginated/sorted reviews |
| `useSubmitReview` | Submit a new review |
| `useMarkHelpful` | Toggle helpful vote |
| `useRespondToReview` | Owner responds to a review |
| `useDeleteReview` | Admin deletes a review |
