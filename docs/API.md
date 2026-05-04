# RentAnything API Reference

**Base URL:** `https://your-backend.vercel.app/api`  
**Content-Type:** `application/json`  
**Authentication:** Session cookie (`rentanything.sid`) set on login

---

## Response Format

All endpoints return a consistent JSON envelope:

```json
// Success
{ "success": true, "data": { ... }, "message": "..." }

// Error
{ "success": false, "error": { "code": "ERROR_CODE", "message": "Human-readable message", "correlationId": "..." } }
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Validation error |
| 401 | Not authenticated |
| 403 | Forbidden (wrong role) |
| 404 | Not found |
| 409 | Conflict (duplicate, active rentals, etc.) |
| 500 | Internal server error |

---

## Authentication

### POST /api/auth/signup

Register a new user account.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass1!",
  "fullName": "Jane Doe"
}
```

Password requirements: min 8 chars, uppercase, lowercase, number, special character (`!@#$%^&*`).

**Response 201:**
```json
{
  "success": true,
  "data": { "id": "uuid", "email": "user@example.com", "fullName": "Jane Doe", "role": "USER" }
}
```

---

### POST /api/auth/login

Authenticate and create a session.

**Body:**
```json
{ "email": "user@example.com", "password": "SecurePass1!" }
```

**Response 200:** Sets `rentanything.sid` HTTP-only cookie.

---

### POST /api/auth/logout

Destroy the current session.

**Auth:** Required

**Response 200:**
```json
{ "success": true, "message": "Logged out successfully" }
```

---

### GET /api/auth/session

Get the currently authenticated user.

**Response 200:**
```json
{
  "success": true,
  "data": { "id": "uuid", "email": "...", "fullName": "...", "role": "USER" }
}
```

**Response 401:** Not authenticated.

---

## Listings

### GET /api/listings

Browse listings with search and filters.

**Query params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `search` | string | — | Full-text search (name, description, category) |
| `category` | string | — | Filter by category |
| `minPrice` | number | — | Minimum daily price |
| `maxPrice` | number | — | Maximum daily price |
| `sortBy` | string | `newest` | `newest` \| `price-asc` \| `price-desc` \| `rating` |
| `page` | int | 1 | Page number |
| `limit` | int | 20 | Items per page (max 50) |

**Response 200:**
```json
{
  "success": true,
  "data": [ { "id": "uuid", "name": "...", "dailyPrice": 25.00, "averageRating": 4.5, ... } ],
  "pagination": { "page": 1, "limit": 20, "total": 150, "totalPages": 8 }
}
```

---

### GET /api/listings/:id

Get a single listing with full details (images, owner, questions).

**Response 200:** Full listing object including `owner.averageRating`.

---

### POST /api/listings/create

Create a new listing.

**Auth:** Required

**Body:**
```json
{
  "name": "Canon EOS R5",
  "description": "Professional mirrorless camera...",
  "category": "Electronics",
  "dailyPrice": 75.00,
  "depositAmount": 200.00,
  "imageUrls": ["https://..."]
}
```

---

### PUT /api/listings/:id/update

Update a listing (owner or admin only).

---

### DELETE /api/listings/:id/delete

Delete a listing (owner or admin only). Blocked if active rentals exist.

---

### GET /api/listings/:id/availability

Get unavailable date ranges for a listing.

**Response 200:**
```json
{
  "success": true,
  "data": {
    "listingId": "uuid",
    "unavailableDates": [
      { "startDate": "2026-06-01", "endDate": "2026-06-07" }
    ]
  }
}
```

---

## Rentals

### POST /api/rentals

Create a rental request.

**Auth:** Required

**Body:**
```json
{
  "listingId": "uuid",
  "startDate": "2026-07-01",
  "endDate": "2026-07-07"
}
```

Returns 409 if dates conflict with existing rentals.

---

### GET /api/rentals/my-rentals

Get rentals where the authenticated user is the renter. Includes `hasReview` flag.

**Query:** `page`, `limit`

---

### GET /api/rentals/my-requests

Get rental requests for listings owned by the authenticated user.

---

### PUT /api/rentals/:id/approve

Approve a pending rental request (listing owner only).

---

### PUT /api/rentals/:id/reject

