import { PROFILE, SITE_URL } from "@/lib/site-profile";

/**
 * Michael's resume: the single source for the home page, /resume.md, /resume.json, and /llms.txt.
 * Dates are "YYYY-MM" or "YYYY"; a missing endDate means the role is current.
 */
export type ResumeWork = {
  name: string;
  position: string;
  url?: string;
  location?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  note?: string;
  highlights: string[];
  earlier?: boolean;
};

type ResumeSkill = { name: string; keywords: string[] };

type ResumeEducation = {
  institution: string;
  studyType: string;
  area: string;
  startDate: string;
  endDate: string;
};

/** Date the resume content was last revised (used for lastmod and dateModified). */
export const RESUME_UPDATED = "2026-12-25";

export const RESUME = {
  location: `${PROFILE.locality}, ${PROFILE.region}`,
  headline: PROFILE.headline,
  summary:
    "Operator, technical SEO specialist, and builder with 20 years in search (2005–present), now focused on AEO, GEO, and local-first software. Founded studioTWELVE, ran SEO agency operations for nine years, built and promoted his own restaurant in Maggie Valley, led engineering and martech as CTO of a real estate SaaS, and leads SEO and product engineering at Hustle Launch. Ships production Next.js, Convex, and Stripe platforms alongside native Rust Linux desktop suites (Omadesign, Omatainer, Editbay, Naarchy) and AI agent workflows.",
  profiles: [
    {
      network: "LinkedIn",
      username: "michaelchurley",
      url: "https://www.linkedin.com/in/michaelchurley",
    },
    { network: "GitHub", username: "michaelmonetized", url: "https://github.com/michaelmonetized" },
    { network: "X", username: "michaelh_rley", url: "https://x.com/michaelh_rley" },
  ],
  skills: [
    {
      name: "AEO / GEO",
      keywords: [
        "llms.txt and agent-readable (Markdown) content",
        "AI crawler policy (training vs. retrieval bots)",
        "JSON-LD structured data and entity markup (Organization, Person, FAQPage, sameAs)",
        "citation-focused content structure",
        "measuring AI citations and referrals",
      ],
    },
    {
      name: "Technical SEO",
      keywords: [
        "server rendering vs. client-rendered content",
        "crawlability and indexation",
        "sitemaps and robots.txt",
        "information architecture and topic clusters",
        "page performance",
        "local SEO and Google Business Profile",
        "directory citations and NAP consistency",
      ],
    },
    {
      name: "Analytics & reporting",
      keywords: [
        "PostHog",
        "Ahrefs",
        "SpyFu",
        "first-party event tracking",
        "user-intent analysis to prioritize roadmaps",
      ],
    },
    {
      name: "AI & agents",
      keywords: [
        "MCP-based agent harnesses",
        "multi-agent orchestration",
        "token-efficient HTML-to-Markdown ingestion for LLMs",
        "OpenRouter",
        "T3 Code / autonomous review loops",
      ],
    },
    {
      name: "Engineering",
      keywords: [
        "Rust",
        "TypeScript",
        "Next.js (App Router, SSR)",
        "TanStack Start",
        "React",
        "Convex",
        "Vercel",
        "Stripe API",
        "Clerk",
        "C++ / Qt",
        "Bash",
        "PHP",
        "Swift",
      ],
    },
  ] satisfies ResumeSkill[],
  work: [
    {
      name: "Hustle Launch",
      position: "Director",
      url: "https://www.hustlelaunch.com",
      description:
        "Performance marketing and web engineering agency serving businesses across FL, SC, GA, NC, and TN",
      startDate: "2024-02",
      highlights: [
        "Lead technical SEO, local search delivery, Google Business Profile strategy, directory citations, and editorial placements for client accounts.",
        "Authored the full technical SEO and GEO audit and phased roadmap for hustlelaunch.com covering structured data, SSR rendering, topic clusters, and AI crawler policy.",
        "Built a 50+ directory NAP citation checklist and the Assessment Toolbar Chrome extension for one-click Rich Results, Schema.org, PageSpeed, and WAVE audits.",
        "Build and run client and agency systems on Next.js, Convex, Clerk, and Vercel, including My.HustleLaunch.com, Mission Control OS, HustleMail, and getat.me.",
      ],
    },
    {
      name: "Zaxby's Franchising LLC",
      position: "Contract Product Engineer",
      location: "Sylva, NC, then Waynesville, NC",
      description:
        'Martech, product engineering, and DevOps for the Zaxby\'s "Zamily" franchise network',
      startDate: "2024-08",
      endDate: "2026-02",
      highlights: [
        "Built and shipped YourZaxbys local store marketing (LSM) and single-store operations software that franchise owners could license for their locations.",
        "Trained on site in Sylva, NC (Aug 2024 – Mar 2025) and Waynesville, NC to learn store workflows firsthand before writing production code.",
        "LSM: store-level pages (menu, catering, events, community, careers) with location metadata, event promotions, guest surveys, and local search playbooks.",
        "Ops: live shift dashboards (labor vs. goal, speed of service, COGS %, SMG guest satisfaction) fed by PAR, Crunchtime, Berry-AI, and SMG CSV ingestion, plus hiring, onboarding, checklists, and Steritech tracking.",
        "Stack and DevOps: Next.js, Convex, Clerk, Recharts, Vercel, CI gates, Sentry, PostHog, and Resend.",
      ],
    },
    {
      name: "HurleyUS / Hemiuno",
      position: "Founder",
      url: "https://www.hurleyus.com",
      description: "Independent products, native Linux desktop apps, and open source",
      highlights: [
        "Hemiuno native Rust desktop suite: Omadesign (5 creative personas, 27 releases in 2026), Omatainer (Linux DAW and 8x8 clip launcher), Editbay (fast desktop video editor), and Naarchy (Hyprland dynamic island, 12 releases).",
        "Technical SEO in the Age of Agentic AI (Sep 2026): 68-page, 10-chapter field guide on pages people and browsing agents can parse, backed by a workbook, four playbooks, and a Python inspector toolkit.",
        "url-to-md, shagent, and agent-os: Bun and TypeScript tooling for clean HTML-to-Markdown ingestion, MCP harnesses, and multi-agent orchestration.",
        "Ship and operate production web properties on Next.js, Convex, Clerk, Stripe, PostHog, and Vercel, including michaelchurley.com, bestwnc.com, and uncap.us.",
      ],
    },
    {
      name: "Realay.com (Kaibo, LLC)",
      position: "Chief Technology Officer",
      description: "Real estate SaaS platform",
      startDate: "2023-03",
      endDate: "2024-05",
      highlights: [
        "Owned product engineering, marketing systems, and martech development for a real estate SaaS platform alongside outbound sales and partner onboarding.",
        "Migrated the product from a WordPress MVP to a production React application.",
      ],
    },
    {
      name: "SEO Agency Operations",
      position: "Director of Operations",
      description: "Full-service search and growth agency",
      startDate: "2015-02",
      endDate: "2024-02",
      highlights: [
        "Ran end-to-end agency operations for nine years: SEO strategy, client delivery, sales enablement, internal software, and growth systems.",
        "Built and continue to maintain production iOS and web applications shipped during that period.",
      ],
    },
    {
      name: "Papa John's franchise partnership",
      position: "Franchise Partner (LSM)",
      startDate: "2014-05",
      endDate: "2015-02",
      earlier: true,
      highlights: [
        "Franchise partnership focused on local store marketing (LSM) and store operations.",
      ],
    },
    {
      name: "Hurley's Creekside Dining & Rhum Bar",
      position: "Co-Owner / Operator",
      location: "Maggie Valley, NC",
      startDate: "2010-07",
      endDate: "2014-05",
      earlier: true,
      highlights: [
        "Rebranded and relaunched the restaurant, running daily operations, local search, and marketing to multiply repeat demand.",
      ],
    },
    {
      name: "studioTWELVE",
      position: "Founder",
      location: "South Florida",
      startDate: "2007",
      endDate: "2010",
      earlier: true,
      highlights: [
        "Web design and local SEO agency serving small businesses across South Florida with recurring search delivery.",
      ],
    },
    {
      name: "Signs R Us",
      position: "Production Manager",
      startDate: "2005",
      endDate: "2007",
      earlier: true,
      highlights: ["Production management alongside hands-on SEO and digital acquisition."],
    },
    {
      name: "Lowcountry Today",
      position: "Software Developer and Systems Administrator",
      startDate: "2005",
      endDate: "2009",
      earlier: true,
      highlights: [
        "COBOL and ColdFusion applications, Windows Server administration, and digital ad production.",
      ],
    },
  ] satisfies ResumeWork[] as ResumeWork[],
  education: [
    {
      institution: "College of Charleston",
      studyType: "B.S.",
      area: "Computer Science",
      startDate: "2003",
      endDate: "2007",
    },
    {
      institution: "Trident Technical College",
      studyType: "A.A.",
      area: "Commercial Graphics",
      startDate: "2001",
      endDate: "2003",
    },
  ] satisfies ResumeEducation[],
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatResumeDate(value: string) {
  const [year, month] = value.split("-");
  return month ? `${MONTHS[Number(month) - 1]} ${year}` : (year ?? value);
}

/** "Feb 2024 – Present", "2007 – 2010", or "Current" when there is no start date. */
export function formatWorkDates(work: Pick<ResumeWork, "startDate" | "endDate">) {
  if (!work.startDate) return "Current";
  const end = work.endDate ? formatResumeDate(work.endDate) : "Present";
  return `${formatResumeDate(work.startDate)} – ${end}`;
}

function workMarkdown(work: ResumeWork) {
  const meta = [formatWorkDates(work), work.location, work.description, work.note]
    .filter(Boolean)
    .join(" · ");
  const heading = work.url ? `[${work.name}](${work.url})` : work.name;
  const bullets = work.highlights.map((item) => `- ${item}`).join("\n");
  return `### ${work.position}, ${heading}\n\n**${meta}**\n\n${bullets}`;
}

/** Contact line shared by the resume Markdown and llms.txt. */
export function contactMarkdown() {
  return [
    RESUME.location,
    `[${PROFILE.telephoneDisplay}](${PROFILE.telephoneHref})`,
    `[${PROFILE.email}](mailto:${PROFILE.email})`,
    `[michaelchurley.com](${SITE_URL})`,
    ...RESUME.profiles.map((p) => `[${p.network}](${p.url})`),
  ].join(" · ");
}

/** Resume body (everything after the H1 and summary). */
export function resumeSectionsMarkdown() {
  const skills = RESUME.skills.map((s) => `- **${s.name}:** ${s.keywords.join(", ")}`).join("\n");
  const main = RESUME.work
    .filter((w) => !w.earlier)
    .map(workMarkdown)
    .join("\n\n");
  const earlier = RESUME.work
    .filter((w) => w.earlier)
    .map(
      (w) =>
        `- **${w.position}, ${w.name}**${w.location ? `, ${w.location}` : ""} (${formatWorkDates(w)}): ${w.highlights.join(" ")}`,
    )
    .join("\n");
  const education = RESUME.education
    .map((e) => `- **${e.studyType} ${e.area}**, ${e.institution} (${e.startDate}–${e.endDate})`)
    .join("\n");
  return `## Core Skills\n\n${skills}\n\n## Experience\n\n${main}\n\n### Earlier SEO and Marketing Roles\n\n${earlier}\n\n## Education\n\n${education}\n`;
}

/** Full resume as Markdown (served at /resume.md). */
export function resumeMarkdown() {
  return `# ${PROFILE.name}\n\n${contactMarkdown()}\n\n## ${RESUME.headline}\n\n${RESUME.summary}\n\n${resumeSectionsMarkdown()}`;
}

/** Resume in JSON Resume v1.0.0 format (https://jsonresume.org/schema). */
export function jsonResume() {
  return {
    $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
    basics: {
      name: PROFILE.name,
      label: RESUME.headline,
      image: PROFILE.image,
      email: PROFILE.email,
      phone: PROFILE.telephoneDisplay,
      url: SITE_URL,
      summary: RESUME.summary,
      location: { city: PROFILE.locality, region: PROFILE.region, countryCode: PROFILE.country },
      profiles: RESUME.profiles,
    },
    work: RESUME.work.map((w) => ({
      name: w.name,
      position: w.position,
      ...(w.url ? { url: w.url } : {}),
      ...(w.location ? { location: w.location } : {}),
      ...(w.description ? { description: w.description } : {}),
      ...(w.startDate ? { startDate: w.startDate } : {}),
      ...(w.endDate ? { endDate: w.endDate } : {}),
      ...(w.note ? { summary: w.note } : {}),
      highlights: w.highlights,
    })),
    education: RESUME.education,
    skills: RESUME.skills,
    meta: {
      canonical: `${SITE_URL}/resume.json`,
      version: "v1.0.0",
      markdown: `${SITE_URL}/resume.md`,
    },
  };
}
