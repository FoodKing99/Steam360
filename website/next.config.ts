import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/Steam360',
  assetPrefix: '/Steam360',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;