# Kirby Cope's Blog

A modern blog built with Next.js, TypeScript, and Tailwind CSS, featuring dynamic content from Hygraph CMS.

## Features

- **Modern Design**: Clean, responsive design with Twitter/X-style UI components
- **Dynamic Content**: Content management through Hygraph CMS
- **SEO Optimized**: Proper meta tags, OpenGraph images, and structured data
- **Performance**: Optimized for Core Web Vitals with edge runtime support
- **Responsive**: Mobile-first design with smooth animations

## Getting Started

### Development

First, install the dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

Copy the environment variables template:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Hygraph CMS credentials:

```env
NEXT_PUBLIC_HYGRAPH_ENDPOINT=your_hygraph_endpoint
HYGRAPH_API_ENDPOINT=your_hygraph_endpoint
HYGRAPH_AUTH_TOKEN=your_hygraph_token
```

Then, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Production Build

For production deployment:

```bash
npm run build
npm run start
```

For Cloudflare Pages deployment:

```bash
npm run build:cloudflare
```

## Environment Variables

Create a `.env.local` file in the root directory and add your Hygraph CMS credentials:

```env
NEXT_PUBLIC_HYGRAPH_ENDPOINT=your_hygraph_endpoint
HYGRAPH_API_ENDPOINT=your_hygraph_endpoint
HYGRAPH_AUTH_TOKEN=your_hygraph_token
```

### Required Environment Variables

- `NEXT_PUBLIC_HYGRAPH_ENDPOINT`: Your Hygraph GraphQL endpoint
- `HYGRAPH_API_ENDPOINT`: Alternative name for the endpoint
- `HYGRAPH_AUTH_TOKEN`: Your Hygraph authentication token (if required)

## Deployment

### Cloudflare Pages

1. Connect your repository to Cloudflare Pages
2. Set the build command to: `npm run build`
3. Set the output directory to: `.next`
4. Add your environment variables in the Cloudflare Pages dashboard

### Vercel

1. Connect your repository to Vercel
2. Add your environment variables in the Vercel dashboard
3. Deploy automatically on push

## Project Structure

- `/app` - Next.js 13+ app directory with pages and layouts
- `/components` - Reusable React components
- `/services` - API services for data fetching
- `/types` - TypeScript type definitions
- `/utils` - Utility functions and helpers
- `/public` - Static assets including images and icons

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Runtime**: Edge Runtime for optimal performance
- **Styling**: Tailwind CSS v4
- **Typography**: JetBrains Mono font
- **CMS**: Hygraph (GraphQL)
- **Deployment**: Optimized for Vercel and Cloudflare Pages

## Troubleshooting

### Build Issues

If you encounter build issues:

1. Check that all environment variables are properly set
2. Verify your Hygraph endpoint is accessible
3. Clear Next.js cache: `rm -rf .next`
4. Reinstall dependencies: `rm -rf node_modules package-lock.json && npm install`

### Production vs Development Differences

If production doesn't match localhost:

1. Ensure environment variables are set in production
2. Check that the Hygraph endpoint is accessible from your deployment platform
3. Verify that the build process completes successfully
4. Check deployment logs for any errors

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
