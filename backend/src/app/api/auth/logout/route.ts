import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/auth/logout
 * Destroy user session and clear session cookie
 */
export async function POST(request: NextRequest) {
  try {
    // Create response with success message
    const response = NextResponse.json(
      {
        success: true,
        message: 'Logout successful',
      },
      { status: 200 }
    );

    // Clear session cookie by setting it to empty with immediate expiration
    // The cookie name must match the one set in sessionConfig.ts
    response.cookies.set('rentanything.sid', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0, // Immediate expiration
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Logout error:', error);

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Logout failed',
        },
      },
      { status: 500 }
    );
  }
}
