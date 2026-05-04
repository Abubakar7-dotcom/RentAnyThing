import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/admin/overview
 * Returns total counts and key metrics for the admin dashboard overview.
 * Admin only.
 */
export async function GET(request: NextRequest) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    const authError = requireAuth(request);
    if (authError) return authError;
    const adminError = requireAdmin(request);
    if (adminError) return adminError;

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const [
      totalUsers,
      totalListings,
      totalRentals,
      activeRentals,
      pendingRentals,
      newUsersThisWeek,
      totalReviews,
    ] = await Promise.all([
      prisma.user.count({ where: { isDeleted: false } }),
      prisma.listing.count({ where: { status: { not: 'DELETED' } } }),
      prisma.rental.count(),
      prisma.rental.count({ where: { status: 'ACTIVE' } }),
      prisma.rental.count({ where: { status: 'PENDING' } }),
      prisma.user.count({ where: { createdAt: { gte: oneWeekAgo }, isDeleted: false } }),
      prisma.review.count(),
    ]);

    Logger.info('Admin: overview fetched', { correlationId });

    return NextResponse.json(
      {
        success: true,
        data: {
          counts: {
            users: totalUsers,
            listings: totalListings,
            rentals: totalRentals,
            reviews: totalReviews,
          },
          metrics: {
            activeRentals,
            pendingRentals,
            newUsersThisWeek,
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Admin: failed to get overview', error, { correlationId });
    return NextResponse.json(
      {
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch overview', correlationId },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
