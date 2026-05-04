import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';
import { getUserDepositHistory } from '@/lib/depositManagement';

/**
 * GET /api/deposits/history
 * Get user's deposit transaction history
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

    // Get deposit history
    const result = await getUserDepositHistory(userId, limit, offset);

    Logger.info('Deposit history retrieved', {
      correlationId,
      userId,
      count: result.deposits.length,
      total: result.total,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          deposits: result.deposits,
          pagination: {
            page,
            limit,
            total: result.total,
            pages: Math.ceil(result.total / limit),
          },
        },
        message: 'Deposit history retrieved successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    Logger.error('Failed to retrieve deposit history', error, { correlationId });

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve deposit history',
          correlationId,
        },
      },
      { status: 500 }
    );
  }
}
