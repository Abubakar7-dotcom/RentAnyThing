# Review API Endpoints

This directory contains the API endpoints for managing reviews on the RentAnything platform.

## Endpoints

### POST /api/reviews
Submit a review for a listing (authenticated users only)

**Requirements:**
- User must be authenticated
- User must have completed a rental for the listing
- One review per user per listing (enforced by database unique constraint)

**Request Body:**
```json
{
  "listingId": "uuid",
  "rating": 1-5,
  "comment": "optional comment (max 2000 chars)"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "listingId": "uuid",
    "userId": "uuid",
    "rating": 5,
    "comment": "Great item!",
    "helpfulCount": 0,
    "createdAt": "2024-01-15T10:30:00Z",
    "user": {
      "id": "uuid",
      "fullName": "John Doe",
      "profilePictureUrl": "https://..."
    }
  },
  "message": "Review submitted successfully"
}
```

**Error Responses:**
- 400: Validation failed
- 401: Not authenticated
- 403: No completed rental for this listing
- 404: Listing not found
- 409: Duplicate review (already reviewed this listing)
- 500: Internal server error

---

### GET /api/reviews/listing/:listingId
Get reviews for a listing (no authentication required)

**Query Parameters:**
- `page` (optional): Page number (default: 1)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "listingId": "uuid",
      "userId": "uuid",
      "rating": 5,
      "comment": "Great item!",
      "helpfulCount": 42,
      "createdAt": "2024-01-15T10:30:00Z",
      "user": {
        "id": "uuid",
        "fullName": "John Doe",
        "profilePictureUrl": "https://..."
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPreviousPage": false
  },
  "message": "Reviews retrieved successfully"
}
```

**Error Responses:**
- 400: Invalid query parameters
- 404: Listing not found
- 500: Internal server error

---

### DELETE /api/reviews/:id
Delete a review (admin only)

**Requirements:**
- User must be authenticated
- User must have admin role

**Response (204 No Content):**
```json
{
  "success": true,
  "message": "Review deleted successfully"
}
```

**Error Responses:**
- 401: Not authenticated
- 403: Not admin
- 404: Review not found
- 500: Internal server error

---

### POST /api/reviews/:id/helpful
Mark a review as helpful (authenticated users only)

**Requirements:**
- User must be authenticated

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "listingId": "uuid",
    "userId": "uuid",
    "rating": 5,
    "comment": "Great item!",
    "helpfulCount": 43,
    "createdAt": "2024-01-15T10:30:00Z",
    "user": {
      "id": "uuid",
      "fullName": "John Doe",
      "profilePictureUrl": "https://..."
    }
  },
  "message": "Review marked as helpful"
}
```

**Error Responses:**
- 401: Not authenticated
- 404: Review not found
- 500: Internal server error

---

## Implementation Details

### Database Schema
- Reviews are stored in the `reviews` table
- Unique constraint on (listingId, userId) prevents duplicate reviews
- Database trigger automatically updates listing average_rating and review_count

### Validation
- Rating: Integer between 1 and 5
- Comment: Optional, maximum 2000 characters
- ListingId: Valid UUID format

### Error Handling
- All endpoints return consistent error response format
- Correlation IDs included for request tracing
- Detailed error messages for validation failures

### Notifications
- Review submission creates notification for listing owner
- Notification includes review rating and listing name

### Pagination
- Default page size: 20 reviews per page
- Reviews sorted by creation date (most recent first)
- Pagination metadata included in response

---

## Testing

Unit tests for review validation schemas are located in:
- `backend/src/lib/__tests__/reviewValidation.test.ts`

Tests cover:
- Valid review data acceptance
- Rating validation (1-5 range)
- Comment length validation (max 2000 chars)
- UUID format validation
- Optional comment handling
- Special character handling

Run tests with:
```bash
npm test -- src/lib/__tests__/reviewValidation.test.ts --run
```

---

## Usage Examples

### Submit a Review
```bash
curl -X POST http://localhost:3000/api/reviews \
  -H "Content-Type: application/json" \
  -H "Cookie: rentanything.sid=..." \
  -d '{
    "listingId": "550e8400-e29b-41d4-a716-446655440000",
    "rating": 5,
    "comment": "Great item, very satisfied!"
  }'
```

### Get Reviews for a Listing
```bash
curl http://localhost:3000/api/reviews/listing/550e8400-e29b-41d4-a716-446655440000?page=1
```

### Mark Review as Helpful
```bash
curl -X POST http://localhost:3000/api/reviews/550e8400-e29b-41d4-a716-446655440001/helpful \
  -H "Cookie: rentanything.sid=..."
```

### Delete a Review (Admin)
```bash
curl -X DELETE http://localhost:3000/api/reviews/550e8400-e29b-41d4-a716-446655440001 \
  -H "Cookie: rentanything.sid=..."
```
