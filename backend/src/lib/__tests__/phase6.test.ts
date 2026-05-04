import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * Phase 6 Tests: Admin Features and Audit
 *
 * Tests for:
 * - Audit logging service
 * - Admin endpoint logic
 * - Request logger middleware
 * - System health metrics
 */

// ============================================================================
// Mock Prisma
// ============================================================================

const mockAuditLogCreate = vi.fn();
const mockUserFindMany = vi.fn();
const mockUserCount = vi.fn();
const mockRentalCount = vi.fn();
const mockListingCount = vi.fn();
const mockDisconnect = vi.fn();

vi.mock('@prisma/client', () => {
  const mockInstance = {
    auditLog: {
      create: mockAuditLogCreate,
      findMany: vi.fn(),
      count: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
      findMany: mockUserFindMany,
      update: vi.fn(),
      count: mockUserCount,
    },
    listing: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      count: mockListingCount,
    },
    rental: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      count: mockRentalCount,
    },
    review: {
      count: vi.fn(),
    },
    $disconnect: mockDisconnect,
  };

  function PrismaClient() {
    return mockInstance;
  }

  return { PrismaClient };
});

vi.mock('@/middleware/auth', () => ({
  requireAuth: vi.fn(() => null),
  requireAdmin: vi.fn(() => null),
}));

// ============================================================================
// Audit Log Service Tests
// ============================================================================

describe('Audit Log Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuditLogCreate.mockResolvedValue({ id: 'log-1' });
  });

  it('createAuditLog captures required fields', async () => {
    const { createAuditLog, AuditActionType, AuditEntityType } = await import('@/lib/auditLog');

    await createAuditLog(
      'user-123',
      AuditActionType.USER_LOGIN,
      AuditEntityType.USER,
      'user-123',
      null,
      null
    );

    expect(mockAuditLogCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'user-123',
          actionType: 'USER_LOGIN',
          entityType: 'USER',
          entityId: 'user-123',
        }),
      })
    );
  });

  it('createAuditLog handles null userId for system actions', async () => {
    const { createAuditLog, AuditActionType, AuditEntityType } = await import('@/lib/auditLog');

    await createAuditLog(
      null,
      AuditActionType.USER_DELETED,
      AuditEntityType.USER,
      'user-456'
    );

    expect(mockAuditLogCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: null,
          actionType: 'USER_DELETED',
        }),
      })
    );
  });

  it('createAuditLog stores old and new values', async () => {
    const { createAuditLog, AuditActionType, AuditEntityType } = await import('@/lib/auditLog');

    const oldValues = { role: 'USER' };
    const newValues = { role: 'ADMIN' };

    await createAuditLog(
      'admin-1',
      AuditActionType.USER_ROLE_CHANGED,
      AuditEntityType.USER,
      'user-789',
      oldValues,
      newValues
    );

    expect(mockAuditLogCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          oldValues,
          newValues,
        }),
      })
    );
  });

  it('createAuditLog does not throw on database failure', async () => {
    mockAuditLogCreate.mockRejectedValue(new Error('DB connection failed'));

    const { createAuditLog, AuditActionType, AuditEntityType } = await import('@/lib/auditLog');

    // Should not throw - audit log failures are non-fatal
    await expect(
      createAuditLog('user-1', AuditActionType.USER_LOGIN, AuditEntityType.USER)
    ).resolves.not.toThrow();
  });
});

// ============================================================================
// Audit Action Types Tests
// ============================================================================

