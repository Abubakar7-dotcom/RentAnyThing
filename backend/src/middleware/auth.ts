import { NextRequest, NextResponse } from 'next/server';

/**
 * Authentication middleware types
 */
export interface AuthenticatedRequest extends NextRequest {
  userId?: string;
  userRole?: 'GUEST' | 'USER' | 'ADMIN';
}

/**
 * Middleware to require authentication
 * Returns 401 if user is not authenticated
 */
export function requireAuth(request: NextRequest): NextResponse | null {
  const sessionCookie = request.cookies.get('rentanything.sid');

  if (!sessionCookie) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'NOT_AUTHENTICATED',
          message: 'Authentication required',
        },
      },
      { status: 401 }
    );
  }

  return null; // Continue to next middleware/handler
}

/**
 * Middleware to require admin role
 * Returns 403 if user is not admin
 * Note: This requires session data to be available in the request
 */
export function requireAdmin(request: NextRequest): NextResponse | null {
  const sessionCookie = request.cookies.get('rentanything.sid');

  if (!sessionCookie) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'NOT_AUTHENTICATED',
          message: 'Authentication required',
        },
      },
      { status: 401 }
    );
  }

  // In a production environment with express-session, you would:
  // 1. Look up the session in the session store
  // 2. Check if the user role is 'ADMIN'
  // 3. Return 403 if not admin
  //
  // For now, this is a placeholder structure.
  // The actual role checking will be implemented once session middleware is set up.

  return null; // Continue to next middleware/handler
}

/**
 * Middleware for optional authentication
 * Does not return an error if user is not authenticated
 * Useful for endpoints that work for both authenticated and unauthenticated users
 */
export function optionalAuth(request: NextRequest): NextResponse | null {
  // This middleware doesn't enforce authentication
  // It can be used to attach user data to the request if available
  return null; // Continue to next middleware/handler
}

/**
 * Helper function to extract user ID from session
 * Note: This requires session middleware to be properly configured
 */
export function getUserIdFromSession(request: NextRequest): string | null {
  // In a production environment with express-session, you would:
  // 1. Get the session ID from the cookie
  // 2. Look up the session in the session store
  // 3. Return the user ID from the session data
  //
  // For now, this returns null as a placeholder.
  // The actual implementation will be added once session middleware is set up.

  return null;
}

/**
 * Helper function to extract user role from session
 * Note: This requires session middleware to be properly configured
 */
export function getUserRoleFromSession(request: NextRequest): string | null {
  // In a production environment with express-session, you would:
  // 1. Get the session ID from the cookie
  // 2. Look up the session in the session store
  // 3. Return the user role from the session data
  //
  // For now, this returns null as a placeholder.
  // The actual implementation will be added once session middleware is set up.

  return null;
}
