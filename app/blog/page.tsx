import NavbarMenu from "@/components/navigation/NavbarMenu";
import Link from "next/link";
import Image from "next/image";
import { getPosts, getCategories } from "@/services/hygraph";
import { BlogPost } from "@/types/blog";
import { getBlogPostUrl } from "@/utils/urls";
import { Metadata } from "next";
import CategoryFilter from "@/components/filters/CategoryFilter";
import SortFilter from "@/components/filters/SortFilter";
import { ChevronDown } from "lucide-react";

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

// Client component for filter dropdowns
function CategoryFilterDropdown({
  categories,
  selectedCategory,
}: {
  categories: Category[];
  selectedCategory: string | null;
}) {
  return (
    <div className="relative group">
      <div className="flex items-center gap-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg px-4 py-2 hover:bg-white/10 transition-all duration-200 shadow-lg cursor-pointer">
        <span className="text-sm font-medium text-white/90">
          {selectedCategory
            ? categories.find((cat) => cat.slug === selectedCategory)?.name ||
              "All Categories"
            : "All Categories"}
        </span>
        <ChevronDown
          size={16}
          className="transition-transform text-white/70 group-hover:rotate-180"
        />
      </div>

      <div className="absolute top-full left-0 mt-2 w-48 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl z-50 max-h-60 overflow-y-auto opacity-0 group-hover:opacity-100 transition-all duration-200">
        <Link
          href="/blog"
          className={`block w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm ${
            !selectedCategory ? "text-blue-400 bg-white/5" : "text-white/90"
          }`}
        >
          All Categories
        </Link>

        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/blog?category=${category.slug}`}
            className={`block w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm ${
              selectedCategory === category.slug
                ? "text-blue-400 bg-white/5"
                : "text-white/90"
            }`}
          >
            {category.name}
          </Link>
        ))}
      </div>
    </div>
  );
}

function SortFilterDropdown({
  sortOrder,
  selectedCategory,
}: {
  sortOrder: string;
  selectedCategory: string | null;
}) {
  const baseUrl = selectedCategory
    ? `/blog?category=${selectedCategory}`
    : "/blog";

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
          href={`${baseUrl}${selectedCategory ? "&" : "?"}sort=oldest`}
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

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const resolvedSearchParams = await searchParams;
  const categoryFilter = resolvedSearchParams.category as string | undefined;
  const sortOrder = resolvedSearchParams.sort as string | undefined;

  // Fetch all posts and categories with better error handling
  let allPosts: BlogPost[] = [];
  let categories: any[] = [];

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
            <h1 className="text-4xl font-bold">Blogs</h1>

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
                    <div className="relative h-96 lg:h-[500px] w-full">
                      {featuredPost.featuredImage && (
                        <Image
                          src={featuredPost.featuredImage.url}
                          alt={featuredPost.title}
                          fill
                          className="object-cover"
                          priority
                        />
                      )}
                      {/* Gradient overlay from transparent to black */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />

                      {/* Content positioned over the image */}
                      <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-10 text-white">
                        <div className="max-w-4xl">
                          <div className="mb-4">
                            <span className="inline-block bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-sm font-medium border border-blue-500/30 backdrop-blur-sm">
                              Featured Post
                            </span>
                          </div>

                          <h2 className="text-3xl lg:text-5xl font-bold mb-4 leading-tight">
                            {featuredPost.title}
                          </h2>

                          {featuredPost.excerpt && (
                            <p className="text-gray-200 mb-6 text-lg lg:text-xl leading-relaxed max-w-3xl">
                              {featuredPost.excerpt}
                            </p>
                          )}

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {featuredPost.author?.photo && (
                                <Image
                                  src={featuredPost.author.photo.url}
                                  alt={featuredPost.author.name || "Author"}
                                  width={48}
                                  height={48}
                                  className="rounded-full border-2 border-white/20"
                                />
                              )}
                              <div>
                                <p className="font-medium text-lg">
                                  {featuredPost.author?.name}
                                </p>
                                <time
                                  dateTime={featuredPost.createdAt}
                                  className="text-gray-300 text-sm"
                                >
                                  {new Date(
                                    featuredPost.createdAt
                                  ).toLocaleDateString()}
                                </time>
                              </div>
                            </div>
                          </div>

                          {featuredPost.category &&
                            featuredPost.category.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-6">
                                {featuredPost.category.map((cat) => (
                                  <span
                                    key={cat.slug}
                                    className="inline-block bg-white/10 text-white px-3 py-1 rounded-full text-sm backdrop-blur-sm border border-white/20"
                                  >
                                    {cat.name}
                                  </span>
                                ))}
                              </div>
                            )}

                          <div className="flex flex-wrap gap-2 mt-6">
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
                </div>
              )}

              {/* Remaining Posts Grid - 3 Columns */}
              {remainingPosts.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold mb-8">More Articles</h2>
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
                                className="object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                          )}

                          <div className="p-5 flex-grow flex flex-col">
                            <h3 className="text-lg font-bold mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
                              {post.title}
                            </h3>

                            {post.excerpt && (
                              <p className="text-gray-400 mb-4 text-sm line-clamp-3 leading-relaxed">
                                {post.excerpt}
                              </p>
                            )}

                            {post.category && post.category.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-4">
                                {post.category.slice(0, 2).map((cat) => (
                                  <span
                                    key={cat.slug}
                                    className="inline-block bg-blue-500/10 text-blue-400 px-2 py-1 rounded-full text-xs"
                                  >
                                    {cat.name}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-800/20">
                              <div className="flex items-center gap-2">
                                {post.author?.photo && (
                                  <Image
                                    src={post.author.photo.url}
                                    alt={post.author.name || "Author"}
                                    width={24}
                                    height={24}
                                    className="rounded-full"
                                  />
                                )}
                                <div className="text-xs text-gray-400">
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
                              <span className="text-blue-500 text-sm group-hover:underline">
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
