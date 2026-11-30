"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";

interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  src: string;
  alt: string;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;

/**
 * Full-viewport image lightbox adapted from Portfolio V3's FullImageLightbox:
 * click/wheel/button zoom up to 350%, drag-to-pan, and Esc/+/-/0 keyboard controls.
 */
export default function ImageModal({
  isOpen,
  onClose,
  src,
  alt,
}: ImageModalProps) {
  const [mounted, setMounted] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const offsetStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const movedDuringDragRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setIsDragging(false);
    }
  }, [isOpen, src]);

  const resetZoom = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const zoomIn = useCallback(() => {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + 0.5).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Number((prev - 0.5).toFixed(2)));
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomIn();
      } else if (e.key === "-") {
        e.preventDefault();
        zoomOut();
      } else if (e.key === "0") {
        e.preventDefault();
        resetZoom();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, zoomIn, zoomOut, resetZoom]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoom((prev) => {
      const next = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, Number((prev + delta).toFixed(2))),
      );
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    if ((e.target as HTMLElement | null)?.closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    movedDuringDragRef.current = false;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    offsetStartRef.current = { ...offset };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      movedDuringDragRef.current = true;
    }
    setOffset({
      x: offsetStartRef.current.x + dx,
      y: offsetStartRef.current.y + dy,
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleImageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (movedDuringDragRef.current) {
      movedDuringDragRef.current = false;
      return;
    }
    if (zoom > 1) {
      resetZoom();
    } else {
      setZoom(2);
    }
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Full-screen image viewer: ${alt}`}
      className="fixed inset-0 z-[10050] flex h-[100dvh] w-screen flex-col bg-[#000C18]/94 text-white backdrop-blur-xl font-inter-tight"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Top Floating Control Bar */}
      <div
        className="relative z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#001427]/80 px-4 sm:px-6 backdrop-blur-md"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="truncate text-sm font-medium text-white/90">{alt}</span>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={resetZoom}
            aria-label="Reset zoom"
            className="inline-flex h-9 min-w-[58px] items-center justify-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 font-mono text-xs font-semibold tabular-nums text-white transition-colors hover:bg-white/20 cursor-pointer"
          >
            {Math.round(zoom * 100)}%
            {zoom > 1 && <RotateCcw className="h-3 w-3 opacity-75" />}
          </button>

          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          <div className="mx-1 h-5 w-px bg-white/15" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close image preview"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Interactive Zoom/Pan Stage */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden p-3 sm:p-6 select-none touch-none"
        onClick={(e) => {
          if (e.target === e.currentTarget && !movedDuringDragRef.current) {
            onClose();
          }
        }}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          onClick={handleImageClick}
          onDragStart={(e) => e.preventDefault()}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
            transition: isDragging
              ? "none"
              : "transform 220ms cubic-bezier(0.2, 0, 0, 1)",
            cursor: zoom > 1 ? (isDragging ? "grabbing" : "grab") : "zoom-in",
          }}
          className="max-h-[calc(100dvh-110px)] max-w-[calc(100vw-24px)] sm:max-w-[calc(100vw-64px)] object-contain will-change-transform rounded-lg"
        />

        <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/10 bg-[#001427]/80 px-3.5 py-1 text-[11px] font-medium text-white/75 backdrop-blur-md">
          {zoom > 1
            ? "Drag to pan • Click image to reset"
            : "Click image or scroll to zoom"}
        </div>
      </div>
    </div>,
    document.body,
  );
}
