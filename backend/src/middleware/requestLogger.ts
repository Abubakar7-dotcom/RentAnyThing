import { NextRequest, NextResponse } from 'next/server';
import { Logger } from '@/lib/errorHandler';

/**
 * Request logging middleware
 *
 * Logs method, path, status, duration, and userId for every API request.
 * Designed to be called at the start of route handlers or in Next.js middleware.
 *
 * Usage in a route handler:
 *   const { logRequest } = createRequestLogger(request);
 *   // ... handle request ...
 *   logRequest(response.status);
 */

export interface RequestLogContext {
  correlationId: string;
  startTime: number;
  method: string;
  path: string;
  userId?: string | null;
}

/**
 * Create a request logger context for a given request.
 * Returns a `logRequest` function to call when the response is ready.
 */
export function createRequestLogger(
  request: NextRequest,
  userId?: string | null
): {
  context: RequestLogContext;
  logRequest: (statusCode: number, extra?: Record<string, unknown>) => void;
} {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();
  const method = request.method;
  const path = new URL(request.url).pathname;

  const context: RequestLogContext = {
    correlationId,
    startTime,
    method,
    path,
    userId,
  };

  const logRequest = (statusCode: number, extra?: Record<string, unknown>) => {
    const duration = Date.now() - startTime;
    const logData = {
      correlationId,
      method,
      path,
      statusCode,
      durationMs: duration,
      userId: userId ?? null,
      ...extra,
    };

    if (statusCode >= 500) {
      Logger.error(`${method} ${path} ${statusCode} (${duration}ms)`, undefined, logData);
    } else if (statusCode >= 400) {
      Logger.warn(`${method} ${path} ${statusCode} (${duration}ms)`, logData);
    } else {
      Logger.info(`${method} ${path} ${statusCode} (${duration}ms)`, logData);
    }
  };

  return { context, logRequest };
}

/**
 * Wrap a Next.js route handler with request logging.
 * Automatically logs the request on completion.
 */
export function withRequestLogging(
  handler: (request: NextRequest, context?: unknown) => Promise<NextResponse>,
  getUserId?: (request: NextRequest) => string | null
) {
  return async (request: NextRequest, context?: unknown): Promise<NextResponse> => {
    const userId = getUserId ? getUserId(request) : null;
    const { logRequest } = createRequestLogger(request, userId);

    try {
      const response = await handler(request, context);
      logRequest(response.status);
      return response;
    } catch (error) {
      logRequest(500, { error: error instanceof Error ? error.message : String(error) });
      throw error;
    }
  };
}
