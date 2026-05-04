import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';
import { getUserNotifications, getUnreadCount } from '@/lib/notificationService';

/**
 * GET /api/notifications
 * Get user's notifications with pagination
 */
export async function GET(request: NextRequest) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    // Check authentication
    const authError = requireAuth(request);
    if (authError) {
      return authError;
    }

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

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const unreadOnly = searchParams.get('unreadOnly') === 'true';

    // Validate pagination
    if (page < 1 || limit < 1 || limit > 100) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid pagination parameters',
            correlationId,
          },
        },
        { status: 400 }
      );
    }

    const offset = (page - 1) * limit;

    // Get notifications
    const result = await getUserNotifications(userId, limit, offset, unreadOnly);
    const unreadCount = await getUnreadCount(userId);

    Logger.info('Notifications retrieved', {
      correlationId,
      userId,
      count: result.notifications.length,
      total: result.total,
      unreadCount,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          notifications: result.notifications,
          unreadCount,
          pagination: {
            page,
            limit,
            total: result.total,
            pages: Math.ceil(result.total / limit),
          },
        },
        message: 'Notifications retrieved successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Failed to retrieve notifications', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve notifications',
          correlationId,
        },
      },
      { status: 500 }
    );
  }
}
