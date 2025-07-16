# Kirby Cope's Blog

A modern blog built with Next.js, TypeScript, and Tailwind CSS, featuring dynamic content from Hygraph CMS.

## Features

- **Modern Design**: Clean, responsive design with Twitter/X-style UI components
- **Dynamic Content**: Content management through Hygraph CMS
- **SEO Optimized**: Proper meta tags, OpenGraph images, and structured data
- **Performance**: Optimized for Core Web Vitals with edge runtime support
- **Responsive**: Mobile-first design with smooth animations

## Getting Started

First, install the dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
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

## Environment Variables

Create a `.env.local` file in the root directory and add your Hygraph CMS credentials:

```env
HYGRAPH_ENDPOINT=your_hygraph_endpoint
HYGRAPH_TOKEN=your_hygraph_token
```

## Project Structure

- `/app` - Next.js 13+ app directory with pages and layouts
- `/components` - Reusable React components
- `/services` - API services for data fetching
- `/types` - TypeScript type definitions
- `/utils` - Utility functions and helpers
- `/public` - Static assets including images and icons

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS v4
- **Typography**: JetBrains Mono font
- **CMS**: Hygraph (GraphQL)
- **Deployment**: Optimized for Vercel and Cloudflare Pages

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
