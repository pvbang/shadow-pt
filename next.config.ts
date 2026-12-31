import type { NextConfig } from 'next';

const isProd = process.env.NODE_ENV === 'production';
// GitHub Pages project site is served from /shadow-pt.
// Override with NEXT_PUBLIC_BASE_PATH='' for a local static test or a user site.
const basePath =
  process.env.NEXT_PUBLIC_BASE_PATH !== undefined
    ? process.env.NEXT_PUBLIC_BASE_PATH
    : isProd
    ? '/shadow-pt'
    : '';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export so the app runs on GitHub Pages (no Node server).
  output: 'export',
  trailingSlash: true,
  basePath,
  images: {
    unoptimized: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  transpilePackages: ['motion'],
  webpack: (config, { dev }) => {
    // HMR is disabled when DISABLE_HMR env var is set (kept for AI Studio compatibility).
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
