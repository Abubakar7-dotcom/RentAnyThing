import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { listingFiltersSchema } from '@/lib/listingValidation';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * GET /api/listings
 * Get all listings with filters, search, and pagination
 */
export async function GET(request: NextRequest) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const filters = {
      search: searchParams.get('search') || undefined,
      category: searchParams.get('category') || undefined,
      minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
      maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
      sortBy: (searchParams.get('sortBy') as any) || undefined,
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20,
    };

    // Validate filters
    const validationResult = listingFiltersSchema.safeParse(filters);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid filter parameters',
            correlationId,
            details: validationResult.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const validatedFilters = validationResult.data;

    // Build where clause
    const where: any = {
      isActive: true,
      isDeleted: false,
    };

    if (validatedFilters.search) {
      where.OR = [
        { name: { contains: validatedFilters.search, mode: 'insensitive' } },
        { description: { contains: validatedFilters.search, mode: 'insensitive' } },
      ];
    }

    if (validatedFilters.category) {
      where.category = validatedFilters.category;
    }

    if (validatedFilters.minPrice !== undefined || validatedFilters.maxPrice !== undefined) {
      where.dailyPrice = {};
      if (validatedFilters.minPrice !== undefined) {
        where.dailyPrice.gte = validatedFilters.minPrice;
      }
      if (validatedFilters.maxPrice !== undefined) {
        where.dailyPrice.lte = validatedFilters.maxPrice;
      }
    }

    // Build order by clause
    const orderBy: any = {};
    switch (validatedFilters.sortBy) {
      case 'price-low':
        orderBy.dailyPrice = 'asc';
        break;
      case 'price-high':
        orderBy.dailyPrice = 'desc';
        break;
      case 'popular':
        orderBy.reviewCount = 'desc';
        break;
      case 'rating':
        orderBy.averageRating = 'desc';
        break;
      case 'newest':
      default:
        orderBy.createdAt = 'desc';
    }

    // Calculate pagination
    const skip = (validatedFilters.page - 1) * validatedFilters.limit;

    // Query listings
    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        orderBy,
        skip,
        take: validatedFilters.limit,
        include: {
          images: {
            orderBy: { displayOrder: 'asc' },
            take: 1, // Only get first image for list view
          },
          owner: {
            select: {
              id: true,
              fullName: true,
              profilePictureUrl: true,
            },
          },
        },
      }),
      prisma.listing.count({ where }),
    ]);

    const totalPages = Math.ceil(total / validatedFilters.limit);

    Logger.info('Listings fetched', {
      correlationId,
      count: listings.length,
      total,
      page: validatedFilters.page,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          items: listings,
          total,
          page: validatedFilters.page,
          limit: validatedFilters.limit,
          totalPages,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Failed to fetch listings', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch listings',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
