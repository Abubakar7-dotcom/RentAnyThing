import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/admin/reviews
 * List all reviews with listing name, user, rating, comment.
 * Supports search (by listing name or user name) and pagination.
 * Admin only.
 */
export async function GET(request: NextRequest) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    const authError = requireAuth(request);
    if (authError) return authError;
    const adminError = requireAdmin(request);
    if (adminError) return adminError;

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const search = searchParams.get('search') || '';
    const skip = (page - 1) * limit;

    const where = search
      ? {
          OR: [
            { listing: { name: { contains: search, mode: 'insensitive' as const } } },
            { user: { fullName: { contains: search, mode: 'insensitive' as const } } },
          ],
        }
      : {};

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        include: {
          listing: { select: { id: true, name: true } },
          user: { select: { id: true, fullName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.review.count({ where }),
    ]);

    Logger.info('Admin: reviews listed', { correlationId, count: reviews.length, total });

    return NextResponse.json(
      {
        success: true,
        data: reviews,
        pagination: {
          page, limit, total,
          totalPages: Math.ceil(total / limit),
          hasNextPage: page < Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Admin: failed to list reviews', error, { correlationId });
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch reviews', correlationId } },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
