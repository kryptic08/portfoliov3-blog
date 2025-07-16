import { getPostBySlug, getPosts } from "@/services/hygraph";
import { notFound } from "next/navigation";
import BlogPost from "@/components/blog/BlogPost";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

// Remove Edge Runtime configuration to keep blog posts statically generated
// This provides better performance and SEO for individual blog posts
// export const runtime = "edge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoryslug: string; postslug: string }>;
}) {
  const { postslug } = await params;
  const post = await getPostBySlug(postslug);

  if (!post) {
    return {
      title: "Post Not Found",
      description: "The requested blog post could not be found.",
    };
  }

  return {
    title: post.title,
    description: post.excerpt || `Read ${post.title} on our blog`,
  };
}

export async function generateStaticParams() {
  const posts = await getPosts();

  // Generate params for each post with their category
  const params = [];

  for (const post of posts) {
    if (post.category && post.category.length > 0) {
      // For each category of the post, create a param
      for (const category of post.category) {
        params.push({
          categoryslug: category.slug,
          postslug: post.slug,
        });
      }
    }
  }

  return params;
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

  // Check if this post actually belongs to this category
  const belongsToCategory = post.category?.some(
    (cat) => cat.slug === categoryslug
  );

  if (!belongsToCategory) {
    notFound();
  }

  // Find the category name
  const category = post.category?.find((cat) => cat.slug === categoryslug);
  const categoryName = category?.name || categoryslug;

  return (
    <>
      {/* Fixed navbar at the top */}
      <div className="fixed top-0 left-0 right-0 w-full py-4 px-5 sm:px-10 z-50 bg-gray-950/60 backdrop-blur-md border-b border-gray-800/20 navbar-container">
        <NavbarMenu />
      </div>

      {/* Main content with padding to account for fixed navbar */}
      <div className="min-h-screen p-4 pb-16 sm:pb-20 gap-6 sm:gap-8 sm:p-20 pt-[90px] sm:pt-[120px] font-mono bg-gray-950">
        <div className="container mx-auto max-w-4xl">
          <div className="mb-8">
            <Link
              href={`/categories/${categoryslug}`}
              className="text-blue-500 hover:underline flex items-center gap-2 mb-4"
            >
              <ArrowLeft size={16} />
              Back to {categoryName}
            </Link>
          </div>

          <BlogPost post={post} />
        </div>
      </div>
    </>
  );
}
