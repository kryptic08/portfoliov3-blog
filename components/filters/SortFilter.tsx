"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

interface SortFilterProps {
  sortOrder: string;
  selectedCategory: string | null;
}

export default function SortFilter({
  sortOrder,
  selectedCategory,
}: SortFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const baseUrl = selectedCategory
    ? `/blog?category=${selectedCategory}`
    : "/blog";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="md3-glass-pill inline-flex h-10 items-center gap-2 rounded-full px-4 font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
      >
        <span>{sortOrder === "oldest" ? "Oldest" : "Recent"}</span>
        <ChevronDown
          size={15}
          className={`transition-transform duration-200 text-[var(--md-sys-color-primary)] ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-36 rounded-[16px] border border-[var(--md-glass-border)] bg-[var(--md-sys-color-surface-container)] p-1.5 shadow-xl z-50">
          <Link
            href={baseUrl}
            className={`block w-full text-left rounded-[10px] px-3.5 py-2.5 font-inter-tight text-xs font-medium transition-colors ${
              sortOrder !== "oldest"
                ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-semibold"
                : "text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]"
            }`}
            onClick={() => setIsOpen(false)}
          >
            Recent
          </Link>
          <Link
            href={`${baseUrl}${selectedCategory ? "&" : "?"}sort=oldest`}
            className={`block w-full text-left rounded-[10px] px-3.5 py-2.5 font-inter-tight text-xs font-medium transition-colors ${
              sortOrder === "oldest"
                ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-semibold"
                : "text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]"
            }`}
            onClick={() => setIsOpen(false)}
          >
            Oldest
          </Link>
        </div>
      )}
    </div>
  );
}
