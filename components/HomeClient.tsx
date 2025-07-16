"use client";

import { useState, useEffect } from "react";
import NavbarMenu from "@/components/navigation/NavbarMenu";
import ProfileImage from "@/components/ProfileImage";
import Link from "next/link";
import Image from "next/image";
import { BlogPost } from "@/types/blog";
import { Verified } from "lucide-react";
import { getBlogPostUrl } from "@/utils/urls";

interface HomeProps {
  blogPosts: BlogPost[];
  allBlogPosts: BlogPost[];
  categories: any[];
}

export default function HomeClient({
  blogPosts,
  allBlogPosts,
  categories = [], // Add default empty array
}: HomeProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);
      // Use a more gradual threshold for smoother transition
      setIsScrolled(currentScrollY > 150);
    };

    // Add throttling for better performance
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
    return () => window.removeEventListener("scroll", throttledScroll);
  }, []);

  // Calculate smooth opacity based on scroll position
  const profileOpacity = Math.max(0.2, 1 - scrollY / 300);
  const sidebarOpacity = Math.min(1, (scrollY - 100) / 200);

  return (
    <>
      {/* Fixed navbar at the top */}
      <div className="fixed top-0 left-0 right-0 w-full py-4 px-5 sm:px-10 z-50 bg-gray-950/60 backdrop-blur-md border-b border-gray-800/20 navbar-container">
        <NavbarMenu />
      </div>

      {/* Mobile Collapsed Profile Bar - appears below navbar on mobile */}
      <div
        className={`fixed top-[65px] left-0 right-0 w-full bg-black/[.1] dark:bg-white/[.03] backdrop-blur-md border-b border-gray-800/20 p-3 px-4 sm:px-6 z-40 transition-all duration-700 ease-out md:hidden ${
          isScrolled
            ? "translate-y-0 opacity-100"
            : "-translate-y-full opacity-0 pointer-events-none"
        }`}
        style={{
          opacity: sidebarOpacity,
          transform: `translateY(${isScrolled ? "0" : "-100%"})`,
        }}
      >
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-2 border-gray-800 rounded-full overflow-hidden">
              <ProfileImage />
            </div>
            <div>
              <h3 className="text-sm font-bold flex items-center gap-1">
                Kirby Cope <Verified className="w-3 h-3 text-blue-500" />
              </h3>
              <p className="text-xs text-gray-400">@kirbycope</p>
            </div>
          </div>
          <div className="flex gap-3 text-xs text-gray-400">
            <div>
              <span className="font-bold text-white">
                {allBlogPosts.length}
              </span>{" "}
              Posts
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Floating Profile Sidebar - appears on desktop only */}
      <div
        className={`fixed left-4 top-24 z-40 w-72 bg-black/[.1] dark:bg-white/[.03] backdrop-blur-md rounded-xl border border-gray-800/20 p-4 transition-all duration-700 ease-out hidden lg:block ${
          isScrolled
            ? "translate-x-0 opacity-100 scale-100"
            : "-translate-x-full opacity-0 scale-95 pointer-events-none"
        }`}
        style={{
          opacity: sidebarOpacity,
          transform: `translateX(${isScrolled ? "0" : "-100%"}) scale(${
            isScrolled ? "1" : "0.95"
          })`,
        }}
      >
        {/* Cover Photo */}
        <div className="relative mb-4 rounded-lg overflow-hidden">
          <div className="h-20 w-full">
            <Image
              src="/blue-home-desktop.png"
              alt="Profile Cover"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          </div>
        </div>

        <div className="flex items-center gap-3 mb-3">
          <div className="w-20 h-20 border-2 border-gray-800/20 rounded-full overflow-hidden">
            <ProfileImage />
          </div>
          <div>
            <h3 className="text-xs font-bold flex items-center gap-1">
              Kirby Cope <Verified className="w-3 h-3 text-blue-500" />
            </h3>
            <p className="text-xs text-gray-400">@kirbycope</p>
          </div>
        </div>

        <p className="text-xs opacity-80 mb-3 leading-relaxed">
          Updated to the latest tech and very opinionated.
        </p>

        <div className="flex gap-3 text-xs text-gray-400 mb-3">
          <div className="flex items-center gap-1 bg-blue-500/20 text-blue-300 px-2 py-1 rounded-full backdrop-blur-sm border border-blue-500/30">
            <span className="font-bold text-white">
              {allBlogPosts?.length || 0}
            </span>
            <span>Posts</span>
          </div>
          <div className="flex items-center gap-1 bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full backdrop-blur-sm border border-purple-500/30">
            <span className="font-bold text-white">
              {categories?.length || 0}
            </span>
            <span>Categories</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 mb-4">
          <a
            href="https://github.com/kryptic08"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-full text-xs transition-colors border border-white/20 backdrop-blur-sm"
          >
            GitHub
          </a>
          <a
            href="https://www.facebook.com/kirby.cope.37"
            target="_blank"
            rel="noopener noreferrer"
            className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-full text-xs transition-colors border border-white/20 backdrop-blur-sm"
          >
            Facebook
          </a>
          <a
            href="mailto:contact@kirbycope.com"
            className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-full text-xs transition-colors border border-white/20 backdrop-blur-sm"
          >
            Email
          </a>
        </div>

        <div className="border-t border-gray-800/20 my-4" />

        <h4 className="text-xs font-bold mb-2">Categories</h4>
        <div className="flex flex-col gap-1">
          {categories?.map((category) => (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="text-xs text-gray-400 hover:text-white transition-colors px-2 py-1 rounded hover:bg-white/10"
            >
              {category.name}
            </Link>
          )) || (
            <p className="text-xs text-gray-400">No categories available</p>
          )}
        </div>
      </div>

      {/* Main content with padding to account for fixed navbar */}
      <div
        className="grid grid-rows-[1fr_auto] min-h-screen gap-6 sm:gap-8 font-mono bg-gray-950 transition-all duration-700 ease-out"
        style={{
          paddingTop: isScrolled ? "140px" : "90px", // Mobile collapsed bar adjustment
          paddingLeft: "16px",
          paddingRight: "16px",
          paddingBottom: "80px",
        }}
      >
        <main
          className={`flex flex-col gap-6 sm:gap-8 w-full mx-auto transition-all duration-700 ease-out ${
            isScrolled ? "lg:ml-72 lg:max-w-[calc(100vw-304px)]" : "max-w-full"
          }`}
        >
          {/* Hero Profile Section - Featured Post Style */}
          <section
            id="about"
            className="w-full mb-8 transition-all duration-1000 ease-out"
            style={{
              opacity: isScrolled ? 0 : 1,
              transform: `translateY(${isScrolled ? "-50px" : "0px"})`,
              maxHeight: isScrolled ? "0px" : "800px",
              overflow: "hidden",
            }}
          >
            <div className="relative overflow-hidden rounded-2xl bg-black/[.1] dark:bg-white/[.03] border border-gray-800/20">
              {/* Cover Image with Gradient */}
              <div className="relative h-[240px] sm:h-[280px] lg:h-[320px] w-full">
                <Image
                  src="/blue-home-desktop.png"
                  alt="Profile Cover"
                  fill
                  className="object-cover"
                  priority
                />
                {/* Gradient overlay - stronger at bottom */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
              </div>

              {/* Profile Content - Overlaid on cover */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 lg:p-10 text-white">
                {/* Profile picture and name section */}
                <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                  <div className="w-16 h-16 sm:w-28 sm:h-28 lg:w-36 lg:h-36 border-4 border-white/20 rounded-full overflow-hidden bg-gray-950 flex-shrink-0">
                    <ProfileImage />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h1 className="text-base sm:text-2xl lg:text-4xl font-bold flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2 truncate">
                      Kirby Cope{" "}
                      <Verified className="w-4 h-4 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-blue-400 flex-shrink-0" />
                    </h1>
                    <p className="text-xs sm:text-base lg:text-lg text-gray-300 mb-2 sm:mb-3">
                      @kirbycope
                    </p>
                    <p className="text-xs sm:text-sm lg:text-base opacity-90 leading-relaxed max-w-2xl hidden sm:block">
                      Welcome to my blog! I am very updated to the latest tech
                      and very opinionated. This is going to be a place where I
                      can share my thoughts and ideas with the world.
                    </p>
                  </div>
                </div>

                {/* Mobile-only bio */}
                <p className="text-xs opacity-90 leading-relaxed max-w-2xl mb-3 sm:hidden">
                  Welcome to my blog! I am very updated to the latest tech and
                  very opinionated.
                </p>

                {/* Bottom section - Social links and Stats */}
                <div className="flex items-center justify-between sm:gap-4">
                  {/* Social links */}
                  <div className="flex flex-wrap gap-2 justify-start">
                    <a
                      href="https://github.com/kryptic08"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-1 text-xs sm:px-3 sm:text-sm bg-white/10 hover:bg-white/20 rounded-full transition-colors border border-white/20 backdrop-blur-sm"
                    >
                      GitHub
                    </a>
                    <a
                      href="https://www.facebook.com/kirby.cope.37"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-1 text-xs sm:px-3 sm:text-sm bg-white/10 hover:bg-white/20 rounded-full transition-colors border border-white/20 backdrop-blur-sm"
                    >
                      Facebook
                    </a>
                    <a
                      href="mailto:contact@kirbycope.com"
                      className="px-2 py-1 text-xs sm:px-3 sm:text-sm bg-white/10 hover:bg-white/20 rounded-full transition-colors border border-white/20 backdrop-blur-sm"
                    >
                      Email
                    </a>
                  </div>

                  {/* Stats chips */}
                  <div className="flex flex-wrap gap-2 sm:gap-3 justify-end">
                    <div className="flex items-center gap-2 bg-blue-500/20 text-blue-300 px-2 py-1 sm:px-3 rounded-full text-xs sm:text-sm backdrop-blur-sm border border-blue-500/30">
                      <span className="font-bold sm:text-base">
                        {allBlogPosts.length}
                      </span>
                      <span className="text-xs">Posts</span>
                    </div>
                    <div className="flex items-center gap-2 bg-purple-500/20 text-purple-300 px-2 py-1 sm:px-3 rounded-full text-xs sm:text-sm backdrop-blur-sm border border-purple-500/30">
                      <span className="font-bold sm:text-base">
                        {categories?.length || 0}
                      </span>
                      <span className="text-xs">Categories</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Latest Articles section */}
          <section className="w-full max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl sm:text-2xl font-bold">Latest Posts</h2>
              <Link
                href="/blog"
                className="text-blue-500 hover:underline flex items-center gap-1"
              >
                <span className="text-sm sm:text-base">More</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 sm:h-5 sm:w-5"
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
                          className="rounded-full sm:w-10 sm:h-10"
                        />
                      )}
                      <div className="flex flex-col sm:flex-row sm:items-center">
                        <p className="font-semibold text-sm sm:text-base">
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
                      <h3 className="text-lg sm:text-xl font-bold mb-1 sm:mb-2">
                        {post.title}
                      </h3>
                      <p className="mb-2 sm:mb-3 opacity-80 text-sm sm:text-base">
                        {post.excerpt || ""}
                      </p>

                      {post.category && post.category.length > 0 && (
                        <span className="inline-block bg-blue-500/10 text-blue-500 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm mb-2 sm:mb-3">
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
                            className="rounded-lg sm:rounded-xl object-cover w-full"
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
        <footer
          className={`w-full max-w-4xl mx-auto py-6 sm:py-10 px-4 sm:px-6 transition-all duration-700 ease-out ${
            isScrolled ? "lg:ml-72" : ""
          }`}
        >
          <div className="border-t border-gray-800/20 pt-6 sm:pt-8 pb-4">
            <h2 className="text-lg sm:text-xl font-bold mb-4 text-center">
              Get In Touch
            </h2>

            <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-6 sm:mb-8">
              <a
                href="https://github.com/kryptic08"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] transition-colors flex items-center justify-center hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] hover:border-transparent font-medium text-xs sm:text-sm h-8 sm:h-10 px-4 sm:px-5"
              >
                GitHub
              </a>
              <a
                href="https://www.facebook.com/kirby.cope.37"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] transition-colors flex items-center justify-center hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] hover:border-transparent font-medium text-xs sm:text-sm h-8 sm:h-10 px-4 sm:px-5"
              >
                Facebook
              </a>
              <a
                href="mailto:contact@kirbycope.com"
                className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] transition-colors flex items-center justify-center hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] hover:border-transparent font-medium text-xs sm:text-sm h-8 sm:h-10 px-4 sm:px-5"
              >
                Email
              </a>
            </div>

            <p className="text-center opacity-70 text-xs sm:text-sm">
              © {new Date().getFullYear()} Kirby Cope. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}
