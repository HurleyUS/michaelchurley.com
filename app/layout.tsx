import type { Metadata } from "next";
import { JetBrains_Mono, Press_Start_2P, Silkscreen } from "next/font/google";
import "@/styles/globals.css";
import { WebMcpTools } from "@/components/agents/webmcp-tools";
import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import { SiteChromeGate } from "@/components/layout/site-chrome";
import { JsonLd } from "@/components/seo/json-ld";
import { MarkdownAlternateLink } from "@/components/seo/markdown-alternate-link";
import { PROFILE } from "@/lib/site-profile";
import { siteGraph } from "@/lib/structured-data";
import { Providers } from "@/providers";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

const silkscreen = Silkscreen({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pixel",
  display: "swap",
});

const pressStart2P = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-arcade",
  display: "swap",
  preload: false,
});

const siteUrl = "https://www.michaelchurley.com";
const siteName = "Michael C. Hurley";
const siteTitle = `Michael C. Hurley | ${PROFILE.headline}`;
const siteDescription =
  "Michael C. Hurley: 20 years of technical SEO, now focused on AEO, GEO, Next.js/Convex platforms, native Rust Linux apps, and AI agent tooling from Canton, NC.";

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: "%s | Michael C. Hurley",
  },
  description: siteDescription,
  keywords: [
    "Michael C. Hurley",
    "SEO",
    "AEO",
    "GEO",
    "answer engine optimization",
    "generative engine optimization",
    "technical SEO",
    "llms.txt",
    "structured data",
    "local SEO",
    "AI agents",
    "Next.js",
    "Convex",
    "Hustle Launch",
    "North Carolina",
  ],
  authors: [{ name: "Michael C. Hurley", url: siteUrl }],
  creator: "Michael C. Hurley",
  publisher: "Michael C. Hurley",
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: siteName,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: siteTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/og-image.png"],
    site: "@michaelh_rley",
    creator: "@michaelh_rley",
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
    shortcut: "/favicon.ico",
    apple: "/icon.png",
  },
  manifest: "/manifest.webmanifest",
  category: "technology",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jetbrainsMono.variable} ${silkscreen.variable} ${pressStart2P.variable}`}
    >
      <body className="flex min-h-dvh flex-col items-stretch justify-start relative bg-background text-foreground font-mono overflow-x-clip overflow-y-auto selection:bg-[#ffb000] selection:text-[#0a0914]">
        <JsonLd data={siteGraph()} />
        <Providers>
          <MarkdownAlternateLink />
          <WebMcpTools />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:border-2 focus:border-[#ffb000] focus:bg-[#0a0914] focus:px-4 focus:py-2 focus:font-pixel focus:text-xs focus:text-[#ffb000]"
          >
            {"Skip to main content"}
          </a>
          <SiteChromeGate>
            <Header />
          </SiteChromeGate>
          <main id="main" className="flex grow flex-col items-stretch justify-start">
            {children}
          </main>
          <SiteChromeGate>
            <Footer />
          </SiteChromeGate>
        </Providers>
      </body>
    </html>
  );
}
