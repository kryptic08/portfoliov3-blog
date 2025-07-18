import NavbarMenu from "@/components/navigation/NavbarMenu";
import Link from "next/link";
import Image from "next/image";
import { getPosts, getCategories } from "@/services/hygraph";
import { BlogPost } from "@/types/blog";
import { getBlogPostUrl } from "@/utils/urls";
import { Metadata } from "next";
import CategoryFilter from "@/components/filters/CategoryFilter";
import SortFilter from "@/components/filters/SortFilter";

// Add Edge Runtime configuration for Cloudflare Pages
export const runtime = "edge";

// Add revalidation for production
export const revalidate = 60; // Revalidate every minute

export const metadata: Metadata = {
  title: "All Blog Posts",
  description:
    "Explore all blog posts covering the latest in technology, programming, web development, and software engineering. Stay updated with cutting-edge tech trends and professional insights.",
  keywords: [
    "tech blog",
    "programming articles",
    "software development",
    "web development",
    "technology news",
    "coding tutorials",
  ],
  openGraph: {
    title: "All Blog Posts",
    description:
      "Explore all blog posts covering the latest in technology, programming, web development, and software engineering.",
    url: "/blog",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Kirby Cope's Tech Blog - All Posts",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "All Blog Posts",
    description:
      "Explore all blog posts covering the latest in technology, programming, web development, and software engineering.",
    images: ["/og-image.png"],
  },
};

interface BlogPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

interface Category {
  name: string;
  slug: string;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const resolvedSearchParams = await searchParams;
  const categoryFilter = resolvedSearchParams.category as string | undefined;
  const sortOrder = resolvedSearchParams.sort as string | undefined;

  // Fetch all posts and categories with better error handling
  let allPosts: BlogPost[] = [];
  let categories: Category[] = [];

  try {
    const [postsResult, categoriesResult] = await Promise.allSettled([
      getPosts(),
      getCategories(),
    ]);

    if (postsResult.status === "fulfilled") {
      allPosts = postsResult.value;
    } else {
      console.error("Failed to fetch posts:", postsResult.reason);
    }

    if (categoriesResult.status === "fulfilled") {
      categories = categoriesResult.value;
    } else {
      console.error("Failed to fetch categories:", categoriesResult.reason);
    }
  } catch (error) {
    console.error("Error fetching data:", error);
  }

  // Filter posts by category if selected
  const filteredPosts = categoryFilter
    ? allPosts.filter((post) =>
        post.category?.some((cat) => cat.slug === categoryFilter)
      )
    : allPosts;

