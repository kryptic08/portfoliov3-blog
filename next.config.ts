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

  // Remove output: 'standalone' for Cloudflare Pages
  // output: 'standalone', // Remove this line

  // Optimize build for Cloudflare Pages
  experimental: {
    // Enable for better performance
    optimizeCss: true,
    webpackBuildWorker: false,
  },

  // Add trailingSlash for consistent URLs
  trailingSlash: false,

  // Optimize webpack configuration
  webpack: (config, { isServer }) => {
    // Enable better caching for production
    if (process.env.NODE_ENV === 'production') {
      config.cache = {
        type: 'filesystem',
        buildDependencies: {
          config: [__filename],
        },
      };
    } else {
      config.cache = false;
    }
    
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
  
  // Add proper headers for static assets
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
