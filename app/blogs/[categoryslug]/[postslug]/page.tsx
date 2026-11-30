import { getPostBySlug } from "@/services/hygraph";
import { notFound } from "next/navigation";
import BlogPost from "@/components/blog/BlogPost";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import BlogFooter from "@/components/layout/BlogFooter";
import SkyPageBackdrop from "@/components/ui/SkyPageBackdrop";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Metadata } from "next";

export const runtime = "edge";
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoryslug: string; postslug: string }>;
}): Promise<Metadata> {
  const { categoryslug, postslug } = await params;
  const post = await getPostBySlug(postslug);

  if (!post) {
    return {
      title: "Post Not Found",
      description: "The requested blog post could not be found.",
      openGraph: {
        title: "Post Not Found",
        description: "The requested blog post could not be found.",
        images: ["/og-image.png"],
      },
    };
  }

  const excerpt =
    post.excerpt || `Read ${post.title} on Kirby Cope's tech blog`;
  const authorName = post.author?.name || "Kirby Cope";
  const ogImageUrl = post.featuredImage?.url || "/og-image.png";
  const postUrl = `/blogs/${categoryslug}/${postslug}`;
  const categoryNames = post.category?.map((cat) => cat.name) || [];

  return {
    title: `${post.title} | Kirby Cope's Blog`,
    description: excerpt,
    keywords: [
      ...categoryNames,
      "technology",
      "programming",
      "blog",
      "tech article",
    ],
    authors: [{ name: authorName }],
    openGraph: {
      title: post.title,
      description: excerpt,
      url: postUrl,
      type: "article",
      publishedTime: post.createdAt,
      authors: [authorName],
      section: categoryNames.length > 0 ? categoryNames[0] : "Technology",
      tags: categoryNames,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${post.title} - Featured Image`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: excerpt,
      images: [ogImageUrl],
      creator: `@${authorName.toLowerCase().replace(/\s+/g, "")}`,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ categoryslug: string; postslug: string }>;
}) {
  const { categoryslug, postslug } = await params;
  const post = await getPostBySlug(postslug);

  if (!post) {
    notFound();
  }

  const belongsToCategory = post.category?.some(
    (cat) => cat.slug === categoryslug,
  );

  if (!belongsToCategory) {
    notFound();
  }

  const category = post.category?.find((cat) => cat.slug === categoryslug);
  const categoryName = category?.name || categoryslug;

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)] transition-colors duration-300">
      <SkyPageBackdrop />
      <NavbarMenu />

      <main className="relative z-20 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-20">
        <div className="mb-6">
          <Link
            href={`/categories/${categoryslug}`}
            className="md3-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-4 font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
            <span>Back to {categoryName}</span>
          </Link>
        </div>

        <BlogPost post={post} />
      </main>

      <BlogFooter extraBottomPadding />
    </div>
  );
}
