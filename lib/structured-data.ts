import type { DailyReport } from "@/lib/nightly/types";
import type { Piece } from "@/lib/portfolio/pieces";
import { RESUME, RESUME_UPDATED } from "@/lib/resume";
import { PROFILE, SITE_URL } from "@/lib/site-profile";
import { versionedCoverUrl } from "@/lib/static-posts";

export const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const EMPLOYER_ID = `${PROFILE.employer.url}/#organization`;

const PERSON_REF = { "@id": PERSON_ID };

/** Site-wide graph: Person, WebSite, and the Organization he works for. */
export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: PROFILE.name,
        alternateName: PROFILE.alternateName,
        url: PROFILE.url,
        image: PROFILE.image,
        description: RESUME.summary,
        jobTitle: PROFILE.jobTitle,
        email: `mailto:${PROFILE.email}`,
        telephone: PROFILE.telephone,
        worksFor: { "@id": EMPLOYER_ID },
        hasOccupation: {
          "@type": "Occupation",
          name: "SEO, AEO, and GEO specialist",
          description: RESUME.headline,
          skills: RESUME.skills.flatMap((s) => s.keywords).join(", "),
        },
        address: {
          "@type": "PostalAddress",
          addressLocality: PROFILE.locality,
          addressRegion: PROFILE.region,
          addressCountry: PROFILE.country,
        },
        alumniOf: RESUME.education.map((e) => ({
          "@type": "CollegeOrUniversity",
          name: e.institution,
        })),
        knowsAbout: PROFILE.knowsAbout,
        sameAs: PROFILE.sameAs,
      },
      {
        "@type": "Organization",
        "@id": EMPLOYER_ID,
        name: PROFILE.employer.name,
        url: PROFILE.employer.url,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: PROFILE.name,
        inLanguage: "en-US",
        publisher: PERSON_REF,
      },
    ],
  };
}

/** Home page: ProfilePage about the site Person. */
export function profilePageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE_URL}/#profilepage`,
    url: `${SITE_URL}/`,
    name: `${PROFILE.name}: ${PROFILE.headline}`,
    dateModified: RESUME_UPDATED,
    mainEntity: PERSON_REF,
    isPartOf: { "@id": WEBSITE_ID },
    inLanguage: "en-US",
  };
}

/** BreadcrumbList from [name, path] pairs, starting at Home. */
export function breadcrumbSchema(trail: [string, string][]) {
  const items: [string, string][] = [["Home", "/"], ...trail];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  };
}

type ArticleInput = {
  title: string;
  slug: string;
  excerpt?: string;
  coverImage?: string;
  coverVersion?: string;
  publishedAt?: number;
  updatedAt?: number;
  tags?: string[];
};

const SAFE_PUBLIC_IMAGE_RE = /^(?:https?:\/\/|\/(?![\\/]))[^\s\p{Cc}]+$/iu;

