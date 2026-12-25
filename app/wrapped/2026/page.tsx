import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { Wrapped2026 } from "@/components/wrapped/wrapped-2026";
import { PROFILE, SITE_URL } from "@/lib/site-profile";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: { absolute: "Michael C. Hurley 2026 Wrapped" },
  description:
    "Michael C. Hurley's chronological 2026 Wrapped timeline: 14 family & personal milestones from Canton, NC to Venice Beach, 20 family photos, 7,517 local commits across 4 machines, 9,758 GitHub contributions, 45+ releases, and 553 X posts.",
  alternates: { canonical: "/wrapped/2026" },
  openGraph: {
    title: "Michael C. Hurley 2026 Wrapped",
    description:
      "Jan to Dec 2026 in 8-bit timeline form — China, Lilu, Easton, Eli, Venice FL anniversary, 20 family photos, 7,517 local commits across 4 workstations, and 45+ releases.",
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
      "Jan–Dec 2026 timeline: 14 family milestones, 20 family photos, 7,517 local commits across 4 machines, 9,758 GitHub contributions, 45+ releases.",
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
