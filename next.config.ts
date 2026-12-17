import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval' " : ''}https://*.clerk.accounts.dev https://*.clerk.com https://clerk.educatmexico.com https://clerk.portal.educatmexico.com https://challenges.cloudflare.com;
  worker-src 'self' blob:;
  style-src 'self' 'unsafe-inline';
  font-src 'self' data:;
  img-src 'self' data: blob: https://img.clerk.com https://images.clerk.dev;
  connect-src 'self' https://*.clerk.accounts.dev https://*.clerk.com https://clerk.educatmexico.com https://clerk.portal.educatmexico.com https://clerk-telemetry.com https://challenges.cloudflare.com;
  frame-src 'self' data: blob: https://drive.google.com https://*.clerk.accounts.dev https://*.clerk.com https://clerk.educatmexico.com https://clerk.portal.educatmexico.com https://challenges.cloudflare.com;
  frame-ancestors 'none';
  form-action 'self';
  object-src 'none';
  base-uri 'self';
`
  .replace(/\s{2,}/g, ' ')
  .trim();

const securityHeaders = [
  { key: 'Content-Security-Policy', value: ContentSecurityPolicy },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
