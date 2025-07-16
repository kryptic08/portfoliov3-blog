import Image from "next/image";
import { format } from "date-fns";
import { BlogPost as BlogPostType } from "@/types/blog";

interface BlogPostProps {
  post: BlogPostType;
}

const BlogPost = ({ post }: BlogPostProps) => {
  if (!post) return <div>Post not found</div>;

  return (
    <article className="max-w-4xl mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-4">{post.title}</h1>

        {post.category && post.category.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {post.category.map((cat) => (
              <span
                key={cat.slug}
                className="inline-block bg-blue-500/10 text-blue-500 px-3 py-1 rounded-full text-sm"
              >
                {cat.name}
              </span>
            ))}
          </div>
        )}

        {post.excerpt && (
          <p className="text-lg text-gray-600 mb-4">{post.excerpt}</p>
        )}

        <div className="flex items-center text-sm text-gray-500 mb-6">
          {post.author && (
            <div className="flex items-center mr-6">
              {post.author.photo && (
                <div className="mr-2 relative h-10 w-10 overflow-hidden rounded-full">
                  <Image
                    src={post.author.photo.url}
                    alt={post.author.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <span>{post.author.name}</span>
            </div>
          )}

          <time dateTime={post.createdAt}>
            {format(new Date(post.createdAt), "MMMM d, yyyy")}
          </time>
        </div>
      </header>

      {post.featuredImage && (
        <div className="relative w-full h-[400px] mb-8">
          <Image
            src={post.featuredImage.url}
            alt={post.title}
            fill
            className="object-cover rounded-lg"
            priority
          />
        </div>
      )}

      <div
        className="prose prose-lg max-w-none"
        dangerouslySetInnerHTML={{ __html: post.content?.html || "" }}
      />
    </article>
  );
};

export default BlogPost;
