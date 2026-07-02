"use client";

import { useState, useEffect, useRef } from "react";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import ProfileImage from "@/components/ProfileImage";
import Link from "next/link";
import Image from "next/image";
import { BlogPost } from "@/types/blog";
import { Verified } from "lucide-react";
import { getBlogPostUrl } from "@/utils/urls";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface HomeProps {
  blogPosts: BlogPost[];
  allBlogPosts: BlogPost[];
  categories: Category[];
}

export default function HomeClient({
  blogPosts,
  allBlogPosts,
  categories,
}: HomeProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const isMobileRef = useRef(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      isMobileRef.current = mobile;
      setIsMobile(mobile);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);
      setIsScrolled(currentScrollY > (isMobileRef.current ? 50 : 150));
    };

    let ticking = false;
    const throttledScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", throttledScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", throttledScroll);
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  // Calculate smooth opacity based on scroll position - only for desktop
  const profileOpacity = isMobile ? 1 : Math.max(0.2, 1 - scrollY / 300);

  return (
    <>
      {/* Fixed navbar at the top */}
      <div className="fixed top-0 left-0 right-0 w-full py-4 px-5 sm:px-10 z-50 bg-gray-950/60 backdrop-blur-md border-b border-gray-800/20 navbar-container">
        <NavbarMenu />
      </div>

      {/* Bottom Navigation Bar - Same style for mobile and desktop */}
      <div
        className={`fixed bottom-4 left-4 right-4 w-auto bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-3 sm:p-4 transition-all duration-700 ease-out shadow-2xl z-50 ${
          isScrolled
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          {/* Profile Info */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-white/20 rounded-full overflow-hidden flex-shrink-0">
              <ProfileImage />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-white/90 truncate flex items-center gap-1">
                Kirby Cope <Verified className="w-3 h-3 text-blue-400" />
              </h3>
              <div className="flex items-center gap-2 text-xs text-white/70">
                <span>@kirbycope</span>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline">
                  {allBlogPosts.length} Posts
                </span>
              </div>
            </div>
          </div>

          {/* Mobile: Only Stats - Desktop: Stats and Social Links */}
          <div className="flex items-center gap-2 flex-shrink-0 ml-3">
            {/* Stats - Always visible */}
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 bg-white/10 text-white/90 px-1 py-1 sm:px-1 sm:py-.5 rounded-full text-[10px] font-medium backdrop-blur-sm border border-white/20">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                <span className="font-bold text-blue-400">
                  {allBlogPosts.length}
                </span>
                <span>Posts</span>
              </span>
              <span className="inline-flex items-center gap-1 bg-white/10 text-white/90 px-1 py-1 sm:px-1 sm:py-.5 rounded-full text-[10px] font-medium backdrop-blur-sm border border-white/20">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                <span className="font-bold text-green-400">
                  {categories.length}
                </span>
                <span>Categories</span>
              </span>
            </div>

            {/* Social Links - Desktop only */}
            <div className="hidden sm:flex items-center gap-2">
              <a
                href="https://github.com/kryptic08"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-white/10 text-white/90 px-2 py-1.5 rounded-full text-xs font-medium backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all"
              >
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                <span>GitHub</span>
              </a>
              <a
                href="https://www.facebook.com/kirby.cope.37"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 bg-blue-600/20 text-blue-400 px-2 py-1.5 rounded-full text-xs font-medium backdrop-blur-sm border border-blue-400/20 hover:bg-blue-600/30 transition-all"
              >
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                <span>Facebook</span>
              </a>
              <a
                href="mailto:contact@kirbycope.com"
                className="inline-flex items-center gap-1 bg-red-500/20 text-red-400 px-2 py-1.5 rounded-full text-xs font-medium backdrop-blur-sm border border-red-400/20 hover:bg-red-500/30 transition-all"
              >
                <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>
                <span>Email</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main content with padding to account for fixed navbar */}
      <div
        className="grid grid-rows-[1fr_auto] min-h-screen p-4 pb-16 sm:pb-20 gap-6 sm:gap-8 sm:p-20 font-mono bg-gray-950 transition-all duration-700 ease-out"
        style={{
          paddingTop: "90px", // Only top navbar padding
          paddingBottom: isScrolled ? "120px" : "80px", // Adjust for rounded bottom bar
        }}
      >
        <main className="flex flex-col gap-6 sm:gap-[32px] w-full max-w-6xl mx-auto">
          {/* Twitter-style profile section (About Me) - Enhanced */}
          <section
            id="about"
            className="w-full mb-8 bg-black/[.1] dark:bg-white/[.03] rounded-xl overflow-hidden border border-gray-800/20"
            style={
              isMobile
                ? {}
                : {
                    maxHeight: isScrolled ? "80px" : "800px",
                    opacity: profileOpacity,
                    transform: `scale(${
                      isScrolled ? "0.98" : "1"
                    }) translateY(${isScrolled ? "-8px" : "0px"})`,
                    transition: "all 1000ms ease-out",
                  }
            }
          >
            {/* Clean Cover Image with Smooth Gradient - Mobile 16:9 */}
            <div
              className="relative w-full"
              style={{
                height: "clamp(180px, 25vw, 240px)",
              }}
            >
              <Image
                src="/blue-home-desktop.png"
                alt="Profile Cover"
                fill
                className="object-cover pointer-events-none"
                priority
                draggable={false}
              />
              {/* Smooth gradient overlay for better transition */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-gray-950/90"></div>
            </div>

            {/* Enhanced Profile Section */}
            <div className="px-4 sm:px-6 md:px-8 relative">
              {/* Profile Image - positioned to overlap the cover */}
              <div
                className="relative border-4 border-gray-950 rounded-full inline-block z-10"
                style={{
                  width: "clamp(90px, 12vw, 120px)",
                  height: "clamp(90px, 12vw, 120px)",
                  marginTop: "clamp(-45px, -6vw, -60px)",
                  marginBottom: "16px",
                }}
              >
                <ProfileImage />
              </div>

              {/* Profile Info */}
              <div
                className="relative z-10"
                style={{
                  paddingBottom: "24px",
                  paddingTop: "8px",
                }}
              >
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-2 text-white">
                  Kirby Cope <Verified className="inline-block text-blue-400" />
                </h3>
                <p className="text-gray-300 text-sm sm:text-base mb-4 sm:mb-6">
                  @kirbycope
                </p>

                {/* Clean bio section without extra wrapper */}
                <div className="mb-4 sm:mb-6 space-y-3">
                  <p className="leading-relaxed text-sm sm:text-base text-gray-200">
                    Welcome to my blog! I am a very updated to the latest tech
                    and very opinionated, also this is going to be a place where
                    I can share my thoughts and ideas with the world.
                  </p>
                  <p className="leading-relaxed text-sm sm:text-base text-gray-200">
                    I still don&apos;t know what to put here but I will figure
                    it out
                  </p>
                </div>

                {/* Mobile-optimized stats with improved glass design */}
                <div className="flex flex-wrap gap-2 sm:gap-3 pt-2">
                  <div className="inline-flex items-center gap-1 sm:gap-2 bg-gray-900/60 backdrop-blur-md text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium border border-gray-700/50 shadow-lg">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full"></div>
                    <span className="font-bold text-blue-400">
                      {allBlogPosts.length}
                    </span>
                    <span className="text-gray-300">Posts</span>
                  </div>
                  <div className="inline-flex items-center gap-1 sm:gap-2 bg-gray-900/60 backdrop-blur-md text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium border border-gray-700/50 shadow-lg">
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full"></div>
                    <span className="font-bold text-green-400">
                      {categories.length}
                    </span>
                    <span className="text-gray-300">Categories</span>
                  </div>
                  <a
                    href="https://github.com/kryptic08"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 sm:gap-2 bg-gray-900/60 backdrop-blur-md text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium border border-gray-700/50 shadow-lg hover:bg-gray-800/70 transition-all"
                  >
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-500 rounded-full"></div>
                    <span className="text-gray-300">GitHub</span>
                  </a>
                  <a
                    href="https://www.facebook.com/kirby.cope.37"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 sm:gap-2 bg-gray-900/60 backdrop-blur-md text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium border border-gray-700/50 shadow-lg hover:bg-gray-800/70 transition-all"
                  >
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-600 rounded-full"></div>
                    <span className="text-gray-300">Facebook</span>
                  </a>
                  <a
                    href="mailto:contact@kirbycope.com"
                    className="inline-flex items-center gap-1 sm:gap-2 bg-gray-900/60 backdrop-blur-md text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium border border-gray-700/50 shadow-lg hover:bg-gray-800/70 transition-all"
                  >
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full"></div>
                    <span className="text-gray-300">Email</span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Latest Articles section */}
          <section className="w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Latest Posts</h2>
              <Link
                href="/blog"
                className="text-blue-500 hover:underline flex items-center gap-1"
              >
                <span className="hidden sm:inline">More</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </Link>
            </div>

            {blogPosts && blogPosts.length > 0 ? (
              <div className="flex flex-col gap-3 sm:gap-4">
                {blogPosts.map((post: BlogPost) => (
                  <article
                    key={post.slug}
                    id={`post-${post.slug}`}
                    className="bg-black/[.1] dark:bg-white/[.03] p-4 sm:p-5 rounded-xl border border-gray-800/20 hover:bg-black/[.15] dark:hover:bg-white/[.05] transition-colors"
                  >
                    {/* Twitter-style header */}
                    <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                      {post.author?.photo && (
                        <Image
                          src={post.author.photo.url}
                          alt={post.author.name || "Author"}
                          width={32}
                          height={32}
                          className="rounded-full sm:w-10 sm:h-10 pointer-events-none"
                          draggable={false}
                        />
                      )}
                      <div className="flex flex-col sm:flex-row sm:items-center">
                        <p className="font-semibold text-sm sm:text-base text-white">
                          {post.author?.name}
                        </p>
                        <span className="hidden sm:inline-block mx-1 text-gray-500">
                          •
                        </span>
                        <p className="text-xs sm:text-sm text-gray-500">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Post content */}
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold mb-1 sm:mb-2 text-white">
                        {post.title}
                      </h3>
                      <p className="mb-2 sm:mb-3 opacity-80 text-sm sm:text-base text-white/95">
                        {post.excerpt || ""}
                      </p>

                      {post.category && post.category.length > 0 && (
                        <span className="inline-flex items-center gap-1 bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full text-xs sm:text-sm mb-2 sm:mb-3 font-medium border border-blue-500/20">
                          <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                          {post.category[0].name}
                        </span>
                      )}

                      {post.featuredImage && (
                        <div className="my-2 sm:my-3">
                          <Image
                            src={post.featuredImage.url}
                            alt={post.title}
                            width={800}
                            height={400}
                            className="rounded-lg sm:rounded-xl object-cover w-full pointer-events-none"
                            draggable={false}
                          />
                        </div>
                      )}

                      {/* Twitter-style actions */}
                      <div className="flex justify-between mt-3 sm:mt-4 pt-2 border-t border-gray-800/20">
                        <div className="flex gap-4 sm:gap-8">
                          <span className="text-gray-400 flex items-center gap-1 text-xs sm:text-sm">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-3 w-3 sm:h-4 sm:w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                              />
                            </svg>
                            <span className="hidden sm:inline">Comments</span>
                          </span>
                          <span className="text-gray-400 flex items-center gap-1 text-xs sm:text-sm">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-3 w-3 sm:h-4 sm:w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                              />
                            </svg>
                            <span className="hidden sm:inline">Likes</span>
                          </span>
                        </div>
                        <Link
                          href={getBlogPostUrl(post)}
                          className="text-blue-500 hover:underline flex items-center gap-1 text-xs sm:text-sm"
                        >
                          Read more
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3 sm:h-4 sm:w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M14 5l7 7m0 0l-7 7m7-7H3"
                            />
                          </svg>
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}

                {/* More Blog button */}
                <div className="flex justify-center mt-4">
                  <Link
                    href="/blog"
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center gap-2 transition-colors"
                  >
                    <span>More Blog Posts</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      />
                    </svg>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-black/[.1] dark:bg-white/[.03] p-6 rounded-xl text-center">
                <p>No articles found. Check back soon for new content!</p>
              </div>
            )}
          </section>
        </main>

        {/* Footer */}
        <footer className="w-full max-w-3xl mx-auto py-6 sm:py-10 relative z-10">
          <div className="border-t border-gray-800/20 pt-6 sm:pt-8 pb-4">
            <h2 className="text-lg sm:text-xl font-bold mb-4 text-center text-white">
              Get In Touch
            </h2>

            <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-6 sm:mb-8">
              <a
                href="https://github.com/kryptic08"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 sm:gap-2 bg-gray-900/60 backdrop-blur-md text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium border border-gray-700/50 shadow-lg hover:bg-gray-800/70 transition-all"
              >
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-500 rounded-full"></div>
                <span className="text-gray-300">GitHub</span>
              </a>
              <a
                href="https://www.facebook.com/kirby.cope.37"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 sm:gap-2 bg-gray-900/60 backdrop-blur-md text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium border border-gray-700/50 shadow-lg hover:bg-gray-800/70 transition-all"
              >
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-600 rounded-full"></div>
                <span className="text-gray-300">Facebook</span>
              </a>
              <a
                href="mailto:contact@kirbycope.com"
                className="inline-flex items-center gap-1 sm:gap-2 bg-gray-900/60 backdrop-blur-md text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium border border-gray-700/50 shadow-lg hover:bg-gray-800/70 transition-all"
              >
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full"></div>
                <span className="text-gray-300">Email</span>
              </a>
            </div>

            <p className="text-white text-center opacity-70 text-xs sm:text-sm">
              © {new Date().getFullYear()} Kirby Cope. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}
