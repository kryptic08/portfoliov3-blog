import NavbarMenu from "@/components/navigation/NavbarMenu";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogPost } from "@/types/blog";

// You'll need to store this securely, perhaps in .env.local
const API_KEY = process.env.CMS_API_KEY || "";

// Generate static params for all blog posts
export async function generateStaticParams() {
  try {
    const response = await fetch(`https://tsafi.xyz/api/blog/slugs`, {
      headers: {
        "X-Auth-Key": API_KEY,
      },
    });

    if (!response.ok) {
      return [];
    }

    const slugs = await response.json();
    return slugs.map((slug: string) => ({
      slug,
    }));
  } catch (error) {
    console.error("Error fetching slugs:", error);
    return [];
  }
}

// Fetch the blog post data
async function getBlogPost(slug: string) {
  try {
    const response = await fetch(`https://tsafi.xyz/api/blog/${slug}`, {
      method: "POST",
      headers: {
        "X-Auth-Key": API_KEY,
      },
      next: { revalidate: 3600 }, // Revalidate every hour
    });

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error(`Error fetching blog post with slug ${slug}:`, error);
    return null;
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const post = await getBlogPost(params.slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <NavbarMenu className="w-full" />

      <article className="container mx-auto px-4 py-12 max-w-3xl">
        <Link
          href="/blog"
          className="inline-block mb-6 text-blue-500 hover:underline"
        >
          ← Back to all articles
        </Link>

        <h1 className="text-4xl font-bold mb-4">{post.title}</h1>

        <div className="mb-8 flex items-center text-sm opacity-70">
          <time dateTime={post.publishedAt}>
            {new Date(post.publishedAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
          {post.author && (
            <>
              <span className="mx-2">•</span>
              <span>{post.author}</span>
            </>
          )}
        </div>

        {post.featuredImage && (
          <div className="relative h-72 w-full mb-8 rounded-lg overflow-hidden">
            <Image
              src={post.featuredImage}
              alt={post.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        <div
          className="prose prose-lg dark:prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>
    </div>
  );
}
