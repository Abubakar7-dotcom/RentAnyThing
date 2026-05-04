import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // API-only mode — disable the default Next.js pages
  // (all routes are under /src/app/api)

  // Security headers for all responses
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },

  // CORS is handled per-route in the API handlers.
  // Allowed origins are read from FRONTEND_URL env var.

  // Compress responses
  compress: true,

  // Disable powered-by header
  poweredByHeader: false,

  // Image optimization (for any Next.js Image components)
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },

  // Production source maps (useful for Sentry)
  productionBrowserSourceMaps: false,
};

export default nextConfig;
