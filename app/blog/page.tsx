import NavbarMenu from "@/components/navigation/NavbarMenu";
import Link from "next/link";
import Image from "next/image";
import { BlogPost } from "@/types/blog";

// You'll need to store this securely, perhaps in .env.local
const API_KEY = process.env.CMS_API_KEY || "";

async function getBlogPosts() {
  try {
    const response = await fetch(`https://tsafi.xyz/api/blog/all`, {
      headers: {
        "X-Auth-Key": API_KEY,
      },
      next: { revalidate: 3600 }, // Revalidate every hour
    });

    if (!response.ok) {
      throw new Error("Failed to fetch blog posts");
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching blog posts:", error);
    return [];
  }
}

export default async function BlogPage() {
  const blogPosts = await getBlogPosts();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <NavbarMenu className="w-full" />

      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center">Blog</h1>

        {blogPosts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xl opacity-70">
              No blog posts available at the moment.
            </p>
            <p className="mt-2">Check back soon for new content!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post: BlogPost) => (
              <Link
                href={`/blog/${post.slug}`}
                key={post.id}
                className="bg-black/[.05] dark:bg-white/[.06] rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
              >
                {post.featuredImage && (
                  <div className="relative h-48 w-full">
                    <Image
                      src={post.featuredImage}
                      alt={post.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-6">
                  <h2 className="text-xl font-bold mb-2">{post.title}</h2>
                  <p className="text-sm opacity-70 mb-3">
                    {new Date(post.publishedAt).toLocaleDateString()}
                  </p>
                  <p className="line-clamp-3">
                    {post.excerpt || post.content.substring(0, 150)}
                  </p>
                  <div className="mt-4 text-blue-500 font-medium">
                    Read more →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