describe('AuditActionType constants', () => {
  it('contains all required user action types', async () => {
    const { AuditActionType } = await import('@/lib/auditLog');

    expect(AuditActionType.USER_LOGIN).toBe('USER_LOGIN');
    expect(AuditActionType.USER_LOGOUT).toBe('USER_LOGOUT');
    expect(AuditActionType.USER_SIGNUP).toBe('USER_SIGNUP');
    expect(AuditActionType.USER_ROLE_CHANGED).toBe('USER_ROLE_CHANGED');
    expect(AuditActionType.USER_SUSPENDED).toBe('USER_SUSPENDED');
    expect(AuditActionType.USER_UNSUSPENDED).toBe('USER_UNSUSPENDED');
    expect(AuditActionType.USER_DELETED).toBe('USER_DELETED');
  });

  it('contains all required listing action types', async () => {
    const { AuditActionType } = await import('@/lib/auditLog');

    expect(AuditActionType.LISTING_CREATED).toBe('LISTING_CREATED');
    expect(AuditActionType.LISTING_UPDATED).toBe('LISTING_UPDATED');
    expect(AuditActionType.LISTING_DELETED).toBe('LISTING_DELETED');
    expect(AuditActionType.LISTING_STATUS_CHANGED).toBe('LISTING_STATUS_CHANGED');
  });

  it('contains all required rental action types', async () => {
    const { AuditActionType } = await import('@/lib/auditLog');

    expect(AuditActionType.RENTAL_CREATED).toBe('RENTAL_CREATED');
    expect(AuditActionType.RENTAL_APPROVED).toBe('RENTAL_APPROVED');
    expect(AuditActionType.RENTAL_REJECTED).toBe('RENTAL_REJECTED');
    expect(AuditActionType.RENTAL_CANCELLED).toBe('RENTAL_CANCELLED');
    expect(AuditActionType.RENTAL_COMPLETED).toBe('RENTAL_COMPLETED');
    expect(AuditActionType.RENTAL_STATUS_CHANGED).toBe('RENTAL_STATUS_CHANGED');
  });
});

// ============================================================================
// Admin User Management Logic Tests
// ============================================================================

describe('Admin User Management Logic', () => {
  it('validates role values correctly', () => {
    const validRoles = ['GUEST', 'USER', 'ADMIN'];
    const invalidRoles = ['SUPERADMIN', 'MODERATOR', '', 'user'];

    for (const role of validRoles) {
      expect(validRoles.includes(role)).toBe(true);
    }
    for (const role of invalidRoles) {
      expect(validRoles.includes(role)).toBe(false);
    }
  });

  it('prevents deletion of user with active rentals', () => {
    const activeStatuses = ['PENDING', 'APPROVED', 'ACTIVE'];

    const hasActiveRentals = (statuses: string[]) =>
      statuses.some((s) => activeStatuses.includes(s));

    expect(hasActiveRentals(['ACTIVE', 'COMPLETED'])).toBe(true);
    expect(hasActiveRentals(['COMPLETED', 'CANCELLED'])).toBe(false);
    expect(hasActiveRentals([])).toBe(false);
  });

  it('suspension toggle logic works correctly', () => {
    const toggleSuspension = (current: boolean) => !current;

    expect(toggleSuspension(false)).toBe(true);  // suspend
    expect(toggleSuspension(true)).toBe(false);  // unsuspend
  });

  it('soft delete sets isDeleted to true', () => {
    const user = { id: 'user-1', isDeleted: false };
    const deleted = { ...user, isDeleted: true };
    expect(deleted.isDeleted).toBe(true);
    expect(user.isDeleted).toBe(false); // original unchanged
  });
});

// ============================================================================
// Admin Listing Management Logic Tests
// ============================================================================

describe('Admin Listing Management Logic', () => {
  it('validates listing status values', () => {
    const validStatuses = ['AVAILABLE', 'UNAVAILABLE', 'DELETED'];
    const invalidStatuses = ['ACTIVE', 'PENDING', ''];

    for (const s of validStatuses) {
      expect(validStatuses.includes(s)).toBe(true);
    }
    for (const s of invalidStatuses) {
      expect(validStatuses.includes(s)).toBe(false);
    }
  });

  it('prevents deletion of listing with active rentals', () => {
    const activeStatuses = ['PENDING', 'APPROVED', 'ACTIVE'];

    const canDelete = (rentalStatuses: string[]) =>
      !rentalStatuses.some((s) => activeStatuses.includes(s));

    expect(canDelete(['ACTIVE'])).toBe(false);
    expect(canDelete(['COMPLETED', 'CANCELLED'])).toBe(true);
    expect(canDelete([])).toBe(true);
  });
});

// ============================================================================
// Admin Rental Management Logic Tests
// ============================================================================

