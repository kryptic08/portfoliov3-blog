import Link from "next/link";
import Image from "next/image";
import { BlogPost } from "@/types/blog";
import { getBlogPostUrl } from "@/utils/urls";
import { estimateReadingTime } from "@/lib/utils";

interface BlogCardProps {
  post: BlogPost;
}

export default function BlogCard({ post }: BlogCardProps) {
  return (
    <Link
      href={getBlogPostUrl(post)}
      className="md3-glass-card md3-glass-card-hover p-4 sm:p-5 rounded-[22px] block group"
    >
      {post.featuredImage && (
        <div className="mb-4 overflow-hidden rounded-[14px]">
          <Image
            src={post.featuredImage.url}
            alt={post.title}
            width={800}
            height={400}
            className="object-cover w-full pointer-events-none transition-transform duration-500 group-hover:scale-[1.02]"
            draggable={false}
          />
        </div>
      )}

      <div className="p-1">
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
          <div className="text-xs text-[var(--ink-muted)]">
            <p className="font-inter-tight font-medium text-[var(--ink-primary)]">
              {post.author?.name}
            </p>
            <div className="flex items-center gap-1.5 font-mono tabular-nums">
              <time dateTime={post.createdAt}>
                {new Date(post.createdAt).toLocaleDateString()}
              </time>
              <span>•</span>
              <span>{estimateReadingTime(post.content?.html, post.excerpt)}</span>
            </div>
          </div>
        </div>

        <h2 className="font-inter-tight text-lg font-semibold mb-2 text-[var(--ink-primary)] group-hover:text-[var(--md-sys-color-primary)] transition-colors">
          {post.title}
        </h2>

        {post.category && post.category.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.category.map((cat) => (
              <span
                key={cat.slug}
                className="inline-flex h-6 items-center bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] px-2.5 rounded-full font-inter-tight text-xs font-semibold"
              >
                {cat.name}
              </span>
            ))}
          </div>
        )}

        {post.excerpt && (
          <p className="mb-4 font-instrument-sans text-sm text-[var(--md-sys-color-on-surface-variant)] line-clamp-3">
            {post.excerpt}
          </p>
        )}

        <div className="flex justify-end mt-3 pt-3 border-t border-[#001427]/10 dark:border-white/10">
          <span className="font-inter-tight text-xs font-semibold text-[var(--md-sys-color-primary)] group-hover:underline">
            Read more →
          </span>
        </div>
      </div>
    </Link>
  );
}
