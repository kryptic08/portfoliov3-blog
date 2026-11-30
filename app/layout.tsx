import type { Metadata } from "next";
import localFont from "next/font/local";
import { Inter_Tight, Instrument_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";
import themeInitScript from "./theme-init";
import { ThemeProvider } from "@/context/ThemeProvider";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter-tight",
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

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
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    ],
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link
          rel="preload"
          href="/kry-logo-animation.lottie"
          as="fetch"
          crossOrigin="anonymous"
        />
      </head>
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} ${interTight.variable} ${instrumentSans.variable} ${instrumentSerif.variable} font-instrument-sans antialiased`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
