import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { renderToReadableStream } from "react-dom/server";
import BlogPostPage, { generateMetadata } from "@/app/blog/[slug]/page";
import { GET as getFeedJson } from "@/app/feed.json/route";
import { GET as getFeedXml } from "@/app/feed.xml/route";
import sitemap from "@/app/sitemap";
import { getLlmsPosts, llmsTxt } from "@/lib/llms";
import { handleMcp } from "@/lib/mcp-server";
import { fullSiteMarkdown, pageMarkdown } from "@/lib/page-markdown";
import { listPieces } from "@/lib/portfolio/pieces";
import { jsonResume, RESUME, resumeMarkdown } from "@/lib/resume";
import { blogJson } from "@/lib/site-json";
import { PROFILE, SITE_URL } from "@/lib/site-profile";
import { getStaticPostBySlug, getStaticPosts } from "@/lib/static-posts";
import { blogPostingSchema } from "@/lib/structured-data";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const REGENERATED_COVER_SLUGS = [
  "getat-me-relationship-first-link-in-bio",
  "cravees-catering-martech-agency-site",
  "getfarmin-farm-equipment-marketplace-scaffold",
  "yourzaxbys-franchise-management-platform",
  "vanity-phone-metrics-honesty-fleet",
  "hustleconvert-com-eight-dollar-popup-lander-nxdomain",
  "hustlecrm-com-eight-per-user-crm-lander-legacy-php-domain",
  "hustledesk-com-eight-dollar-helpdesk-lander-wordpress-domain",
  "hustleforms-com-eight-dollar-crm-form-lander-nxdomain",
  "hustlemail-com-eight-dollar-lander-missing-signup",
] as const;

const MONEY_OR_SECRET_PATTERNS: readonly { name: string; re: RegExp }[] = [
  { name: "dollar-figure", re: /\$\s*\d/ },
  { name: "fx-figure", re: /[£€¥]\s*\d/ },
  { name: "currency-or-arr-acronym", re: /\b(?:USD|MRR|ARR|WRR)\b/i },
  { name: "stripe-cents", re: /\b(?:unit_amount|amountCents)\s*[:=]\s*\d+/ },
  { name: "stripe-checkout-link", re: /buy\.stripe\.com/i },
  { name: "sms-gateway", re: /vtext\.com/i },
  { name: "lan-ip", re: /\b192\.168\.\d+\.\d+\b/ },
  { name: "tracked-env-secret", re: /(?<!not\s)(?<!no\s)\btracked\b[^\n]{0,40}\.env\b/i },
  { name: "env-still-tracked", re: /\.env\b[^\n]{0,40}\bstill tracked\b/i },
];

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function buildPublicPathSet(): Set<string> {
  const files = new Set<string>();
  for (const full of walkFiles(PUBLIC_DIR)) {
    const rel = path.relative(PUBLIC_DIR, full).split(path.sep).join("/");
    files.add(`/${rel}`);
  }
  return files;
}

