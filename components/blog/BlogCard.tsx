import Link from "next/link";
import Image from "next/image";
import { BlogPost } from "@/types/blog";
import { getBlogPostUrl } from "@/utils/urls";

interface BlogCardProps {
  post: BlogPost;
}

export default function BlogCard({ post }: BlogCardProps) {
  return (
    <Link
      href={getBlogPostUrl(post)}
      className="bg-black/[.1] dark:bg-white/[.03] p-4 sm:p-5 rounded-xl border border-gray-800/20 hover:bg-black/[.15] dark:hover:bg-white/[.05] transition-colors block"
    >
      {post.featuredImage && (
        <div className="mb-4">
          <Image
            src={post.featuredImage.url}
            alt={post.title}
            width={800}
            height={400}
            className="rounded-lg object-cover w-full pointer-events-none"
            draggable={false}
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
              className="rounded-full pointer-events-none"
              draggable={false}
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

        {post.category && post.category.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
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

        {post.excerpt && <p className="mb-4 opacity-80">{post.excerpt}</p>}

        <div className="flex justify-end mt-3 pt-2 border-t border-gray-800/20">
          <span className="text-blue-500 hover:underline flex items-center gap-1">
            Read more →
          </span>
        </div>
      </div>
    </Link>
  );
}