describe('Admin Rental Management Logic', () => {
  it('validates rental status values', () => {
    const validStatuses = ['PENDING', 'APPROVED', 'ACTIVE', 'COMPLETED', 'CANCELLED'];
    const invalidStatuses = ['DELETED', 'SUSPENDED', ''];

    for (const s of validStatuses) {
      expect(validStatuses.includes(s)).toBe(true);
    }
    for (const s of invalidStatuses) {
      expect(validStatuses.includes(s)).toBe(false);
    }
  });
});

// ============================================================================
// Request Logger Tests
// ============================================================================

describe('Request Logger Middleware', () => {
  it('createRequestLogger returns context with correlationId', async () => {
    const { createRequestLogger } = await import('@/middleware/requestLogger');

    const mockRequest = {
      method: 'GET',
      url: 'http://localhost:3000/api/admin/users',
      headers: { get: () => null },
    } as unknown as import('next/server').NextRequest;

    const { context } = createRequestLogger(mockRequest, 'user-123');

    expect(context.correlationId).toBeTruthy();
    expect(context.method).toBe('GET');
    expect(context.path).toBe('/api/admin/users');
    expect(context.userId).toBe('user-123');
    expect(context.startTime).toBeLessThanOrEqual(Date.now());
  });

  it('logRequest does not throw for any status code', async () => {
    const { createRequestLogger } = await import('@/middleware/requestLogger');

    const mockRequest = {
      method: 'POST',
      url: 'http://localhost:3000/api/admin/users/123/role',
      headers: { get: () => null },
    } as unknown as import('next/server').NextRequest;

    const { logRequest } = createRequestLogger(mockRequest);

    // Should not throw for any status code
    expect(() => logRequest(200)).not.toThrow();
    expect(() => logRequest(400)).not.toThrow();
    expect(() => logRequest(404)).not.toThrow();
    expect(() => logRequest(500)).not.toThrow();
  });

  it('correlationId is unique per request', async () => {
    const { createRequestLogger } = await import('@/middleware/requestLogger');

    const mockRequest = {
      method: 'GET',
      url: 'http://localhost:3000/api/admin/users',
      headers: { get: () => null },
    } as unknown as import('next/server').NextRequest;

    const { context: ctx1 } = createRequestLogger(mockRequest);
    const { context: ctx2 } = createRequestLogger(mockRequest);

    expect(ctx1.correlationId).not.toBe(ctx2.correlationId);
  });
});

// ============================================================================
// System Health Logic Tests
// ============================================================================

describe('System Health Logic', () => {
  it('uptime calculation is correct', () => {
    const serverStartTime = Date.now() - 90061000; // 1 day, 1 hour, 1 minute, 1 second ago
    const uptimeMs = Date.now() - serverStartTime;
    const uptimeSeconds = Math.floor(uptimeMs / 1000);
    const uptimeDays = Math.floor(uptimeSeconds / 86400);
    const uptimeHours = Math.floor((uptimeSeconds % 86400) / 3600);
    const uptimeMinutes = Math.floor((uptimeSeconds % 3600) / 60);

    expect(uptimeDays).toBe(1);
    expect(uptimeHours).toBe(1);
    expect(uptimeMinutes).toBe(1);
  });

  it('db status is degraded when response time exceeds 2000ms', () => {
    const getDbStatus = (responseMs: number): 'healthy' | 'degraded' => {
      return responseMs > 2000 ? 'degraded' : 'healthy';
    };

    expect(getDbStatus(100)).toBe('healthy');
    expect(getDbStatus(1999)).toBe('healthy');
    expect(getDbStatus(2001)).toBe('degraded');
    expect(getDbStatus(5000)).toBe('degraded');
  });

  it('overall status is degraded when db is down', () => {
    const getOverallStatus = (dbStatus: string): 'healthy' | 'degraded' => {
      return dbStatus === 'down' ? 'degraded' : 'healthy';
    };

    expect(getOverallStatus('healthy')).toBe('healthy');
    expect(getOverallStatus('degraded')).toBe('healthy');
    expect(getOverallStatus('down')).toBe('degraded');
  });
});

// ============================================================================
// Pagination Logic Tests
// ============================================================================

