import Link from "next/link";
import Image from "next/image";
import { getCategoriesWithPostCount } from "@/services/hygraph";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import { ArrowLeft } from "lucide-react";
import { getCategoryUrl } from "@/utils/urls";

export async function generateMetadata() {
  return {
    title: "Categories",
    description: "Browse all blog categories",
  };
}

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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map((category) => (
                <Link
                  href={getCategoryUrl(category.slug)}
                  key={category.slug}
                  className="bg-black/[.1] dark:bg-white/[.03] p-4 sm:p-5 rounded-xl border border-gray-800/20 hover:bg-black/[.15] dark:hover:bg-white/[.05] transition-colors"
                >
                  <div className="flex flex-col">
                    <h2 className="text-xl font-bold mb-2">{category.name}</h2>
                    <div className="flex items-center justify-between">
                      <p className="text-sm opacity-70">
                        {category.postCount || 0} posts
                      </p>
                      <span className="text-blue-500 hover:underline flex items-center gap-1">
                        View category →
                      </span>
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
