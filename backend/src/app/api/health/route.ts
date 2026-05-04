import { NextResponse } from 'next/server';

/**
 * GET /api/health
 * Health check endpoint for uptime monitoring.
 * Returns 200 if the API is running.
 */
export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version ?? '1.0.0',
    },
    { status: 200 }
  );
}
