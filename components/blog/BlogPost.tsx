"use client";
import Image from "next/image";
import { format } from "date-fns";
import { BlogPost as BlogPostType } from "@/types/blog";
import { useState, useEffect, useRef } from "react";
import ImageModal from "@/components/ui/ImageModal";
import {
  Check,
  Link2,
  Facebook,
  Twitter,
  Linkedin,
  ArrowUp,
} from "lucide-react";

interface BlogPostProps {
  post: BlogPostType;
}

const BlogPost = ({ post }: BlogPostProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [animationDuration, setAnimationDuration] = useState(20);
  const [modalImage, setModalImage] = useState<{
    src: string;
    alt: string;
  } | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 200);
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
    return () => window.removeEventListener("scroll", throttledScroll);
  }, []);

  useEffect(() => {
    const checkTextOverflow = () => {
      const container = document.querySelector(".marquee-container");
      const text = document.querySelector(".marquee-test-text");

      if (container && text) {
        const containerWidth = container.clientWidth;
        const textWidth = text.scrollWidth;
        const needsAnimation = textWidth > containerWidth;

        setShouldAnimate(needsAnimation);

        if (needsAnimation) {
          // Adjust duration based on text length (longer text = longer duration)
          const duration = Math.max(8, Math.min(25, textWidth / 20));
          setAnimationDuration(duration);
        }
      }
    };

    checkTextOverflow();
    window.addEventListener("resize", checkTextOverflow);
    return () => window.removeEventListener("resize", checkTextOverflow);
  }, [post.title]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  const shareToFacebook = () => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(
      `${post.title} - ${post.excerpt || "Check out this amazing article!"}`
    );
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`,
      "_blank"
    );
  };

  const shareToTwitter = () => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(
      `${post.title}\n\n${
        post.excerpt || "Check out this amazing article!"
      }\n\n`
    );
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      "_blank"
    );
  };

  const shareToLinkedIn = () => {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(post.title);
    const summary = encodeURIComponent(
      post.excerpt || "Check out this amazing article!"
    );
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${url}&title=${title}&summary=${summary}`,
      "_blank"
    );
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    // Make all images in content clickable
    const addImageClickHandlers = () => {
      if (contentRef.current) {
        const images = contentRef.current.querySelectorAll("img");
        images.forEach((img) => {
          img.style.cursor = "default";
          img.style.pointerEvents = "none";
          img.onclick = null;
        });
      }
    };

    addImageClickHandlers();
  }, [post.content]);

  const handleFeaturedImageClick = () => {
    if (post.featuredImage) {
      setModalImage({
        src: post.featuredImage.url,
        alt: post.title,
      });
    }
  };

  const closeModal = () => {
    setModalImage(null);
  };

  if (!post) return <div>Post not found</div>;

  return (
    <>
      <article className="max-w-4xl mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-4xl md:text-6xl text-white font-bold mb-4 flex flex-wrap justify-center">{post.title}</h1>

          {post.category && post.category.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2 justify-center">
              {post.category.map((cat) => (
                <span
                  key={cat.slug}
                  className="inline-block bg-blue-500/10 text-blue-500 px-3 py-1 rounded-full text-xl"
                >
                  {cat.name}
                </span>
              ))}
            </div>
          )}

          {post.excerpt && (
            <p className="text-md md:text-xl text-gray-300 mb-4 flex justify-center min-w-[2x`00px] max-w-[800px] text-center">
              {post.excerpt}
            </p>
          )}

          <div className="flex justify-center text-sm text-gray-500 mb-6">
            {post.author && (
              <div className="flex items-center mr-4">
                {post.author.photo && (
                  <div className=" mr-2 relative h-10 w-10 overflow-hidden rounded-full">
                    <Image
                      src={post.author.photo.url}
                      alt={post.author.name}
                      fill
                      className="object-cover pointer-events-none"
                      draggable={false}
                    />
                  </div>
                )}
                <span className="pr-3 text-gray-300">{post.author.name}</span>

                  <time dateTime={post.createdAt}>
              {format(new Date(post.createdAt), "MMMM d, yyyy")}
            </time>

              </div>
            )}
          </div>
        </header>

        {post.featuredImage && (
          <div className="relative w-full mb-8">
            <div
              className="relative w-full aspect-[16/9] sm:aspect-[16/10] md:aspect-[16/9] cursor-pointer"
              onClick={handleFeaturedImageClick}
            >
              <Image
                src={post.featuredImage.url}
                alt={post.title}
                fill
                className="object-contain sm:object-cover rounded-lg pointer-events-none hover:opacity-90 transition-opacity"
                priority
                draggable={false}
              />
            </div>
          </div>
        )}

        <div
          ref={contentRef}
          className="prose prose-lg prose-invert max-w-none 
                     prose-headings:text-white prose-headings:font-bold prose-headings:leading-tight
                     prose-h1:text-4xl prose-h1:mb-6 prose-h1:mt-10 prose-h1:font-extrabold
                     prose-h2:text-3xl prose-h2:mb-4 prose-h2:mt-8 prose-h2:font-bold
                     prose-h3:text-2xl prose-h3:mb-3 prose-h3:mt-6 prose-h3:font-semibold
                     prose-h4:text-xl prose-h4:mb-2 prose-h4:mt-5 prose-h4:font-medium
                     prose-h5:text-lg prose-h5:mb-2 prose-h5:mt-4 prose-h5:font-medium
                     prose-h6:text-base prose-h6:mb-2 prose-h6:mt-3 prose-h6:font-medium
                     prose-p:text-gray-300 prose-p:leading-relaxed prose-p:mb-6 prose-p:text-base prose-p:mt-0 prose-p:text-justify
                     prose-strong:text-white prose-strong:font-extrabold
                     prose-em:text-gray-200 prose-em:italic
                     prose-blockquote:border-l-4 prose-blockquote:border-blue-500 
                     prose-blockquote:pl-6 prose-blockquote:pr-4 prose-blockquote:py-4 prose-blockquote:my-6
                     prose-blockquote:italic prose-blockquote:text-gray-300 prose-blockquote:bg-gray-800/30
                     prose-blockquote:rounded-r-lg prose-blockquote:text-lg prose-blockquote:font-medium
                     prose-ul:text-gray-300 prose-ul:mb-6 prose-ul:pl-6 prose-ul:mt-4
                     prose-ol:text-gray-300 prose-ol:mb-6 prose-ol:pl-6 prose-ol:mt-4
                     prose-li:mb-2 prose-li:leading-relaxed prose-li:text-base prose-li:text-justify
                     prose-a:text-blue-400 prose-a:hover:text-blue-300 prose-a:no-underline hover:prose-a:underline
                     prose-code:bg-gray-800 prose-code:px-2 prose-code:py-1 prose-code:rounded prose-code:text-sm prose-code:text-gray-200
                     prose-pre:bg-gray-800 prose-pre:border prose-pre:border-gray-700 prose-pre:rounded-lg prose-pre:p-4 prose-pre:my-6
                     prose-img:rounded-xl prose-img:shadow-2xl prose-img:my-8 prose-img:pointer-events-none prose-img:cursor-default prose-img:border prose-img:border-gray-700/30 prose-img:bg-gray-900/20 prose-img:p-2
                     prose-hr:border-gray-700 prose-hr:my-8
                     [&_h1]:text-4xl [&_h1]:font-extrabold [&_h1]:text-white [&_h1]:mb-6 [&_h1]:mt-10
                     [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mb-4 [&_h2]:mt-8
                     [&_h3]:text-2xl [&_h3]:font-semibold [&_h3]:text-white [&_h3]:mb-3 [&_h3]:mt-6
                     [&_h4]:text-xl [&_h4]:font-medium [&_h4]:text-white [&_h4]:mb-2 [&_h4]:mt-5
                     [&_h5]:text-lg [&_h5]:font-medium [&_h5]:text-white [&_h5]:mb-2 [&_h5]:mt-4
                     [&_h6]:text-base [&_h6]:font-medium [&_h6]:text-white [&_h6]:mb-2 [&_h6]:mt-3
                     [&_p]:text-gray-300 [&_p]:leading-relaxed [&_p]:mb-6 [&_p]:text-base [&_p]:mt-0 [&_p]
                     [&_strong]:text-white [&_strong]:font-extrabold
                     [&_b]:text-white [&_b]:font-extrabold
                     [&_blockquote]:border-l-4 [&_blockquote]:border-blue-500 [&_blockquote]:pl-6 [&_blockquote]:pr-4 
                     [&_blockquote]:py-4 [&_blockquote]:my-6 [&_blockquote]:italic [&_blockquote]:text-gray-300 
                     [&_blockquote]:bg-gray-800/30 [&_blockquote]:rounded-r-lg [&_blockquote]:text-lg 
                     [&_blockquote]:font-medium [&_blockquote]:shadow-sm [&_blockquote]
                     [&_blockquote_p]:mb-0 [&_blockquote_p]:text-gray-300 [&_blockquote_p]
                     [&_li]
                     [&_img]:rounded-xl [&_img]:shadow-2xl [&_img]:pointer-events-none [&_img]:cursor-default [&_img]:border [&_img]:border-gray-700/30 [&_img]:bg-gray-900/20 [&_img]:p-2 [&_img]:my-8"
          dangerouslySetInnerHTML={{ __html: post.content?.html || "" }}
        />
      </article>

      {/* Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-22 sm:bottom-26 right-4 w-12 h-12 bg-white/5 backdrop-blur-xl rounded-full border border-white/10 transition-all duration-700 ease-out shadow-2xl hover:bg-white/10 ${
          isScrolled
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0 pointer-events-none"
        }`}
        title="Scroll to top"
      >
        <ArrowUp className="w-5 h-5 text-white/90 mx-auto" />
      </button>

      {/* Bottom Navigation Bar */}
      <div
        className={`fixed bottom-4 left-4 right-4 w-auto bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-3 sm:p-4 transition-all duration-700 ease-out shadow-2xl ${
          isScrolled
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        <style jsx>{`
          .marquee-container {
            overflow: hidden;
            white-space: nowrap;
            position: relative;
          }

          .marquee-test-text {
            position: absolute;
            visibility: hidden;
            white-space: nowrap;
            top: 0;
            left: 0;
          }

          .marquee-wrapper {
            display: flex;
            width: ${shouldAnimate ? "200%" : "100%"};
          }

          .marquee-content {
            flex: 0 0 ${shouldAnimate ? "100%" : "auto"};
            ${shouldAnimate
              ? `animation: marquee-smooth ${animationDuration}s linear infinite;`
              : ""}
          }

          .marquee-content:hover {
            ${shouldAnimate ? "animation-play-state: paused;" : ""}
          }

          @keyframes marquee-smooth {
            0% {
              transform: translateX(0%);
            }
            100% {
              transform: translateX(-100%);
            }
          }
        `}</style>

        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Post Info */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            {post.author?.photo && (
              <div className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-white/20 rounded-full overflow-hidden flex-shrink-0">
                <Image
                  src={post.author.photo.url}
                  alt={post.author.name}
                  width={40}
                  height={40}
                  className="w-full h-full object-cover pointer-events-none"
                  draggable={false}
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="marquee-container">
                {/* Hidden text for measurement */}
                <h3 className="marquee-test-text text-sm sm:text-base font-bold text-white/90">
                  {post.title}
                </h3>

                <div className="marquee-wrapper">
                  <div className="marquee-content">
                    <h3
                      className={`text-sm sm:text-base font-bold text-white/90 whitespace-nowrap ${
                        shouldAnimate ? "pr-8" : ""
                      }`}
                    >
                      {post.title}
                    </h3>
                  </div>
                  {shouldAnimate && (
                    <div className="marquee-content">
                      <h3 className="text-sm sm:text-base font-bold text-white/90 whitespace-nowrap pr-8">
                        {post.title}
                      </h3>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 sm:gap-2 text-xs text-white/70 mt-0.5">
                <span className="truncate max-w-[80px] sm:max-w-none">
                  {post.author?.name}
                </span>
                <span className="flex-shrink-0">•</span>
                <time dateTime={post.createdAt} className="flex-shrink-0">
                  {format(new Date(post.createdAt), "MMM d")}
                </time>
              </div>
            </div>
          </div>

          {/* Share Buttons */}
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            {/* Copy Link Button */}
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center justify-center bg-white/10 text-white/90 w-8 h-8 sm:w-10 sm:h-10 rounded-full backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all"
              title={copied ? "Copied!" : "Copy Link"}
            >
              {copied ? (
                <Check className="w-3 h-3 sm:w-4 sm:h-4" />
              ) : (
                <Link2 className="w-3 h-3 sm:w-4 sm:h-4" />
              )}
            </button>

            {/* Facebook Share */}
            <button
              onClick={shareToFacebook}
              className="inline-flex items-center justify-center bg-blue-600/20 text-blue-400 w-8 h-8 sm:w-10 sm:h-10 rounded-full backdrop-blur-sm border border-blue-400/20 hover:bg-blue-600/30 transition-all"
              title="Share on Facebook"
            >
              <Facebook className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>

            {/* Twitter Share */}
            <button
              onClick={shareToTwitter}
              className="inline-flex items-center justify-center bg-sky-500/20 text-sky-400 w-8 h-8 sm:w-10 sm:h-10 rounded-full backdrop-blur-sm border border-sky-400/20 hover:bg-sky-500/30 transition-all"
              title="Share on Twitter"
            >
              <Twitter className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>

            {/* LinkedIn Share */}
            <button
              onClick={shareToLinkedIn}
              className="inline-flex items-center justify-center bg-blue-800/20 text-blue-300 w-8 h-8 sm:w-10 sm:h-10 rounded-full backdrop-blur-sm border border-blue-300/20 hover:bg-blue-800/30 transition-all"
              title="Share on LinkedIn"
            >
              <Linkedin className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Image Modal */}
      {modalImage && (
        <ImageModal
          isOpen={!!modalImage}
          onClose={closeModal}
          src={modalImage.src}
          alt={modalImage.alt}
        />
      )}
    </>
  );
};

export default BlogPost;