  // Sort posts
  const filteredAndSortedPosts = filteredPosts.sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return sortOrder === "oldest" ? dateA - dateB : dateB - dateA;
  });

  // Extract featured post and remaining posts
  const featuredPost =
    filteredAndSortedPosts.length > 0 ? filteredAndSortedPosts[0] : null;
  const remainingPosts =
    filteredAndSortedPosts.length > 1 ? filteredAndSortedPosts.slice(1) : [];

  return (
    <>
      {/* Fixed navbar at the top */}
      <div className="fixed top-0 left-0 right-0 w-full py-4 px-5 sm:px-10 z-50 bg-gray-950/60 backdrop-blur-md border-b border-gray-800/20 navbar-container">
        <NavbarMenu />
      </div>

      {/* Main content with padding to account for fixed navbar */}
      <div className="min-h-screen p-2 pb-8 sm:pb-10 gap-3 sm:gap-4 sm:p-10 pt-[60px] sm:pt-[50px] font-mono bg-gray-950">
        <div className="container mx-auto px-4 py-12 max-w-7xl">
          {/* Header with title and filters */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-12">
            <h1 className="text-4xl font-bold text-white">Blogs</h1>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <CategoryFilter
                categories={categories}
                selectedCategory={categoryFilter || null}
              />
              <SortFilter
                sortOrder={sortOrder || "recent"}
                selectedCategory={categoryFilter || null}
              />
            </div>
          </div>

          {/* Show loading state if no data */}
          {allPosts.length === 0 ? (
            <div className="text-center py-12 bg-black/[.1] dark:bg-white/[.03] p-6 rounded-xl border border-gray-800/20">
              <p className="text-xl opacity-70">
                {categoryFilter
                  ? `No blog posts found in this category.`
                  : "Loading blog posts..."}
              </p>
              <p className="mt-2">
                {categoryFilter
                  ? "Try selecting a different category or view all posts."
                  : "If this persists, there may be an issue with the content API."}
              </p>
            </div>
          ) : filteredAndSortedPosts.length === 0 ? (
            <div className="text-center py-12 bg-black/[.1] dark:bg-white/[.03] p-6 rounded-xl border border-gray-800/20">
              <p className="text-xl opacity-70">
                No blog posts found in this category.
              </p>
              <p className="mt-2">
                Try selecting a different category or view all posts.
              </p>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Featured Post - Full Width */}
              {featuredPost && (
                <div className="w-full">
                  <Link
                    href={getBlogPostUrl(featuredPost)}
                    id={`post-${featuredPost.slug}`}
                    className="bg-black/[.1] dark:bg-white/[.03] rounded-xl border border-gray-800/20 hover:bg-black/[.15] dark:hover:bg-white/[.05] transition-colors block overflow-hidden relative"
                  >
                    {/* Full Width Image with Gradient Overlay */}
                    <div className="relative h-80 sm:h-96 lg:h-[500px] w-full">
                      {featuredPost.featuredImage && (
                        <Image
                          src={featuredPost.featuredImage.url}
                          alt={featuredPost.title}
                          fill
                          className="object-cover pointer-events-none"
                          priority
                          draggable={false}
                        />
                      )}
                      {/* Enhanced gradient overlay for better mobile readability */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 sm:via-black/70 to-transparent" />

                      {/* Content positioned over the image */}
                      <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 lg:p-10 text-white">
                        <div className="max-w-4xl">
                          <div className="mb-3 sm:mb-4">
                            <span className="inline-block bg-blue-500/20 text-blue-400 px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm font-medium border border-blue-500/30 backdrop-blur-sm">
                              Featured Post
                            </span>
                          </div>

                          <h2 className="text-xl sm:text-3xl lg:text-5xl font-bold mb-3 sm:mb-4 leading-tight break-words">
                            {featuredPost.title}
                          </h2>

                          {featuredPost.excerpt && (
                            <p className="text-gray-200 mb-4 sm:mb-6 text-sm sm:text-lg lg:text-xl leading-relaxed max-w-3xl line-clamp-2 sm:line-clamp-none">
                              {featuredPost.excerpt}
                            </p>
                          )}

                          <div className="flex items-start justify-between gap-4 sm:block">
                            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                              {featuredPost.author?.photo && (
                                <Image
                                  src={featuredPost.author.photo.url}
                                  alt={featuredPost.author.name || "Author"}
                                  width={32}
                                  height={32}
                                  className="sm:w-12 sm:h-12 rounded-full border-2 border-white/20 flex-shrink-0 pointer-events-none"
                                  draggable={false}
                                />
                              )}
                              <div className="min-w-0">
                                <p className="font-medium text-sm sm:text-lg truncate">
                                  {featuredPost.author?.name}
                                </p>
                                <time
                                  dateTime={featuredPost.createdAt}
                                  className="text-gray-300 text-xs sm:text-sm"
                                >
                                  {new Date(
                                    featuredPost.createdAt
                                  ).toLocaleDateString()}
                                </time>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-2 flex-shrink-0 sm:absolute sm:bottom-6 sm:right-6 lg:bottom-10 lg:right-10">
                              {featuredPost.category &&
                                featuredPost.category.length > 0 && (
                                  <div className="flex flex-wrap gap-1 justify-end">
                                    {featuredPost.category
                                      .slice(0, 2)
                                      .map((cat) => (
                                        <span
                                          key={cat.slug}
                                          className="inline-block bg-white/10 text-white px-2 py-1 rounded-full text-xs backdrop-blur-sm border border-white/20"
                                        >
                                          {cat.name}
                                        </span>
                                      ))}
                                  </div>
                                )}

                              <span className="text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium text-xs backdrop-blur-sm bg-white/10 px-2 py-1 rounded-full border border-white/20">
                                Read Article
                                <svg
                                  className="w-3 h-3"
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
                    </div>
                  </Link>
                </div>
              )}

              {/* Remaining Posts Grid - 3 Columns */}
              {remainingPosts.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold mb-8 text-white">
                    More Articles
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {remainingPosts.map((post: BlogPost) => (
                      <Link
                        href={getBlogPostUrl(post)}
                        key={post.slug}
                        id={`post-${post.slug}`}
                        className="bg-black/[.1] dark:bg-white/[.03] rounded-xl border border-gray-800/20 hover:bg-black/[.15] dark:hover:bg-white/[.05] transition-colors block overflow-hidden group"
                      >
                        <div className="flex flex-col h-full">
                          {post.featuredImage && (
                            <div className="relative h-48 overflow-hidden">
                              <Image
                                src={post.featuredImage.url}
                                alt={post.title}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-300 pointer-events-none"
                                draggable={false}
                              />
                            </div>
                          )}

                          <div className="p-5 flex-grow flex flex-col bg-black/20 backdrop-blur-md border-t border-white/10">
                            <h3 className="text-lg font-bold mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors text-white">
                              {post.title}
                            </h3>

                            {post.excerpt && (
                              <p className="text-gray-300 mb-4 text-sm line-clamp-3 leading-relaxed">
                                {post.excerpt}
                              </p>
                            )}

                            {post.category && post.category.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-4">
                                {post.category.slice(0, 2).map((cat) => (
                                  <span
                                    key={cat.slug}
                                    className="inline-block bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full text-xs backdrop-blur-sm border border-blue-400/30"
                                  >
                                    {cat.name}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="mt-auto flex items-center justify-between pt-4 border-t border-white/10">
                              <div className="flex items-center gap-2">
                                {post.author?.photo && (
                                  <Image
                                    src={post.author.photo.url}
                                    alt={post.author.name || "Author"}
                                    width={24}
                                    height={24}
                                    className="rounded-full border border-white/20 pointer-events-none"
                                    draggable={false}
                                  />
                                )}
                                <div className="text-xs text-gray-300">
                                  <p className="font-medium">
                                    {post.author?.name}
                                  </p>
                                  <time dateTime={post.createdAt}>
                                    {new Date(
                                      post.createdAt
                                    ).toLocaleDateString()}
                                  </time>
                                </div>
                              </div>
                              <span className="text-blue-400 text-sm group-hover:underline font-medium">
                                Read →
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
