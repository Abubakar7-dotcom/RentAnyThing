/**
 * Sentry error tracking integration for the frontend.
 *
 * Initialised once at app startup (see main.tsx).
 * When VITE_SENTRY_DSN is not set, all calls are no-ops.
 */

let initialized = false;

export function initSentry(): void {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn || initialized) return;

  // Dynamically import to avoid bundling Sentry when DSN is not set
  import('@sentry/react')
    .then(({ init, browserTracingIntegration }) => {
      init({
        dsn,
        environment: import.meta.env.VITE_ENV ?? 'development',
        integrations: [browserTracingIntegration()],
        tracesSampleRate: import.meta.env.PROD ? 0.1 : 0,
        // Don't send errors in development
        enabled: import.meta.env.PROD,
      });
      initialized = true;
    })
    .catch(() => {
      // @sentry/react not installed — silently skip
    });
}

export async function captureException(
  error: unknown,
  context?: Record<string, unknown>
): Promise<void> {
  if (!import.meta.env.VITE_SENTRY_DSN) return;

  try {
    const { captureException: sentryCaptureException, withScope } = await import('@sentry/react');
    withScope((scope) => {
      if (context) scope.setExtras(context);
      sentryCaptureException(error);
    });
  } catch {
    // Sentry not available
  }
}
