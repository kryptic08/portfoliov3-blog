"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

interface Category {
  name: string;
  slug: string;
}

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string | null;
}

export default function CategoryFilter({
  categories,
  selectedCategory,
}: CategoryFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const currentLabel = selectedCategory
    ? categories.find((cat) => cat.slug === selectedCategory)?.name ||
      "All Categories"
    : "All Categories";

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="md3-glass-pill inline-flex h-10 items-center gap-2 rounded-full px-4 font-inter-tight text-xs font-semibold text-[var(--md-sys-color-on-surface)] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
      >
        <span>{currentLabel}</span>
        <ChevronDown
          size={15}
          className={`transition-transform duration-200 text-[var(--md-sys-color-primary)] ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 sm:left-auto sm:right-0 mt-2 w-52 rounded-[16px] border border-[var(--md-glass-border)] bg-[var(--md-sys-color-surface-container)] p-1.5 shadow-xl z-50 max-h-64 overflow-y-auto">
          <Link
            href="/blog"
            className={`block w-full text-left rounded-[10px] px-3.5 py-2.5 font-inter-tight text-xs font-medium transition-colors ${
              !selectedCategory
                ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-semibold"
                : "text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]"
            }`}
            onClick={() => setIsOpen(false)}
          >
            All Categories
          </Link>

          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/blog?category=${category.slug}`}
              className={`block w-full text-left rounded-[10px] px-3.5 py-2.5 font-inter-tight text-xs font-medium transition-colors ${
                selectedCategory === category.slug
                  ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-semibold"
                  : "text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]"
              }`}
              onClick={() => setIsOpen(false)}
            >
              {category.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
