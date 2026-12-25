import { describe, expect, mock, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

let shouldRejectConvex = false;

mock.module("convex/nextjs", () => ({
  fetchQuery: async () => {
    if (shouldRejectConvex) {
      throw new Error("Convex offline in test");
    }
    return [];
  },
  fetchMutation: async () => {
    throw new Error("fetchMutation must not be called in read-only guide tests");
  },
}));

const { bestwncGuidePost } = await import("../../lib/bestwnc-guide-post");
const { getOmaFeaturePosts } = await import("../../lib/oma-feature-posts");
const { getStaticPostBySlug, getStaticPosts, getStaticTags, staticPosts } = await import(
  "../../lib/static-posts"
);
const { getLlmsPosts, getSitePost, llmsTxt } = await import("../../lib/llms");
const { PROFILE, SITE_URL } = await import("../../lib/site-profile");
const { blogJson } = await import("../../lib/site-json");
const { blogPostingSchema, breadcrumbSchema } = await import("../../lib/structured-data");
const { fullSiteMarkdown, pageMarkdown } = await import("../../lib/page-markdown");
const { handleMcp } = await import("../../lib/mcp-server");
const { default: sitemap } = await import("../../app/sitemap");
const { GET: getBlogJson } = await import("../../app/blog.json/route");
const { GET: getFeedXml } = await import("../../app/feed.xml/route");
const { GET: getFeedJson } = await import("../../app/feed.json/route");
const { GET: getMarkdownRoute } = await import("../../app/md/[[...path]]/route");
const { default: BlogPostPage, generateMetadata } = await import("../../app/blog/[slug]/page");

const ROOT = process.cwd();
const SLUG = "bestwnc-com-engineering-guide";
const COMPANION_SLUG = "bestwnc-honest-analytics-local-directory";

const FORBIDDEN_MONEY_PATTERNS: [string, RegExp][] = [
  ["dollar sign", /\$/],
  ["USD token", /\bUSD\b/i],
  ["dollar word", /\bdollars?\b/i],
  ["cents word", /\bcents\b/i],
  ["numeric amountCents literal", /amountCents\s*:\s*\d+/],
  ["numeric unit_amount literal", /unit_amount\s*:\s*\d+/],
  ["monthly rate", /\/mo\b/i],
  ["annual rate", /\/yr\b/i],
  ["revenue acronym", /\b(WRR|MRR|ARR)\b/i],
  ["Stripe payment link", /buy\.stripe\.com/i],
  ["Stripe price id", /\bprice_(?!data\b)[A-Za-z0-9]{8,}\b/],
  ["Stripe live key", /\b[ps]k_live_[A-Za-z0-9]+/],
];

const FORBIDDEN_LEAK_PATTERNS: [string, RegExp][] = [
  ["private bestwnc repo link", /github\.com\/HurleyUS\/bestwnc\.com/i],
  ["macOS local path", /\/Users\//],
  ["Linux local path", /\/home\//],
  ["client site Jennings", /\bJennings\b/i],
  ["client site Mack's", /\bMack'?s\b/i],
  ["client site King's Roofing", /\bKing'?s\s+Roofing\b/i],
  ["client site Monarch", /\bMonarch\b/i],
  ["live honeypot sentinel literal", /["']honeypot["']/],
];

function assertNoForbidden(text: string, patterns: [string, RegExp][], label: string) {
  for (const [name, regex] of patterns) {
    expect(regex.test(text), `${label} must not match ${name} (${regex})`).toBe(false);
  }
}

function stripFencedCode(markdown: string): string {
  return markdown.replace(/^```[\s\S]*?^```/gm, "");
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((offset) => {
    const channel = Number.parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function contrastRatio(a: string, b: string): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const [bright, dark] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (bright + 0.05) / (dark + 0.05);
}

function listFilesRecursive(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

describe("BestWNC engineering guide integration", () => {
  test("registers cleanly in staticPosts, tags, fast-path lookup, and coexists with launch log", () => {
    const allStatic = getStaticPosts();
    const slugs = allStatic.map((p) => p.slug);
    const ids = allStatic.map((p) => p._id);

    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(ids).size).toBe(ids.length);

    expect(getStaticPostBySlug(SLUG)?.title).toBe(bestwncGuidePost.title);
    expect(getStaticPostBySlug(COMPANION_SLUG)?.slug).toBe(COMPANION_SLUG);
    expect(getStaticPostBySlug("non-existent-guide-slug-check")).toBeNull();

    const omaSample = getOmaFeaturePosts()[0];
    expect(omaSample).toBeDefined();
    if (omaSample) {
      expect(getStaticPostBySlug(omaSample.slug)?.slug).toBe(omaSample.slug);
    }

    expect(getStaticPosts("guide").some((p) => p.slug === SLUG)).toBe(true);
    expect(getStaticTags()).toContain("guide");
    expect(bestwncGuidePost.tags.slice(0, 3)).toEqual(["guide", "bestwnc", "nextjs"]);
    expect(staticPosts.some((p) => p.slug === SLUG)).toBe(true);
  });

  test("sorts monotonically in getLlmsPosts, survives Convex rejection, and appears ahead of Sep 8 log", async () => {
    let posts: Awaited<ReturnType<typeof getLlmsPosts>>;
    shouldRejectConvex = true;
    try {
      posts = await getLlmsPosts();
    } finally {
      shouldRejectConvex = false;
    }

    for (let i = 1; i < posts.length; i += 1) {
      expect(posts[i - 1]?.publishedAt ?? 0).toBeGreaterThanOrEqual(posts[i]?.publishedAt ?? 0);
    }

    const guideIdx = posts.findIndex((p) => p.slug === SLUG);
    const logIdx = posts.findIndex((p) => p.slug === COMPANION_SLUG);
    expect(guideIdx).toBeGreaterThanOrEqual(0);
    expect(guideIdx).toBeLessThan(50);
    expect(logIdx).toBeGreaterThan(guideIdx);

    const direct = await getSitePost(SLUG);
    expect(direct?.slug).toBe(SLUG);
  });

  test("emits clean SEO metadata, fallback cover for coverless posts, and valid JSON-LD schemas", async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ slug: SLUG }) });
    expect(meta.title).toBe(bestwncGuidePost.title);
    expect(String(meta.title)).not.toContain("Michael C. Hurley");
    expect(bestwncGuidePost.title.length).toBeGreaterThanOrEqual(45);
    expect(bestwncGuidePost.title.length).toBeLessThanOrEqual(60);
    expect(bestwncGuidePost.excerpt.length).toBeGreaterThanOrEqual(120);
    expect(bestwncGuidePost.excerpt.length).toBeLessThanOrEqual(160);
    expect(meta.alternates?.canonical).toBe(`/blog/${SLUG}`);

    const og = meta.openGraph as {
      url?: string;
      siteName?: string;
      locale?: string;
      images?: { url: string; width: number; height: number; alt: string }[];
    };
    expect(og?.url).toBe(`/blog/${SLUG}`);
    expect(og?.siteName).toBe("Michael C. Hurley");
    expect(og?.locale).toBe("en_US");
    expect(og?.images?.[0]?.url).toBe("/blog/bestwnc-com-engineering-guide/cover.png");
    expect(og?.images?.[0]?.alt).toBe(bestwncGuidePost.title);

    const tw = meta.twitter as { card?: string; images?: string[]; title?: string };
    expect(tw?.card).toBe("summary_large_image");
    expect(tw?.title).toBe(bestwncGuidePost.title);
    expect(tw?.images?.[0]).toBe("/blog/bestwnc-com-engineering-guide/cover.png");

    // Dedicated cover check for codex-29k-token-budget
    const codexMeta = await generateMetadata({
      params: Promise.resolve({ slug: "codex-29k-token-budget" }),
    });
    const codexTw = codexMeta.twitter as { images?: string[] };
    expect(codexTw?.images?.[0]).toBe("/blog/codex-29k-token-budget/cover.png");

    const posting = blogPostingSchema(bestwncGuidePost);
    expect(posting.url).toBe(`${SITE_URL}/blog/${SLUG}`);
    expect(posting.image).toBe(`${SITE_URL}/blog/bestwnc-com-engineering-guide/cover.png`);
    expect(posting.associatedMedia.contentUrl).toBe(`${SITE_URL}/blog/${SLUG}.md`);
    expect(posting.datePublished).toBe(new Date(bestwncGuidePost.publishedAt).toISOString());

    const crumbs = breadcrumbSchema([
      ["Blog", "/blog"],
      [bestwncGuidePost.title, `/blog/${SLUG}`],
    ]);
    expect(crumbs.itemListElement).toHaveLength(3);
    expect(crumbs.itemListElement[2]?.item).toBe(`${SITE_URL}/blog/${SLUG}`);
  });

  test("renders single H1, JSON-LD, zero CommentSection, and explicit SVG img dimensions in SSR HTML", async () => {
    const element = await BlogPostPage({ params: Promise.resolve({ slug: SLUG }) });
    const html = renderToStaticMarkup(element);

    const h1Matches = html.match(/<h1\b/g) ?? [];
    expect(h1Matches).toHaveLength(1);
    expect(html).toContain('type="application/ld+json"');
    expect(html).toContain("BlogPosting");
    expect(html).toContain("BreadcrumbList");
    expect(html).not.toContain("Leave a Comment");
    expect(html).not.toContain("<input");

    const imgTags = html.match(/<img\b[^>]*>/g) ?? [];
    const findImg = (src: string) => imgTags.find((tag) => tag.includes(`src="${src}"`));

    const coverImg = findImg("/blog/bestwnc-com-engineering-guide/cover.png");
    expect(coverImg).toBeDefined();
    expect(coverImg).toContain('width="1200"');
    expect(coverImg).toContain('height="630"');
    expect(coverImg).toContain(`alt="${bestwncGuidePost.title.replace(/&/g, "&amp;")}"`);

    const bridgeImg = findImg("/blog/bestwnc-com-engineering-guide/trust-and-billing-bridge.svg");
    expect(bridgeImg).toBeDefined();
    expect(bridgeImg).toContain('width="960"');
    expect(bridgeImg).toContain('height="420"');
    expect(bridgeImg).toContain('loading="lazy"');
    expect(bridgeImg).toMatch(/alt="BestWNC server-authoritative Stripe billing[^"]{20,}"/);

    const honeypotImg = findImg(
      "/blog/bestwnc-com-engineering-guide/honeypot-conversion-guard.svg",
    );
    expect(honeypotImg).toBeDefined();
    expect(honeypotImg).toContain('width="960"');
    expect(honeypotImg).toContain('height="400"');
    expect(honeypotImg).toContain('loading="lazy"');
    expect(honeypotImg).toMatch(/alt="BestWNC quiet-success honeypot[^"]{20,}"/);

    assertNoForbidden(html, FORBIDDEN_MONEY_PATTERNS, "Rendered BlogPostPage HTML");
    assertNoForbidden(html, FORBIDDEN_LEAK_PATTERNS, "Rendered BlogPostPage HTML");
  });

  test("publishes across sitemap, blog.json, RSS, JSON Feed, Markdown routes, llms-full.txt, and MCP", async () => {
    const entries = await sitemap();
    expect(entries.some((entry) => entry.url === `${SITE_URL}/blog/${SLUG}`)).toBe(true);

    const indexJson = blogJson(await getLlmsPosts());
    expect(indexJson.posts.some((p) => p.slug === SLUG)).toBe(true);

    const blogJsonRes = await getBlogJson();
    expect(blogJsonRes.status).toBe(200);
    const blogJsonPayload = (await blogJsonRes.json()) as { posts: { slug: string }[] };
    expect(blogJsonPayload.posts.some((p) => p.slug === SLUG)).toBe(true);

    const xmlRes = await getFeedXml();
    expect(xmlRes.status).toBe(200);
    expect(xmlRes.headers.get("content-type")).toContain("application/rss+xml");
    const xmlText = await xmlRes.text();
    const xmlItems = xmlText.match(/<item>[\s\S]*?<\/item>/g) ?? [];
    const guideXmlItem = xmlItems.find((item) =>
      item.includes(`<link>${SITE_URL}/blog/${SLUG}</link>`),
    );
    expect(guideXmlItem).toBeDefined();
    if (guideXmlItem) {
      expect(guideXmlItem).toContain("&amp;");
      assertNoForbidden(guideXmlItem, FORBIDDEN_MONEY_PATTERNS, "RSS guide item");
      assertNoForbidden(guideXmlItem, FORBIDDEN_LEAK_PATTERNS, "RSS guide item");
    }

    const jsonFeedRes = await getFeedJson();
    expect(jsonFeedRes.status).toBe(200);
    expect(jsonFeedRes.headers.get("content-type")).toContain("application/feed+json");
    const feedData = (await jsonFeedRes.json()) as {
      items: { id: string; title: string; summary: string; content_text: string }[];
    };
    const feedItem = feedData.items.find((item) => item.id === `${SITE_URL}/blog/${SLUG}`);
    expect(feedItem).toBeDefined();
    if (feedItem) {
      assertNoForbidden(
        `${feedItem.title}\n${feedItem.summary}\n${feedItem.content_text}`,
        FORBIDDEN_MONEY_PATTERNS,
        "JSON Feed guide item",
      );
      assertNoForbidden(feedItem.content_text, FORBIDDEN_LEAK_PATTERNS, "JSON Feed guide item");
    }

    const blogIndexMd = await pageMarkdown(["blog"]);
    expect(blogIndexMd).toContain(`/blog/${SLUG}.md`);

    const postMd = await pageMarkdown(["blog", SLUG]);
    expect(postMd).toContain(`# ${bestwncGuidePost.title}`);
    assertNoForbidden(postMd ?? "", FORBIDDEN_MONEY_PATTERNS, "Guide Markdown twin");
    assertNoForbidden(postMd ?? "", FORBIDDEN_LEAK_PATTERNS, "Guide Markdown twin");

    const mdRes = await getMarkdownRoute(new Request(`${SITE_URL}/blog/${SLUG}.md`), {
      params: Promise.resolve({ path: ["blog", SLUG] }),
    });
    expect(mdRes.status).toBe(200);
    expect(mdRes.headers.get("content-type")).toContain("text/markdown");
    expect(mdRes.headers.get("link")).toBe(`<${SITE_URL}/blog/${SLUG}>; rel="canonical"`);

    const fullMd = await fullSiteMarkdown();
    expect(fullMd).toContain(`/blog/${SLUG}`);

    expect(PROFILE.fieldGuideUrl.startsWith("https://")).toBe(true);
    expect(llmsTxt()).toContain(PROFILE.fieldGuideUrl);
    expect(bestwncGuidePost.content).toContain(PROFILE.fieldGuideUrl);

    const mcpHeaders = new Headers({ "MCP-Protocol-Version": "2025-11-25" });

    async function assertMcpToolCall(
      id: number,
      name: string,
      args: Record<string, unknown>,
      expectedNeedle: string,
    ) {
      const reply = await handleMcp(
        {
          jsonrpc: "2.0",
          id,
          method: "tools/call",
          params: { name, arguments: args },
        },
        mcpHeaders,
        "127.0.0.1",
      );
      expect(reply.status).toBe(200);
      const body = reply.body as {
        error?: unknown;
        result?: { isError?: boolean };
      };
      expect(body.error).toBeUndefined();
      expect(body.result?.isError).toBe(false);
      expect(JSON.stringify(reply.body)).toContain(expectedNeedle);
    }

    await assertMcpToolCall(1, "list_blog_posts", {}, SLUG);
    await assertMcpToolCall(2, "list_blog_posts", { tag: "guide" }, SLUG);
    await assertMcpToolCall(3, "get_blog_post", { slug: SLUG }, bestwncGuidePost.title);
    await assertMcpToolCall(
      4,
      "get_page_markdown",
      { path: `/blog/${SLUG}` },
      bestwncGuidePost.title,
    );
    await assertMcpToolCall(5, "search_site", { query: "BestWNC Engineering Guide" }, SLUG);
  });
});

describe("Policy, performance, asset, and accessibility regressions", () => {
  test("keeps guide module pure static TS under size budget with accurate readingTime", () => {
    const filePath = path.join(ROOT, "lib/bestwnc-guide-post.ts");
    const source = fs.readFileSync(filePath, "utf8");
    const bytes = fs.statSync(filePath).size;

    expect(bytes).toBeLessThanOrEqual(60 * 1024);
    expect(source).not.toMatch(/node:fs|from\s+["']fs["']|node:path|process\.cwd/);
    expect(source).not.toContain("data:image/");

    const expectedReadingTime = Math.max(
      1,
      Math.round(bestwncGuidePost.content.split(/\s+/).filter(Boolean).length / 220),
    );
    expect(bestwncGuidePost.readingTime).toBe(expectedReadingTime);
  });

  test("enforces zero money/revenue/leak strings across guide fields and drafts isolation", async () => {
    const publicGuideText = [
      bestwncGuidePost.title,
      bestwncGuidePost.excerpt,
      bestwncGuidePost.tags.join(" "),
      bestwncGuidePost.content,
      JSON.stringify(blogPostingSchema(bestwncGuidePost)),
    ].join("\n");

    assertNoForbidden(publicGuideText, FORBIDDEN_MONEY_PATTERNS, "Guide public fields");
    assertNoForbidden(publicGuideText, FORBIDDEN_LEAK_PATTERNS, "Guide public fields");

    // Zero runtime imports from drafts/ anywhere in app/ or lib/
    for (const dir of ["app", "lib"]) {
      for (const file of listFilesRecursive(path.join(ROOT, dir))) {
        if (!/\.(ts|tsx|js|jsx|mts|mjs)$/.test(file)) continue;
        const src = fs.readFileSync(file, "utf8");
        expect(src, `${file} must not import drafts/`).not.toMatch(/from\s+["'][^"']*drafts\//);
      }
    }

    // Zero drafts files inside public/
    expect(fs.existsSync(path.join(ROOT, "public/drafts"))).toBe(false);

    // Zero draft-only markers in public surfaces
    const draftOnlyMarkers = ["$1.99", "buy.stripe.com", "product-pack"];
    const publicSurfaces = [
      llmsTxt(),
      JSON.stringify(blogJson(await getLlmsPosts())),
      JSON.stringify(await sitemap()),
      await fullSiteMarkdown(),
    ];
    for (const surface of publicSurfaces) {
      for (const marker of draftOnlyMarkers) {
        expect(surface).not.toContain(marker);
      }
    }

    // .vercelignore excludes drafts/ and preserves every sensitive .gitignore rule
    const vercelIgnore = fs.readFileSync(path.join(ROOT, ".vercelignore"), "utf8");
    for (const requiredPattern of [
      "/drafts/",
      "/__tests__/",
      ".env*",
      ".env*.local",
      "*.pem",
      ".vercel",
      "/.next/",
      "/node_modules",
      "/artifacts/",
    ]) {
      expect(vercelIgnore).toContain(requiredPattern);
    }
  });

  test("validates cover.png dimensions/bytes and every referenced Markdown asset & SVG contract", () => {
    const coverPath = path.join(ROOT, "public", bestwncGuidePost.coverImage ?? "");
    expect(fs.existsSync(coverPath)).toBe(true);
    const pngBytes = fs.readFileSync(coverPath);
    expect(pngBytes.length).toBeLessThanOrEqual(100 * 1024);
    expect(pngBytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(pngBytes.readUInt32BE(16)).toBe(1200);
    expect(pngBytes.readUInt32BE(20)).toBe(630);

    const images = [...bestwncGuidePost.content.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)];
    expect(images.length).toBe(2);

    for (const match of images) {
      const alt = match[1] ?? "";
      const src = match[2] ?? "";
      expect(alt.trim().length).toBeGreaterThanOrEqual(20);
      expect(src.startsWith("/blog/bestwnc-com-engineering-guide/")).toBe(true);

      const diskPath = path.join(ROOT, "public", src);
      expect(fs.existsSync(diskPath)).toBe(true);
      const svg = fs.readFileSync(diskPath, "utf8");
      expect(Buffer.byteLength(svg, "utf8")).toBeLessThanOrEqual(25 * 1024);

      assertNoForbidden(svg, FORBIDDEN_MONEY_PATTERNS, src);
      assertNoForbidden(svg, FORBIDDEN_LEAK_PATTERNS, src);

      expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
      expect(svg).toContain('role="img"');
      expect(svg).toMatch(/aria-labelledby="[^"]+ [^"]+"/);
      expect(svg).toMatch(/<title id="[^"]+">[^<]+<\/title>/);
      expect(svg).toMatch(/<desc id="[^"]+">[^<]+<\/desc>/);
      expect(svg).toMatch(/<rect[^>]+fill="#1e1e2e"[^>]+stroke="#6c7086"/);

      // Zero XSS, filter hacks, data URIs, or external URLs (COEP/CSP)
      expect(svg).not.toMatch(/<script|<foreignObject|\bon[a-z]+=|javascript:|\bdata:/i);
      expect(svg).not.toMatch(/filter\s*:|invert\(/i);
      const nonXmlnsUrls = svg.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, "");
      expect(nonXmlnsUrls).not.toMatch(/https?:\/\//i);

      // Verify exact dimensions match StaticPost.imageDimensions
      const widthMatch = svg.match(/\bwidth="(\d+)"/);
      const heightMatch = svg.match(/\bheight="(\d+)"/);
      const viewBoxMatch = svg.match(/\bviewBox="0 0 (\d+) (\d+)"/);
      expect(widthMatch).not.toBeNull();
      expect(heightMatch).not.toBeNull();
      expect(viewBoxMatch).not.toBeNull();
      const width = Number(widthMatch?.[1]);
      const height = Number(heightMatch?.[1]);
      expect(Number(viewBoxMatch?.[1])).toBe(width);
      expect(Number(viewBoxMatch?.[2])).toBe(height);
      expect(bestwncGuidePost.imageDimensions?.[src]).toEqual({ width, height });
    }

    // Programmatic WCAG 2.1 AA contrast verification for all declared SVG palette pairs
    const textPairs: [string, string][] = [
      ["#cdd6f4", "#1e1e2e"],
      ["#bac2de", "#1e1e2e"],
      ["#cdd6f4", "#313244"],
      ["#bac2de", "#313244"],
      ["#89b4fa", "#313244"],
      ["#f9e2af", "#313244"],
      ["#f38ba8", "#313244"],
      ["#a6e3a1", "#313244"],
      ["#f9e2af", "#1e1e2e"],
    ];
    for (const [fg, bg] of textPairs) {
      expect(contrastRatio(fg, bg), `WCAG AA text ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }

    const graphicPairs: [string, string][] = [
      ["#6c7086", "#1e1e2e"],
      ["#6c7086", "#11111b"],
      ["#6c7086", "#eff1f5"],
      ["#6c7086", "#dce0e8"],
      ["#89b4fa", "#1e1e2e"],
      ["#a6e3a1", "#1e1e2e"],
      ["#f9e2af", "#1e1e2e"],
      ["#f38ba8", "#1e1e2e"],
    ];
    for (const [fg, bg] of graphicPairs) {
      expect(contrastRatio(fg, bg), `WCAG SC 1.4.11 graphic ${fg} on ${bg}`).toBeGreaterThanOrEqual(
        3,
      );
    }
  });

  test("enforces accessible Markdown structure: headings, code fences, tables, links, no raw HTML", () => {
    const raw = bestwncGuidePost.content;

    // Balanced code fences and line length <= 88 chars
    const fenceLines = raw.match(/^```/gm) ?? [];
    expect(fenceLines.length % 2).toBe(0);
    for (const block of raw.matchAll(/^```[^\n]*\n([\s\S]*?)^```/gm)) {
      const code = block[1] ?? "";
      for (const line of code.split("\n")) {
        expect(line.length, `Fenced code line exceeds 88 chars: ${line}`).toBeLessThanOrEqual(88);
      }
    }

    const prose = stripFencedCode(raw);

    // No raw HTML tags outside inline code spans
    const withoutInlineCode = prose.replace(/`[^`]+`/g, "");
    expect(withoutInlineCode).not.toMatch(/<\/?[a-z][a-z0-9-]*[\s>]/i);

    // Heading hierarchy: zero H1, sequential h2 -> h3 -> h4 without skipped levels
    const headings = [...prose.matchAll(/^(#{1,6})\s+.+$/gm)].map((m) => m[1]?.length ?? 0);
    expect(headings.length).toBeGreaterThan(5);
    let prev = 1;
    for (const level of headings) {
      expect(level).toBeGreaterThanOrEqual(2);
      expect(level).toBeLessThanOrEqual(prev + 1);
      prev = level;
    }

    // Compact tables (<= 4 columns)
    for (const line of prose.split("\n")) {
      if (line.startsWith("|") && line.endsWith("|")) {
        const cols = line.split("|").slice(1, -1).length;
        expect(cols).toBeLessThanOrEqual(4);
      }
    }

    // Descriptive link text, no generic labels, no bare URLs, no relative links
    const links = [...prose.matchAll(/(?<!!)\[([^\]]+)\]\(([^)]+)\)/g)];
    expect(links.length).toBeGreaterThanOrEqual(4);
    for (const match of links) {
      const label = (match[1] ?? "").trim();
      const href = (match[2] ?? "").trim();
      expect(label.toLowerCase()).not.toMatch(/^(here|click here|read more|link)$/);
      expect(label).not.toMatch(/^https?:\/\//i);
      expect(href.startsWith("/") || href.startsWith("https://")).toBe(true);
      expect(href.startsWith("#")).toBe(false);
    }
  });
});
