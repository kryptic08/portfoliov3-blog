"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { format } from "date-fns";
import { BlogPost as BlogPostType } from "@/types/blog";
import { useState, useEffect, useRef, useMemo } from "react";
import ImageModal from "@/components/ui/ImageModal";
import { estimateReadingTime } from "@/lib/utils";
import { getBlogPostUrl } from "@/utils/urls";
import {
  Check,
  Clock,
  Link2,
  Facebook,
  Twitter,
  Linkedin,
  ArrowUp,
  Share2,
  ZoomIn,
} from "lucide-react";

const CANONICAL_ORIGIN = "https://blog.kirbycope.com";

interface BlogPostProps {
  post: BlogPostType;
}

const BlogPost = ({ post }: BlogPostProps) => {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [shareUrl, setShareUrl] = useState(
    () => `${CANONICAL_ORIGIN}${pathname || getBlogPostUrl(post)}`,
  );
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [animationDuration, setAnimationDuration] = useState(20);
  const [modalImage, setModalImage] = useState<{
    src: string;
    alt: string;
  } | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Resolve the best shareable public HTTPS link (social platforms reject localhost URLs)
  useEffect(() => {
    const path = pathname || window.location.pathname || getBlogPostUrl(post);
    const isLocalHost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.protocol !== "https:";

    setShareUrl(
      isLocalHost
        ? `${CANONICAL_ORIGIN}${path}`
        : `${window.location.origin}${path}`,
    );

    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    );
  }, [pathname, post]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 200);
    };

    let ticking = false;
    const throttledScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", throttledScroll, { passive: true });
    return () => window.removeEventListener("scroll", throttledScroll);
  }, []);

  useEffect(() => {
    const checkTextOverflow = () => {
      const container = document.querySelector(".marquee-container");
      const text = document.querySelector(".marquee-test-text");

      if (container && text) {
        const containerWidth = container.clientWidth;
        const textWidth = text.scrollWidth;
        const needsAnimation = textWidth > containerWidth;

        setShouldAnimate(needsAnimation);

        if (needsAnimation) {
          const duration = Math.max(8, Math.min(25, textWidth / 20));
          setAnimationDuration(duration);
        }
      }
    };

    checkTextOverflow();
    window.addEventListener("resize", checkTextOverflow);
    return () => window.removeEventListener("resize", checkTextOverflow);
  }, [post.title]);

  const shareUrls = useMemo(() => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const shortText = post.excerpt
      ? `${post.title} — ${post.excerpt}`
      : post.title;
    const encodedText = encodeURIComponent(shortText);

    return {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
      twitter: `https://x.com/intent/post?text=${encodedText}&url=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    };
  }, [shareUrl, post.title, post.excerpt]);

  const handleCopyLink = async () => {
    const targetUrl =
      typeof window !== "undefined" &&
      window.location.protocol === "https:" &&
      window.location.hostname !== "localhost"
        ? window.location.href
        : shareUrl;

    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(targetUrl);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok && typeof document !== "undefined") {
      try {
        const ta = document.createElement("textarea");
        ta.value = targetUrl;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        // Ignore clipboard fallback error
      }
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt || post.title,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall through quietly
      }
    }
    await handleCopyLink();
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const container = contentRef.current;
    if (!container) return;

    const images = Array.from(container.querySelectorAll("img"));
    const cleanups: Array<() => void> = [];

    images.forEach((img) => {
      img.style.cursor = "zoom-in";
      const onClick = () => {
        setModalImage({
          src: img.currentSrc || img.src,
          alt: img.alt || post.title,
        });
      };
      img.addEventListener("click", onClick);
      cleanups.push(() => img.removeEventListener("click", onClick));
    });

    return () => cleanups.forEach((fn) => fn());
  }, [post.content, post.title]);

  const handleFeaturedImageClick = () => {
    if (post.featuredImage) {
      setModalImage({
        src: post.featuredImage.url,
        alt: post.title,
      });
    }
  };

  const closeModal = () => {
    setModalImage(null);
  };

  if (!post) return <div>Post not found</div>;

  const readingTime = estimateReadingTime(post.content?.html, post.excerpt);

  // Normalize Hygraph body HTML: demote body <h1> to <h2> so the article has a single H1,
  // and strip empty heading tags left behind by rich-text line breaks.
  const normalizedHtml = (post.content?.html || "")
    .replace(/<h([1-6])(\s[^>]*)?>\s*(?:&nbsp;|<br\s*\/?>|\s)*<\/h\1>/gi, "")
    .replace(/<h1(\s[^>]*)?>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>");

  return (
    <>
      <article className="max-w-3xl mx-auto py-4">
        {/* Preserved Centered Header — Upgraded Typography & Hierarchy */}
        <header className="text-center space-y-4 mb-9">
          {post.category && post.category.length > 0 && (
            <div className="flex flex-wrap gap-2 justify-center">
              {post.category.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="inline-flex h-7 items-center bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] px-3.5 rounded-full font-inter-tight text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}

          <h1 className="font-instrument-serif text-4xl sm:text-5xl lg:text-[56px] font-normal tracking-[-0.015em] leading-[1.06] text-[var(--ink-primary)]">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="font-instrument-sans text-base sm:text-lg leading-relaxed text-[var(--md-sys-color-on-surface-variant)] max-w-2xl mx-auto">
              {post.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 pt-2 text-xs sm:text-sm text-[var(--ink-muted)]">
            {post.author && (
              <div className="flex items-center gap-2.5">
                {post.author.photo && (
                  <div className="relative h-9 w-9 overflow-hidden rounded-full border border-[var(--md-glass-border)] shrink-0">
                    <Image
                      src={post.author.photo.url}
                      alt={post.author.name}
                      fill
                      className="object-cover pointer-events-none"
                      draggable={false}
                    />
                  </div>
                )}
                <span className="font-inter-tight font-semibold text-[var(--ink-primary)]">
                  {post.author.name}
                </span>
              </div>
            )}

            <span className="opacity-40">•</span>

            <time
              dateTime={post.createdAt}
              className="font-mono text-xs tabular-nums"
            >
              {format(new Date(post.createdAt), "MMMM d, yyyy")}
            </time>

            <span className="opacity-40">•</span>

            <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
              {readingTime}
            </span>
          </div>
        </header>

        {/* Preserved 16:9 Clickable Featured Image Stage */}
        {post.featuredImage && (
          <div className="mb-10">
            <button
              type="button"
              onClick={handleFeaturedImageClick}
              aria-label={`Zoom featured image for ${post.title}`}
              className="md3-glass-card group relative block w-full rounded-[24px] p-2.5 cursor-zoom-in text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
            >
              <div className="relative w-full aspect-[16/9] sm:aspect-[16/10] md:aspect-[16/9] overflow-hidden rounded-[16px] bg-[var(--md-sys-color-surface-container-lowest)]">
                <Image
                  src={post.featuredImage.url}
                  alt={post.title}
                  fill
                  className="object-contain sm:object-cover pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.015]"
                  priority
                  draggable={false}
                />
                <span className="md3-glass-badge pointer-events-none absolute right-3 bottom-3 inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-inter-tight text-xs font-semibold text-[var(--ink-primary)] shadow-sm">
                  <ZoomIn className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
                  <span>Full zoom</span>
                </span>
              </div>
            </button>
          </div>
        )}

        {/* Single-Column Prose with Upgraded Typography & Hierarchy */}
        <div
          ref={contentRef}
          className="blog-prose max-w-[700px] mx-auto"
          dangerouslySetInnerHTML={{ __html: normalizedHtml }}
        />

        {/* Inline Share Strip at end of article */}
        <div className="max-w-[700px] mx-auto mt-12 pt-6 border-t border-[#001427]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-muted)]">
            <Share2 className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
            <span>Share this post</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="md3-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 font-inter-tight text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
                  <span>Copy link</span>
                </>
              )}
            </button>

            <a
              href={shareUrls.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on Facebook"
              className="md3-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 font-inter-tight text-xs font-semibold text-[var(--md-sys-color-primary)]"
            >
              <Facebook className="h-3.5 w-3.5" />
              <span>Facebook</span>
            </a>

            <a
              href={shareUrls.twitter}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on X"
              className="md3-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 font-inter-tight text-xs font-semibold text-[var(--md-sys-color-primary)]"
            >
              <Twitter className="h-3.5 w-3.5" />
              <span>X</span>
            </a>

            <a
              href={shareUrls.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Share on LinkedIn"
              className="md3-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 font-inter-tight text-xs font-semibold text-[var(--md-sys-color-primary)]"
            >
              <Linkedin className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
            </a>

            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                aria-label="Share via device menu"
                className="md3-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 font-inter-tight text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
                <span>Share</span>
              </button>
            )}
          </div>
        </div>
      </article>

      {/* Preserved Scroll to Top Button (High-Contrast Frosted Glass for Light & Dark) */}
      <button
        type="button"
        onClick={scrollToTop}
        className={`fixed bottom-22 sm:bottom-26 right-4 z-40 w-11 h-11 rounded-full border border-[#001427]/12 dark:border-white/15 bg-white/94 dark:bg-[#061D33]/94 backdrop-blur-xl shadow-lg transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer flex items-center justify-center text-[var(--ink-primary)] hover:border-[var(--md-sys-color-primary)] ${
          isScrolled
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0 pointer-events-none"
        }`}
        title="Scroll to top"
        aria-label="Scroll to top"
      >
        <ArrowUp className="w-4 h-4" />
      </button>

      {/* Preserved Floating Bottom Reader Bar (High-Contrast Frosted Glass for Light & Dark) */}
      <div
        className={`fixed bottom-4 left-4 right-4 z-40 transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] ${
          isScrolled
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        <style jsx>{`
          .marquee-container {
            overflow: hidden;
            white-space: nowrap;
            position: relative;
          }
          .marquee-test-text {
            position: absolute;
            visibility: hidden;
            white-space: nowrap;
            top: 0;
            left: 0;
          }
          .marquee-wrapper {
            display: flex;
            width: ${shouldAnimate ? "200%" : "100%"};
          }
          .marquee-content {
            flex: 0 0 ${shouldAnimate ? "100%" : "auto"};
            ${shouldAnimate
              ? `animation: marquee-smooth ${animationDuration}s linear infinite;`
              : ""}
          }
          .marquee-content:hover {
            ${shouldAnimate ? "animation-play-state: paused;" : ""}
          }
          @keyframes marquee-smooth {
            0% {
              transform: translateX(0%);
            }
            100% {
              transform: translateX(-100%);
            }
          }
        `}</style>

        <div className="max-w-4xl mx-auto rounded-2xl border border-[#001427]/12 dark:border-white/15 bg-white/94 dark:bg-[#061D33]/94 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,20,39,0.14)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.45)] p-3 sm:p-3.5">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {/* Post Info */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
              {post.author?.photo && (
                <div className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-[var(--md-glass-border)] rounded-full overflow-hidden shrink-0">
                  <Image
                    src={post.author.photo.url}
                    alt={post.author.name}
                    width={40}
                    height={40}
                    className="w-full h-full object-cover pointer-events-none"
                    draggable={false}
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="marquee-container">
                  <h3 className="marquee-test-text font-inter-tight text-sm sm:text-base font-semibold text-[var(--ink-primary)]">
                    {post.title}
                  </h3>

                  <div className="marquee-wrapper">
                    <div className="marquee-content">
                      <h3
                        className={`font-inter-tight text-sm sm:text-base font-semibold text-[var(--ink-primary)] whitespace-nowrap ${
                          shouldAnimate ? "pr-8" : ""
                        }`}
                      >
                        {post.title}
                      </h3>
                    </div>
                    {shouldAnimate && (
                      <div className="marquee-content">
                        <h3 className="font-inter-tight text-sm sm:text-base font-semibold text-[var(--ink-primary)] whitespace-nowrap pr-8">
                          {post.title}
                        </h3>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--ink-muted)] mt-0.5 tabular-nums">
                  <span className="truncate max-w-[90px] sm:max-w-none font-inter-tight">
                    {post.author?.name}
                  </span>
                  <span className="shrink-0">•</span>
                  <time dateTime={post.createdAt} className="shrink-0">
                    {format(new Date(post.createdAt), "MMM d")}
                  </time>
                  <span className="hidden sm:inline shrink-0">•</span>
                  <span className="hidden sm:inline shrink-0">
                    {readingTime}
                  </span>
                </div>
              </div>
            </div>

            {/* Direct Auto-Share Links with Canonical Link Attached */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleCopyLink}
                className="md3-glass-pill inline-flex items-center justify-center text-[var(--ink-primary)] w-8 h-8 sm:w-9 sm:h-9 rounded-full cursor-pointer"
                title={copied ? "Copied!" : "Copy Link"}
                aria-label={copied ? "Link copied" : "Copy link"}
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-[var(--md-sys-color-primary)]" />
                ) : (
                  <Link2 className="w-3.5 h-3.5" />
                )}
              </button>

              <a
                href={shareUrls.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="md3-glass-pill inline-flex items-center justify-center text-[var(--md-sys-color-primary)] w-8 h-8 sm:w-9 sm:h-9 rounded-full"
                title="Share on Facebook"
                aria-label="Share on Facebook"
              >
                <Facebook className="w-3.5 h-3.5" />
              </a>

              <a
                href={shareUrls.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="md3-glass-pill inline-flex items-center justify-center text-[var(--md-sys-color-primary)] w-8 h-8 sm:w-9 sm:h-9 rounded-full"
                title="Share on X"
                aria-label="Share on X"
              >
                <Twitter className="w-3.5 h-3.5" />
              </a>

              <a
                href={shareUrls.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="md3-glass-pill inline-flex items-center justify-center text-[var(--md-sys-color-primary)] w-8 h-8 sm:w-9 sm:h-9 rounded-full"
                title="Share on LinkedIn"
                aria-label="Share on LinkedIn"
              >
                <Linkedin className="w-3.5 h-3.5" />
              </a>

              {canNativeShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="md3-glass-pill inline-flex items-center justify-center text-[var(--ink-primary)] w-8 h-8 sm:w-9 sm:h-9 rounded-full cursor-pointer"
                  title="Share post"
                  aria-label="Share post"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Upgraded Zoomable Lightbox Modal */}
      {modalImage && (
        <ImageModal
          isOpen={!!modalImage}
          onClose={closeModal}
          src={modalImage.src}
          alt={modalImage.alt}
        />
      )}
    </>
  );
};

export default BlogPost;
