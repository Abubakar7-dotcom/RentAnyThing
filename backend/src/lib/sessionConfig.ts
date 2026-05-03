import { SessionOptions } from 'express-session';

/**
 * Session configuration for express-session
 * Configured for HTTP-only cookies with secure settings
 */
export const sessionConfig: SessionOptions = {
  secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true, // Prevent XSS access to session cookie
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'strict', // CSRF protection
    maxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
    path: '/',
  },
  name: 'rentanything.sid', // Custom session cookie name
};

/**
 * Validate session configuration
 */
export function validateSessionConfig(): void {
  if (!process.env.SESSION_SECRET && process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET environment variable is required in production');
  }

  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length < 32) {
    console.warn('⚠️  SESSION_SECRET should be at least 32 characters long for security');
  }
}
