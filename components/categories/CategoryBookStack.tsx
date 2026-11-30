"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock } from "lucide-react";
import { BlogPost } from "@/types/blog";
import { getCategoryPostUrl } from "@/utils/urls";
import { estimateReadingTime } from "@/lib/utils";

interface CategoryBookStackProps {
  posts: BlogPost[];
  categorySlug: string;
}

const COLLAPSED_HEIGHT = 112; // 7rem (h-28)
const EXPANDED_HEIGHT = 368; // 23rem (~h-92)

/**
 * Preserved desktop vertical book stack with zero scroll jumping or cursor-chase cascade:
 * 1. Exactly one book is always expanded (default index 0), so the total stack height
 *    remains strictly constant during every transition (h_prev + h_next === constant).
 * 2. Ignores synthetic pointer-enter events fired while the page is scrolling or while
 *    an adjacent book is collapsing underneath a stationary cursor.
 */
export default function CategoryBookStack({
  posts,
  categorySlug,
}: CategoryBookStackProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const isScrollingRef = useRef(false);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSwitchPointerRef = useRef<{ x: number; y: number } | null>(null);
  const lastPointerPosRef = useRef<{ x: number; y: number }>({ x: -1, y: -1 });
  const cooldownUntilRef = useRef(0);
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveIndex(0);
  }, [categorySlug, posts.length]);

  useEffect(() => {
    const markScrolling = () => {
      isScrollingRef.current = true;
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
        hoverTimerRef.current = null;
      }
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = setTimeout(() => {
        isScrollingRef.current = false;
      }, 180);
    };

    window.addEventListener("scroll", markScrolling, { passive: true });
    window.addEventListener("wheel", markScrolling, { passive: true });
    return () => {
      window.removeEventListener("scroll", markScrolling);
      window.removeEventListener("wheel", markScrolling);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const scheduleActivate = (
    idx: number,
    clientX: number,
    clientY: number,
  ) => {
    if (idx === activeIndex || isScrollingRef.current) return;
    if (Date.now() < cooldownUntilRef.current) return;

    // Ignore synthetic enter events caused solely by an upper card collapsing under a stationary mouse
    const prev = lastSwitchPointerRef.current;
    if (prev && Math.hypot(clientX - prev.x, clientY - prev.y) < 4) {
      return;
    }

    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
    }

    hoverTimerRef.current = setTimeout(() => {
      if (isScrollingRef.current || Date.now() < cooldownUntilRef.current) {
        return;
      }
      lastSwitchPointerRef.current = {
        x: lastPointerPosRef.current.x,
        y: lastPointerPosRef.current.y,
      };
      cooldownUntilRef.current = Date.now() + 260;
      setActiveIndex(idx);
    }, 65);
  };

  const cancelPendingHover = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  if (posts.length === 0) return null;

  const fixedTotalHeight =
    posts.length > 0
      ? EXPANDED_HEIGHT + (posts.length - 1) * COLLAPSED_HEIGHT
      : 0;

  return (
    <div
      ref={stackRef}
      style={{ overflowAnchor: "none" }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") {
          lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
        }
      }}
      onPointerLeave={cancelPendingHover}
      className="md3-glass-card rounded-[22px] overflow-hidden"
    >
      <div
        style={{ height: `${fixedTotalHeight}px` }}
        className="divide-y divide-[#001427]/10 dark:divide-white/10"
      >
        {posts.map((post, idx) => {
          const isExpanded = idx === activeIndex;
          const readingTime = estimateReadingTime(
            post.content?.html,
            post.excerpt,
          );

          return (
            <Link
              href={getCategoryPostUrl(categorySlug, post.slug)}
              key={post.id}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
                scheduleActivate(idx, e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse" || isExpanded) return;
                lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
                scheduleActivate(idx, e.clientX, e.clientY);
              }}
              onFocus={() => setActiveIndex(idx)}
              style={{
                height: `${isExpanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT}px`,
                overflowAnchor: "none",
              }}
              className="relative block w-full overflow-hidden cursor-pointer flex-shrink-0 transition-[height] duration-350 ease-[cubic-bezier(0.2,0,0,1)] will-change-[height] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--md-sys-color-primary)]"
            >
              {/* Book spine view (collapsed state) */}
              <div
                aria-hidden={isExpanded}
                className={`absolute inset-0 transition-opacity duration-300 ${
                  isExpanded ? "opacity-0 pointer-events-none" : "opacity-100"
                }`}
              >
                {post.featuredImage && (
                  <div className="absolute inset-0 opacity-20 dark:opacity-30">
                    <Image
                      src={post.featuredImage.url}
                      alt={post.title}
                      fill
                      className="object-cover pointer-events-none"
                      draggable={false}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#F4F7FA]/90 via-[#F4F7FA]/65 to-[#F4F7FA]/35 dark:from-[#001427]/90 dark:via-[#001427]/65 dark:to-[#001427]/35" />
                  </div>
                )}

                <div className="absolute inset-0 flex items-center justify-between px-6">
                  <div className="flex-1 mr-4 min-w-0">
                    <h2 className="font-instrument-serif text-2xl font-normal text-[var(--ink-primary)] text-left leading-tight truncate mb-1.5">
                      {post.title}
                    </h2>

                    <div className="flex items-center gap-2.5 text-[var(--ink-muted)]">
                      {post.author?.photo && (
                        <Image
                          src={post.author.photo.url}
                          alt={post.author.name || "Author"}
                          width={18}
                          height={18}
                          className="w-4 h-4 rounded-full object-cover pointer-events-none"
                          draggable={false}
                        />
                      )}
                      <span className="font-inter-tight text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
                        {post.author?.name}
                      </span>
                      <span className="opacity-45">•</span>
                      <time
                        dateTime={post.createdAt}
                        className="font-mono text-[11px] tabular-nums"
                      >
                        {new Date(post.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </time>
                      <span className="opacity-45">•</span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums">
                        <Clock className="w-3 h-3" />
                        {readingTime}
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    <div className="w-3 h-3 bg-[var(--md-sys-color-primary)] rounded-full opacity-80" />
                  </div>
                </div>
              </div>

              {/* Expanded cover preview (active book) */}
              <div
                aria-hidden={!isExpanded}
                className={`absolute inset-0 overflow-hidden bg-[#001427] transition-opacity duration-300 ${
                  isExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              >
                {post.featuredImage && (
                  <div className="absolute inset-0">
                    <Image
                      src={post.featuredImage.url}
                      alt={post.title}
                      fill
                      className="object-cover pointer-events-none"
                      draggable={false}
                    />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#000D1A]/95 via-[#001427]/55 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-7 text-white">
                  <div className="max-w-full space-y-3">
                    {post.category && post.category.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {post.category.slice(0, 3).map((cat) => (
                          <span
                            key={cat.slug}
                            className={`inline-block px-2.5 py-0.5 rounded-full font-inter-tight text-[11px] font-semibold backdrop-blur-sm border ${
                              cat.slug === categorySlug
                                ? "bg-[#A3C9FF]/25 text-[#D3E4FF] border-[#A3C9FF]/40"
                                : "bg-white/15 text-white border-white/20"
                            }`}
                          >
                            {cat.name}
                          </span>
                        ))}
                      </div>
                    )}

                    <h2 className="font-instrument-serif text-3xl font-normal leading-tight line-clamp-2">
                      {post.title}
                    </h2>

                    {post.excerpt && (
                      <p className="font-instrument-sans text-white/85 text-sm leading-relaxed line-clamp-2 max-w-2xl">
                        {post.excerpt}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-3">
                        {post.author?.photo && (
                          <Image
                            src={post.author.photo.url}
                            alt={post.author.name || "Author"}
                            width={32}
                            height={32}
                            className="w-8 h-8 rounded-full border-2 border-white/25 object-cover pointer-events-none"
                            draggable={false}
                          />
                        )}
                        <div>
                          <p className="font-inter-tight font-semibold text-sm">
                            {post.author?.name}
                          </p>
                          <div className="flex items-center gap-1.5 font-mono text-white/75 text-xs tabular-nums">
                            <time dateTime={post.createdAt}>
                              {new Date(post.createdAt).toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                },
                              )}
                            </time>
                            <span>•</span>
                            <span>{readingTime}</span>
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#001427] px-4 py-1.5 font-inter-tight text-xs font-semibold shadow-sm">
                        Read Article
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
