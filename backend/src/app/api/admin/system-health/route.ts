import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

// Track server start time for uptime calculation
const serverStartTime = Date.now();

/**
 * GET /api/admin/system-health
 * Returns DB status, entity counts, and uptime.
 * Admin only.
 */
export async function GET(request: NextRequest) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    const authError = requireAuth(request);
    if (authError) return authError;
    const adminError = requireAdmin(request);
    if (adminError) return adminError;

    const startTime = Date.now();

    // Test DB connectivity and gather counts in parallel
    let dbStatus: 'healthy' | 'degraded' | 'down' = 'healthy';
    let dbResponseMs = 0;
    let counts = {
      users: 0,
      listings: 0,
      rentals: 0,
      reviews: 0,
      auditLogs: 0,
    };

    try {
      const dbStart = Date.now();
      const [users, listings, rentals, reviews, auditLogs] = await Promise.all([
        prisma.user.count({ where: { isDeleted: false } }),
        prisma.listing.count({ where: { status: { not: 'DELETED' } } }),
        prisma.rental.count(),
        prisma.review.count(),
        prisma.auditLog.count(),
      ]);
      dbResponseMs = Date.now() - dbStart;
      counts = { users, listings, rentals, reviews, auditLogs };

      if (dbResponseMs > 2000) {
        dbStatus = 'degraded';
      }
    } catch {
      dbStatus = 'down';
    }

    // Active metrics
    let activeMetrics = {
      activeRentals: 0,
      pendingRentals: 0,
      newUsersThisWeek: 0,
    };

    if (dbStatus !== 'down') {
      try {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        const [activeRentals, pendingRentals, newUsersThisWeek] = await Promise.all([
          prisma.rental.count({ where: { status: 'ACTIVE' } }),
          prisma.rental.count({ where: { status: 'PENDING' } }),
          prisma.user.count({ where: { createdAt: { gte: oneWeekAgo }, isDeleted: false } }),
        ]);

        activeMetrics = { activeRentals, pendingRentals, newUsersThisWeek };
      } catch {
        // Non-critical, continue
      }
    }

    const uptimeMs = Date.now() - serverStartTime;
    const uptimeSeconds = Math.floor(uptimeMs / 1000);
    const uptimeDays = Math.floor(uptimeSeconds / 86400);
    const uptimeHours = Math.floor((uptimeSeconds % 86400) / 3600);
    const uptimeMinutes = Math.floor((uptimeSeconds % 3600) / 60);

    const responseTimeMs = Date.now() - startTime;

    Logger.info('Admin: system health checked', { correlationId, dbStatus, dbResponseMs });

    return NextResponse.json(
      {
        success: true,
        data: {
          status: dbStatus === 'down' ? 'degraded' : 'healthy',
          timestamp: new Date().toISOString(),
          uptime: {
            ms: uptimeMs,
            formatted: `${uptimeDays}d ${uptimeHours}h ${uptimeMinutes}m`,
          },
          database: {
            status: dbStatus,
            responseMs: dbResponseMs,
          },
          counts,
          activeMetrics,
          responseTimeMs,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Admin: failed to get system health', error, { correlationId });
    return NextResponse.json(
      {
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Failed to get system health', correlationId },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