Reject a pending rental request (listing owner only).

---

### PUT /api/rentals/:id/cancel

Cancel a pending rental request (renter only).

---

### PUT /api/rentals/:id/complete

Mark a rental as completed.

---

## Reviews

### POST /api/reviews

Submit a review. Requires a completed rental for the listing.

**Auth:** Required

**Body:**
```json
{ "listingId": "uuid", "rating": 5, "comment": "Great item!" }
```

One review per user per listing. Returns 409 if already reviewed.

---

### GET /api/reviews

Get reviews for a listing.

**Query:** `listingId` (required), `page`, `limit`, `sortBy` (`recent` | `rating-high` | `rating-low` | `helpful`)

---

### POST /api/reviews/:id/helpful

Toggle helpfulness vote. Cannot vote on own review.

**Response:** `{ "voted": true/false }`

---

### PUT /api/reviews/:id/response

Add owner response to a review (listing owner only).

**Body:** `{ "response": "Thank you!" }`

---

### DELETE /api/reviews/:id

Delete a review (admin only).

---

## Notifications

### GET /api/notifications

Get notifications for the authenticated user.

**Query:** `page`, `limit`

---

### PUT /api/notifications/:id/read

Mark a notification as read.

---

### PUT /api/notifications/read-all

Mark all notifications as read.

---

### DELETE /api/notifications/:id

Delete a notification.

---

## Questions

### POST /api/questions

Ask a question about a listing.

**Auth:** Required

**Body:** `{ "listingId": "uuid", "question": "Is this available in June?" }`

---

### PUT /api/questions/:id/answer

Answer a question (listing owner only).

**Body:** `{ "answer": "Yes, it's available!" }`

---

### GET /api/questions/listing/:listingId

Get all Q&As for a listing.

---

## Payments

### POST /api/payments

Simulate payment for an approved rental.

**Auth:** Required

**Body:** `{ "rentalId": "uuid" }`

---

## Wishlist

### GET /api/wishlist

Get the authenticated user's wishlist.

---

### POST /api/wishlist

Add a listing to wishlist.

**Body:** `{ "listingId": "uuid" }`

---

### DELETE /api/wishlist/:listingId

Remove a listing from wishlist.

---

## Upload

### POST /api/upload/image

Upload an image file.

**Auth:** Required  
**Content-Type:** `multipart/form-data`  
**Field:** `image` (JPEG/PNG/WebP, max 5MB)

**Response:**
```json
{ "success": true, "data": { "url": "https://...", "filename": "uuid.jpg" } }
```

---

## Admin (Admin role required)

All admin endpoints require the `ADMIN` role. Returns 403 otherwise.

### GET /api/admin/overview

Platform totals and key metrics.

### GET /api/admin/users

List all users. Query: `page`, `limit`, `search`, `role`.

### PUT /api/admin/users/:id/role

Change user role. Body: `{ "role": "USER" | "ADMIN" | "GUEST" }`.

### PUT /api/admin/users/:id/suspend

Toggle user suspension.

### DELETE /api/admin/users/:id

Soft-delete user (blocked if active rentals).

### GET /api/admin/listings

List all listings. Query: `page`, `limit`, `search`, `category`, `status`.

### DELETE /api/admin/listings/:id

Delete a listing.

### PUT /api/admin/listings/:id/status

Change listing status. Body: `{ "status": "AVAILABLE" | "UNAVAILABLE" | "DELETED" }`.

### GET /api/admin/rentals

List all rentals. Query: `page`, `limit`, `search`, `status`.

### PUT /api/admin/rentals/:id/status

Manually update rental status. Body: `{ "status": "PENDING" | "ACTIVE" | "COMPLETED" | "CANCELLED" }`.

### GET /api/admin/reviews

List all reviews. Query: `page`, `limit`, `search`.

### GET /api/admin/audit-logs

List audit logs. Query: `page`, `limit`, `search`, `userId`, `actionType`, `dateFrom`, `dateTo`.

### GET /api/admin/system-health

Database status, uptime, entity counts, active metrics.

---

## Health Check

### GET /api/health

Returns 200 if the API is running. Used for uptime monitoring.

```json
{ "status": "ok", "timestamp": "2026-05-04T22:00:00.000Z" }
```
