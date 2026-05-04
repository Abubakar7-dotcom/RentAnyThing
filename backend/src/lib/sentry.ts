/**
 * Sentry error tracking integration for the backend.
 *
 * Usage:
 *   import { captureException, captureMessage } from '@/lib/sentry';
 *
 * In production, set SENTRY_DSN in your environment variables.
 * When SENTRY_DSN is not set, all calls are no-ops (safe for development).
 */

let Sentry: typeof import('@sentry/nextjs') | null = null;

/**
 * Lazily initialise Sentry only when a DSN is configured.
 * This avoids importing the heavy SDK in development / test.
 */
async function getSentry() {
  if (Sentry) return Sentry;
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return null;

  try {
    Sentry = await import('@sentry/nextjs');
    Sentry.init({
      dsn,
      environment: process.env.NODE_ENV ?? 'development',
      tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 0,
      // Ignore common non-actionable errors
      ignoreErrors: [
        'ResizeObserver loop limit exceeded',
        'Non-Error promise rejection captured',
      ],
    });
  } catch {
    // @sentry/nextjs not installed — silently skip
    Sentry = null;
  }

  return Sentry;
}

/**
 * Capture an exception and send it to Sentry.
 * Safe to call even when Sentry is not configured.
 */
export async function captureException(
  error: unknown,
  context?: Record<string, unknown>
): Promise<void> {
  const sentry = await getSentry();
  if (!sentry) return;

  sentry.withScope((scope) => {
    if (context) {
      scope.setExtras(context);
    }
    sentry.captureException(error);
  });
}

/**
 * Capture a message and send it to Sentry.
 */
export async function captureMessage(
  message: string,
  level: 'info' | 'warning' | 'error' = 'info',
  context?: Record<string, unknown>
): Promise<void> {
  const sentry = await getSentry();
  if (!sentry) return;

  sentry.withScope((scope) => {
    if (context) {
      scope.setExtras(context);
    }
    sentry.captureMessage(message, level);
  });
}
