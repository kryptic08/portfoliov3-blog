import { getPosts, getCategories } from "@/services/hygraph";
import HomeClient from "@/components/HomeClient";

export const runtime = "edge";

export default async function Home() {
  // Get all posts but only display a limited number on the homepage
  const allBlogPosts = await getPosts();
  const blogPosts = allBlogPosts.slice(0, 2); // Show only the 2 most recent posts
  const categories = await getCategories();

  return (
    <HomeClient
      blogPosts={blogPosts}
      allBlogPosts={allBlogPosts}
      categories={categories}
    />
  );
}
