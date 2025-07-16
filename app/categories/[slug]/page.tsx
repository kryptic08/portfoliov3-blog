import Link from "next/link";
import Image from "next/image";
import { getPostsByCategory, getCategories } from "@/services/hygraph";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import { ArrowLeft } from "lucide-react";
import { getCategoryPostUrl } from "@/utils/urls";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await getPostsByCategory(slug);

  if (posts.length === 0) {
    return {
      title: `Category: ${slug}`,
      description: `No posts found for category ${slug}`,
    };
  }

  // Find the category name from the first post that has this category
  const categoryName =
    posts[0]?.category?.find((cat) => cat.slug === slug)?.name || slug;

  return {
    title: `Category: ${categoryName}`,
    description: `Browse posts in the ${categoryName} category`,
  };
}

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((category) => ({
    slug: category.slug,
  }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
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

  return (
    <>
      {/* Fixed navbar at the top */}
      <div className="fixed top-0 left-0 right-0 w-full py-4 px-5 sm:px-10 z-50 bg-gray-950/60 backdrop-blur-md border-b border-gray-800/20 navbar-container">
        <NavbarMenu />
      </div>

      {/* Main content with padding to account for fixed navbar */}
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

          <h1 className="text-4xl font-bold mb-8 text-center">
            {categoryName} Posts
          </h1>

          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <Link
                href={getCategoryPostUrl(slug, post.slug)}
                key={post.id}
                className="bg-black/[.1] dark:bg-white/[.03] p-4 sm:p-5 rounded-xl border border-gray-800/20 hover:bg-black/[.15] dark:hover:bg-white/[.05] transition-colors"
              >
                <div className="flex flex-col">
                  {post.featuredImage && (
                    <div className="mb-4">
                      <Image
                        src={post.featuredImage.url}
                        alt={post.title}
                        width={800}
                        height={400}
                        className="rounded-lg object-cover w-full"
                      />
                    </div>
                  )}
                  <div className="p-2">
                    <div className="flex items-center gap-3 mb-3">
                      {post.author?.photo && (
                        <Image
                          src={post.author.photo.url}
                          alt={post.author.name || "Author"}
                          width={32}
                          height={32}
                          className="rounded-full"
                        />
                      )}
                      <div className="text-sm opacity-70">
                        <p>{post.author?.name}</p>
                        <time dateTime={post.createdAt}>
                          {new Date(post.createdAt).toLocaleDateString()}
                        </time>
                      </div>
                    </div>

                    <h2 className="text-xl font-bold mb-2">{post.title}</h2>

                    {/* Display all categories for this post */}
                    {post.category && post.category.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {post.category.map((cat) => (
                          <span
                            key={cat.slug}
                            className={`inline-block px-3 py-1 rounded-full text-sm ${
                              cat.slug === slug
                                ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                : "bg-gray-500/10 text-gray-400"
                            }`}
                          >
                            {cat.name}
                          </span>
                        ))}
                      </div>
                    )}

                    {post.excerpt && (
                      <p className="mb-4 opacity-80">{post.excerpt}</p>
                    )}

                    <div className="flex justify-end mt-3 pt-2 border-t border-gray-800/20">
                      <span className="text-blue-500 hover:underline flex items-center gap-1">
                        Read more →
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
