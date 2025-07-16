import Link from "next/link";
import Image from "next/image";
import { getPostsByCategory } from "@/services/hygraph";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { getCategoryPostUrl } from "@/utils/urls";
import { Metadata } from "next";

// Add Edge Runtime configuration for Cloudflare Pages
export const runtime = "edge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const posts = await getPostsByCategory(slug);

  if (posts.length === 0) {
    return {
      title: `Category: ${slug} | Blog Posts`,
      description: `No posts found for category ${slug}`,
      openGraph: {
        title: `Category: ${slug} | Blog Posts`,
        description: `No posts found for category ${slug}`,
        url: `/categories/${slug}`,
        images: ["/og-image.png"],
      },
    };
  }

  // Find the category name from the first post that has this category
  const categoryName =
    posts[0]?.category?.find((cat) => cat.slug === slug)?.name || slug;

  return {
    title: `${categoryName} | Blog Posts & Articles`,
    description: `Explore ${
      posts.length
    } posts in the ${categoryName} category. Discover articles about ${categoryName.toLowerCase()} and related topics.`,
    keywords: [
      categoryName,
      "blog posts",
      "articles",
      "technology",
      "programming",
    ],
    openGraph: {
      title: `${categoryName} | Blog Posts & Articles`,
      description: `Explore ${
        posts.length
      } posts in the ${categoryName} category. Discover articles about ${categoryName.toLowerCase()} and related topics.`,
      url: `/categories/${slug}`,
      type: "website",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: `${categoryName} - Kirby Cope's Blog`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${categoryName} | Blog Posts & Articles`,
      description: `Explore ${posts.length} posts in the ${categoryName} category.`,
      images: ["/og-image.png"],
    },
  };
}

// Remove generateStaticParams to make it fully dynamic
// export async function generateStaticParams() {
//   const categories = await getCategories();
//   return categories.map((category) => ({
//     slug: category.slug,
//   }));
// }

function SortFilter({
  sortOrder,
  categorySlug,
}: {
  sortOrder: string;
  categorySlug: string;
}) {
  const baseUrl = `/categories/${categorySlug}`;

  return (
    <div className="relative group">
      <div className="flex items-center gap-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg px-4 py-2 hover:bg-white/10 transition-all duration-200 shadow-lg cursor-pointer">
        <span className="text-sm font-medium text-white/90">
          {sortOrder === "oldest" ? "Oldest" : "Recent"}
        </span>
        <ChevronDown
          size={16}
          className="transition-transform text-white/70 group-hover:rotate-180"
        />
      </div>

      <div className="absolute top-full left-0 mt-2 w-32 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl z-50 opacity-0 group-hover:opacity-100 transition-all duration-200">
        <Link
          href={baseUrl}
          className={`block w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm ${
            sortOrder !== "oldest"
              ? "text-blue-400 bg-white/5"
              : "text-white/90"
          }`}
        >
          Recent
        </Link>
        <Link
          href={`${baseUrl}?sort=oldest`}
          className={`block w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm ${
            sortOrder === "oldest"
              ? "text-blue-400 bg-white/5"
              : "text-white/90"
          }`}
        >
          Oldest
        </Link>
      </div>
    </div>
  );
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const sortOrder = resolvedSearchParams.sort as string | undefined;

  const posts = await getPostsByCategory(slug);

  if (posts.length === 0) {
    return (
      <>
        {/* Fixed navbar at the top */}
        <div className="fixed top-0 left-0 right-0 w-full py-4 px-5 sm:px-10 z-50 bg-gray-950/60 backdrop-blur-md border-b border-gray-800/20 navbar-container">
          <NavbarMenu />
        </div>

        <div className="min-h-screen p-4 pb-16 sm:pb-20 gap-6 sm:gap-8 sm:p-20 pt-[90px] sm:pt-[120px] font-mono bg-gray-950">
          <div className="container mx-auto max-w-3xl">
            <div className="mb-8">
              <Link
                href="/categories"
                className="text-blue-500 hover:underline flex items-center gap-2"
              >
                <ArrowLeft size={16} />
                Back to Categories
              </Link>
            </div>
            <h1 className="text-3xl font-bold mb-8 text-center">
              Category: {slug}
            </h1>
            <div className="text-center py-12 bg-black/[.1] dark:bg-white/[.03] p-6 rounded-xl border border-gray-800/20">
              <p className="text-xl opacity-70">
                No posts found in this category.
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Find the category name from the first post that has this category
  const categoryName =
    posts[0]?.category?.find((cat) => cat.slug === slug)?.name || "Category";

  // Sort posts
  const sortedPosts = posts.sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return sortOrder === "oldest" ? dateA - dateB : dateB - dateA;
  });

  return (
    <>
      {/* Fixed navbar at the top */}
      <div className="fixed top-0 left-0 right-0 w-full py-4 px-5 sm:px-10 z-50 bg-gray-950/60 backdrop-blur-md border-b border-gray-800/20 navbar-container">
        <NavbarMenu />
      </div>

      {/* Main content with padding to account for fixed navbar */}
      <div className="min-h-screen font-mono bg-gray-950 pt-[90px] sm:pt-[120px]">
        <div className="px-4 sm:px-8 mb-6">
          <div className="mb-4">
            <Link
              href="/categories"
              className="text-blue-500 hover:underline flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              Back to Categories
            </Link>
          </div>

          {/* Header with title and filter */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h1 className="text-2xl sm:text-4xl font-bold text-center sm:text-left">
              {categoryName} Posts
            </h1>

            {/* Sort Filter */}
            <SortFilter sortOrder={sortOrder || "recent"} categorySlug={slug} />
          </div>
        </div>

        {/* Mobile: Improved card layout */}
        <div className="block sm:hidden px-4 space-y-4 pb-8">
          {sortedPosts.map((post) => (
            <Link
              href={getCategoryPostUrl(slug, post.slug)}
              key={post.id}
              className="bg-black/[.1] dark:bg-white/[.03] rounded-xl border border-gray-800/20 hover:bg-black/[.15] dark:hover:bg-white/[.05] transition-colors block overflow-hidden"
            >
              {/* Featured Image */}
              {post.featuredImage && (
                <div className="relative h-48 w-full">
                  <Image
                    src={post.featuredImage.url}
                    alt={post.title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                </div>
              )}

              {/* Content */}
              <div className="p-4">
                <h2 className="text-lg font-bold mb-3 line-clamp-2 leading-tight">
                  {post.title}
                </h2>

                {post.excerpt && (
                  <p className="text-gray-400 mb-4 text-sm line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                )}

                {/* Author and Date */}
                <div className="flex items-center gap-3 mb-3">
                  {post.author?.photo && (
                    <Image
                      src={post.author.photo.url}
                      alt={post.author.name || "Author"}
                      width={32}
                      height={32}
                      className="rounded-full border-2 border-gray-800/20"
                    />
                  )}
                  <div>
                    <p className="font-medium text-sm">{post.author?.name}</p>
                    <time
                      dateTime={post.createdAt}
                      className="text-gray-400 text-xs"
                    >
                      {new Date(post.createdAt).toLocaleDateString()}
                    </time>
                  </div>
                </div>

                {/* Categories */}
                {post.category && post.category.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {post.category.slice(0, 3).map((cat) => (
                      <span
                        key={cat.slug}
                        className={`inline-block px-2 py-1 rounded-full text-xs backdrop-blur-sm border ${
                          cat.slug === slug
                            ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                            : "bg-white/10 text-white border-white/20"
                        }`}
                      >
                        {cat.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Read Article Button */}
                <div className="flex justify-end">
                  <span className="text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium text-sm backdrop-blur-sm bg-white/10 px-3 py-1 rounded-full border border-white/20">
                    Read Article
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Desktop: Thicker Vertical Book Stack Layout */}
        <div className="hidden sm:block">
          <div className="max-w-4xl mx-auto px-4 sm:px-8">
            <div className="space-y-0">
              {sortedPosts.map((post) => (
                <Link
                  href={getCategoryPostUrl(slug, post.slug)}
                  key={post.id}
                  className="group relative bg-black/[.1] dark:bg-white/[.03] border-b border-gray-800/20 hover:bg-black/[.15] dark:hover:bg-white/[.05] transition-all duration-300 ease-in-out
                             w-full h-28 hover:h-96 block
                             overflow-hidden cursor-pointer first:rounded-t-lg last:rounded-b-lg flex-shrink-0"
                >
                  {/* Book spine view (default state) - thicker horizontal layout */}
                  <div className="absolute inset-0 group-hover:opacity-0 transition-opacity duration-300">
                    {/* Background image for spine */}
                    {post.featuredImage && (
                      <div className="absolute inset-0 opacity-40">
                        <Image
                          src={post.featuredImage.url}
                          alt={post.title}
                          fill
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/20 to-black/50"></div>
                      </div>
                    )}

                    {/* Horizontal title for spine */}
                    <div className="absolute inset-0 flex items-center justify-between p-6">
                      <div className="flex-1 mr-4">
                        <h2 className="text-white font-bold text-xl text-left break-words hyphens-auto leading-tight drop-shadow-lg mb-2">
                          {post.title}
                        </h2>

                        {/* Author and Date on spine */}
                        <div className="flex items-center gap-2 text-white/80">
                          {post.author?.photo && (
                            <Image
                              src={post.author.photo.url}
                              alt={post.author.name || "Author"}
                              width={16}
                              height={16}
                              className="rounded-full"
                            />
                          )}
                          <div className="text-xs">
                            <p className="font-medium leading-none">
                              {post.author?.name}
                            </p>
                            <time
                              dateTime={post.createdAt}
                              className="text-white/60 text-[10px] leading-none"
                            >
                              {new Date(post.createdAt).toLocaleDateString()}
                            </time>
                          </div>
                        </div>
                      </div>

                      {/* Category indicator at right */}
                      <div className="flex-shrink-0">
                        <div className="w-4 h-4 bg-blue-500 rounded-full opacity-70"></div>
                      </div>
                    </div>
                  </div>

                  {/* Expanded content (hover state) - Featured post style */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden">
                    {/* Full background image */}
                    {post.featuredImage && (
                      <div className="absolute inset-0">
                        <Image
                          src={post.featuredImage.url}
                          alt={post.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}

                    {/* Lighter gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                    {/* Content positioned over the image */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <div className="max-w-full">
                        {/* Title */}
                        <h2 className="text-2xl font-bold mb-3 leading-tight line-clamp-2">
                          {post.title}
                        </h2>

                        {/* Excerpt */}
                        {post.excerpt && (
                          <p className="text-gray-200 mb-4 text-sm leading-relaxed line-clamp-2">
                            {post.excerpt}
                          </p>
                        )}

                        {/* Author and Date */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            {post.author?.photo && (
                              <Image
                                src={post.author.photo.url}
                                alt={post.author.name || "Author"}
                                width={32}
                                height={32}
                                className="rounded-full border-2 border-white/20"
                              />
                            )}
                            <div>
                              <p className="font-medium text-sm">
                                {post.author?.name}
                              </p>
                              <time
                                dateTime={post.createdAt}
                                className="text-gray-300 text-xs"
                              >
                                {new Date(post.createdAt).toLocaleDateString()}
                              </time>
                            </div>
                          </div>
                        </div>

                        {/* Categories */}
                        {post.category && post.category.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-4">
                            {post.category.slice(0, 3).map((cat) => (
                              <span
                                key={cat.slug}
                                className={`inline-block px-2 py-1 rounded-full text-xs backdrop-blur-sm border ${
                                  cat.slug === slug
                                    ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                                    : "bg-white/10 text-white border-white/20"
                                }`}
                              >
                                {cat.name}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Read Article Button */}
                        <div className="flex justify-end">
                          <span className="text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium text-sm backdrop-blur-sm bg-white/10 px-3 py-1 rounded-full border border-white/20">
                            Read Article
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5l7 7-7 7"
                              />
                            </svg>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