function stripMarkdownCode(markdown: string): string {
  return markdown.replace(/```[\s\S]*?```/g, "").replace(/`[^`]+`/g, "");
}

function findMoneyOrSecretMatches(text: string): string[] {
  const hits: string[] = [];
  for (const { name, re } of MONEY_OR_SECRET_PATTERNS) {
    const match = re.exec(text);
    if (match) hits.push(`${name}:${match[0]}`);
  }
  return hits;
}

function checkImageMatch(alt: string, url: string, publicFiles: Set<string>): string[] {
  const issues: string[] = [];
  if (!alt.trim()) issues.push(`empty-alt:${url}`);
  if (url.includes("..")) issues.push(`dotdot:${url}`);
  if (/^(?:data:|javascript:|http:\/\/)/i.test(url)) issues.push(`bad-scheme:${url}`);
  if (url.includes("michaelmonetized.github.io/omadesign/media/showcase/")) {
    issues.push(`404-omadesign-showcase:${url}`);
  }
  if (!url.startsWith("/") && !url.startsWith("https://")) {
    issues.push(`relative-image:${url}`);
  } else if (url.startsWith("/")) {
    const cleanPath = url.split(/[?#]/)[0] ?? url;
    if (!publicFiles.has(cleanPath)) issues.push(`missing-local-image:${cleanPath}`);
  }
  return issues;
}

function findMarkdownImageIssues(markdown: string, publicFiles: Set<string>): string[] {
  const stripped = stripMarkdownCode(markdown);
  const issues: string[] = [];
  if (/!\[[^\]]*\]\[[^\]]*\]/.test(stripped)) issues.push("reference-style-image");
  if (/<img\b/i.test(stripped)) issues.push("raw-img-tag");
  if (/<!--/.test(stripped)) issues.push("html-comment");

  for (const match of stripped.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)) {
    issues.push(...checkImageMatch(match[1] ?? "", (match[2] ?? "").trim(), publicFiles));
  }
  return issues;
}

function assertPostAssets(
  post: ReturnType<typeof getStaticPosts>[number],
  publicFiles: Set<string>,
  validSlugs: Set<string>,
) {
  if (post.coverImage?.startsWith("/")) {
    expect(publicFiles.has(post.coverImage)).toBe(true);
    if (post.coverImage.endsWith(".png")) {
      const dims = readPngDimensions(path.join(PUBLIC_DIR, post.coverImage));
      expect({ width: dims.width, height: dims.height }).toEqual({ width: 1200, height: 630 });
      expect(
        dims.bytes,
        `${post.coverImage} exceeded 100 KB (${dims.bytes} B)`,
      ).toBeLessThanOrEqual(100 * 1024);
    }
  }
  if (post.video?.startsWith("/")) expect(publicFiles.has(post.video)).toBe(true);
  for (const key of Object.keys(post.imageDimensions ?? {})) {
    if (key.startsWith("/")) expect(publicFiles.has(key)).toBe(true);
  }
  const stripped = stripMarkdownCode(post.content);
  for (const linkMatch of stripped.matchAll(
    /\]\((\/blog\/([^)#?\s/]+))(?:\/([^)#?\s]+))?(?=[)#?\s])/g,
  )) {
    const fullPath = linkMatch[1] ?? "";
    const targetSlug = linkMatch[2] ?? "";
    const subAsset = linkMatch[3];
    expect(subAsset ? publicFiles.has(`${fullPath}/${subAsset}`) : validSlugs.has(targetSlug)).toBe(
      true,
    );
  }
}

function collectExplicitBlogRefs(posts: ReturnType<typeof getStaticPosts>): Set<string> {
  const refs = new Set<string>();
  for (const post of posts) {
    if (post.coverImage?.startsWith("/")) refs.add(post.coverImage);
    if (post.video?.startsWith("/")) refs.add(post.video);
    for (const m of post.content.matchAll(/\(\/([^)\s#?]+)/g)) refs.add(`/${m[1]}`);
  }
  return refs;
}

function findOrphansUnder(subDir: string, isReferenced: (relPath: string) => boolean): string[] {
  return walkFiles(path.join(PUBLIC_DIR, subDir))
    .map((full) => `/${path.relative(PUBLIC_DIR, full).split(path.sep).join("/")}`)
    .filter((rel) => !isReferenced(rel));
}

function findHeadingHierarchyIssues(markdown: string): string[] {
  const stripped = stripMarkdownCode(markdown);
  const issues: string[] = [];
  let prevLevel = 1;
  for (const line of stripped.split("\n")) {
    const match = /^(#{1,6})\s+/.exec(line);
    if (!match?.[1]) continue;
    const level = match[1].length;
    if (level === 1) issues.push(`body-h1:${line.slice(0, 40)}`);
    else if (level > prevLevel + 1) issues.push(`skipped-h${prevLevel}-to-h${level}`);
    prevLevel = level;
  }
  return issues;
}

function readPngDimensions(filePath: string): { width: number; height: number; bytes: number } {
  const buf = fs.readFileSync(filePath);
  if (
    buf.length < 24 ||
    !buf.subarray(0, 8).equals(PNG_MAGIC) ||
    !buf.subarray(12, 16).equals(Buffer.from("IHDR"))
  ) {
    throw new Error(`Invalid PNG header: ${filePath}`);
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bytes: buf.length,
  };
}

function collectCodeCorpus(): string {
  const dirs = ["app", "components", "data", "lib", "content"];
  const chunks: string[] = [];
  for (const dir of dirs) {
    const abs = path.join(ROOT, dir);
    if (!fs.existsSync(abs)) continue;
    for (const file of walkFiles(abs)) {
      if (/\.(ts|tsx|js|jsx|mjs|md|json|css)$/.test(file)) {
        chunks.push(fs.readFileSync(file, "utf8"));
      }
    }
  }
  return chunks.join("\n");
}

async function callMcpTool(name: string, args: Record<string, unknown> = {}): Promise<string> {
  const reply = await handleMcp(
    { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } },
    new Headers({ "mcp-protocol-version": "2025-11-25" }),
    "127.0.0.1",
  );
  expect(reply.status).toBe(200);
  const body = reply.body as { error?: unknown; result?: { isError?: boolean } } | undefined;
  expect(body?.error).toBeUndefined();
  expect(body?.result?.isError).toBe(false);
  return JSON.stringify(reply.body);
}

describe("public content and asset hygiene", () => {
  const originalConvexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
  const publicFiles = buildPublicPathSet();

  beforeAll(() => {
    delete process.env.NEXT_PUBLIC_CONVEX_URL;
  });

  afterAll(() => {
    if (originalConvexUrl === undefined) {
      delete process.env.NEXT_PUBLIC_CONVEX_URL;
    } else {
      process.env.NEXT_PUBLIC_CONVEX_URL = originalConvexUrl;
    }
  });

  test("all published posts have valid images, links, headings, covers, and zero money/secret leaks", () => {
    const posts = getStaticPosts();
    const validSlugs = new Set(posts.map((p) => p.slug));
    expect(posts.length).toBeGreaterThanOrEqual(250);

    for (const post of posts) {
      expect(findMoneyOrSecretMatches(post.title)).toEqual([]);
      expect(findMoneyOrSecretMatches(post.excerpt)).toEqual([]);
      expect(findMoneyOrSecretMatches(post.tags.join(" "))).toEqual([]);
      expect(findMoneyOrSecretMatches(post.content)).toEqual([]);
      expect(findMarkdownImageIssues(post.content, publicFiles)).toEqual([]);
      expect(findHeadingHierarchyIssues(post.content)).toEqual([]);
      assertPostAssets(post, publicFiles, validSlugs);
    }

    for (const slug of REGENERATED_COVER_SLUGS) {
      const filePath = path.join(PUBLIC_DIR, "blog", slug, "cover.png");
      const dims = readPngDimensions(filePath);
      expect({ width: dims.width, height: dims.height }).toEqual({ width: 1200, height: 630 });
      expect(dims.bytes).toBeLessThanOrEqual(100 * 1024);
    }
  });

  test("zero orphaned assets in public/blog or public/work, safe SVGs, and stripped JPEG EXIF/XMP", () => {
    const corpus = collectCodeCorpus();
    const explicitRefs = collectExplicitBlogRefs(getStaticPosts());
    const pieceSrcs = new Set(listPieces().map((p) => p.src));

    expect(
      findOrphansUnder("blog", (rel) => explicitRefs.has(rel) || corpus.includes(rel)),
    ).toEqual([]);
    expect(findOrphansUnder("work", (rel) => pieceSrcs.has(rel))).toEqual([]);
    expect(findOrphansUnder("wrapped-2026", (rel) => corpus.includes(rel))).toEqual([]);
    for (const src of pieceSrcs) {
      expect(publicFiles.has(src)).toBe(true);
    }

    for (const full of walkFiles(PUBLIC_DIR).filter((f) => f.endsWith(".svg"))) {
      const svg = fs.readFileSync(full, "utf8");
      expect(svg).not.toMatch(/<script\b/i);
      expect(svg).not.toMatch(/\bon[a-z]+\s*=/i);
    }

    for (const jpeg of ["headshot-full.jpg", "cover-tall.jpeg"]) {
      const buf = fs.readFileSync(path.join(PUBLIC_DIR, jpeg));
      expect(buf.includes(Buffer.from("Exif\x00\x00"))).toBe(false);
      expect(buf.includes(Buffer.from("xmpmeta"))).toBe(false);
    }
  });

  test("non-vizible public surfaces, feeds, and MCP tools contain zero money figures while /vizible keeps pricing", async () => {
    const posts = await getLlmsPosts();
    const llms = llmsTxt();
    expect(llms).toContain("/blog/bestwnc-com-engineering-guide");
    expect(llms).toContain("/blog/getat-me-production-guide");
    expect(PROFILE.fieldGuideUrl).toMatch(/^https:\/\//);

    const feedXmlText = await (await getFeedXml()).text();
    const feedJsonText = await (await getFeedJson()).text();
    const vizMd = (await pageMarkdown(["vizible"])) ?? "";
    const fullMinusVizible = (await fullSiteMarkdown()).replace(vizMd, "");

    const nonVizibleSurfaces: [string, string][] = [
      ["RESUME", JSON.stringify(RESUME)],
      ["resumeMarkdown", resumeMarkdown()],
      ["jsonResume", JSON.stringify(jsonResume())],
      ["llmsTxt", llms],
      ["blogJson", JSON.stringify(blogJson(posts))],
      ["feedXml", feedXmlText],
      ["feedJson", feedJsonText],
      ["fullSiteMarkdown", fullMinusVizible],
      ["mcp:get_resume", await callMcpTool("get_resume")],
      ["mcp:list_blog_posts", await callMcpTool("list_blog_posts", { limit: 50 })],
      [
        "mcp:get_blog_post",
        await callMcpTool("get_blog_post", { slug: "getat-me-relationship-first-link-in-bio" }),
      ],
      ["mcp:get_page_markdown", await callMcpTool("get_page_markdown", { path: "/resume" })],
      ["mcp:search_site", await callMcpTool("search_site", { query: "getat" })],
    ];

    for (const segs of [
      [],
      ["index"],
      ["resume"],
      ["agents"],
      ["book"],
      ["portfolio"],
      ["omadesign"],
      ["aeo"],
      ["wrapped", "2026"],
      ["blog"],
      ["nightly"],
    ]) {
      const md = await pageMarkdown(segs);
      expect(md).not.toBeNull();
      expect((md ?? "").length).toBeGreaterThan(0);
      nonVizibleSurfaces.push([`page:${segs.join("/")}`, md ?? ""]);
    }

    for (const [label, text] of nonVizibleSurfaces) {
      expect({ label, hits: findMoneyOrSecretMatches(text) }).toEqual({ label, hits: [] });
    }

    // Positive assertions: /vizible retains product package pricing, prototype keys return null, malformed coverImage is safe
    expect(vizMd).toContain("$497/mo");
    expect(vizMd).toContain("$997/mo");
    expect(vizMd).toContain("$1,497/mo");
    expect(vizMd).toContain("$2,497");
    expect(await pageMarkdown(["toString"])).toBeNull();
    expect(await pageMarkdown(["constructor"])).toBeNull();

    for (const badCover of [
      "javascript:alert(1)",
      "//evil.example/x.png",
      " //evil.example/x.png",
      "/\\evil.example/x.png",
      "\\\\evil.example/x.png",
      "http:evil.example/x.png",
      "http://[invalid",
    ]) {
      const schema = blogPostingSchema({
        title: "Test",
        slug: "test",
        coverImage: badCover,
      });
      expect("image" in schema).toBe(false);
    }
  });

  test("pinned contract for getat-me-relationship-first-link-in-bio across SEO, JSON-LD, sitemap, feeds, MCP, and SSR HTML", async () => {
    const slug = "getat-me-relationship-first-link-in-bio";
    const post = getStaticPostBySlug(slug);
    expect(post).not.toBeNull();
    if (!post) return;

    expect(post.coverImage).toBe(`/blog/${slug}/cover.png`);
    expect(post.coverVersion).toBe("20261206");
    expect(post.updatedAt).toBe(Date.parse("2026-12-06T00:00:00Z"));
    expect(post.publishedAt).toBe(Date.parse("2026-09-08T02:45:21Z"));

    const meta = await generateMetadata({ params: Promise.resolve({ slug }) });
    expect(meta.alternates?.canonical).toBe(`/blog/${slug}`);
    const ogImages = Array.isArray(meta.openGraph?.images) ? meta.openGraph.images : [];
    expect(JSON.stringify(ogImages)).toContain(`/blog/${slug}/cover.png?v=20261206`);
    expect(JSON.stringify(meta.twitter?.images)).toContain(`/blog/${slug}/cover.png?v=20261206`);

    const ld = blogPostingSchema(post);
    expect(ld.image).toBe(`${SITE_URL}/blog/${slug}/cover.png?v=20261206`);
    expect(ld.datePublished).toBe("2026-09-08T02:45:21.000Z");
    expect(ld.dateModified).toBe("2026-12-06T00:00:00.000Z");

    const entries = await sitemap();
    const sitemapEntry = entries.find((e) => e.url === `${SITE_URL}/blog/${slug}`);
    expect(sitemapEntry?.lastModified).toEqual(new Date("2026-12-06T00:00:00.000Z"));

    const index = blogJson(await getLlmsPosts());
    expect(index.posts.some((p) => p.slug === slug)).toBe(true);

    const md = await pageMarkdown(["blog", slug]);
    expect(md).toContain(post.title);
    expect(findMoneyOrSecretMatches(md ?? "")).toEqual([]);

    const mcpBody = await callMcpTool("get_blog_post", { slug });
    expect(mcpBody).toContain(slug);
    expect(findMoneyOrSecretMatches(mcpBody)).toEqual([]);

    const pageEl = await BlogPostPage({ params: Promise.resolve({ slug }) });
    const stream = await renderToReadableStream(pageEl);
    await stream.allReady;
    const html = await new Response(stream).text();
    expect(html).toContain(`/blog/${slug}/cover.png?v=20261206`);
    expect(html).not.toContain("screenshots/landing.png");
    expect(findMoneyOrSecretMatches(html)).toEqual([]);
  });

  test("negative-fixture self-tests catch regressions", () => {
    expect(findMoneyOrSecretMatches("Revenue $12.8K")).toContain("dollar-figure:$1");
    expect(findMoneyOrSecretMatches("unit_amount: 800")).toContain("stripe-cents:unit_amount: 800");
    expect(findMoneyOrSecretMatches("5550100199@vtext.com")).toContain("sms-gateway:vtext.com");
    expect(findMoneyOrSecretMatches("ws://192.168.0.2:18789")).toContain("lan-ip:192.168.0.2");
    expect(findMoneyOrSecretMatches(".env still tracked")).toContain(
      "env-still-tracked:.env still tracked",
    );
    expect(findMoneyOrSecretMatches("file not tracked .env")).toEqual([]);
    expect(findMarkdownImageIssues("![](screenshots/a.png)", publicFiles)).toContain(
      "relative-image:screenshots/a.png",
    );
    expect(findMarkdownImageIssues("<!-- draft -->", publicFiles)).toContain("html-comment");
    expect(findHeadingHierarchyIssues("# Body H1\n## Sub\n#### Skip")).toEqual([
      "body-h1:# Body H1",
      "skipped-h2-to-h4",
    ]);
  });
});
