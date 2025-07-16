"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

interface Category {
  name: string;
  slug: string;
}

interface CategoryFilterProps {
  categories: Category[];
}

export default function CategoryFilter({ categories }: CategoryFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("category");

  const handleCategorySelect = (categorySlug: string | null) => {
    const params = new URLSearchParams(searchParams);

    if (categorySlug) {
      params.set("category", categorySlug);
    } else {
      params.delete("category");
    }

    router.push(`/blog?${params.toString()}`);
    setIsOpen(false);
  };

  const selectedCategoryName = selectedCategory
    ? categories.find((cat) => cat.slug === selectedCategory)?.name ||
      "All Categories"
    : "All Categories";

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg px-4 py-2 hover:bg-white/10 transition-all duration-200 shadow-lg"
      >
        <span className="text-sm font-medium text-white/90">
          {selectedCategoryName}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform text-white/70 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-48 bg-gray-900/80 backdrop-blur-md border border-white/10 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto">
          <button
            onClick={() => handleCategorySelect(null)}
            className={`w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm backdrop-blur-sm ${
              !selectedCategory ? "text-blue-400 bg-white/5" : "text-white/90"
            }`}
          >
            All Categories
          </button>

          {categories.map((category) => (
            <button
              key={category.slug}
              onClick={() => handleCategorySelect(category.slug)}
              className={`w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm backdrop-blur-sm ${
                selectedCategory === category.slug
                  ? "text-blue-400 bg-white/5"
                  : "text-white/90"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
