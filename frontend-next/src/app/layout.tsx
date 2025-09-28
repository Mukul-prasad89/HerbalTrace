import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SkipLink } from "@/components/accessibility/skip-link";
import "./globals.css";
import { ThemeController } from "@/components/theme/theme-controller";
import { AutoRouteAdvance } from "@/components/navigation/auto-route-advance";
import { RouteTransitionCleaner } from "@/components/navigation/route-transition";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HerbalTrace - Ayurvedic Blockchain Traceability Platform",
  description: "Track and verify the authenticity of Ayurvedic herbs from collection to processing",
  keywords: "Ayurveda, blockchain, traceability, herbs, organic, authentication",
  authors: [{ name: "TraceHerbs Team" }],
  openGraph: {
    title: "HerbalTrace - Ayurvedic Blockchain Traceability",
    description: "Track and verify the authenticity of Ayurvedic herbs from collection to processing",
    url: "https://herbaltrace.com",
    siteName: "HerbalTrace",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "HerbalTrace Platform",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HerbalTrace - Ayurvedic Blockchain Traceability",
    description: "Track and verify the authenticity of Ayurvedic herbs from collection to processing",
    images: ["/twitter-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/apple-icon.png" },
    ],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background font-sans`}
      >
        <SkipLink />
        {/* Apply persisted theme globally */}
        <ThemeController />
        {/* Smooth route transition clean-up on navigation */}
        <RouteTransitionCleaner />
        {/* Auto-advance across dashboard routes when scrolling to bottom */}
        <AutoRouteAdvance />
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
        {/* Sentinel element at the bottom to observe end-of-page */}
        <div id="auto-advance-sentinel" aria-hidden className="h-2" />
      </body>
    </html>
  );
}
