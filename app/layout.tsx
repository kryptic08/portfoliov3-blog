import type { Metadata } from "next";
import { Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  subsets: ["latin"],
});

// const jetbrainsMono = JetBrains_Mono({
//   variable: "--font-jetbrains-mono",
//   weight: "400",  
//   subsets: ["latin"],
// });

export const metadata: Metadata = {
  metadataBase: new URL("https://blog.kirbycope.com"),
  title: {
    default: "Kirby Cope | Anything I find interesting",
    template: "%s | Kirby Cope",
  },
  description:
    "A computer science student sharing thoughts on the latest tech trends, programming insights, and opinionated takes on software development. Stay updated with cutting-edge technology.",
  keywords: [
    "technology",
    "programming",
    "software development",
    "computer science",
    "tech blog",
    "coding",
    "web development",
  ],
  authors: [{ name: "Kirby Cope", url: "https://kirbycope.com" }],
  creator: "Kirby Cope",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://blog.kirbycope.com",
    title: "Kirby Cope | Anything I find interesting",
    description:
      "A computer science student sharing thoughts on the latest tech trends, programming insights, and opinionated takes on software development.",
    siteName: "Kirby Cope's Blog",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Kirby Cope's Tech Blog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kirby Cope | Anything I find interesting",
    description:
      "A computer science student sharing thoughts on the latest tech trends, programming insights, and opinionated takes on software development.",
    images: ["/og-image.png"],
    creator: "@kirbycope",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${instrumentSerif.variable} weight-normal `}>
        {children}
      </body>
    </html>
  );
}
