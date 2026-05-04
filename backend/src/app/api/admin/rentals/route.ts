import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/admin/rentals
 * List all rentals with pagination, search, filter by status.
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
    const status = searchParams.get('status') || '';
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { listing: { name: { contains: search, mode: 'insensitive' } } },
        { renter: { fullName: { contains: search, mode: 'insensitive' } } },
        { renter: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }

    if (status && ['PENDING', 'APPROVED', 'ACTIVE', 'COMPLETED', 'CANCELLED'].includes(status)) {
      where.status = status;
    }

    const [rentals, total] = await Promise.all([
      prisma.rental.findMany({
        where,
        include: {
          listing: { select: { id: true, name: true, ownerId: true } },
          renter: { select: { id: true, fullName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.rental.count({ where }),
    ]);

    Logger.info('Admin: rentals listed', { correlationId, count: rentals.length, total });

    return NextResponse.json(
      {
        success: true,
        data: rentals,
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
    Logger.error('Admin: failed to list rentals', error, { correlationId });
    return NextResponse.json(
      {
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch rentals', correlationId },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
