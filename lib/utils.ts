export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(" ");
}

/**
 * Estimates reading time in minutes from Hygraph HTML content or fallback excerpt.
 */
export function estimateReadingTime(html?: string | null, excerpt?: string | null): string {
  const raw = html && html.trim().length > 0 ? html : excerpt || "";
  const plain = raw
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!plain) return "1 min read";
  const words = plain.split(" ").filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 210));
  return `${minutes} min read`;
}
