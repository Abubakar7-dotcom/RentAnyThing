import { AppError, isAppError } from './errors';

/**
 * Generate correlation ID for request tracing
 */
export function generateCorrelationId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Error response structure
 */
export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    correlationId: string;
    details?: unknown;
  };
}

/**
 * Format error response
 */
export function formatErrorResponse(
  error: unknown,
  correlationId: string
): ErrorResponse {
  if (isAppError(error)) {
    return {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        correlationId,
        details: error.details,
      },
    };
  }

  if (error instanceof Error) {
    return {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: error.message,
        correlationId,
      },
    };
  }

  return {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      correlationId,
    },
  };
}

/**
 * Log level types
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/**
 * Logger utility
 */
export class Logger {
  private static formatLog(level: LogLevel, message: string, data?: unknown): string {
    const timestamp = new Date().toISOString();
    const dataStr = data ? ` | ${JSON.stringify(data)}` : '';
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${dataStr}`;
  }

  static debug(message: string, data?: unknown): void {
    if (process.env.NODE_ENV !== 'production') {
      console.log(this.formatLog('debug', message, data));
    }
  }

  static info(message: string, data?: unknown): void {
    console.log(this.formatLog('info', message, data));
  }

  static warn(message: string, data?: unknown): void {
    console.warn(this.formatLog('warn', message, data));
  }

  static error(message: string, error?: unknown, data?: unknown): void {
    const errorStr = error instanceof Error ? error.stack : String(error);
    console.error(this.formatLog('error', message, { error: errorStr, ...data }));
  }
}

/**
 * Get HTTP status code from error
 */
export function getStatusCode(error: unknown): number {
  if (isAppError(error)) {
    return error.statusCode;
  }

  if (error instanceof Error) {
    return 500;
  }

  return 500;
}

/**
 * Get error message
 */
export function getErrorMessage(error: unknown): string {
  if (isAppError(error)) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred';
}
