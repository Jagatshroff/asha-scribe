import type { NextConfig } from 'next';

// Every screen is per-user and rendered after a database session check, so
// there is no shared static shell to prerender. Cache Components stays off:
// with it, the session-derived user is cached in the browser, and a revoked
// session could keep showing cached screens. Without it, reading cookies makes
// each route render at request time.
const securityHeaders = [
  // Nobody may embed the app in a frame (clickjacking).
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'same-origin' },
  // Microphone for voice input from this site only; nothing else.
  { key: 'Permissions-Policy', value: 'microphone=(self), camera=(), geolocation=(), payment=()' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
