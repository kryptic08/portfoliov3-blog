import Link from "next/link";
import Image from "next/image";
import { getPostsByCategory } from "@/services/hygraph";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import BlogFooter from "@/components/layout/BlogFooter";
import SkyPageBackdrop from "@/components/ui/SkyPageBackdrop";
import { ArrowLeft } from "lucide-react";
import { getCategoryPostUrl } from "@/utils/urls";
import { estimateReadingTime } from "@/lib/utils";
import { Metadata } from "next";
import CategorySortFilter from "@/components/categories/CategorySortFilter";
import CategoryBookStack from "@/components/categories/CategoryBookStack";
import { BlogPost } from "@/types/blog";

export const runtime = "edge";
export const revalidate = 60;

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

  const categoryName =
    posts[0]?.category?.find((cat) => cat.slug === slug)?.name || slug;

  return {
    title: `${categoryName} | Blog Posts & Articles`,
    description: `Explore ${posts.length} posts in the ${categoryName} category. Discover articles about ${categoryName.toLowerCase()} and related topics.`,
    keywords: [
      categoryName,
      "blog posts",
      "articles",
      "technology",
      "programming",
    ],
    openGraph: {
      title: `${categoryName} | Blog Posts & Articles`,
      description: `Explore ${posts.length} posts in the ${categoryName} category. Discover articles about ${categoryName.toLowerCase()} and related topics.`,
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

  let posts: BlogPost[] = [];

  try {
    posts = await getPostsByCategory(slug);
  } catch (error) {
    console.error(`Error fetching posts for category ${slug}:`, error);
    posts = [];
  }

  if (posts.length === 0) {
    return (
      <div className="relative min-h-screen flex flex-col bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)] transition-colors duration-300">
        <SkyPageBackdrop />
        <NavbarMenu />

        <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-20">
          <div className="mb-6">
            <Link
              href="/categories"
              className="md3-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-4 font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
              <span>Back to Categories</span>
            </Link>
          </div>
          <h1 className="font-instrument-serif text-4xl sm:text-5xl font-normal mb-8 text-center text-[var(--ink-primary)]">
            Category: {slug}
          </h1>
          <div className="md3-glass-card text-center py-14 px-6 rounded-[24px]">
            <p className="font-instrument-sans text-base text-[var(--md-sys-color-on-surface-variant)]">
              No posts found in this category.
            </p>
          </div>
        </main>

        <BlogFooter />
      </div>
    );
  }

  const categoryName =
    posts[0]?.category?.find((cat) => cat.slug === slug)?.name || "Category";

  const sortedPosts = [...posts].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return sortOrder === "oldest" ? dateA - dateB : dateB - dateA;
  });

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)] transition-colors duration-300">
      <SkyPageBackdrop />
      <NavbarMenu />

      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-20">
        <div className="mb-8 space-y-4">
          <Link
            href="/categories"
            className="md3-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-4 font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
            <span>Back to Categories</span>
          </Link>

          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)] mb-1">
                CATEGORY ARCHIVE • {sortedPosts.length}{" "}
                {sortedPosts.length === 1 ? "POST" : "POSTS"}
              </p>
              <h1 className="font-instrument-serif text-4xl sm:text-5xl font-normal tracking-[-0.015em] leading-[1.04] text-[var(--ink-primary)]">
                {categoryName} Posts
              </h1>
            </div>

            <CategorySortFilter
              sortOrder={sortOrder || "recent"}
              categorySlug={slug}
            />
          </div>
        </div>

        {/* Mobile: Stacked Cards (Preserved Structure, Reskinned) */}
        <div className="block sm:hidden space-y-4">
          {sortedPosts.map((post) => {
            const readingTime = estimateReadingTime(
              post.content?.html,
              post.excerpt,
            );
            return (
              <Link
                href={getCategoryPostUrl(slug, post.slug)}
                key={post.id}
                className="md3-glass-card md3-glass-card-hover rounded-[22px] block overflow-hidden group"
              >
                <div className="flex flex-col h-full">
                  {post.featuredImage && (
                    <div className="p-3 pb-0">
                      <div className="relative h-48 overflow-hidden rounded-[14px] bg-[var(--md-sys-color-surface-container-high)]">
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
                    <h2 className="font-instrument-serif text-2xl font-normal mb-2 line-clamp-2 group-hover:text-[var(--md-sys-color-primary)] transition-colors text-[var(--ink-primary)]">
                      {post.title}
                    </h2>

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
                            className={`inline-flex h-6 items-center px-2.5 rounded-full font-inter-tight text-[11px] font-semibold ${
                              cat.slug === slug
                                ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]"
                                : "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"
                            }`}
                          >
                            {cat.name}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-[#001427]/10 dark:border-white/10">
                      <div className="flex items-center gap-2">
                        {post.author?.photo && (
                          <Image
                            src={post.author.photo.url}
                            alt={post.author.name || "Author"}
                            width={24}
                            height={24}
                            className="w-6 h-6 rounded-full object-cover border border-[var(--md-glass-border)] pointer-events-none"
                            draggable={false}
                          />
                        )}
                        <div className="text-xs text-[var(--ink-muted)]">
                          <p className="font-inter-tight font-medium text-[var(--ink-primary)]">
                            {post.author?.name}
                          </p>
                          <div className="flex items-center gap-1.5 font-mono text-[10px] tabular-nums">
                            <time dateTime={post.createdAt}>
                              {new Date(post.createdAt).toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                },
                              )}
                            </time>
                            <span>•</span>
                            <span>{readingTime}</span>
                          </div>
                        </div>
                      </div>
                      <span className="font-inter-tight text-xs font-semibold text-[var(--md-sys-color-primary)]">
                        Read →
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Desktop: Scroll-Safe Constant-Height Vertical Book Stack */}
        <div className="hidden sm:block">
          <CategoryBookStack posts={sortedPosts} categorySlug={slug} />
        </div>
      </main>

      <BlogFooter />
    </div>
  );
}
