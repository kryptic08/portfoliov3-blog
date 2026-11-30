"use client";
/* eslint-disable @next/next/no-img-element */

import * as React from "react";
import { DuoFoldWebGLEngine } from "@/components/categories/duoFoldWebGL";

/** One open double page. The image runs across both pages and folds at the spine. */
export type JournalSpread = {
  id?: string;
  label?: string;
  image?: string;
  alt?: string;
  imagePosition?: string;
  /** Paper colour when there is no image, or under it while it loads. */
  paper?: string;
  /** Optional top-left badge text (e.g., "6 posts"). */
  badge?: string;
  /** Optional editorial caption rendered over a bottom-only gradient on the spread. */
  captionTitle?: string;
  captionDescription?: string;
};

export interface JournalSpreadCarouselProps {
  spreads: JournalSpread[];
  title?: string;
  height?: string;
  initialIndex?: number;
  /** Controlled index driven by Prev/Next buttons or category jump pills. */
  targetIndex?: number;
  /** Milliseconds between automatic page turns; false turns it off. */
  autoPlay?: number | false;
  themeMode?: "light" | "dark";
  /** Normalized RGB [r, g, b] in 0..1 used behind the Duo-Fold blur. */
  blurBgColorRgb?: readonly [number, number, number];
  onIndexChange?: (index: number) => void;
  /** Fired when clicking the already-open center spread without dragging. */
  onActiveSpreadClick?: (index: number) => void;
  className?: string;
}

