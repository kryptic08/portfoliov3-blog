"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Check,
  Code2,
  Copy,
  Facebook,
  Github,
  Globe,
  Home,
  Layers,
  Mail,
} from "lucide-react";
import { SvgArrowLine } from "@/components/ui/BrandPrimitives";

const JOURNAL_LINKS = [
  { label: "Home", href: "/", icon: Home },
  { label: "All Blogs", href: "/blog", icon: BookOpen },
  { label: "Categories", href: "/categories", icon: Layers },
] as const;

const ECOSYSTEM_LINKS = [
  { label: "Portfolio (kirbycope.com)", href: "https://kirbycope.com", icon: Globe },
  { label: "Projects", href: "https://kirbycope.com/projects", icon: Code2 },
  { label: "GitHub", href: "https://github.com/kryptic08", icon: Github },
  { label: "Facebook", href: "https://www.facebook.com/kirby.cope.37", icon: Facebook },
] as const;

export default function BlogFooter({
  extraBottomPadding = false,
}: {
  extraBottomPadding?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const email = "contact@kirbycope.com";

  const copyEmail = async () => {
    let ok = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok && typeof document !== "undefined") {
      try {
        const ta = document.createElement("textarea");
        ta.value = email;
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
    setTimeout(() => setCopied(false), 2400);
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer
      className={`relative z-10 w-full border-t border-[#001427]/10 dark:border-white/10 bg-[var(--sky-body-deep)] transition-colors duration-300 ${
        extraBottomPadding ? "pb-24 sm:pb-28" : ""
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5 text-[var(--ink-primary)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/kirby-icon-logo.svg"
                alt=""
                aria-hidden="true"
                className="h-5 w-5 object-contain brightness-0 dark:invert"
              />
              <span className="font-inter-tight font-bold text-sm tracking-[-0.01em]">
                Kirby Cope
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ink-muted)]">
                / Blog
              </span>
            </div>

            <p className="font-instrument-sans text-xs sm:text-[13px] leading-relaxed max-w-sm text-[var(--md-sys-color-on-surface-variant)]">
              Writing on software development, computer science, and practical web engineering.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#001427]/15 dark:border-white/15 bg-white/95 dark:bg-[#061D33]/92 px-3 font-mono text-[11px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--md-sys-color-primary)] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
                    <span>Copy email</span>
                  </>
                )}
              </button>

              <a
                href={`mailto:${email}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-[#C1121F] hover:bg-[#9E0E19] dark:hover:bg-[#D61A28] px-3 font-inter-tight text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-colors"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Get in touch</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Journal Column */}
          <div className="md:col-span-3 space-y-2.5 text-xs">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-muted)]">
              Journal
            </div>
            <ul className="space-y-2 font-inter-tight font-medium text-[var(--md-sys-color-on-surface)]">
              {JOURNAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-2 transition-colors hover:text-[var(--md-sys-color-primary)] hover:underline underline-offset-4"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--md-sys-color-primary)] opacity-85" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Ecosystem Column */}
          <div className="md:col-span-4 space-y-2.5 text-xs">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-muted)]">
              Ecosystem
            </div>
            <ul className="space-y-2 font-inter-tight font-medium text-[var(--md-sys-color-on-surface)]">
              {ECOSYSTEM_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 transition-colors hover:text-[var(--md-sys-color-primary)] hover:underline underline-offset-4"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--md-sys-color-primary)] opacity-85" />
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3 w-3 opacity-65" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Strip with Static SvgArrowLine */}
        <div className="pt-5 border-t border-[#001427]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 text-[11px] text-[var(--ink-muted)]">
          <div className="flex items-center gap-2 font-instrument-sans">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/kirby-icon-logo.svg"
              alt=""
              aria-hidden="true"
              className="h-3.5 w-3.5 object-contain opacity-75 brightness-0 dark:invert"
            />
            <span>
              <strong className="font-inter-tight font-semibold text-[var(--ink-primary)]">
                © {new Date().getFullYear()} Kirby Cope.
              </strong>{" "}
              All rights reserved.
            </span>
          </div>

          <SvgArrowLine
            tipSize={10}
            className="hidden md:inline-flex flex-1 max-w-xs text-[var(--ink-primary)] opacity-35"
          />

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#001427]/15 dark:border-white/15 bg-white/95 dark:bg-[#061D33]/92 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-colors hover:border-[var(--md-sys-color-primary)] cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
          </button>
        </div>
      </div>
    </footer>
  );
}
