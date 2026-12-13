import type { NextConfig } from 'next';

/**
 * Standalone organizer demo.
 *
 * The production workspace reads its configuration from @nejri/* workspace
 * packages; this copy is trimmed so the organizer UX can be run and reviewed
 * on its own (`npm install && npm run dev`).
 */
const nextConfig: NextConfig = {
  devIndicators: false,
  redirects() {
    return ['/dashboard', '/dahboard'].map((source) => ({
      source,
      destination: '/organisateur#vue=pilotage',
      permanent: true,
    }));
  },
};

export default nextConfig;