const OPEN = 0;
const CLOSED = 180;

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep01(value: number): number {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

export function spreadAspect(stageW: number, stageH: number): number {
  return stageW < 640 && stageH > stageW ? 0.9 : 1.28;
}

export function spreadWidth(stageW: number, stageH: number): number {
  if (stageW <= 0 || stageH <= 0) return 0;
  const narrow = stageW < 640;
  return Math.round(
    Math.min(
      stageW * (narrow ? 0.78 : 0.46),
      stageH * 0.84 * spreadAspect(stageW, stageH),
      640,
    ),
  );
}

/**
 * True One-Sided iPhone Duo Pose (ported directly from Portfolio V3 ProjectsShowcaseSection):
 * - Left half (0..50%) stays stationary (0deg) and sharp.
 * - Right flap (50..100%) folds (0deg <-> -180deg) with Duo-Fold frosted-glass blur.
 */
export function poseFor(p: number, w: number) {
  const d = Math.abs(p);
  const a = d < 1 ? d : 1;
  const s = p < 0 ? -1 : 1;
  const out = d > 1 ? d - 1 : 0;

  const foldEased = smoothstep01(a);
  const right = -(OPEN + CLOSED * foldEased);

  const visualCenterX = s * (a * (w * 0.94) + out * w * 0.14);
  const x = visualCenterX + 0.25 * w * foldEased;
  const z = -(a * w * 0.30 + out * w * 0.08);
  const yaw = -s * a * 12;

  const absRight = Math.abs(right);
  const innerNormRight =
    absRight < 92 ? Math.pow(clamp(absRight / 86, 0, 1), 0.62) : 1;
  const outerNormRight =
    absRight > 88 ? Math.pow(clamp((180 - absRight) / 86, 0, 1), 0.62) : 0;

  return {
    x,
    z,
    yaw,
    zIndex: Math.round(100 - d * 20),
    left: OPEN,
    right,
    foldEased,
    shadeRight: clamp(Math.sin((absRight * Math.PI) / 180) * 0.28, 0, 0.28),
    stackDim: a * 0.12,
    innerNormRight,
    outerNormRight,
    innerTiltRight: innerNormRight * 45,
    outerTiltRight: outerNormRight * 45,
    hidden: d > 4.2,
  };
}

export function settle(pos: number, velocity: number, n: number): number {
  return clamp(
    Math.round(pos + clamp(velocity * 0.18, -1.5, 1.5)),
    0,
    Math.max(0, n - 1),
  );
}

export function durationFor(steps: number): number {
  return steps <= 0 ? 0 : Math.round(680 * Math.sqrt(Math.min(steps, 12)));
}

export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

const CSS =
  ".jsc-root{position:relative;width:100%;display:grid;grid-template-rows:minmax(0,1fr);overflow:visible;" +
  "background:transparent;outline:none;user-select:none;-webkit-user-select:none;container-type:inline-size}" +
  ".jsc-root[data-theme=light]{color:#001427}" +
  ".jsc-root[data-theme=dark]{color:#f5f7fa}" +
  ".jsc-root:focus-visible{box-shadow:inset 0 0 0 2px rgba(11,75,132,.45);border-radius:16px}" +
  ".jsc-root[data-theme=dark]:focus-visible{box-shadow:inset 0 0 0 2px rgba(163,201,255,.5)}" +
  ".jsc-stage{position:relative;touch-action:pan-y;cursor:grab}" +
  ".jsc-stage[data-drag]{cursor:grabbing}" +
  ".jsc-floor{position:absolute;left:50%;top:calc(50% + var(--jsc-h) * .515);width:calc(var(--jsc-w) * .96);height:calc(var(--jsc-h) * .09);" +
  "transform:translate(-50%,-50%) scaleX(var(--jsc-fsx,1));border-radius:50%;pointer-events:none;filter:blur(calc(var(--jsc-w) * .018));}" +
  ".jsc-root[data-theme=light] .jsc-floor{background:radial-gradient(ellipse at 50% 50%,rgba(0,20,39,.18) 0%,rgba(0,20,39,.07) 48%,rgba(0,20,39,0) 76%)}" +
  ".jsc-root[data-theme=dark] .jsc-floor{background:radial-gradient(ellipse at 50% 50%,rgba(0,4,10,.68) 0%,rgba(0,4,10,.26) 48%,rgba(0,4,10,0) 76%)}" +
  ".jsc-view{position:absolute;inset:0;perspective:calc(var(--jsc-w) * 2.3);perspective-origin:50% 48%}" +
  ".jsc-scene{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}" +
  ".jsc-item{position:absolute;left:0;top:0;transform-style:preserve-3d;visibility:hidden;cursor:pointer}" +
  ".jsc-page{position:absolute;top:calc(var(--jsc-h) * -.5);width:calc(var(--jsc-w) * .5);height:var(--jsc-h);transform-style:preserve-3d}" +
  ".jsc-page[data-side=l]{left:calc(var(--jsc-w) * -.5);transform-origin:100% 50%}" +
  ".jsc-page[data-side=r]{left:0;transform-origin:0 50%}" +
  ".jsc-face{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;" +
  "background:#071c31;--jsc-stroke:rgba(255,255,255,.22)}" +
  ".jsc-root[data-theme=light] .jsc-face{background:#0b2640;--jsc-stroke:rgba(0,20,39,.22)}" +
  ".jsc-root[data-theme=dark] .jsc-face{background:#071c31;--jsc-stroke:rgba(245,247,250,.24)}" +
  ".jsc-face::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:6;border-radius:inherit;box-sizing:border-box;border:1px solid var(--jsc-stroke)}" +
  ".jsc-page[data-side=l]>.jsc-face[data-face=inner]::after{border-right:0}" +
  ".jsc-page[data-side=r]>.jsc-face[data-face=inner]::after{border-left:0}" +
  ".jsc-face[data-face=inner]{transform:translateZ(.5px)}" +
  ".jsc-face[data-face=outer]{transform:rotateY(180deg) translateZ(2px)}" +
  ".jsc-page[data-side=l]>.jsc-face[data-face=inner]{border-radius:calc(var(--jsc-w) * .034) 0 0 calc(var(--jsc-w) * .034)}" +
  ".jsc-page[data-side=r]>.jsc-face[data-face=inner]{border-radius:0 calc(var(--jsc-w) * .034) calc(var(--jsc-w) * .034) 0}" +
  ".jsc-page[data-side=r]>.jsc-face[data-face=outer]{border-radius:calc(var(--jsc-w) * .034) calc(var(--jsc-w) * .022) calc(var(--jsc-w) * .022) calc(var(--jsc-w) * .034)}" +
  ".jsc-sheet{position:absolute;top:0;width:var(--jsc-w);height:var(--jsc-h);pointer-events:none}" +
  ".jsc-page[data-side=l]>.jsc-face[data-face=inner]>.jsc-sheet{left:0}" +
  ".jsc-page[data-side=r]>.jsc-face[data-face=inner]>.jsc-sheet{left:calc(var(--jsc-w) * -.5);filter:var(--jsc-fb-i,none)}" +
  ".jsc-page[data-side=r]>.jsc-face[data-face=outer]>.jsc-sheet{left:0;filter:var(--jsc-fb-o,none)}" +
  ".jsc-bg{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;display:block}" +
  ".jsc-bottom-grad{position:absolute;left:0;right:0;bottom:0;height:64%;pointer-events:none;" +
  "background:linear-gradient(to top,rgba(0,9,18,.94) 0%,rgba(0,11,22,.76) 35%,rgba(0,13,26,.36) 66%,rgba(0,14,28,0) 100%)}" +
  ".jsc-fold-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:2;opacity:0}" +
  ".jsc-caption-layer{position:absolute;top:0;width:var(--jsc-w);height:var(--jsc-h);pointer-events:none;z-index:3;" +
  "opacity:var(--jsc-co,1);filter:blur(var(--jsc-cb,0px))}" +
  ".jsc-page[data-side=l]>.jsc-face[data-face=inner]>.jsc-caption-layer{left:0}" +
  ".jsc-page[data-side=r]>.jsc-face[data-face=inner]>.jsc-caption-layer{left:calc(var(--jsc-w) * -.5)}" +
  ".jsc-badge{position:absolute;left:5%;top:5%;display:inline-flex;align-items:center;padding:.35em .85em;border-radius:999px;" +
  "background:rgba(0,14,28,.55);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);" +
  "font-family:var(--font-geist-mono),monospace;font-size:clamp(10px,calc(var(--jsc-w) * .018),12px);font-weight:600;color:#fff}" +
  ".jsc-caption{position:absolute;left:5%;right:5%;bottom:6%;pointer-events:none;color:#ffffff}" +
  ".jsc-caption-title{display:block;margin:0;font-family:var(--font-instrument-serif),Georgia,serif;font-weight:400;" +
  "font-size:clamp(22px,calc(var(--jsc-w) * .06),46px);line-height:1.04;letter-spacing:-.02em;text-shadow:0 2px 18px rgba(0,0,0,.85)}" +
  ".jsc-caption-desc{margin:.42em 0 0;max-width:84%;font-family:var(--font-instrument-sans),system-ui,sans-serif;" +
  "font-size:clamp(11px,calc(var(--jsc-w) * .02),15px);line-height:1.48;color:rgba(255,255,255,.88);text-shadow:0 1px 12px rgba(0,0,0,.85);" +
  "display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
  ".jsc-cover-caption{position:absolute;inset:0;pointer-events:none;z-index:3;opacity:var(--jsc-oco,1);filter:blur(var(--jsc-ocb,0px))}" +
  ".jsc-cover-caption-inner{position:absolute;left:8%;right:8%;bottom:6%;color:#ffffff}" +
  ".jsc-cover-title{display:block;margin:0;font-family:var(--font-instrument-serif),Georgia,serif;font-weight:400;" +
  "font-size:clamp(17px,calc(var(--jsc-w) * .042),30px);line-height:1.06;letter-spacing:-.02em;text-shadow:0 2px 16px rgba(0,0,0,.88)}" +
  ".jsc-cover-desc{margin:.38em 0 0;font-family:var(--font-instrument-sans),system-ui,sans-serif;" +
  "font-size:clamp(10px,calc(var(--jsc-w) * .017),13px);line-height:1.45;color:rgba(255,255,255,.86);text-shadow:0 1px 10px rgba(0,0,0,.88);" +
  "display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
  ".jsc-gutter{position:absolute;inset:0;pointer-events:none;z-index:4}" +
  ".jsc-page[data-side=l]>.jsc-face[data-face=inner]>.jsc-gutter{background:linear-gradient(90deg,rgba(255,255,255,0) 88%,rgba(0,14,28,.08) 96%,rgba(0,14,28,.22))}" +
  ".jsc-page[data-side=r]>.jsc-face[data-face=inner]>.jsc-gutter{background:linear-gradient(270deg,rgba(255,255,255,0) 88%,rgba(0,14,28,.08) 96%,rgba(0,14,28,.22))}" +
  ".jsc-shade{position:absolute;inset:0;background:#000d1a;opacity:var(--jsc-s,0);pointer-events:none;z-index:5}" +
  ".jsc-root[data-theme=light] .jsc-shade{opacity:calc(var(--jsc-s,0) * .45)}" +
  ".jsc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}";

function Sheet({ spread }: { spread: JournalSpread }) {
  const isExternalImage = Boolean(
    spread.image && /^https?:\/\//i.test(spread.image),
  );
  const [useCors, setUseCors] = React.useState(true);

  React.useEffect(() => {
    setUseCors(true);
  }, [spread.image]);

  return (
    <div
      className="jsc-sheet"
      style={{
        background:
          spread.paper ||
          "linear-gradient(135deg, #001427 0%, #0B4B84 62%, #1B3651 100%)",
      }}
    >
      {spread.image ? (
        <img
          className="jsc-bg"
          src={spread.image}
          crossOrigin={isExternalImage && useCors ? "anonymous" : undefined}
          onError={() => {
            if (isExternalImage && useCors) setUseCors(false);
          }}
          alt=""
          draggable={false}
          decoding="async"
          style={{ maxWidth: "none", objectPosition: spread.imagePosition }}
        />
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 800 500"
          preserveAspectRatio="xMidYMid slice"
          className="jsc-bg"
          style={{ opacity: 0.25 }}
        >
          <g fill="none" stroke="#A3C9FF" strokeWidth="1.25">
            <path d="M-40 100 C 160 20, 300 220, 520 140 C 660 90, 740 50, 860 110" />
            <path d="M-40 230 C 180 140, 340 330, 560 250 C 690 205, 760 160, 860 220" />
            <path d="M-40 370 C 200 280, 380 440, 600 370 C 710 335, 780 295, 860 350" />
          </g>
        </svg>
      )}
      {(spread.captionTitle || spread.captionDescription) && (
        <div className="jsc-bottom-grad" aria-hidden="true" />
      )}
    </div>
  );
}

function SheetCaption({
  spread,
  side,
}: {
  spread: JournalSpread;
  side: "l" | "r";
}) {
  if (!spread.captionTitle && !spread.captionDescription && !spread.badge) {
    return null;
  }
  const isRightHalf = side === "r";
  return (
    <div className="jsc-caption-layer" aria-hidden={isRightHalf || undefined}>
      {spread.badge && <span className="jsc-badge">{spread.badge}</span>}
      <div className="jsc-caption">
        {spread.captionTitle ? (
          isRightHalf ? (
            <span className="jsc-caption-title">{spread.captionTitle}</span>
          ) : (
            <h2 className="jsc-caption-title">{spread.captionTitle}</h2>
          )
        ) : null}
        {spread.captionDescription ? (
          <p className="jsc-caption-desc">{spread.captionDescription}</p>
        ) : null}
      </div>
    </div>
  );
}

function CoverCaption({ spread }: { spread: JournalSpread }) {
  if (!spread.captionTitle && !spread.captionDescription && !spread.badge) {
    return null;
  }
  return (
    <div className="jsc-cover-caption" aria-hidden="true">
      {spread.badge && <span className="jsc-badge">{spread.badge}</span>}
      <div className="jsc-cover-caption-inner">
        {spread.captionTitle ? (
          <span className="jsc-cover-title">{spread.captionTitle}</span>
        ) : null}
        {spread.captionDescription ? (
          <p className="jsc-cover-desc">{spread.captionDescription}</p>
        ) : null}
      </div>
    </div>
  );
}

const DEFAULT_DARK_RGB: readonly [number, number, number] = [
  0 / 255,
  20 / 255,
  39 / 255,
];

export default function JournalSpreadCarousel({
  spreads,
  title = "Categories",
  height = "100%",
  initialIndex = 0,
  targetIndex,
  autoPlay = false,
  themeMode = "dark",
  blurBgColorRgb = DEFAULT_DARK_RGB,
  onIndexChange,
  onActiveSpreadClick,
  className,
}: JournalSpreadCarouselProps) {
  const n = spreads.length;
  const start = clamp(Math.round(initialIndex), 0, Math.max(0, n - 1));
  const [index, setIndex] = React.useState(start);
  const [reduced, setReduced] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const floorRef = React.useRef<HTMLDivElement | null>(null);
  const items = React.useRef<(HTMLDivElement | null)[]>([]);
  const pages = React.useRef<(HTMLDivElement | null)[]>([]);
  const flapCanvases = React.useRef<(HTMLCanvasElement | null)[]>([]);
  const flapRenderKeys = React.useRef<(string | undefined)[]>([]);
  const engineRef = React.useRef<DuoFoldWebGLEngine | null>(null);

  const width = React.useRef(0);
  const heightPx = React.useRef(0);
  const pos = React.useRef(start);
  const target = React.useRef(start);
  const tween = React.useRef<null | {
    from: number;
    to: number;
    t0: number;
    dur: number;
    ease: (t: number) => number;
  }>(null);
  const raf = React.useRef(0);
  const drag = React.useRef<null | {
    id: number;
    x: number;
    from: number;
    lastX: number;
    lastT: number;
    v: number;
    moved: boolean;
  }>(null);
  const touched = React.useRef(false);
  const reducedRef = React.useRef(false);

  const onIndexRef = React.useRef(onIndexChange);
  onIndexRef.current = onIndexChange;
  const onActiveClickRef = React.useRef(onActiveSpreadClick);
  onActiveClickRef.current = onActiveSpreadClick;

  const spreadsRef = React.useRef(spreads);
  spreadsRef.current = spreads;
  const bgRgbRef = React.useRef(blurBgColorRgb);
  bgRgbRef.current = blurBgColorRgb;

  const paint = React.useCallback(() => {
    const w = width.current;
    const h = heightPx.current;
    if (!w || !h) return;

    const engine = engineRef.current;
    const allowBlur = !reducedRef.current && Boolean(engine?.isAvailable());
    const bg = bgRgbRef.current;
    const bgKey = `${bg[0].toFixed(3)},${bg[1].toFixed(3)},${bg[2].toFixed(3)}`;
    const halfW = Math.max(2, Math.round(w * 0.5));
    const currentSpreads = spreadsRef.current;

    if (floorRef.current) {
      floorRef.current.style.setProperty("--jsc-fsx", "1.000");
    }

    const paintFlapFace = (
      slotIdx: number,
      imgUrl: string | undefined,
      isVisibleFace: boolean,
      tiltDeg: number,
      hingeSide: 1 | -1,
      halfMode: -1 | 1,
      tag: string,
    ): boolean => {
      const canvas = flapCanvases.current[slotIdx];
      if (!canvas) return false;
      if (allowBlur && isVisibleFace && imgUrl && tiltDeg > 0.25 && engine) {
        const tiltQ = Math.round(tiltDeg * 4);
        const key = `${imgUrl}|${tag}|${tiltQ}|${bgKey}|${halfW}x${h}`;
        let drawn = flapRenderKeys.current[slotIdx] === key;
        if (!drawn) {
          drawn = engine.renderToCanvas(canvas, halfW, h, {
            imageUrl: imgUrl,
            tiltDegrees: tiltDeg,
            hingeSide,
            vertical: false,
            halfMode,
            blurSpread: 0.36,
            darkening: 0.022,
            eyeFactor: 3.6,
            bottomScrim: true,
            bgColorRgb: bg,
          });
          if (drawn) flapRenderKeys.current[slotIdx] = key;
        }
        const alpha = drawn ? clamp((tiltDeg - 0.25) / 1.6, 0, 1) : 0;
        canvas.style.opacity = alpha.toFixed(3);
        return drawn;
      }
      canvas.style.opacity = "0";
      return false;
    };

    for (let i = 0; i < currentSpreads.length; i++) {
      const el = items.current[i];
      if (!el) continue;
      const p = i - pos.current;
      const q = poseFor(p, w);
      if (q.hidden) {
        el.style.visibility = "hidden";
        continue;
      }
      el.style.visibility = "visible";
      el.style.zIndex = String(q.zIndex);

      el.style.transform =
        "translate3d(" +
        q.x.toFixed(2) +
        "px,0," +
        q.z.toFixed(2) +
        "px) rotateY(" +
        q.yaw.toFixed(2) +
        "deg)";

      const spread = currentSpreads[i];
      const imgUrl = spread?.image;
      const l = pages.current[i * 2];
      const r = pages.current[i * 2 + 1];

      const absRight = Math.abs(q.right);
      const openRatio = clamp((105 - absRight) / 65, 0, 1);

      if (l) {
        l.style.transform = "rotateY(0deg)";
        l.style.setProperty("--jsc-s", q.stackDim.toFixed(3));
        l.style.setProperty("--jsc-co", smoothstep01(openRatio).toFixed(3));
        l.style.setProperty("--jsc-cb", "0px");
      }

      if (r) {
        r.style.transform = "rotateY(" + q.right.toFixed(2) + "deg)";
        r.style.setProperty(
          "--jsc-s",
          Math.max(q.shadeRight, q.stackDim).toFixed(3),
        );
        const capOpacity = allowBlur
          ? 1 - smoothstep01(clamp(q.innerNormRight / 0.62, 0, 1))
          : 1;
        const capBlur = allowBlur ? q.innerNormRight * 14 : 0;
        r.style.setProperty("--jsc-co", capOpacity.toFixed(3));
        r.style.setProperty("--jsc-cb", capBlur.toFixed(1) + "px");

        const covOpacity = allowBlur
          ? 1 - smoothstep01(clamp((q.outerNormRight - 0.15) / 0.55, 0, 1))
          : 1;
        const covBlur = allowBlur ? q.outerNormRight * 14 : 0;
        r.style.setProperty("--jsc-oco", covOpacity.toFixed(3));
        r.style.setProperty("--jsc-ocb", covBlur.toFixed(1) + "px");
      }

      const inRange = Math.abs(p) <= 2.2;
      const rightInnerVisible = inRange && absRight < 92;
      const rightOuterVisible = inRange && absRight > 88;

      const innerDrawn = paintFlapFace(
        i * 2 + 0,
        imgUrl,
        rightInnerVisible,
        q.innerTiltRight,
        -1,
        1,
        "RI",
      );
      const outerDrawn = paintFlapFace(
        i * 2 + 1,
        imgUrl,
        rightOuterVisible,
        q.outerTiltRight,
        1,
        -1,
        "RO",
      );

      if (r) {
        const fbInner =
          !reducedRef.current &&
          rightInnerVisible &&
          !innerDrawn &&
          q.innerTiltRight > 0.25
            ? "blur(" + (q.innerNormRight * 18).toFixed(1) + "px)"
            : "none";
        const fbOuter =
          !reducedRef.current &&
          rightOuterVisible &&
          !outerDrawn &&
          q.outerTiltRight > 0.25
            ? "blur(" + (q.outerNormRight * 18).toFixed(1) + "px)"
            : "none";
        r.style.setProperty("--jsc-fb-i", fbInner);
        r.style.setProperty("--jsc-fb-o", fbOuter);
      }
    }
  }, []);

  const paintRef = React.useRef(paint);
  paintRef.current = paint;

  React.useEffect(() => {
    const engine = new DuoFoldWebGLEngine(() => {
      flapRenderKeys.current = [];
      paintRef.current();
    });
    engineRef.current = engine;
    const initialUrls = spreadsRef.current
      .map((s) => s.image)
      .filter((u): u is string => Boolean(u));
    engine.preload(initialUrls);
    return () => {
      engine.dispose();
      engineRef.current = null;
      flapRenderKeys.current = [];
    };
  }, []);

  React.useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const urls = spreads
      .map((s) => s.image)
      .filter((u): u is string => Boolean(u));
    engine.preload(urls);
  }, [spreads]);

  const frame = React.useCallback(
    (t: number) => {
      raf.current = 0;
      const tw = tween.current;
      if (tw) {
        const k = tw.dur > 0 ? clamp((t - tw.t0) / tw.dur, 0, 1) : 1;
        pos.current = tw.from + (tw.to - tw.from) * tw.ease(k);
        if (k >= 1) tween.current = null;
      }
      paint();
      if (tween.current) raf.current = requestAnimationFrame(frame);
    },
    [paint],
  );

  const kick = React.useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame(frame);
  }, [frame]);

  const go = React.useCallback(
    (to: number, ease = easeInOut) => {
      const next = clamp(to, 0, Math.max(0, n - 1));
      if (next !== target.current) {
        target.current = next;
        setIndex(next);
        onIndexRef.current?.(next);
      }
      const dur = reducedRef.current
        ? 0
        : durationFor(Math.abs(next - pos.current));
      tween.current = {
        from: pos.current,
        to: next,
        t0: performance.now(),
        dur,
        ease,
      };
      kick();
    },
    [n, kick],
  );

  // Sync external controlled targetIndex (from Prev/Next buttons or category jump pills)
  React.useEffect(() => {
    if (
      typeof targetIndex === "number" &&
      targetIndex !== target.current &&
      n > 0
    ) {
      go(targetIndex);
    }
  }, [targetIndex, n, go]);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => {
      reducedRef.current = mq.matches;
      setReduced(mq.matches);
    };
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  React.useEffect(() => {
    const stage = stageRef.current;
    const root = rootRef.current;
    if (!stage || !root) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width: sw, height: sh } = entry.contentRect;
      const w = spreadWidth(sw, sh);
      const h = Math.round(w / spreadAspect(sw, sh));
      width.current = w;
      heightPx.current = h;
      flapRenderKeys.current = [];
      root.style.setProperty("--jsc-w", w + "px");
      root.style.setProperty("--jsc-h", h + "px");
      paint();
    });
    ro.observe(stage);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [paint]);

  React.useEffect(() => {
    if (pos.current > n - 1) go(n - 1);
    else paint();
  }, [n, go, paint]);

  const bgR = blurBgColorRgb[0];
  const bgG = blurBgColorRgb[1];
  const bgB = blurBgColorRgb[2];
  React.useEffect(() => {
    paint();
  }, [bgR, bgG, bgB, paint]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!autoPlay || reduced || n < 2 || !root) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(root);
    const id = window.setInterval(() => {
      if (touched.current || !visible || document.hidden || drag.current) return;
      go(target.current >= n - 1 ? 0 : target.current + 1);
    }, autoPlay);
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, [autoPlay, reduced, n, go]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || n < 1) return;
    touched.current = true;
    tween.current = null;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      from: pos.current,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const w = width.current;
    if (!d || d.id !== e.pointerId || !w) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      setDragging(true);
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.v =
      d.v * 0.6 + (-(e.clientX - d.lastX) / (w * 0.42) / (dt / 1000)) * 0.4;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    pos.current = clamp(d.from - dx / (w * 0.42), -0.3, n - 0.7);
    kick();
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (d.moved) {
      go(settle(pos.current, d.v, n), easeOut);
      return;
    }
    const hit = (e.target as HTMLElement).closest("[data-i]");
    const i = hit ? Number(hit.getAttribute("data-i")) : target.current;
    if (hit && i === target.current && onActiveClickRef.current) {
      onActiveClickRef.current(i);
      return;
    }
    go(i);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      PageDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
      PageUp: -1,
    };
    if (e.target !== e.currentTarget) return;
    if (e.key in map) go(target.current + map[e.key]);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(n - 1);
    else if (e.key === "Enter" || e.key === " ") {
      onActiveClickRef.current?.(target.current);
    } else return;
    e.preventDefault();
    touched.current = true;
  };

  // Horizontal trackpad swipe
  const wheel = React.useRef({ acc: 0, at: 0 });
  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const w = wheel.current;
      w.acc += e.deltaX;
      if (Math.abs(w.acc) < 40 || e.timeStamp - w.at < 320) return;
      touched.current = true;
      w.at = e.timeStamp;
      go(target.current + (w.acc > 0 ? 1 : -1));
      w.acc = 0;
    };
    stage.addEventListener("wheel", onWheel, { passive: true });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [go]);

  const current = spreads[index];

  return (
    <div
      ref={rootRef}
      className={"jsc-root" + (className ? " " + className : "")}
      data-theme={themeMode}
      style={{ height }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={title}
      onKeyDown={onKeyDown}
    >
      <style>{CSS}</style>

      <div
        ref={stageRef}
        className="jsc-stage"
        data-drag={dragging ? "" : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div ref={floorRef} className="jsc-floor" aria-hidden="true" />

        <div className="jsc-view">
          <div className="jsc-scene">
            {spreads.map((s, i) => (
              <div
                key={s.id ?? i}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className="jsc-item"
                data-i={i}
                role="group"
                aria-roledescription="spread"
                aria-label={
                  (s.label ?? "Spread " + (i + 1)) +
                  ", " +
                  (i + 1) +
                  " of " +
                  n
                }
                aria-hidden={i !== index}
              >
                {s.alt ? <span className="jsc-sr">{s.alt}</span> : null}

                {/* Stationary Left Half (always flat & sharp) */}
                <div
                  ref={(el) => {
                    pages.current[i * 2] = el;
                  }}
                  className="jsc-page"
                  data-side="l"
                >
                  <div className="jsc-face" data-face="inner">
                    <Sheet spread={s} />
                    <SheetCaption spread={s} side="l" />
                    <div className="jsc-gutter" />
                    <div className="jsc-shade" />
                  </div>
                </div>

                {/* Swinging Right Flap (folds -180deg <-> 0deg with WebGL Duo-Fold blur) */}
                <div
                  ref={(el) => {
                    pages.current[i * 2 + 1] = el;
                  }}
                  className="jsc-page"
                  data-side="r"
                >
                  <div className="jsc-face" data-face="inner">
                    <Sheet spread={s} />
                    {!reduced && s.image && (
                      <canvas
                        ref={(el) => {
                          flapCanvases.current[i * 2 + 0] = el;
                        }}
                        aria-hidden="true"
                        className="jsc-fold-canvas"
                      />
                    )}
                    <SheetCaption spread={s} side="r" />
                    <div className="jsc-gutter" />
                    <div className="jsc-shade" />
                  </div>

                  <div className="jsc-face" data-face="outer">
                    <Sheet spread={s} />
                    {!reduced && s.image && (
                      <canvas
                        ref={(el) => {
                          flapCanvases.current[i * 2 + 1] = el;
                        }}
                        aria-hidden="true"
                        className="jsc-fold-canvas"
                      />
                    )}
                    <CoverCaption spread={s} />
                    <div className="jsc-shade" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="jsc-sr" aria-live="polite">
        {current
          ? (current.label ?? "Spread " + (index + 1)) +
            ", " +
            (index + 1) +
            " of " +
            n
          : ""}
      </p>
    </div>
  );
}
