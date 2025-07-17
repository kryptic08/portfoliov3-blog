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

  // Close dropdown when clicking outside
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
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg px-4 py-2 hover:bg-white/10 transition-all duration-200 shadow-lg cursor-pointer"
      >
        <span className="text-sm font-medium text-white/90">
          {selectedCategory
            ? categories.find((cat) => cat.slug === selectedCategory)?.name ||
              "All Categories"
            : "All Categories"}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform text-white/70 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-48 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl z-50 max-h-60 overflow-y-auto">
          <Link
            href="/blog"
            className={`block w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm ${
              !selectedCategory ? "text-blue-400 bg-white/5" : "text-white/90"
            }`}
            onClick={() => setIsOpen(false)}
          >
            All Categories
          </Link>

          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/blog?category=${category.slug}`}
              className={`block w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm ${
                selectedCategory === category.slug
                  ? "text-blue-400 bg-white/5"
                  : "text-white/90"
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
