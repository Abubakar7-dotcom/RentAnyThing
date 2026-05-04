import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';
import { markAllAsRead } from '@/lib/notificationService';

/**
 * PUT /api/notifications/read-all
 * Mark all notifications as read for user
 */
export async function PUT(request: NextRequest) {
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

    // Mark all as read
    const result = await markAllAsRead(userId, correlationId);

    Logger.info('All notifications marked as read', {
      correlationId,
      userId,
      count: result.count,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          count: result.count,
        },
        message: 'All notifications marked as read',
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Failed to mark all notifications as read', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to mark all notifications as read',
          correlationId,
        },
      },
      { status: 500 }
    );
  }
}
