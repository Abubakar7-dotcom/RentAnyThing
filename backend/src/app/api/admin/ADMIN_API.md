# Admin API Documentation

All admin endpoints require authentication (`rentanything.sid` cookie) and admin role.

## Base URL
`/api/admin`

---

## Overview

### `GET /api/admin/overview`
Returns total counts and key metrics for the admin dashboard.

**Response:**
```json
{
  "success": true,
  "data": {
    "counts": {
      "users": 150,
      "listings": 80,
      "rentals": 320,
      "reviews": 95
    },
    "metrics": {
      "activeRentals": 12,
      "pendingRentals": 5,
      "newUsersThisWeek": 8
    }
  }
}
```

---

## User Management

### `GET /api/admin/users`
List all users with pagination, search, and role filter.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 20, max: 50) |
| search | string | Search by email or full name |
| role | string | Filter by role: GUEST, USER, ADMIN |

**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": { "page": 1, "limit": 20, "total": 150, "totalPages": 8, "hasNextPage": true }
}
```

---

### `PUT /api/admin/users/:id/role`
Change a user's role.

**Body:**
```json
{ "role": "USER" }
```
Valid values: `GUEST`, `USER`, `ADMIN`

---

### `PUT /api/admin/users/:id/suspend`
Toggle user suspension (suspends if active, unsuspends if suspended).

**Response:**
```json
{ "success": true, "data": { "isSuspended": true }, "message": "User suspended successfully" }
```

---

### `DELETE /api/admin/users/:id`
Soft-delete a user. Returns `409 Conflict` if user has active rentals.

---

## Listing Moderation

### `GET /api/admin/listings`
List all listings with pagination, search, and filters.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| search | string | Search by name or owner |
| category | string | Filter by category |
| status | string | Filter by status: AVAILABLE, UNAVAILABLE, DELETED |

---

### `DELETE /api/admin/listings/:id`
Delete a listing (sets status to DELETED). Returns `409 Conflict` if listing has active rentals.

---

### `PUT /api/admin/listings/:id/status`
Change listing status.

**Body:**
```json
{ "status": "UNAVAILABLE" }
```
Valid values: `AVAILABLE`, `UNAVAILABLE`, `DELETED`

---

## Rental Oversight

### `GET /api/admin/rentals`
List all rentals with pagination, search, and status filter.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| search | string | Search by listing name or renter |
| status | string | Filter by status |

---

### `PUT /api/admin/rentals/:id/status`
Manually update rental status.

**Body:**
```json
{ "status": "COMPLETED" }
```
Valid values: `PENDING`, `APPROVED`, `ACTIVE`, `COMPLETED`, `CANCELLED`

---

## Review Moderation

### `GET /api/admin/reviews`
List all reviews with pagination and search.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| search | string | Search by listing name or user name |

---

## Audit Logs

### `GET /api/admin/audit-logs`
List audit logs with pagination and filters.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number |
| limit | number | Items per page (max: 100) |
| search | string | Search by action type, entity type, or user |
| userId | string | Filter by user ID |
| actionType | string | Filter by action type |
| dateFrom | string | ISO date string (start of range) |
| dateTo | string | ISO date string (end of range) |

**Action Types:**
- `USER_LOGIN`, `USER_LOGOUT`, `USER_SIGNUP`
- `USER_ROLE_CHANGED`, `USER_SUSPENDED`, `USER_UNSUSPENDED`, `USER_DELETED`
- `LISTING_CREATED`, `LISTING_UPDATED`, `LISTING_DELETED`, `LISTING_STATUS_CHANGED`
- `RENTAL_CREATED`, `RENTAL_APPROVED`, `RENTAL_REJECTED`, `RENTAL_CANCELLED`, `RENTAL_COMPLETED`, `RENTAL_STATUS_CHANGED`
- `REVIEW_DELETED`

---

## System Health

### `GET /api/admin/system-health`
Returns database status, entity counts, uptime, and active metrics.

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-15T10:30:00.000Z",
    "uptime": { "ms": 86400000, "formatted": "1d 0h 0m" },
    "database": { "status": "healthy", "responseMs": 12 },
    "counts": { "users": 150, "listings": 80, "rentals": 320, "reviews": 95, "auditLogs": 1200 },
    "activeMetrics": { "activeRentals": 12, "pendingRentals": 5, "newUsersThisWeek": 8 },
    "responseTimeMs": 45
  }
}
```

---

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "User not found",
    "correlationId": "1234567890-abc123"
  }
}
```

**HTTP Status Codes:**
- `400` - Validation error
- `401` - Not authenticated
- `403` - Not authorized (not admin)
- `404` - Resource not found
- `409` - Conflict (e.g., active rentals prevent deletion)
- `500` - Internal server error