function resolvePublicImageUrl(coverImage?: string, coverVersion?: string): string | undefined {
  const trimmed = coverImage?.trim();
  if (!trimmed || !SAFE_PUBLIC_IMAGE_RE.test(trimmed)) return undefined;
  try {
    const url = new URL(versionedCoverUrl(trimmed, coverVersion), SITE_URL);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

/** BlogPosting for a single post, authored by the site Person. */
export function blogPostingSchema(post: ArticleInput) {
  const url = `${SITE_URL}/blog/${post.slug}`;
  const published = post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined;
  const modifiedAt = post.updatedAt ?? post.publishedAt;
  const modified = modifiedAt ? new Date(modifiedAt).toISOString() : undefined;
  const image = resolvePublicImageUrl(post.coverImage, post.coverVersion);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: post.title,
    description: post.excerpt || post.title,
    ...(image ? { image } : {}),
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
    ...(post.tags?.length ? { keywords: post.tags.join(", ") } : {}),
    author: { "@id": PERSON_ID, "@type": "Person", name: PROFILE.name, url: PROFILE.url },
    publisher: PERSON_REF,
    isPartOf: { "@id": WEBSITE_ID },
    encodingFormat: "text/html",
    associatedMedia: {
      "@type": "MediaObject",
      contentUrl: `${url}.md`,
      encodingFormat: "text/markdown",
    },
  };
}

/** Open-source projects shown in the portfolio, with their public repositories. */
const SOURCE_REPOS: Record<string, { repo: string; language: string; description: string }> = {
  "art-omadesign": {
    repo: "https://github.com/michaelmonetized/omadesign",
    language: "Rust",
    description: "Native Linux studio for design, paint, and photograph.",
  },
  "ui-naarchy-home-alive": {
    repo: "https://github.com/michaelmonetized/naarchy",
    language: "Rust",
    description: "Dynamic Island for Linux: native GTK4 and Hyprland layer-shell.",
  },
};

/** Portfolio: CollectionPage with an ItemList of CreativeWork / SoftwareSourceCode items. */
export function portfolioSchema(pieces: Piece[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/portfolio#page`,
    url: `${SITE_URL}/portfolio`,
    name: "Portfolio",
    description: `Sites, interfaces, and marks by ${PROFILE.name}.`,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: pieces.length,
      itemListElement: pieces.map((piece, index) => {
        const source = SOURCE_REPOS[piece.id];
        const media = `${SITE_URL}${piece.src}`;
        const isVideo = piece.src.endsWith(".mp4");
        return {
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": source ? "SoftwareSourceCode" : "CreativeWork",
            name: piece.title,
            genre: piece.category,
            creator: PERSON_REF,
            ...(piece.href ? { url: piece.href } : {}),
            ...(isVideo
              ? {
                  associatedMedia: {
                    "@type": "MediaObject",
                    contentUrl: media,
                    encodingFormat: "video/mp4",
                  },
                }
              : { image: media }),
            ...(source
              ? {
                  codeRepository: source.repo,
                  programmingLanguage: source.language,
                  description: source.description,
                }
              : {}),
          },
        };
      }),
    },
  };
}

/** FAQPage from question/answer pairs that are visible on the page. */
export function faqSchema(faq: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** Nightly index: CollectionPage listing public daily stand-up reports. */
export function nightlyCollectionSchema(dates: string[]) {
  const url = `${SITE_URL}/nightly`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    url,
    name: "Nightly · Daily Stand Up",
    description:
      "Public daily stand-up log of shipped project updates, releases, and announcements.",
    ...(dates[0] ? { dateModified: `${dates[0]}T00:00:00.000Z` } : {}),
    author: PERSON_REF,
    publisher: PERSON_REF,
    isPartOf: { "@id": WEBSITE_ID },
    inLanguage: "en-US",
    associatedMedia: {
      "@type": "MediaObject",
      contentUrl: `${url}.md`,
      encodingFormat: "text/markdown",
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: dates.length,
      itemListElement: dates.slice(0, 30).map((date, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `Daily Stand Up Report · ${date}`,
        url: `${SITE_URL}/nightly/report/${date}`,
      })),
    },
  };
}

/** Nightly report: Article for a single validated public daily stand-up report. */
export function nightlyReportSchema(report: DailyReport, description: string) {
  const url = `${SITE_URL}/nightly/report/${report.date}`;
  const published = `${report.date}T00:00:00.000Z`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: `Daily Stand Up Report · ${report.date}`,
    description,
    image: `${SITE_URL}/og-image.png`,
    datePublished: published,
    dateModified: published,
    author: { "@id": PERSON_ID, "@type": "Person", name: PROFILE.name, url: PROFILE.url },
    publisher: PERSON_REF,
    isPartOf: { "@id": `${SITE_URL}/nightly#page`, url: `${SITE_URL}/nightly` },
    inLanguage: "en-US",
    encodingFormat: "text/html",
    associatedMedia: {
      "@type": "MediaObject",
      contentUrl: `${url}.md`,
      encodingFormat: "text/markdown",
    },
  };
}
