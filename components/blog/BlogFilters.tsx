"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

interface Category {
  name: string;
  slug: string;
}

interface BlogFiltersProps {
  categories: Category[];
  selectedCategory: string | null;
  sortOrder: string;
}

function CategoryFilter({
  categories,
  selectedCategory,
}: {
  categories: Category[];
  selectedCategory: string | null;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg px-4 py-2 hover:bg-white/10 transition-all duration-200 shadow-lg cursor-pointer w-full sm:w-auto"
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
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 mt-2 w-48 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl z-50 max-h-60 overflow-y-auto">
            <Link
              href="/blog"
              onClick={() => setIsOpen(false)}
              className={`block w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm ${
                !selectedCategory ? "text-blue-400 bg-white/5" : "text-white/90"
              }`}
            >
              All Categories
            </Link>

            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/blog?category=${category.slug}`}
                onClick={() => setIsOpen(false)}
                className={`block w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm ${
                  selectedCategory === category.slug
                    ? "text-blue-400 bg-white/5"
                    : "text-white/90"
                }`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function SortFilter({
  sortOrder,
  selectedCategory,
}: {
  sortOrder: string;
  selectedCategory: string | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const baseUrl = selectedCategory
    ? `/blog?category=${selectedCategory}`
    : "/blog";

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg px-4 py-2 hover:bg-white/10 transition-all duration-200 shadow-lg cursor-pointer w-full sm:w-auto"
      >
        <span className="text-sm font-medium text-white/90">
          {sortOrder === "oldest" ? "Oldest" : "Recent"}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform text-white/70 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 mt-2 w-32 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg shadow-2xl z-50">
            <Link
              href={baseUrl}
              onClick={() => setIsOpen(false)}
              className={`block w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm ${
                sortOrder !== "oldest"
                  ? "text-blue-400 bg-white/5"
                  : "text-white/90"
              }`}
            >
              Recent
            </Link>
            <Link
              href={`${baseUrl}${selectedCategory ? "&" : "?"}sort=oldest`}
              onClick={() => setIsOpen(false)}
              className={`block w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm ${
                sortOrder === "oldest"
                  ? "text-blue-400 bg-white/5"
                  : "text-white/90"
              }`}
            >
              Oldest
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default function BlogFilters({
  categories,
  selectedCategory,
  sortOrder,
}: BlogFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
      />
      <SortFilter sortOrder={sortOrder} selectedCategory={selectedCategory} />
    </div>
  );
}