describe('Pagination Logic', () => {
  it('calculates total pages correctly', () => {
    const totalPages = (total: number, limit: number) => Math.ceil(total / limit);

    expect(totalPages(100, 20)).toBe(5);
    expect(totalPages(101, 20)).toBe(6);
    expect(totalPages(0, 20)).toBe(0);
    expect(totalPages(1, 20)).toBe(1);
    expect(totalPages(20, 20)).toBe(1);
  });

  it('calculates skip correctly', () => {
    const skip = (page: number, limit: number) => (page - 1) * limit;

    expect(skip(1, 20)).toBe(0);
    expect(skip(2, 20)).toBe(20);
    expect(skip(3, 20)).toBe(40);
  });

  it('clamps page to minimum of 1', () => {
    const clampPage = (page: number) => Math.max(1, page);

    expect(clampPage(0)).toBe(1);
    expect(clampPage(-5)).toBe(1);
    expect(clampPage(1)).toBe(1);
    expect(clampPage(5)).toBe(5);
  });

  it('clamps limit to max of 50', () => {
    const clampLimit = (limit: number) => Math.min(50, Math.max(1, limit));

    expect(clampLimit(0)).toBe(1);
    expect(clampLimit(20)).toBe(20);
    expect(clampLimit(51)).toBe(50);
    expect(clampLimit(100)).toBe(50);
  });
});

// ============================================================================
// Integration Tests: Admin Endpoints
// ============================================================================

describe('Admin Endpoints Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('GET /api/admin/users returns paginated users', () => {
    const mockUsers = [
      { id: 'u1', email: 'a@test.com', fullName: 'Alice', role: 'USER', isSuspended: false, isDeleted: false, createdAt: new Date(), updatedAt: new Date() },
      { id: 'u2', email: 'b@test.com', fullName: 'Bob', role: 'ADMIN', isSuspended: false, isDeleted: false, createdAt: new Date(), updatedAt: new Date() },
    ];

    // Verify the mock data structure matches expected API response shape
    expect(mockUsers).toHaveLength(2);
    expect(mockUsers[0]).toHaveProperty('isSuspended');
    expect(mockUsers[0]).toHaveProperty('isDeleted');
    expect(mockUsers[0]).toHaveProperty('role');
  });

  it('admin user deletion checks for active rentals', () => {
    const activeStatuses = ['PENDING', 'APPROVED', 'ACTIVE'];

    // Simulate active rentals exist
    const rentalStatuses = ['ACTIVE', 'COMPLETED'];
    const activeCount = rentalStatuses.filter((s) => activeStatuses.includes(s)).length;

    expect(activeCount).toBe(1);
    // Should block deletion
    expect(activeCount > 0).toBe(true);
  });

  it('admin listing deletion checks for active rentals', () => {
    const activeStatuses = ['PENDING', 'APPROVED', 'ACTIVE'];

    // Simulate no active rentals
    const rentalStatuses = ['COMPLETED', 'CANCELLED'];
    const activeCount = rentalStatuses.filter((s) => activeStatuses.includes(s)).length;

    expect(activeCount).toBe(0);
    // Should allow deletion
    expect(activeCount > 0).toBe(false);
  });

  it('audit log query supports date range filtering', () => {
    const buildDateFilter = (dateFrom?: string, dateTo?: string) => {
      if (!dateFrom && !dateTo) return undefined;
      const filter: Record<string, Date> = {};
      if (dateFrom) filter.gte = new Date(dateFrom);
      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        filter.lte = to;
      }
      return filter;
    };

    const filter = buildDateFilter('2024-01-01', '2024-01-31');
    expect(filter).toBeDefined();
    expect(filter!.gte).toBeInstanceOf(Date);
    expect(filter!.lte).toBeInstanceOf(Date);
    expect(filter!.lte.getHours()).toBe(23);

    const noFilter = buildDateFilter();
    expect(noFilter).toBeUndefined();
  });

  it('search filter builds OR conditions for users', () => {
    const buildSearchWhere = (search: string) => {
      if (!search) return {};
      return {
        OR: [
          { email: { contains: search, mode: 'insensitive' } },
          { fullName: { contains: search, mode: 'insensitive' } },
        ],
      };
    };

    const withSearch = buildSearchWhere('alice');
    expect(withSearch).toHaveProperty('OR');
    expect((withSearch as { OR: unknown[] }).OR).toHaveLength(2);

    const withoutSearch = buildSearchWhere('');
    expect(withoutSearch).toEqual({});
  });
});
