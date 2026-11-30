import React from "react";
import { cn } from "@/lib/utils";

/**
 * Static topographic contour texture evocative of Mt. Mayon & Bicol elevation lines.
 */
export function LnTopographyPattern({
  stroke = "#0B4B84",
  className,
}: {
  stroke?: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={cn("pointer-events-none select-none", className)}
    >
      <g fill="none" stroke={stroke} strokeWidth="1.25" opacity="0.65">
        <path d="M-80 140 C 180 60, 320 260, 560 190 C 810 115, 960 20, 1280 130" />
        <path d="M-60 250 C 210 150, 360 360, 620 280 C 880 195, 1020 95, 1290 220" />
        <path d="M-100 390 C 160 290, 350 470, 650 385 C 940 300, 1060 210, 1320 340" />
        <path d="M-90 540 C 190 450, 380 610, 690 515 C 980 425, 1110 340, 1340 480" />
        <path d="M-70 690 C 220 590, 410 730, 740 645 C 1020 570, 1150 485, 1350 610" />
        <path d="M220 840 C 260 660, 390 540, 560 580 C 730 620, 780 760, 740 860" />
        <path d="M840 -60 C 780 120, 920 270, 1120 230 C 1220 210, 1270 120, 1240 -50" />
      </g>
    </svg>
  );
}

function OutwardSemiCircleTip({
  direction,
  size = 12,
}: {
  direction: "right" | "left";
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.375)}
      viewBox="0 0 16 22"
      fill="none"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
      style={{ transform: direction === "left" ? "rotate(180deg)" : undefined }}
    >
      <line x1="0" y1="11" x2="14" y2="11" stroke="currentColor" strokeWidth="1" />
      <path
        d="M 5 3 A 7 7 0 0 0 14 11"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M 5 19 A 7 7 0 0 1 14 11"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Static 1px architectural hairline with outward-opening dual semi-circle terminals.
 */
export function SvgArrowLine({
  className,
  tipSize = 10,
}: {
  className?: string;
  tipSize?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("inline-flex items-center justify-center", className)}
    >
      <OutwardSemiCircleTip direction="left" size={tipSize} />
      <span className="h-px flex-1 min-w-[24px] bg-current opacity-85" />
      <OutwardSemiCircleTip direction="right" size={tipSize} />
    </div>
  );
}
