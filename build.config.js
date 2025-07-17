// Build configuration for Cloudflare Pages
module.exports = {
  // Cloudflare Pages build settings
  build: {
    command: 'npm run build',
    publish: '.next',
    environment: {
      NODE_VERSION: '18.17.0',
      NPM_VERSION: '9.6.7',
    },
  },
  // Environment variables for build
  env: {
    NODE_ENV: 'production',
    NEXT_TELEMETRY_DISABLED: '1',
  },
};
