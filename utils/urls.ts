import { BlogPost } from "@/types/blog";

/**
 * Generate the correct URL for a blog post
 * Uses the new /blogs/{categoryslug}/{postslug} structure
 */
export function getBlogPostUrl(post: BlogPost): string {
  // Use the first category if available, otherwise fall back to a default
  const categorySlug = post.category?.[0]?.slug || "uncategorized";
  return `/blogs/${encodeURIComponent(categorySlug)}/${encodeURIComponent(post.slug)}`;
}

/**
 * Generate URL for a category page
 */
export function getCategoryUrl(categorySlug: string): string {
  return `/categories/${encodeURIComponent(categorySlug)}`;
}

/**
 * Generate URL for a specific post within a category
 */
export function getCategoryPostUrl(categorySlug: string, postSlug: string): string {
  return `/blogs/${encodeURIComponent(categorySlug)}/${encodeURIComponent(postSlug)}`;
}
