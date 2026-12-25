import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { Wrapped2026 } from "@/components/wrapped/wrapped-2026";
import { PROFILE, SITE_URL } from "@/lib/site-profile";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: { absolute: "Michael C. Hurley 2026 Wrapped" },
  description:
    "Michael C. Hurley's 2026 Wrapped: 7,517 local commits across 4 machines, 9,758 GitHub contributions, 45+ releases, 249 blog posts in 2026, 113 nightlies, 553 X posts, and 2026 photos.",
  alternates: { canonical: "/wrapped/2026" },
  openGraph: {
    title: "Michael C. Hurley 2026 Wrapped",
    description:
      "The Fleet Builder's 2026 year in review — 4 workstations, native Rust suites, web platforms, AI orchestration, X highlights, and 2026 photos.",
    url: `${SITE_URL}/wrapped/2026`,
    siteName: PROFILE.name,
    type: "website",
    images: [
      {
        url: "/wrapped-2026/og.png",
        width: 1200,
        height: 630,
        alt: "Michael C. Hurley 2026 Wrapped",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Michael C. Hurley 2026 Wrapped",
    description:
      "7,517 local commits across 4 machines, 9,758 GitHub contributions, 45+ releases, 249 blog posts in 2026, 553 X posts.",
    site: "@michaelh_rley",
    creator: "@michaelh_rley",
    images: ["/wrapped-2026/og.png"],
  },
};

export default function Wrapped2026Page() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([["2026 Wrapped", "/wrapped/2026"]])} />
      <Wrapped2026 mode="standalone" />
    </>
  );
}
