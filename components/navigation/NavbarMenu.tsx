"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu as MenuIcon, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/context/ThemeProvider";
import { NavbarKocLottie } from "@/components/navigation/NavbarKocLottie";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Blogs", href: "/blog" },
  { label: "Categories", href: "/categories" },
] as const;

function ArchitecturalThemeToggle({ isDark }: { isDark: boolean }) {
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={cn(
        "relative hidden sm:flex h-[38px] w-[70px] items-center justify-between rounded-[8px] border p-[3px] cursor-pointer outline-none transition-colors duration-200",
        "focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]",
        isDark
          ? "bg-[#061D33]/92 border-white/15 text-[#F5F7FA] hover:border-white/35"
          : "bg-white/95 border-[#001427]/15 text-[#001427] hover:border-[#001427]/35",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-[3px] bottom-[3px] w-[30px] rounded-[5px] transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)]",
          isDark ? "left-[35px] bg-white" : "left-[3px] bg-[#001427]",
        )}
      />

      <span
        className={cn(
          "relative z-10 flex h-full w-[30px] items-center justify-center transition-colors duration-200",
          !isDark ? "text-white" : "text-white/50",
        )}
      >
        <Sun className="h-3.5 w-3.5 stroke-[2.2]" />
      </span>

      <span
        className={cn(
          "relative z-10 flex h-full w-[30px] items-center justify-center transition-colors duration-200",
          isDark ? "text-[#001427]" : "text-[#001427]/50",
        )}
      >
        <Moon className="h-3.5 w-3.5 stroke-[2.2]" />
      </span>
    </button>
  );
}

function CompactThemeToggle({ isDark }: { isDark: boolean }) {
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={cn(
        "flex sm:hidden h-[38px] w-[38px] items-center justify-center rounded-[8px] border cursor-pointer outline-none transition-colors duration-200",
        "focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]",
        isDark
          ? "bg-[#061D33]/92 border-white/15 text-[#F5F7FA] hover:border-white/35"
          : "bg-white/95 border-[#001427]/15 text-[#001427] hover:border-[#001427]/35",
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 stroke-[2.1]" />
      ) : (
        <Moon className="h-4 w-4 stroke-[2.1]" />
      )}
    </button>
  );
}

interface NavbarMenuProps {
  className?: string;
}

export default function NavbarMenu({ className }: NavbarMenuProps) {
  const pathname = usePathname();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isDark = mounted ? theme === "dark" : true;

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/blog") {
      return pathname?.startsWith("/blog") || false;
    }
    return pathname?.startsWith(href) || false;
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md transition-colors duration-300",
        "bg-[#F4F7FA]/88 dark:bg-[#001427]/88 border-[#001427]/10 dark:border-white/10",
        className,
      )}
    >
      <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: Animated KOC Lottie + hairline + BLOG */}
        <Link
          href="/"
          aria-label="Kirby Cope Blog — Home"
          className="inline-flex items-center gap-2.5 rounded-md py-1 outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
        >
          <NavbarKocLottie />
          <span
            aria-hidden="true"
            className="h-4 w-px bg-[#001427]/20 dark:bg-white/20"
          />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#4A5E75] dark:text-[#8FA3B8]">
            BLOG
          </span>
        </Link>

        {/* Center: Clean Direct Inline Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden sm:flex items-center gap-1 font-inter-tight text-xs font-semibold"
        >
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]",
                  active
                    ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]"
                    : "text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-glass-pill)] hover:text-[var(--md-sys-color-on-surface)]",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Architectural Controls (Theme Toggle, Portfolio Crimson CTA, Mobile Drawer Key) */}
        <div className="flex items-center gap-2">
          <ArchitecturalThemeToggle isDark={isDark} />
          <CompactThemeToggle isDark={isDark} />

          <a
            href="https://kirbycope.com"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "hidden sm:inline-flex h-[38px] items-center gap-1.5 rounded-[8px] px-3.5 font-inter-tight text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]",
              "bg-[#C1121F] hover:bg-[#9E0E19] dark:hover:bg-[#D61A28]",
            )}
          >
            <span>Portfolio</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className={cn(
              "flex sm:hidden h-[38px] w-[38px] items-center justify-center rounded-[8px] border cursor-pointer outline-none transition-colors duration-200",
              "focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]",
              isDark
                ? "bg-[#061D33]/92 border-white/15 text-[#F5F7FA]"
                : "bg-white/95 border-[#001427]/15 text-[#001427]",
            )}
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <MenuIcon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Simple Static Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="sm:hidden border-t border-[#001427]/10 dark:border-white/10 bg-[#F4F7FA]/96 dark:bg-[#001427]/96 backdrop-blur-xl px-4 py-3">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-1 font-inter-tight text-sm font-semibold"
          >
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 transition-colors",
                    active
                      ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]"
                      : "text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-glass-pill)]",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <a
              href="https://kirbycope.com"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-[#C1121F] px-4 font-inter-tight text-xs font-bold uppercase tracking-[0.12em] text-white"
            >
              <span>Portfolio</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
