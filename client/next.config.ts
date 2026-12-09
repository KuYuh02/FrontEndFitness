import type { NextConfig } from 'next';

// Static export: `npm run build` writes plain HTML/CSS/JS to ./out, which any static host can serve.
// NEXT_PUBLIC_BASE_PATH is only needed when hosting under a sub-path (e.g. GitHub Pages project sites).
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: { unoptimized: true },
};

export default nextConfig;
