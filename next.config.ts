import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Image optimization
  images: {
    unoptimized: true, // Required for static export
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'us-west-2.graphassets.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'us-west-2.cdn.hygraph.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: 'media.graphassets.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: '**.graphassets.com',
        pathname: '**',
      },
      {
        protocol: 'https',
        hostname: '**.hygraph.com',
        pathname: '**',
      }
    ]
  },

  // Optimize build for Cloudflare Pages
  experimental: {
    // Disable webpack build cache to prevent large cache files
    webpackBuildWorker: false,
  },

  // Optimize webpack configuration
  webpack: (config, { isServer }) => {
    // Disable caching for Cloudflare Pages builds
    config.cache = false;
    
    return config;
  },

  // Move outputFileTracingExcludes to root level
  outputFileTracingExcludes: {
    '*': [
      'node_modules/@swc/core-linux-x64-gnu',
      'node_modules/@swc/core-linux-x64-musl',
      'node_modules/@esbuild/linux-x64',
      'node_modules/@next/swc-*',
      'node_modules/sharp',
      'node_modules/@img/sharp-*',
      'node_modules/lightningcss-*',
      'node_modules/@tailwindcss/oxide-*',
    ],
  },

  // Disable some features to reduce build size
  poweredByHeader: false,
  compress: true,
  
  // Optimize for serverless/edge
  output: 'standalone',
};

export default nextConfig;
