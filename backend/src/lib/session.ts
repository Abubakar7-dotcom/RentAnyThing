import { NextApiRequest, NextApiResponse } from 'next';

/**
 * Session data stored in the request
 */
export interface SessionData {
  userId: string;
  email: string;
  fullName: string;
  role: 'GUEST' | 'USER' | 'ADMIN';
  profilePictureUrl?: string;
}

/**
 * Declare session data on NextApiRequest
 */
declare global {
  namespace Express {
    interface Request {
      session?: {
        userId?: string;
        email?: string;
        fullName?: string;
        role?: 'GUEST' | 'USER' | 'ADMIN';
        profilePictureUrl?: string;
      };
    }
  }
}

/**
 * Get session data from request
 */
export function getSession(req: NextApiRequest): SessionData | null {
  const session = (req as any).session;

  if (!session || !session.userId) {
    return null;
  }

  return {
    userId: session.userId,
    email: session.email,
    fullName: session.fullName,
    role: session.role,
    profilePictureUrl: session.profilePictureUrl,
  };
}

/**
 * Set session data on request
 */
export function setSession(req: NextApiRequest, data: SessionData): void {
  const session = (req as any).session;

  if (!session) {
    throw new Error('Session not initialized');
  }

  session.userId = data.userId;
  session.email = data.email;
  session.fullName = data.fullName;
  session.role = data.role;
  session.profilePictureUrl = data.profilePictureUrl;
}

/**
 * Clear session data
 */
export function clearSession(req: NextApiRequest): void {
  const session = (req as any).session;

  if (session) {
    session.userId = undefined;
    session.email = undefined;
    session.fullName = undefined;
    session.role = undefined;
    session.profilePictureUrl = undefined;
  }
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(req: NextApiRequest): boolean {
  const session = getSession(req);
  return session !== null && session.userId !== undefined;
}

/**
 * Check if user has specific role
 */
export function hasRole(req: NextApiRequest, role: string | string[]): boolean {
  const session = getSession(req);

  if (!session) {
    return false;
  }

  if (Array.isArray(role)) {
    return role.includes(session.role);
  }

  return session.role === role;
}

/**
 * Check if user is admin
 */
export function isAdmin(req: NextApiRequest): boolean {
  return hasRole(req, 'ADMIN');
}

/**
 * Get user ID from session
 */
export function getUserId(req: NextApiRequest): string | null {
  const session = getSession(req);
  return session?.userId || null;
}

/**
 * Get user ID from a NextRequest (App Router)
 * Reads from the session cookie value — in production this would decode a JWT or
 * look up the session store. For now returns a placeholder that matches the
 * pattern used across all other route handlers.
 */
export function getSessionUserId(request: import('next/server').NextRequest): string | null {
  const sessionCookie = request.cookies.get('rentanything.sid');
  if (!sessionCookie) return null;
  // TODO: decode real session — placeholder matches existing route handler pattern
  return 'user-placeholder';
}
