"use client";

import { useState, useEffect, useRef } from "react";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import BlogFooter from "@/components/layout/BlogFooter";
import SkyPageBackdrop from "@/components/ui/SkyPageBackdrop";
import ProfileImage from "@/components/ProfileImage";
import Link from "next/link";
import Image from "next/image";
import { BlogPost } from "@/types/blog";
import {
  ArrowRight,
  Clock,
  Heart,
  MessageCircle,
  Verified,
} from "lucide-react";
import { getBlogPostUrl } from "@/utils/urls";
import { estimateReadingTime } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface HomeProps {
  blogPosts: BlogPost[];
  allBlogPosts: BlogPost[];
  categories: Category[];
}

export default function HomeClient({
  blogPosts,
  allBlogPosts,
  categories,
}: HomeProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const isMobileRef = useRef(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      isMobileRef.current = mobile;
      setIsMobile(mobile);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);
      setIsScrolled(currentScrollY > (isMobileRef.current ? 50 : 150));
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
    return () => {
      window.removeEventListener("scroll", throttledScroll);
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const profileOpacity = isMobile ? 1 : Math.max(0.2, 1 - scrollY / 300);

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)] transition-colors duration-300">
      <SkyPageBackdrop />
      <NavbarMenu />

      {/* Floating Bottom Profile Bar (appears when scrolled past profile) */}
      <div
        className={`fixed bottom-4 left-4 right-4 z-40 transition-all duration-500 ease-[cubic-bezier(0.2,0,0,1)] ${
          isScrolled
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        <div className="max-w-4xl mx-auto rounded-2xl border border-[#001427]/12 dark:border-white/15 bg-white/94 dark:bg-[#061D33]/94 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,20,39,0.14)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.45)] p-3 sm:p-3.5">
          <div className="flex items-center justify-between gap-3">
            {/* Profile Info */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-[var(--md-glass-border)] rounded-full overflow-hidden shrink-0">
                <ProfileImage />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-inter-tight text-sm font-bold text-[var(--ink-primary)] truncate flex items-center gap-1">
                  Kirby Cope{" "}
                  <Verified className="w-3.5 h-3.5 text-[var(--md-sys-color-primary)] shrink-0" />
                </h3>
                <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                  <span>@kirbycope</span>
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden sm:inline tabular-nums">
                    {allBlogPosts.length} Posts
                  </span>
                </div>
              </div>
            </div>

            {/* Stats & Social Links */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="md3-glass-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold text-[var(--md-sys-color-on-surface)] tabular-nums">
                  <span className="text-[var(--md-sys-color-primary)]">
                    {allBlogPosts.length}
                  </span>
                  <span>Posts</span>
                </span>
                <span className="md3-glass-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold text-[var(--md-sys-color-on-surface)] tabular-nums">
                  <span className="text-[var(--md-sys-color-primary)]">
                    {categories.length}
                  </span>
                  <span>Categories</span>
                </span>
              </div>

              <div className="hidden sm:flex items-center gap-1.5">
                <a
                  href="https://github.com/kryptic08"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md3-glass-pill inline-flex items-center px-3 py-1 rounded-full font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)] hover:text-[var(--md-sys-color-primary)] transition-colors"
                >
                  GitHub
                </a>
                <a
                  href="https://www.facebook.com/kirby.cope.37"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md3-glass-pill inline-flex items-center px-3 py-1 rounded-full font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)] hover:text-[var(--md-sys-color-primary)] transition-colors"
                >
                  Facebook
                </a>
                <a
                  href="mailto:contact@kirbycope.com"
                  className="md3-glass-pill inline-flex items-center px-3 py-1 rounded-full font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)] hover:text-[var(--md-sys-color-primary)] transition-colors"
                >
                  Email
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-16 flex flex-col gap-8">
        {/* Twitter-Style Profile Section (About Me) */}
        <section
          id="about"
          className="md3-glass-card w-full rounded-[24px] overflow-hidden"
          style={
            isMobile
              ? {}
              : {
                  maxHeight: isScrolled ? "80px" : "820px",
                  opacity: profileOpacity,
                  transform: `scale(${
                    isScrolled ? "0.985" : "1"
                  }) translateY(${isScrolled ? "-8px" : "0px"})`,
                  transition: "all 750ms cubic-bezier(0.2, 0, 0, 1)",
                }
          }
        >
          {/* Cover Image */}
          <div
            className="relative w-full"
            style={{
              height: "clamp(170px, 24vw, 230px)",
            }}
          >
            <Image
              src="/blue-home-desktop.png"
              alt="Profile Cover"
              fill
              className="object-cover pointer-events-none"
              priority
              draggable={false}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white/95 dark:to-[#0A2239]/95" />
          </div>

          {/* Profile Info */}
          <div className="px-5 sm:px-7 pb-6 relative">
            {/* Overlapping Circular Avatar */}
            <div
              className="relative border-4 border-white dark:border-[#0A2239] rounded-full inline-block z-10 shadow-md"
              style={{
                width: "clamp(88px, 12vw, 114px)",
                height: "clamp(88px, 12vw, 114px)",
                marginTop: "clamp(-44px, -6vw, -57px)",
                marginBottom: "12px",
              }}
            >
              <ProfileImage />
            </div>

            <div className="relative z-10">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="font-inter-tight text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[var(--ink-primary)] flex items-center gap-1.5">
                    Kirby Cope{" "}
                    <Verified className="w-5 h-5 text-[var(--md-sys-color-primary)] shrink-0" />
                  </h1>
                  <p className="font-mono text-xs sm:text-sm text-[var(--ink-muted)] mt-0.5">
                    @kirbycope
                  </p>
                </div>

                {/* Stats Pills */}
                <div className="flex items-center gap-2">
                  <div className="md3-glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[var(--md-sys-color-on-surface)]">
                    <span className="font-mono font-bold text-[var(--md-sys-color-primary)] tabular-nums">
                      {allBlogPosts.length}
                    </span>
                    <span className="font-inter-tight">Posts</span>
                  </div>
                  <div className="md3-glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[var(--md-sys-color-on-surface)]">
                    <span className="font-mono font-bold text-[var(--md-sys-color-primary)] tabular-nums">
                      {categories.length}
                    </span>
                    <span className="font-inter-tight">Categories</span>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div className="mt-4 space-y-2.5 max-w-2xl font-instrument-sans text-sm sm:text-[15.5px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                <p>
                  Welcome to my blog! I am a very updated to the latest tech and
                  very opinionated, also this is going to be a place where I can
                  share my thoughts and ideas with the world.
                </p>
                <p>
                  I still don&apos;t know what to put here but I will figure it
                  out
                </p>
              </div>

              {/* Social Links */}
              <div className="flex flex-wrap gap-2 pt-4">
                <a
                  href="https://github.com/kryptic08"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md3-glass-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)] hover:text-[var(--md-sys-color-primary)] transition-colors"
                >
                  <span>GitHub</span>
                </a>
                <a
                  href="https://www.facebook.com/kirby.cope.37"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md3-glass-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)] hover:text-[var(--md-sys-color-primary)] transition-colors"
                >
                  <span>Facebook</span>
                </a>
                <a
                  href="mailto:contact@kirbycope.com"
                  className="md3-glass-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)] hover:text-[var(--md-sys-color-primary)] transition-colors"
                >
                  <span>Email</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Latest Articles — Twitter-Style Vertical Feed */}
        <section className="w-full space-y-5">
          <div className="flex items-end justify-between">
            <h2 className="font-instrument-serif text-3xl sm:text-4xl font-normal tracking-[-0.015em] text-[var(--ink-primary)]">
              Latest Posts
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 font-inter-tight text-xs sm:text-sm font-semibold text-[var(--md-sys-color-primary)] hover:underline underline-offset-4"
            >
              <span>More</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {blogPosts && blogPosts.length > 0 ? (
            <div className="flex flex-col gap-5">
              {blogPosts.map((post: BlogPost) => {
                const readingTime = estimateReadingTime(
                  post.content?.html,
                  post.excerpt,
                );
                return (
                  <article
                    key={post.slug}
                    id={`post-${post.slug}`}
                    className="md3-glass-card md3-glass-card-hover p-5 sm:p-6 rounded-[22px] space-y-3.5"
                  >
                    {/* Twitter-style author header */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {post.author?.photo && (
                          <Image
                            src={post.author.photo.url}
                            alt={post.author.name || "Author"}
                            width={36}
                            height={36}
                            className="w-9 h-9 rounded-full object-cover border border-[var(--md-glass-border)] shrink-0 pointer-events-none"
                            draggable={false}
                          />
                        )}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 min-w-0">
                          <p className="font-inter-tight font-semibold text-sm text-[var(--ink-primary)] truncate">
                            {post.author?.name}
                          </p>
                          <span className="hidden sm:inline text-[var(--ink-muted)] opacity-45">
                            •
                          </span>
                          <time
                            dateTime={post.createdAt}
                            className="font-mono text-xs text-[var(--ink-muted)] tabular-nums"
                          >
                            {new Date(post.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                          </time>
                        </div>
                      </div>

                      {post.category && post.category.length > 0 && (
                        <Link
                          href={`/categories/${post.category[0].slug}`}
                          className="shrink-0 inline-flex h-7 items-center rounded-full bg-[var(--md-sys-color-secondary-container)] px-3 font-inter-tight text-[11px] font-semibold text-[var(--md-sys-color-on-secondary-container)] hover:opacity-90 transition-opacity"
                        >
                          {post.category[0].name}
                        </Link>
                      )}
                    </div>

                    {/* Post content */}
                    <div className="space-y-2">
                      <Link href={getBlogPostUrl(post)} className="group block">
                        <h3 className="font-instrument-serif text-2xl sm:text-[30px] font-normal leading-[1.14] tracking-[-0.015em] text-[var(--ink-primary)] group-hover:text-[var(--md-sys-color-primary)] transition-colors">
                          {post.title}
                        </h3>
                      </Link>
                      {post.excerpt && (
                        <p className="font-instrument-sans text-sm sm:text-[15.5px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                          {post.excerpt}
                        </p>
                      )}
                    </div>

                    {post.featuredImage && (
                      <Link
                        href={getBlogPostUrl(post)}
                        className="block overflow-hidden rounded-[16px] border border-[var(--md-glass-border)]"
                      >
                        <Image
                          src={post.featuredImage.url}
                          alt={post.title}
                          width={800}
                          height={420}
                          className="object-cover w-full max-h-[420px] pointer-events-none"
                          draggable={false}
                        />
                      </Link>
                    )}

                    {/* Twitter-style actions + Reading Time */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-[#001427]/10 dark:border-white/10">
                      <div className="flex items-center gap-4 sm:gap-6 text-[var(--ink-muted)] text-xs">
                        <span className="inline-flex items-center gap-1.5">
                          <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          <span className="hidden sm:inline font-inter-tight">
                            Comments
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          <span className="hidden sm:inline font-inter-tight">
                            Likes
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                          <Clock className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
                          <span>{readingTime}</span>
                        </span>
                      </div>

                      <Link
                        href={getBlogPostUrl(post)}
                        className="inline-flex items-center gap-1.5 font-inter-tight text-xs sm:text-sm font-semibold text-[var(--md-sys-color-primary)] hover:underline underline-offset-4"
                      >
                        <span>Read more</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}

              {/* More Blog Posts CTA */}
              <div className="flex justify-center pt-3">
                <Link
                  href="/blog"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--md-sys-color-primary)] px-6 font-inter-tight text-xs sm:text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-opacity hover:opacity-92"
                >
                  <span>More Blog Posts</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="md3-glass-card p-10 rounded-[24px] text-center">
              <p className="font-instrument-sans text-[var(--md-sys-color-on-surface-variant)]">
                No articles found. Check back soon for new content!
              </p>
            </div>
          )}
        </section>
      </main>

      <BlogFooter extraBottomPadding />
    </div>
  );
}
