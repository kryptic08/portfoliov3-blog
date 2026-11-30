import { getCategoriesWithPostCount } from "@/services/hygraph";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import BlogFooter from "@/components/layout/BlogFooter";
import SkyPageBackdrop from "@/components/ui/SkyPageBackdrop";
import CategoriesDuoClient, {
  type CategoryWithCount,
} from "@/components/categories/CategoriesDuoClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog Categories",
  description: "Browse all blog categories that I find interesting.",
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
    description: "Browse all blog categories that I find interesting.",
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
    description: "Browse all blog categories that I find interesting.",
    images: ["/og-image.png"],
  },
};

export const runtime = "edge";

export default async function CategoriesPage() {
  const categories =
    (await getCategoriesWithPostCount()) as CategoryWithCount[];

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)] transition-colors duration-300">
      <SkyPageBackdrop />
      <NavbarMenu />
      <CategoriesDuoClient categories={categories} />
      <BlogFooter />
    </div>
  );
}
