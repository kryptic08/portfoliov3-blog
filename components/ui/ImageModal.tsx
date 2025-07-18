"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useEffect } from "react";

interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  src: string;
  alt: string;
}

export default function ImageModal({
  isOpen,
  onClose,
  src,
  alt,
}: ImageModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-gray-950/90" />

      {/* Modal Content */}
      <div
        className="relative flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 z-10 w-10 h-10 bg-gray-950/90 backdrop-blur-sm rounded-full border border-gray-700/50 hover:bg-gray-900 hover:border-gray-600 transition-all flex items-center justify-center shadow-xl"
          title="Close modal (ESC)"
        >
          <X className="w-4 h-4 text-white" />
        </button>

        {/* Glass Image Container */}
        <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg overflow-hidden shadow-2xl">
          <Image
            src={src}
            alt={alt}
            width={1200}
            height={800}
            className="block max-w-[95vw] max-h-[95vh] w-auto h-auto object-contain pointer-events-none select-none"
            priority
            quality={95}
          />
        </div>

        {/* Mobile-friendly tap area indicator */}
        <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 sm:hidden">
          <div className="bg-gray-950/80 backdrop-blur-sm px-4 py-2 rounded-full border border-gray-700/50">
            <p className="text-white/80 text-[10px]">Tap outside to close</p>
          </div>
        </div>
      </div>
    </div>
  );
}
