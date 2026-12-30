import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const SECURITY_HEADERS = [
  {
    key: 'Content-Security-Policy',
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // OpenStreetMap's tile servers need to see which site asks.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  // The workspace root, so that the standalone build finds ops-shared.
  outputFileTracingRoot: fileURLToPath(new URL('../..', import.meta.url)),
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  // Set in Docker, which is not told when files on a Windows or macOS host change.
  watchOptions: { pollIntervalMs: Number(process.env.WATCH_POLL_MS) || undefined },
  headers: async () => [{ source: '/:path*', headers: SECURITY_HEADERS }],
};

export default config;
