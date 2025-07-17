import Link from "next/link";
import Image from "next/image";
import { getCategoriesWithPostCount } from "@/services/hygraph";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import { ArrowLeft } from "lucide-react";
import { getCategoryUrl } from "@/utils/urls";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog Categories",
  description:
    "Browse all blog categories covering technology, programming, web development, software engineering, and more. Find articles organized by your interests.",
  keywords: [
    "blog categories",
    "tech topics",
    "programming subjects",
    "software development",
    "web development",
    "technology categories",
  ],
  openGraph: {
    title: "Blog Categories",
    description:
      "Browse all blog categories covering technology, programming, web development, software engineering, and more.",
    url: "/categories",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Kirby Cope's Blog Categories",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog Categories",
    description:
      "Browse all blog categories covering technology, programming, web development, software engineering, and more.",
    images: ["/og-image.png"],
  },
};

export const runtime = "edge";

export default async function CategoriesPage() {
  const categories = await getCategoriesWithPostCount();

  return (
    <>
      {/* Fixed navbar at the top */}
      <div className="fixed top-0 left-0 right-0 w-full py-4 px-5 sm:px-10 z-50 bg-gray-950/60 backdrop-blur-md border-b border-gray-800/20 navbar-container">
        <NavbarMenu />
      </div>

      {/* Main content with padding to account for fixed navbar */}
      <div className="min-h-screen p-4 pb-16 sm:pb-20 gap-6 sm:gap-8 sm:p-20 pt-[90px] sm:pt-[120px] font-mono bg-gray-950">
        <div className="container mx-auto max-w-3xl">
          <div className="mb-8">
            <Link
              href="/blog"
              className="text-blue-500 hover:underline flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              Back to Blog
            </Link>
          </div>

          <h1 className="text-4xl font-bold mb-8 text-center">Categories</h1>

          {categories.length === 0 ? (
            <div className="text-center py-12 bg-black/[.1] dark:bg-white/[.03] p-6 rounded-xl border border-gray-800/20">
              <p className="text-xl opacity-70">No categories found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {categories.map((category) => (
                <Link
                  href={getCategoryUrl(category.slug)}
                  key={category.slug}
                  className="bg-black/[.1] dark:bg-white/[.03] rounded-xl border border-gray-800/20 hover:bg-black/[.15] dark:hover:bg-white/[.05] transition-all duration-300 overflow-hidden group"
                >
                  <div className="relative">
                    {/* Category Thumbnail - 16:9 aspect ratio */}
                    {category.categoryThumbnail?.url ? (
                      <div className="relative aspect-video overflow-hidden">
                        <Image
                          src={category.categoryThumbnail.url}
                          alt={category.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300 pointer-events-none"
                          draggable={false}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                      </div>
                    ) : (
                      <div className="aspect-video bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                        <div className="text-center">
                          <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3">
                            <svg
                              className="w-10 h-10 text-white/60"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                              />
                            </svg>
                          </div>
                          <p className="text-white/60 text-lg font-medium">
                            {category.name}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Content Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-1 text-white">
                      <div className="bg-black/[.1] dark:bg-white/[.02] backdrop-blur-sm rounded-[10px] rounded-tl-[12px] rounded-tr-[90px] border border-white/15 p-6">
                        <h2 className="text-2xl font-bold mb-2 group-hover:text-blue-400 transition-colors">
                          {category.name}
                        </h2>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-200">
                            {category.postCount || 0}{" "}
                            {category.postCount === 1 ? "post" : "posts"}
                          </p>
                          <span className="text-blue-400 hover:text-blue-300 flex items-center gap-2 text-sm font-medium">
                            Explore
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5l7 7-7 7"
                              />
                            </svg>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
