import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

/**
 * DELETE /api/wishlist/:listingId
 * Remove listing from wishlist
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ listingId: string }> }
) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    // Check authentication
    const authError = requireAuth(request);
    if (authError) {
      return authError;
    }

    const { listingId } = await params;

    // Get user ID from session
    const sessionCookie = request.cookies.get('rentanything.sid');
    if (!sessionCookie) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_AUTHENTICATED',
            message: 'Authentication required',
            correlationId,
          },
        },
        { status: 401 }
      );
    }

    const userId = 'user-placeholder';

    // Delete from wishlist
    const result = await prisma.wishlist.delete({
      where: {
        userId_listingId: { userId, listingId },
      },
    });

    Logger.info('Removed from wishlist', { correlationId, userId, listingId });

    return NextResponse.json(
      {
        success: true,
        message: 'Removed from wishlist',
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Failed to remove from wishlist', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to remove from wishlist',
          correlationId,
        },
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
