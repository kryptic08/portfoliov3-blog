import NavbarMenu from "@/components/navigation/NavbarMenu";
import BlogFooter from "@/components/layout/BlogFooter";
import SkyPageBackdrop from "@/components/ui/SkyPageBackdrop";
import Link from "next/link";
import Image from "next/image";
import { getPosts, getCategories } from "@/services/hygraph";
import { BlogPost } from "@/types/blog";
import { getBlogPostUrl } from "@/utils/urls";
import { estimateReadingTime } from "@/lib/utils";
import { Metadata } from "next";
import CategoryFilter from "@/components/filters/CategoryFilter";
import SortFilter from "@/components/filters/SortFilter";
import { ArrowRight, Clock } from "lucide-react";

export const runtime = "edge";
export const revalidate = 60;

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

  const filteredPosts = categoryFilter
    ? allPosts.filter((post) =>
        post.category?.some((cat) => cat.slug === categoryFilter),
      )
    : allPosts;

  const filteredAndSortedPosts = [...filteredPosts].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return sortOrder === "oldest" ? dateA - dateB : dateB - dateA;
  });

  const featuredPost =
    filteredAndSortedPosts.length > 0 ? filteredAndSortedPosts[0] : null;
  const remainingPosts =
    filteredAndSortedPosts.length > 1 ? filteredAndSortedPosts.slice(1) : [];

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)] transition-colors duration-300">
      <SkyPageBackdrop />
      <NavbarMenu />

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-20">
        {/* Header with Title & Existing Dropdown Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)] mb-1.5">
              ALL ARTICLES
            </p>
            <h1 className="font-instrument-serif text-4xl sm:text-5xl lg:text-[60px] font-normal tracking-[-0.015em] leading-[1.03] text-[var(--ink-primary)]">
              Blogs
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5">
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

        {allPosts.length === 0 ? (
          <div className="md3-glass-card text-center py-14 px-6 rounded-[24px]">
            <p className="font-inter-tight text-lg font-semibold text-[var(--ink-primary)]">
              {categoryFilter
                ? "No blog posts found in this category."
                : "No blog posts available right now."}
            </p>
            <p className="mt-2 font-instrument-sans text-sm text-[var(--md-sys-color-on-surface-variant)]">
              {categoryFilter
                ? "Try selecting a different category or view all posts."
                : "If this persists, there may be an issue with the content API."}
            </p>
          </div>
        ) : filteredAndSortedPosts.length === 0 ? (
          <div className="md3-glass-card text-center py-14 px-6 rounded-[24px]">
            <p className="font-inter-tight text-lg font-semibold text-[var(--ink-primary)]">
              No blog posts found in this category.
            </p>
            <p className="mt-2 font-instrument-sans text-sm text-[var(--md-sys-color-on-surface-variant)]">
              Try selecting a different category or view all posts.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Featured Post - Full Width (Preserved Structure, Reskinned) */}
            {featuredPost && (
              <div className="w-full">
                <Link
                  href={getBlogPostUrl(featuredPost)}
                  id={`post-${featuredPost.slug}`}
                  className="md3-glass-card md3-glass-card-hover rounded-[26px] block overflow-hidden relative group"
                >
                  <div className="relative h-80 sm:h-96 lg:h-[480px] w-full bg-[#001427]">
                    {featuredPost.featuredImage && (
                      <Image
                        src={featuredPost.featuredImage.url}
                        alt={featuredPost.title}
                        fill
                        className="object-cover pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.02]"
                        priority
                        draggable={false}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#000D1A]/95 via-[#001427]/65 to-transparent" />

                    <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8 lg:p-10 text-white">
                      <div className="max-w-4xl">
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 bg-white/15 text-white px-3 py-1 rounded-full font-inter-tight text-xs font-semibold border border-white/20 backdrop-blur-md">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C1121F]" />
                            Featured Post
                          </span>
                          <span className="inline-flex items-center gap-1 bg-black/35 text-white/85 px-2.5 py-1 rounded-full font-mono text-[11px] border border-white/15 backdrop-blur-md tabular-nums">
                            <Clock className="w-3 h-3" />
                            {estimateReadingTime(
                              featuredPost.content?.html,
                              featuredPost.excerpt,
                            )}
                          </span>
                        </div>

                        <h2 className="font-instrument-serif text-2xl sm:text-4xl lg:text-5xl font-normal mb-3 leading-[1.08] tracking-[-0.015em] break-words">
                          {featuredPost.title}
                        </h2>

                        {featuredPost.excerpt && (
                          <p className="font-instrument-sans text-white/85 mb-5 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl line-clamp-2 sm:line-clamp-3">
                            {featuredPost.excerpt}
                          </p>
                        )}

                        <div className="flex flex-wrap items-end justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            {featuredPost.author?.photo && (
                              <Image
                                src={featuredPost.author.photo.url}
                                alt={featuredPost.author.name || "Author"}
                                width={38}
                                height={38}
                                className="w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 border-white/25 object-cover shrink-0 pointer-events-none"
                                draggable={false}
                              />
                            )}
                            <div className="min-w-0">
                              <p className="font-inter-tight font-semibold text-sm sm:text-base truncate">
                                {featuredPost.author?.name}
                              </p>
                              <time
                                dateTime={featuredPost.createdAt}
                                className="font-mono text-white/75 text-xs tabular-nums"
                              >
                                {new Date(
                                  featuredPost.createdAt,
                                ).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </time>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {featuredPost.category &&
                              featuredPost.category.length > 0 &&
                              featuredPost.category.slice(0, 2).map((cat) => (
                                <span
                                  key={cat.slug}
                                  className="inline-block bg-white/15 text-white px-3 py-1 rounded-full font-inter-tight text-xs font-medium backdrop-blur-sm border border-white/20"
                                >
                                  {cat.name}
                                </span>
                              ))}

                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#001427] px-4 py-1.5 font-inter-tight text-xs font-semibold shadow-sm">
                              Read Article
                              <ArrowRight className="w-3.5 h-3.5" />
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
                <h2 className="font-instrument-serif text-3xl font-normal tracking-[-0.015em] mb-6 text-[var(--ink-primary)]">
                  More Articles
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {remainingPosts.map((post: BlogPost) => (
                    <Link
                      href={getBlogPostUrl(post)}
                      key={post.slug}
                      id={`post-${post.slug}`}
                      className="md3-glass-card md3-glass-card-hover rounded-[24px] block overflow-hidden group"
                    >
                      <div className="flex flex-col h-full">
                        {post.featuredImage && (
                          <div className="p-3 pb-0">
                            <div className="relative h-48 overflow-hidden rounded-[16px] bg-[var(--md-sys-color-surface-container-high)]">
                              <Image
                                src={post.featuredImage.url}
                                alt={post.title}
                                fill
                                className="object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] pointer-events-none"
                                draggable={false}
                              />
                            </div>
                          </div>
                        )}

                        <div className="p-5 flex-grow flex flex-col">
                          <h3 className="font-inter-tight text-[18px] font-semibold leading-snug tracking-[-0.02em] mb-2 line-clamp-2 text-[var(--ink-primary)] group-hover:text-[var(--md-sys-color-primary)] transition-colors">
                            {post.title}
                          </h3>

                          {post.excerpt && (
                            <p className="font-instrument-sans text-[var(--md-sys-color-on-surface-variant)] mb-4 text-sm line-clamp-3 leading-relaxed">
                              {post.excerpt}
                            </p>
                          )}

                          {post.category && post.category.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-4">
                              {post.category.slice(0, 2).map((cat) => (
                                <span
                                  key={cat.slug}
                                  className="inline-flex h-6 items-center bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] px-2.5 rounded-full font-inter-tight text-[11px] font-semibold"
                                >
                                  {cat.name}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="mt-auto flex items-center justify-between pt-4 border-t border-[#001427]/10 dark:border-white/10">
                            <div className="flex items-center gap-2 min-w-0">
                              {post.author?.photo && (
                                <Image
                                  src={post.author.photo.url}
                                  alt={post.author.name || "Author"}
                                  width={26}
                                  height={26}
                                  className="w-6 h-6 rounded-full object-cover border border-[var(--md-glass-border)] shrink-0 pointer-events-none"
                                  draggable={false}
                                />
                              )}
                              <div className="min-w-0 text-xs text-[var(--ink-muted)]">
                                <p className="font-inter-tight font-medium text-[var(--ink-primary)] truncate">
                                  {post.author?.name}
                                </p>
                                <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
                                  <time dateTime={post.createdAt}>
                                    {new Date(
                                      post.createdAt,
                                    ).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    })}
                                  </time>
                                  <span>•</span>
                                  <span>
                                    {estimateReadingTime(
                                      post.content?.html,
                                      post.excerpt,
                                    )}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 font-inter-tight text-xs font-semibold text-[var(--md-sys-color-primary)] group-hover:underline underline-offset-4">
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
      </main>

      <BlogFooter />
    </div>
  );
}
