import type { MetadataRoute } from "next";
import { getLlmsPosts } from "@/lib/llms";
import { listReportDates } from "@/lib/nightly/data";
import { RESUME_UPDATED } from "@/lib/resume";
import { SITE_URL } from "@/lib/site-profile";

/** Last content revision of the static pages (book, portfolio, vizible, omadesign, aeo, wrapped). */
const PAGES_UPDATED = "2026-12-25";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, nightlyDates] = await Promise.all([getLlmsPosts(), listReportDates()]);
  const newestPost = posts.reduce(
    (max, post) => Math.max(max, post.updatedAt ?? post.publishedAt ?? 0),
    0,
  );
  const blogUpdated = newestPost > 0 ? new Date(newestPost) : new Date(PAGES_UPDATED);
  const nightlyUpdated = nightlyDates[0]
    ? new Date(`${nightlyDates[0]}T00:00:00Z`)
    : new Date(PAGES_UPDATED);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/wrapped/2026`,
      lastModified: new Date(PAGES_UPDATED),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/portfolio/naarchy`,
      lastModified: new Date("2026-10-05"),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(RESUME_UPDATED),
      changeFrequency: "monthly",
      priority: 1,
    },
    { url: `${SITE_URL}/blog`, lastModified: blogUpdated, changeFrequency: "daily", priority: 0.9 },
    {
      url: `${SITE_URL}/portfolio`,
      lastModified: new Date(PAGES_UPDATED),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/aeo`,
      lastModified: new Date(PAGES_UPDATED),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/book`,
      lastModified: new Date(PAGES_UPDATED),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/omadesign`,
      lastModified: new Date(PAGES_UPDATED),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/vizible`,
      lastModified: new Date(PAGES_UPDATED),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const blogRoutes: MetadataRoute.Sitemap = posts.map((post) => {
    const modifiedAt = post.updatedAt ?? post.publishedAt;
    return {
      url: `${SITE_URL}/blog/${post.slug}`,
      ...(modifiedAt ? { lastModified: new Date(modifiedAt) } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    };
  });

  const nightlyRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/nightly`,
      lastModified: nightlyUpdated,
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...nightlyDates.map((date) => ({
      url: `${SITE_URL}/nightly/report/${date}`,
      lastModified: new Date(`${date}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return [...staticRoutes, ...blogRoutes, ...nightlyRoutes];
}
