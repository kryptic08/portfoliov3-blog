"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { DotLottie } from "@lottiefiles/dotlottie-react";
import { cn } from "@/lib/utils";

const DotLottieReact = dynamic(
  () =>
    import("@lottiefiles/dotlottie-react").then((mod) => ({
      default: mod.DotLottieReact,
    })),
  {
    ssr: false,
    loading: () => null,
  },
);

const NAV_LOGO_SRC = "/kry-logo-animation.lottie";
// Reverse playback across [0, 171] skips trailing blank frames (171..180) so
// "KIRBY COPE" enters first, followed by "KOC." and the Kirby icon.
const REVERSE_SEGMENT: [number, number] = [0, 171];
const PLAYBACK_SPEED = 0.6;
const STATIC_WORDMARK_FRAME = 123;
const RENDER_CONFIG = {
  autoResize: true,
  freezeOnOffscreen: false,
} as const;

let prefetchedNavLogoPromise: Promise<ArrayBuffer | null> | null = null;

function prefetchNavLogoBuffer(): Promise<ArrayBuffer | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!prefetchedNavLogoPromise) {
    prefetchedNavLogoPromise = fetch(NAV_LOGO_SRC, { cache: "force-cache" })
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null);
  }
  return prefetchedNavLogoPromise;
}

if (typeof window !== "undefined") {
  prefetchNavLogoBuffer();
}

export function NavbarKocLottie() {
  const dotLottieRef = useRef<DotLottie | null>(null);
  const [dotLottie, setDotLottie] = useState<DotLottie | null>(null);
  const [lottieData, setLottieData] = useState<ArrayBuffer | null>(null);
  const [bufferResolved, setBufferResolved] = useState(false);
  const [lottieReady, setLottieReady] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    let cancelled = false;
    prefetchNavLogoBuffer().then((buf) => {
      if (cancelled) return;
      if (buf) setLottieData(buf);
      setBufferResolved(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const handleDotLottieRef = useCallback((instance: DotLottie | null) => {
    dotLottieRef.current = instance;
    setDotLottie(instance);
    if (!instance) {
      setLottieReady(false);
    }
  }, []);

  useEffect(() => {
    if (!dotLottie) return;

    const onLoad = () => {
      setLottieReady(true);
    };

    if (dotLottie.isLoaded) {
      onLoad();
      return;
    }

    dotLottie.addEventListener("load", onLoad);
    return () => {
      dotLottie.removeEventListener("load", onLoad);
    };
  }, [dotLottie]);

  useEffect(() => {
    const instance = dotLottieRef.current;
    if (!instance || !lottieReady) return;

    if (prefersReducedMotion) {
      instance.pause();
      instance.setFrame(STATIC_WORDMARK_FRAME);
      return;
    }

    instance.play();
  }, [lottieReady, prefersReducedMotion]);

  return (
    <span
      className="relative inline-flex items-center justify-center overflow-hidden select-none [--nav-logo-h:26px] sm:[--nav-logo-h:28px]"
      style={{
        height: "calc(var(--nav-logo-h) + 6px)",
        width: "calc(var(--nav-logo-h) * 3.25)",
      }}
    >
      <span className="sr-only">Kirby Cope</span>

      {/* Instant vector wordmark fallback while dotLottie WASM initializes */}
      {!lottieReady && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/kirby-cope-logo.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none h-[var(--nav-logo-h)] w-auto object-contain select-none transition-opacity duration-300 brightness-0 dark:invert"
        />
      )}

      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-1/2 top-1/2 transition-opacity duration-300 brightness-0 dark:invert",
          lottieReady ? "opacity-100" : "opacity-0",
        )}
        style={{
          // Artwork fills 478.5x151.6 inside the 1920x1080 Lottie canvas (14.037% height),
          // matching portfoliov3 HeroLogoAnimation scaling cleanly inside the navbar slot.
          width: "calc(var(--nav-logo-h) * 12.665)",
          height: "calc(var(--nav-logo-h) * 7.124)",
          transform: "translate(-50.2%, -50.4%)",
        }}
      >
        {bufferResolved && (
          <DotLottieReact
            data={lottieData ?? undefined}
            src={lottieData ? undefined : NAV_LOGO_SRC}
            mode="reverse"
            speed={PLAYBACK_SPEED}
            loop={!prefersReducedMotion}
            autoplay={false}
            segment={REVERSE_SEGMENT}
            useFrameInterpolation
            renderConfig={RENDER_CONFIG}
            dotLottieRefCallback={handleDotLottieRef}
            style={{ width: "100%", height: "100%" }}
          />
        )}
      </span>
    </span>
  );
}

export default NavbarKocLottie;
