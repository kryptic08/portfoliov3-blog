import NavbarMenu from "@/components/navigation/NavbarMenu";
import ProfileImage from "@/components/ProfileImage";
import Link from "next/link";
import Image from "next/image";

// Define the API key (you'll need to store this in .env.local)
const API_KEY = process.env.CMS_API_KEY || "";

// Define TypeScript interface for blog data
interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  createdAt: string;
  slug: string;
  featuredImage?: string;
}

// Server component to fetch data
export default async function Home() {
  // Fetch all blog posts
  let blogPosts: BlogPost[] = [];

  try {
    const response = await fetch(`https://tsafi.xyz/api/blog/all`, {
      headers: {
        "X-Auth-Key": API_KEY,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const responseData = await response.json();

    // Handle different response structures
    if (Array.isArray(responseData)) {
      blogPosts = responseData;
    } else if (responseData && typeof responseData === "object") {
      // If response is an object, try to find an array property
      // Common API patterns include: data, posts, articles, results, etc.
      blogPosts =
        responseData.data ||
        responseData.posts ||
        responseData.articles ||
        responseData.results ||
        responseData.blogPosts ||
        [];

      // Log the structure for debugging
      console.log(
        "API Response Structure:",
        Object.keys(responseData).length > 0
          ? Object.keys(responseData)
          : "Empty response"
      );
    }
  } catch (error) {
    console.error("Error fetching blog posts:", error);
    // Keep blogPosts as empty array
  }

  return (
    <>
      {/* Fixed navbar at the top */}
      <div className="fixed top-0 left-0 right-0 w-full py-4 px-5 sm:px-10 z-50 bg-gray-950/60 backdrop-blur-md border-b border-gray-800/20 navbar-container">
        <NavbarMenu />
      </div>

      {/* Main content with padding to account for fixed navbar */}
      <div className="grid grid-rows-[1fr_auto] items-center justify-items-center min-h-screen p-8 pb-20 gap-8 sm:p-20 pt-[100px] sm:pt-[120px] font-mono bg-gray-950">
        <main className="flex flex-col gap-[32px] items-center sm:items-start w-full">
          <section className="w-full max-w-5xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">Kirby Cope</h1>
            <p className="text-l opacity-50 mb-8">
              Things I want to talk about
            </p>
          </section>

          <section className="w-full max-w-5xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">
              Latest Articles
            </h2>

            {Array.isArray(blogPosts) && blogPosts.length > 0 ? (
              <div className="grid grid-cols-1 gap-8">
                {blogPosts.map((post) => (
                  <article
                    key={post.id}
                    className="bg-black/[.05] dark:bg-white/[.06] p-6 rounded-lg"
                  >
                    <h3 className="text-xl font-bold mb-2">{post.title}</h3>
                    <p className="text-sm text-gray-400 mb-3">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                    <p className="mb-4 opacity-80">
                      {post.excerpt || post.content.substring(0, 150) + "..."}
                    </p>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-blue-500 hover:underline"
                    >
                      Read more →
                    </Link>

                    {post.featuredImage && (
                      <div className="mt-4">
                        <Image
                          src={post.featuredImage}
                          alt={post.title}
                          width={800}
                          height={400}
                          className="rounded-md object-cover w-full"
                        />
                      </div>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="bg-black/[.05] dark:bg-white/[.06] p-6 rounded-lg text-center">
                <p>No articles found. Building the code and the contents</p>
              </div>
            )}
          </section>

          {/* Improved About Me section */}
          <section id="about" className="w-full max-w-5xl mx-auto pt-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-6">About Me</h2>
            <div className="bg-black/[.05] dark:bg-white/[.06] p-8 rounded-lg flex flex-col md:flex-row gap-8 items-center">
              {/* Profile Image - now using client component */}
              <ProfileImage />

              {/* Bio Content */}
              <div className="flex-1">
                <h3 className="text-xl font-semibold mb-3">Kirby Cope</h3>
                <p className="mb-4 leading-relaxed">
                  Welcome to my blog! I'm a passionate software developer
                  focused on creating intuitive and responsive web applications.
                  I love exploring new technologies and sharing what I learn
                  along the way.
                </p>
                <p className="leading-relaxed">
                  My journey in technology has allowed me to work with various
                  frameworks and tools, always striving to implement best
                  practices and innovative solutions. When I'm not coding,
                  you'll find me exploring tech trends, playing with new
                  frameworks, or helping others learn to code.
                </p>
              </div>
            </div>
          </section>
        </main>

        {/* Enhanced footer with contact section integrated */}
        <footer className="w-full max-w-5xl mx-auto py-10">
          <div className="border-t border-gray-800/20 pt-8 pb-4">
            <h2 className="text-xl font-bold mb-4 text-center">Get In Touch</h2>

            <div className="flex justify-center gap-4 mb-8">
              <a
                href="https://github.com/kryptic08"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] transition-colors flex items-center justify-center hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] hover:border-transparent font-medium text-sm h-10 px-5"
              >
                GitHub
              </a>
              <a
                href="https://www.facebook.com/kirby.cope.37"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] transition-colors flex items-center justify-center hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] hover:border-transparent font-medium text-sm h-10 px-5"
              >
                Facebook
              </a>
              <a
                href="mailto:contact@kirbycope.com"
                className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] transition-colors flex items-center justify-center hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] hover:border-transparent font-medium text-sm h-10 px-5"
              >
                Email
              </a>
            </div>

            <p className="text-center opacity-70 text-sm">
              © {new Date().getFullYear()} Kirby Cope. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}
