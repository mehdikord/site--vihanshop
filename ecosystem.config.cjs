/**
 * PM2 process file — runs the Next.js server as a long-lived service.
 *
 *   npm run build
 *   npx pm2 start ecosystem.config.cjs
 *   npx pm2 save            # keep it across restarts
 */
module.exports = {
  apps: [
    {
      name: "vihanshop",
      script: "node_modules/next/dist/bin/next",
      args: "start",
      instances: 1,
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        // public origin of the site, used for canonical/Open Graph URLs
        NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      },
    },
  ],
};
