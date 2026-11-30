import Link from "next/link";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import BlogFooter from "@/components/layout/BlogFooter";
import SkyPageBackdrop from "@/components/ui/SkyPageBackdrop";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)] transition-colors duration-300">
      <SkyPageBackdrop />
      <NavbarMenu />

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 pt-28 pb-20">
        <div className="md3-glass-card w-full max-w-lg rounded-[28px] p-8 sm:p-12 text-center space-y-4">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-[#C1121F]">
            ERROR 404
          </p>
          <h1 className="font-instrument-serif text-5xl sm:text-6xl font-normal tracking-[-0.015em] leading-[1.04] text-[var(--ink-primary)]">
            Page not found.
          </h1>
          <p className="font-instrument-sans text-sm sm:text-base text-[var(--md-sys-color-on-surface-variant)] leading-relaxed">
            The article or category you&apos;re looking for may have been moved
            or doesn&apos;t exist.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--md-sys-color-primary)] px-6 font-inter-tight text-xs sm:text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-opacity hover:opacity-92"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </main>

      <BlogFooter />
    </div>
  );
}
