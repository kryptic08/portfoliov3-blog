import { gql } from "graphql-request";
import { hygraph } from "./hygraph-client";
import { BlogPost } from "@/types/blog";

// Add revalidation for Next.js caching
const REVALIDATE_TIME = 60; // 1 minute

export async function getPosts(): Promise<BlogPost[]> {
  const query = gql`
    query Posts {
      posts(orderBy: createdAt_DESC) {
        id
        title
        slug
        excerpt
        createdAt
        updatedAt
        content {
          html
        }
        featuredImage {
          url
        }
        category {
          name
          slug
        }
        author {
          name
          photo {
            url
          }
        }
      }
    }
  `;
  
  try {
    console.log("Fetching posts from Hygraph...");
    const { posts }: { posts: BlogPost[] } = await hygraph.request(query);
    console.log(`Successfully fetched ${posts?.length || 0} posts`);
    return posts || [];
  } catch (error) {
    console.error("Error fetching posts:", error);
    
    // Better error handling for production
    if (process.env.NODE_ENV === 'production') {
      // In production, return empty array but log the error
      console.error("Production error - returning empty array");
      return [];
    }
    
    // In development, throw the error so you can debug it
    throw error;
  }
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const query = gql`
    query PostBySlug($slug: String!) {
      post(where: { slug: $slug }) {
        id
        title
        slug
        excerpt
        createdAt
        updatedAt
        content {
          html
        }
        featuredImage {
          url
        }
        category {
          name
          slug
        }
        author {
          name
          photo {
            url
          }
        }
      }
    }
  `;
  
  try {
    console.log(`Fetching post with slug "${slug}"...`);
    const { post }: { post: BlogPost } = await hygraph.request(query, { slug });
    if (!post) {
      console.log(`No post found with slug "${slug}"`);
    }
    return post || null;
  } catch (error) {
    console.error(`Error fetching post with slug ${slug}:`, error);
    
    // Better error handling for production
    if (process.env.NODE_ENV === 'production') {
      return null;
    }
    
    throw error;
  }
}

export async function getCategories() {
  const query = gql`
    query Categories {
      categories(orderBy: name_ASC) {
        id
        name
        slug
        categoryThumbnail {
          url
        }
      }
    }
  `;
  
  try {
    console.log("Fetching categories...");
    const { categories }: { categories: any[] } = await hygraph.request(query);
    console.log(`Successfully fetched ${categories?.length || 0} categories`);
    return categories || [];
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

export async function getPostsByCategory(categorySlug: string) {
  const query = gql`
    query GetPostsByCategory($categorySlug: String!) {
      posts(
        where: { category_some: { slug: $categorySlug } }
        orderBy: createdAt_DESC
      ) {
        id
        title
        slug
        excerpt
        createdAt
        updatedAt
        content {
          html
        }
        featuredImage {
          url
        }
        author {
          name
          photo {
            url
          }
        }
        category {
          id
          name
          slug
        }
      }
    }
  `;

  try {
    console.log(`Fetching posts for category "${categorySlug}"...`);
    const { posts }: { posts: BlogPost[] } = await hygraph.request(query, { categorySlug });
    console.log(`Successfully fetched ${posts?.length || 0} posts for category "${categorySlug}"`);
    return posts || [];
  } catch (error) {
    console.error(`Error fetching posts for category "${categorySlug}":`, error);
    return [];
  }
}

export async function getCategoriesWithPostCount() {
  const query = gql`
    query CategoriesWithPostCount {
      categories(orderBy: name_ASC) {
        id
        name
        slug
        categoryThumbnail {
          url
        }
      }
      posts {
        category {
          slug
        }
      }
    }
  `;
  
  try {
    console.log("Fetching categories with post count...");
    const { categories, posts }: { categories: any[]; posts: any[] } = await hygraph.request(query);

    // Count posts per category
    const postCounts = posts.reduce((acc: { [key: string]: number }, post) => {
      if (post.category && post.category.length > 0) {
        post.category.forEach((cat: any) => {
          acc[cat.slug] = (acc[cat.slug] || 0) + 1;
        });
      }
      return acc;
    }, {});

    // Add post counts to categories
    const categoriesWithCount = categories.map((category) => ({
      ...category,
      postCount: postCounts[category.slug] || 0,
    }));

    console.log(`Successfully fetched ${categoriesWithCount?.length || 0} categories with post counts`);
    return categoriesWithCount || [];
  } catch (error) {
    console.error("Error fetching categories with post count:", error);
    return [];
  }
}

// Add a utility function to test the API connection
export async function testHygraphConnection() {
  const query = gql`
    query TestConnection {
      __typename
    }
  `;
  
  try {
    console.log("Testing Hygraph connection...");
    const result = await hygraph.request(query);
    console.log("Hygraph connection successful:", result);
    return true;
  } catch (error) {
    console.error("Hygraph connection failed:", error);
    return false;
  }
}