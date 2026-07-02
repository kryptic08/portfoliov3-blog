# Cloudflare Pages + Next.js + Hygraph Reference

## Overview

- Purpose: Serve Hygraph CMS content with a Next.js App Router site hosted on Cloudflare Pages.
- Core Behavior: Edge runtime rendering with 60-second incremental revalidation, GraphQL data fetching, global caching on Cloudflare.
- Replication Goal: Reproduce this setup to obtain automatic content refreshes (0-60 second delay) and fast edge-delivered responses.

## Stack Summary

- Framework: Next.js 15 App Router using Server Components.
- Runtime: `export const runtime = "edge"` declared on every route that fetches CMS data.
- CMS: Hygraph, accessed through the CDN endpoint at `us-west-2.cdn.hygraph.com`.
- Deployment Target: Cloudflare Pages configured via `wrangler.toml` plus the Pages dashboard.
- Languages & Libraries: TypeScript, `graphql-request`, React 19 RC, Tailwind CSS 4, date-fns, markdown-it.

## Deployment & Build Settings

- Package scripts (`package.json`):
  - `dev`: `next dev`
  - `build`: `next build`
  - `start`: `next start`
  - `build:cloudflare`: `next build && next export` (not used for the Pages deployment)
- Wrangler configuration (`wrangler.toml`):
  - `pages_build_output_dir = ".next"`
  - `[build] command = "npm run build"`
  - `compatibility_date = "2024-01-01"` for default and environments
  - Production environment sets `NODE_ENV=production`, disables telemetry, and raises the file size limit to 25 MB
  - Extensive `exclude` patterns drop cache folders and unneeded build artifacts from the uploaded bundle
- Cloudflare Pages dashboard must mirror the same build command (`npm run build`) and output directory (`.next`).

## Next.js Configuration Highlights (`next.config.ts`)

- Leaves `output` unset so Cloudflare can own the runtime bundle.
- `images.unoptimized = true` lets Cloudflare serve Hygraph-hosted images without the Next.js image optimizer.
- `experimental.optimizeCss = true` and `webpackBuildWorker = false` improve Cloudflare compatibility.
- `outputFileTracingExcludes` removes platform-specific binaries to shrink the deployment payload.
- Global security headers (`X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`) applied through the `headers()` config.

## Runtime Behavior & ISR

- Every content-driven route exports `runtime = "edge"` to opt into the Edge Runtime.
- Blog index, category index, and individual post routes also export `revalidate = 60` for time-based ISR.
- Home page (`app/page.tsx`) runs on the edge runtime and relies on the default cache behavior.
- ISR pattern: serve cached HTML instantly, refresh in the background once the 60-second timer expires.

## Hygraph Data Layer

- Client (`services/hygraph-client.ts`):
  - Instantiates `GraphQLClient` at module scope.
  - Resolves the endpoint from `NEXT_PUBLIC_HYGRAPH_ENDPOINT`, `HYGRAPH_API_ENDPOINT`, or a baked fallback URL.
  - Adds a bearer `Authorization` header when `HYGRAPH_AUTH_TOKEN` is present.
  - Uses `errorPolicy: 'all'` to tolerate partial failures.
- Query helpers (`services/hygraph.ts`):
  - `getPosts`, `getPostBySlug`, `getCategories`, `getPostsByCategory`, and `getCategoriesWithPostCount` encapsulate the GraphQL queries.
  - Functions log successes/failures and, in production, return empty arrays or null instead of throwing to keep edge responses alive.

## Environment Variables

- `.env.local` documents the required values for local development:
  - `NEXT_PUBLIC_HYGRAPH_ENDPOINT`
  - `HYGRAPH_API_ENDPOINT`
  - `HYGRAPH_AUTH_TOKEN` (optional for public-only reads)
  - `NODE_ENV`
- Cloudflare Pages should define the same environment variables for production, plus any secrets such as a future `REVALIDATION_SECRET`.

## Request Lifecycle

1. Visitor requests a page (for example, `/blogs/{category}/{post}`).
2. Cloudflare serves the cached HTML if it is fresher than 60 seconds.
3. When the cache is stale, Next.js re-runs the route handler in the edge runtime.
4. The handler calls the relevant Hygraph helper, which issues a GraphQL request through the shared client.
5. Hygraph returns the latest data; the page renders server-side on the edge.
6. Cloudflare swaps in the regenerated response while delivering the fresh content to the visitor.

## Content Update Timeline

- `t = 0`: Content is published or edited in Hygraph; the CDN reflects it immediately.
- `t = 0–60s`: Existing cached HTML continues to serve (stale-while-revalidate behavior).
- `t ≥ 60s`: The next visitor triggers ISR; the edge runtime refetches from Hygraph and refreshes the cache.
- Afterwards: All visitors see the updated material until the following revalidation window.

## Replication Checklist

1. Model and publish blog content in Hygraph (posts, categories, authors).
2. Populate the Next.js project with the client and query helpers from `services/hygraph-client.ts` and `services/hygraph.ts`.
3. Ensure every content route exports `runtime = "edge"` and, when needed, `revalidate = 60`.
4. Apply the `next.config.ts` adjustments (unoptimized images, experimental settings, tracing excludes, security headers).
5. Set environment variables locally and in Cloudflare Pages.
6. Deploy through Cloudflare Pages using `npm run build` and `.next` as the output directory, keeping `wrangler.toml` in sync.
7. Verify ISR timing by publishing a Hygraph entry and observing the 0–60 second refresh window.

## Optional Enhancements

- Add an API route (`app/api/revalidate/route.ts`) that calls `revalidatePath` so Hygraph webhooks can trigger instant cache busts.
- Instrument logging around revalidation cycles to monitor edge behavior.
- Centralize the ISR interval by exporting a `REVALIDATE_TIME` constant and reusing it across routes and service helpers.

## Key Takeaways

- Hygraph is the source of truth; Next.js fetches via `graphql-request` during server rendering on the edge.
- Cloudflare Pages serves cached HTML worldwide and refreshes it automatically every 60 seconds.
- Matching the runtime flags, build settings, and environment variables is essential to reproducing the existing behavior exactly.
