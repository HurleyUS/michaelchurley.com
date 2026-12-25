import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { contactMarkdown, RESUME, resumeSectionsMarkdown } from "@/lib/resume";
import { PROFILE, SITE_URL } from "@/lib/site-profile";
import { getStaticPostBySlug, getStaticPosts } from "@/lib/static-posts";

export type SitePost = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  coverImage?: string;
  coverVersion?: string;
  publishedAt?: number;
  updatedAt?: number;
  published: boolean;
};

/** Published posts (static first, then Convex), newest first, de-duplicated by slug. */
export async function getLlmsPosts(): Promise<SitePost[]> {
  const remote = process.env.NEXT_PUBLIC_CONVEX_URL
    ? await fetchQuery(api.blog.list, { onlyPublished: true }).catch(() => [])
    : [];
  const bySlug = new Map<string, SitePost>();
  for (const post of [...getStaticPosts(), ...remote]) {
    if (!post.published || bySlug.has(post.slug)) continue;
    bySlug.set(post.slug, post);
  }
  return [...bySlug.values()].sort((a, b) => (b.publishedAt ?? 0) - (a.publishedAt ?? 0));
}

/** One published post by slug (static first, then Convex), or null. */
export async function getSitePost(slug: string): Promise<SitePost | null> {
  const staticPost = getStaticPostBySlug(slug);
  if (staticPost) return staticPost.published ? staticPost : null;
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) return null;
  const post = await fetchQuery(api.blog.getBySlug, { slug }).catch(() => null);
  return post?.published ? post : null;
}

export function postDate(post: Pick<SitePost, "publishedAt">) {
  return post.publishedAt ? new Date(post.publishedAt).toISOString().slice(0, 10) : undefined;
}

/** Machine-readable endpoints, listed in llms.txt and /agents.md. */
export const MACHINE_ENDPOINTS = [
  ["/llms.txt", "This file: Michael's resume in llms.txt format"],
  [
    "/llms-full.txt",
    "The whole site as Markdown: resume, every page, portfolio, and every blog post",
  ],
  [
    "/agents.md",
    "Usage guide for AI agents: endpoints, .md routes, MCP and WebMCP tools, booking, contact",
  ],
  ["/resume.json", "Resume in JSON Resume (jsonresume.org) format"],
  ["/portfolio.json", "Portfolio pieces with titles, categories, media, and live links"],
  ["/blog.json", "Blog posts with title, slug, URL, date, description, tags, and Markdown link"],
  ["/resume.md", "Resume as Markdown"],
  ["/feed.xml", "Blog as RSS 2.0"],
  ["/feed.json", "Blog as JSON Feed 1.1"],
  [
    "/openapi.json",
    "OpenAPI 3.1 description of the JSON endpoints, Markdown routes, booking API, and MCP endpoint",
  ],
  ["/mcp", "Remote MCP server (Streamable HTTP, POST JSON-RPC); Server Card at /mcp/server-card"],
  ["/aeo", "How this site is built for AI search and agents (case study with live links)"],
] as const;

/** llms.txt: the resume in llms.txt Markdown format plus links to the site and its endpoints. */
export function llmsTxt() {
  const endpoints = MACHINE_ENDPOINTS.map(
    ([path, desc]) => `- [${path}](${SITE_URL}${path}): ${desc}`,
  ).join("\n");
  const guides = getStaticPosts("guide")
    .filter((post) => post.published)
    .sort((a, b) => (b.publishedAt ?? 0) - (a.publishedAt ?? 0))
    .slice(0, 10)
    .map((post) => `- [${post.title}](${SITE_URL}/blog/${post.slug}): ${post.excerpt}`)
    .join("\n");
  const guideSection = guides
    ? `\n## Engineering Guides\n\n- [All engineering guides](${SITE_URL}/blog?tag=guide): Deep-dive architecture guides built from real production repositories\n${guides}\n`
    : "";
  return `# ${PROFILE.name}

> ${RESUME.headline}. ${RESUME.summary}

${contactMarkdown()}

${resumeSectionsMarkdown()}
## Site

- [Home](${SITE_URL}/): Resume and contact
- [Book a call](${PROFILE.bookingUrl}): Schedule a 30-minute call with Michael
- [Portfolio](${SITE_URL}/portfolio): Sites, interfaces, and marks
- [Blog](${SITE_URL}/blog): Build logs and notes on web development, SEO, and AI agents
- [Nightly](${SITE_URL}/nightly): Public daily stand-up log of shipped project updates and releases
- [2026 Wrapped](${SITE_URL}/wrapped/2026): Michael C. Hurley's 2026 year in review — commits, GitHub contributions, shipped software, X activity, and 2026 photos
- [How this site is built for AI search and agents](${SITE_URL}/aeo): Every machine-readable surface, with live links and why each exists
- [Technical SEO Field Guide](${PROFILE.fieldGuideUrl}): Technical SEO in the Age of Agentic AI (68 pages, workbook, toolkit)
${guideSection}
## Machine-readable

${endpoints}
- Markdown for any page: append \`.md\` to its path (for example ${SITE_URL}/index.md, ${SITE_URL}/blog.md, ${SITE_URL}/portfolio.md) or send \`Accept: text/markdown\`
- Agent tools: the MCP server at ${SITE_URL}/mcp and in-browser WebMCP expose resume, portfolio, blog, page Markdown, search, and booking tools (get_booking_options, get_availability, book_meeting). See ${SITE_URL}/agents.md

## Optional

- [Full site as Markdown](${SITE_URL}/llms-full.txt)
${PROFILE.sameAs.map((url) => `- [${new URL(url).hostname}](${url})`).join("\n")}
`;
}
