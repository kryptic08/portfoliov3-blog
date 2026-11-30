"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useTheme } from "@/context/ThemeProvider";
import { getCategoryUrl } from "@/utils/urls";
import JournalSpreadCarousel, {
  type JournalSpread,
} from "@/components/categories/JournalSpreadCarousel";

const LIGHT_BODY_RGB: readonly [number, number, number] = [
  244 / 255,
  247 / 255,
  250 / 255,
];
const DARK_BODY_RGB: readonly [number, number, number] = [
  0 / 255,
  20 / 255,
  39 / 255,
];

export interface CategoryWithCount {
  id: string;
  name: string;
  slug: string;
  postCount: number;
  categoryThumbnail?: {
    url: string;
  } | null;
}

const FALLBACK_GRADIENTS = [
  "linear-gradient(135deg, #001427 0%, #0B4B84 62%, #1B3651 100%)",
  "linear-gradient(135deg, #061D33 0%, #22354D 58%, #0B4B84 100%)",
  "linear-gradient(135deg, #000D1A 0%, #122C46 60%, #2B4C73 100%)",
  "linear-gradient(135deg, #061B30 0%, #1B3651 55%, #004883 100%)",
];

export default function CategoriesDuoClient({
  categories,
}: {
  categories: CategoryWithCount[];
}) {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [activeIndex, setActiveIndex] = useState(0);

  const spreads: JournalSpread[] = useMemo(
    () =>
      categories.map((cat, idx) => {
        const countLabel = `${cat.postCount || 0} ${
          cat.postCount === 1 ? "post" : "posts"
        }`;
        return {
          id: cat.id || cat.slug,
          label: cat.name,
          image: cat.categoryThumbnail?.url || undefined,
          alt: cat.name,
          paper: FALLBACK_GRADIENTS[idx % FALLBACK_GRADIENTS.length],
          badge: countLabel,
          captionTitle: cat.name,
          captionDescription: `Explore ${countLabel} in ${cat.name} — click the open spread or drag to flip categories.`,
        };
      }),
    [categories],
  );

  const activeCategory = categories[activeIndex] ?? categories[0];

  const handleStep = (delta: number) => {
    if (categories.length <= 1) return;
    setActiveIndex(
      (prev) => (prev + delta + categories.length) % categories.length,
    );
  };

  const handleOpenCategory = (idx: number) => {
    const cat = categories[idx];
    if (cat) {
      router.push(getCategoryUrl(cat.slug));
    }
  };

  return (
    <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-20 flex flex-col gap-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <Link
            href="/blog"
            className="md3-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-4 font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
            <span>Back to Blog</span>
          </Link>

          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)] mb-1">
              TOPICS &amp; ARCHIVES
            </p>
            <h1 className="font-instrument-serif text-4xl sm:text-5xl lg:text-[60px] font-normal tracking-[-0.015em] leading-[1.03] text-[var(--ink-primary)]">
              Categories
            </h1>
          </div>
        </div>

        {/* Prev / Counter / Next Architectural Controls */}
        {categories.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous category"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#001427]/15 dark:border-white/15 bg-white/95 dark:bg-[#061D33]/92 text-[var(--ink-primary)] transition-colors hover:border-[var(--md-sys-color-primary)] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)] px-2">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(categories.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next category"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#001427]/15 dark:border-white/15 bg-white/95 dark:bg-[#061D33]/92 text-[var(--ink-primary)] transition-colors hover:border-[var(--md-sys-color-primary)] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {categories.length === 0 ? (
        <div className="md3-glass-card rounded-[24px] py-16 px-6 text-center">
          <p className="font-inter-tight text-lg font-semibold text-[var(--ink-primary)]">
            No categories found.
          </p>
        </div>
      ) : (
        <>
          {/* Click / Drag / Swipe iPhone Duo Journal Spread Stage */}
          <div className="relative h-[420px] sm:h-[500px] lg:h-[540px] w-full">
            <JournalSpreadCarousel
              spreads={spreads}
              title="Blog Categories"
              height="100%"
              themeMode={isDark ? "dark" : "light"}
              autoPlay={false}
              targetIndex={activeIndex}
              blurBgColorRgb={isDark ? DARK_BODY_RGB : LIGHT_BODY_RGB}
              onIndexChange={setActiveIndex}
              onActiveSpreadClick={handleOpenCategory}
            />
          </div>

          {/* Active Category Action + Quick-Jump Pills */}
          <div className="flex flex-col items-center gap-4 pt-1">
            {activeCategory && (
              <Link
                href={getCategoryUrl(activeCategory.slug)}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--md-sys-color-primary)] px-6 font-inter-tight text-xs sm:text-sm font-semibold text-[var(--md-sys-color-on-primary)] shadow-sm transition-opacity hover:opacity-92"
              >
                <span>
                  Explore {activeCategory.name} (
                  {activeCategory.postCount || 0}{" "}
                  {activeCategory.postCount === 1 ? "post" : "posts"})
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2">
              {categories.map((cat, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 font-inter-tight text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]"
                        : "md3-glass-pill text-[var(--md-sys-color-on-surface)]"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="font-mono text-[10px] opacity-75 tabular-nums">
                      {cat.postCount || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)] text-center">
              Click side fold, drag, or swipe to flip • Click open spread to view posts
            </p>
          </div>
        </>
      )}
    </main>
  );
}
