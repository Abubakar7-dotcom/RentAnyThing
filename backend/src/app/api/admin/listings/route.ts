import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/admin/listings
 * List all listings with pagination, search, filter by category/status.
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
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || '';
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { owner: { fullName: { contains: search, mode: 'insensitive' } } },
        { owner: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }

    if (category) {
      where.category = { equals: category, mode: 'insensitive' };
    }

    if (status && ['AVAILABLE', 'UNAVAILABLE', 'DELETED'].includes(status)) {
      where.status = status;
    }

    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        include: {
          owner: { select: { id: true, fullName: true, email: true } },
          images: { take: 1, orderBy: { displayOrder: 'asc' } },
          _count: { select: { rentals: true, reviews: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.listing.count({ where }),
    ]);

    Logger.info('Admin: listings listed', { correlationId, count: listings.length, total });

    return NextResponse.json(
      {
        success: true,
        data: listings,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNextPage: page < Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Admin: failed to list listings', error, { correlationId });
    return NextResponse.json(
      {
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch listings', correlationId },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
