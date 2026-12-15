import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GET as getBlogJson } from "@/app/blog.json/route";
import { GET as getFeedJson } from "@/app/feed.json/route";
import { GET as getFeedXml } from "@/app/feed.xml/route";
import { POST as postMcp } from "@/app/mcp/route";
import { GET as getMarkdownRoute } from "@/app/md/[[...path]]/route";
import sitemap from "@/app/sitemap";
import { getGuidePosts, loadGuidesFromEntries, parseGuideMarkdown } from "@/lib/guide-posts";
import { createHeadingIdFactory } from "@/lib/heading-id";
import { getLlmsPosts, llmsTxt } from "@/lib/llms";
import { fullSiteMarkdown, pageMarkdown } from "@/lib/page-markdown";
import { blogJson } from "@/lib/site-json";
import { PROFILE, SITE_URL } from "@/lib/site-profile";
import {
  getStaticPostBySlug,
  getStaticPosts,
  getStaticTags,
  type StaticPost,
} from "@/lib/static-posts";
import { blogPostingSchema, breadcrumbSchema } from "@/lib/structured-data";

const GUIDES_DIR = path.join(process.cwd(), "content", "guides");
const TARGET_SLUG = "getat-me-production-guide";
const FEED_CUTOFF_MS = Date.parse("2026-10-04T23:59:59Z");

const MONEY_OR_REVENUE_RE = /\$\s*\d|\b(?:USD|MRR|ARR|revenue)\b/i;

// Generic infra/secret patterns (synthetic; never embed real deployment slugs or usernames).
const INFRA_OR_SECRET_RE =
  /\b(?:prod|dev):[a-z]+-[a-z]+-\d+\b|convex\.(?:cloud|site)|clerk\.accounts\.dev|\b(?:cplan|whsec|sk_live|sk_test|pk_live|pk_test)_[A-Za-z0-9]{8,}\b|\b(?:re|phc|cus|sub|price|user)_[A-Za-z0-9]{12,}\b|\/Users\/|\/home\//;
const RAW_HTML_OR_UNSAFE_URI_RE =
  /<(?:script|iframe|object|embed|style)\b|<!--|\bon[a-z]+\s*=|(?:javascript|data|vbscript):/i;
const TASK_CHECKBOX_RE = /^\s*[-*+]\s+\[[ xX]\]/m;
const BOX_DRAWING_RE = /[\u2500-\u257F]/;

function withoutCanonicalFieldGuideUrl(text: string): string {
  // PROFILE.fieldGuideUrl contains the external subdomain slug "hustle-revenue-path".
  return text.split(PROFILE.fieldGuideUrl).join("");
}

function stripCodeFences(markdown: string): string {
  return markdown.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, "");
}

function extractCodeBlocks(markdown: string): Array<{ lang: string; body: string }> {
  const blocks: Array<{ lang: string; body: string }> = [];
  const regex = /^```([^\n]*)\n([\s\S]*?)^```\s*$/gm;
  for (const match of markdown.matchAll(regex)) {
    blocks.push({ lang: (match[1] ?? "").trim(), body: match[2] ?? "" });
  }
  return blocks;
}

function readPngHeader(filePath: string) {
  const buf = fs.readFileSync(filePath);
  const sig = buf.subarray(0, 8);
  const expectedSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return {
    validSignature: sig.equals(expectedSig),
    chunkType: buf.subarray(12, 16).toString("ascii"),
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bytes: buf.length,
  };
}

let savedConvexUrl: string | undefined;
let BlogPostPage: typeof import("@/app/blog/[slug]/page").default;
let generatePostMetadata: typeof import("@/app/blog/[slug]/page").generateMetadata;
let generateStaticParams: typeof import("@/app/blog/[slug]/page").generateStaticParams;
let postRevalidate: number;
let BlogPage: typeof import("@/app/blog/page").default;
let blogIndexMetadata: typeof import("@/app/blog/page").metadata;

beforeAll(async () => {
  // Force deterministic offline Convex behavior (fetchQuery skipped when unset).
  savedConvexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
  delete process.env.NEXT_PUBLIC_CONVEX_URL;

  const actualNavigation = await import("next/navigation");
  mock.module("next/navigation", () => ({
    ...actualNavigation,
    notFound: () => {
      throw new Error("NEXT_NOT_FOUND");
    },
    useRouter: () => ({
      push: () => {},
      replace: () => {},
      prefetch: () => {},
    }),
    useSearchParams: () => new URLSearchParams(),
  }));

  const postMod = await import("@/app/blog/[slug]/page");
  BlogPostPage = postMod.default;
  generatePostMetadata = postMod.generateMetadata;
  generateStaticParams = postMod.generateStaticParams;
  postRevalidate = postMod.revalidate;

  const indexMod = await import("@/app/blog/page");
  BlogPage = indexMod.default;
  blogIndexMetadata = indexMod.metadata;
});

afterAll(() => {
  if (savedConvexUrl !== undefined) {
    process.env.NEXT_PUBLIC_CONVEX_URL = savedConvexUrl;
  }
});

describe("parseGuideMarkdown and loadGuidesFromEntries invariants", () => {
  const validFixture = [
    "---",
    "# Leading frontmatter comment",
    'title: "Sample Guide: Quoted: Colons Work"',
    'slug: "sample-guide"',
    "excerpt: 'It''s a short sample excerpt with colon: verified.'",
    'publishedAt: "2026-12-06T18:00:00Z"',
    'coverImage: "/blog/sample-guide/cover.png"',
    'tags: ["guide", "getat.me", "convex"]',
    "featured: true",
    "published: true",
    'repo: "HurleyUS/sample"',
    'headSha: "abcdef1"',
    "---",
    "",
    "## Section One",
    "",
    "Body content explaining the pattern clearly.",
  ].join("\n");

  test("parses valid frontmatter, normalizes CRLF, strips authoring keys, and sets static _id", () => {
    const post = parseGuideMarkdown(validFixture.replace(/\n/g, "\r\n"), "sample.md");
    expect(post._id).toBe("static:sample-guide");
    expect(post.title).toBe("Sample Guide: Quoted: Colons Work");
    expect(post.excerpt).toBe("It's a short sample excerpt with colon: verified.");
    expect(post.slug).toBe("sample-guide");
    expect(post.publishedAt).toBe(Date.parse("2026-12-06T18:00:00Z"));
    expect(post.coverImage).toBe("/blog/sample-guide/cover.png");
    expect(post.tags).toEqual(["guide", "getat.me", "convex"]);
    expect(post.featured).toBe(true);
    expect(post.published).toBe(true);
    expect(post.readingTime).toBe(1);
    expect("repo" in post).toBe(false);
    expect("headSha" in post).toBe(false);
  });

  test("supports YAML block-list tags with comments/blanks, unquoted/empty inline tags, and omitted defaults", () => {
    const blockTags = [
      "---",
      'title: "Draft Guide"',
      'slug: "draft-guide"',
      'excerpt: "Draft guide excerpt."',
      'publishedAt: "2026-12-06T18:00:00Z"',
      "tags:",
      "  # inline comment inside block list",
      "  - guide",
      "",
      "  - convex",
      "published: false",
      "---",
      "",
      "## Draft body",
    ].join("\n");
    const post = parseGuideMarkdown(blockTags, "draft.md");
    expect(post.tags).toEqual(["guide", "convex"]);
    expect(post.published).toBe(false);
    expect(post.featured).toBe(false);

    const defaultsDoc = [
      "---",
      'title: "Minimal Guide"',
      'slug: "minimal-guide"',
      'excerpt: "Minimal guide excerpt."',
      'publishedAt: "2026-12-06T18:00:00Z"',
      "---",
      "",
      "## Minimal body",
    ].join("\n");
    const minimal = parseGuideMarkdown(defaultsDoc, "minimal.md");
    expect(minimal.published).toBe(true);
    expect(minimal.featured).toBe(false);
    expect(minimal.tags).toEqual([]);

    const emptyTags = parseGuideMarkdown(
      validFixture.replace('tags: ["guide", "getat.me", "convex"]', "tags: []"),
    );
    expect(emptyTags.tags).toEqual([]);

    const unquotedTags = parseGuideMarkdown(
      validFixture.replace('tags: ["guide", "getat.me", "convex"]', "tags: [guide, convex]"),
    );
    expect(unquotedTags.tags).toEqual(["guide", "convex"]);
  });

  test("excludes fenced code blocks from readingTime calculation", () => {
    const fillerCode = Array.from({ length: 450 }, (_, i) => `const value${i} = ${i};`).join("\n");
    const codeHeavyDoc = [
      "---",
      'title: "Code Heavy"',
      'slug: "code-heavy"',
      'excerpt: "Code heavy reading time fixture."',
      'publishedAt: "2026-12-06T18:00:00Z"',
      "---",
      "",
      "## Overview",
      "",
      "Ten short prose words sit above a large code block.",
      "",
      "```ts",
      fillerCode,
      "```",
    ].join("\n");
    const post = parseGuideMarkdown(codeHeavyDoc, "code-heavy.md");
    // 450 lines of code (~1800 words) would yield ~8 min if fences were not stripped.
    expect(post.readingTime).toBe(1);
  });

  test("rejects malformed delimiters, bad lines, non-string tags, invalid dates, unsafe covers, and bad booleans", () => {
    expect(() => parseGuideMarkdown("# No frontmatter")).toThrow("opening frontmatter");
    expect(() => parseGuideMarkdown("---\ntitle: Unclosed\n")).toThrow("closing frontmatter");
    expect(() => parseGuideMarkdown("---\ntitle: Bad\n---extra\nBody")).toThrow("invalid closing");
    expect(() => parseGuideMarkdown("---\nmalformed line without colon\n---\nBody")).toThrow(
      "malformed frontmatter line",
    );
    expect(() =>
      parseGuideMarkdown(
        validFixture.replace("## Section One\n\nBody content explaining the pattern clearly.", ""),
      ),
    ).toThrow("empty");
    expect(() =>
      parseGuideMarkdown(validFixture.replace('slug: "sample-guide"', 'slug: "Bad/Slug"')),
    ).toThrow();
    expect(() =>
      parseGuideMarkdown(
        validFixture.replace(
          'publishedAt: "2026-12-06T18:00:00Z"',
          'publishedAt: "2026-02-30T12:00:00Z"',
        ),
      ),
    ).toThrow();
    expect(() =>
      parseGuideMarkdown(
        validFixture.replace('publishedAt: "2026-12-06T18:00:00Z"', 'publishedAt: "2026-12-06"'),
      ),
    ).toThrow();
    expect(() =>
      parseGuideMarkdown(
        validFixture.replace(
          'coverImage: "/blog/sample-guide/cover.png"',
          'coverImage: "https://evil.example/cover.png"',
        ),
      ),
    ).toThrow();
    expect(() =>
      parseGuideMarkdown(
        validFixture.replace(
          'coverImage: "/blog/sample-guide/cover.png"',
          'coverImage: "/blog/sample-guide/../escape.png"',
        ),
      ),
    ).toThrow();
    expect(() =>
      parseGuideMarkdown(
        validFixture.replace(
          'coverImage: "/blog/sample-guide/cover.png"',
          'coverImage: "/blog/sample-guide/cover.svg"',
        ),
      ),
    ).toThrow();
    expect(() =>
      parseGuideMarkdown(
        validFixture.replace('tags: ["guide", "getat.me", "convex"]', "tags: not-an-array"),
      ),
    ).toThrow("must be an array");
    expect(() =>
      parseGuideMarkdown(
        validFixture.replace('tags: ["guide", "getat.me", "convex"]', "tags: [1, 2]"),
      ),
    ).toThrow("array of strings");
    expect(() =>
      parseGuideMarkdown(
        validFixture.replace('tags: ["guide", "getat.me", "convex"]', 'tags: ["guide", true]'),
      ),
    ).toThrow("array of strings");
    expect(() =>
      parseGuideMarkdown(validFixture.replace("featured: true", 'featured: "yes"')),
    ).toThrow();
    expect(() =>
      parseGuideMarkdown(validFixture.replace("published: true", 'published: "nope"')),
    ).toThrow();
  });

  test("loadGuidesFromEntries isolates parse errors, deduplicates published slugs, and sorts newest-first", () => {
    const origError = console.error;
    const errors: unknown[] = [];
    console.error = (...args: unknown[]) => errors.push(args);
    try {
      const older = validFixture
        .replace('slug: "sample-guide"', 'slug: "older-guide"')
        .replace('publishedAt: "2026-12-06T18:00:00Z"', 'publishedAt: "2026-11-01T00:00:00Z"');
      const unpublishedSameSlug = validFixture.replace("published: true", "published: false");

      const loaded = loadGuidesFromEntries([
        { name: "01-unpublished.md", raw: unpublishedSameSlug },
        { name: "02-valid.md", raw: validFixture },
        { name: "03-duplicate-slug.md", raw: validFixture },
        { name: "04-broken.md", raw: "---\ntitle: broken\n---\n" },
        { name: "05-older.md", raw: older },
      ]);

      const published = loaded.filter((p) => p.published);
      expect(published.map((p) => p.slug)).toEqual(["sample-guide", "older-guide"]);
      expect(errors.length).toBeGreaterThanOrEqual(2);
    } finally {
      console.error = origError;
    }
  });
});

describe("heading ID helper", () => {
  test("extracts mixed React nodes, disambiguates collisions, reserves main, and handles diacritics/edges", () => {
    const nextId = createHeadingIdFactory();
    const withCode = React.createElement(
      React.Fragment,
      null,
      "Chapter ",
      2,
      ": ",
      null,
      false,
      "Server-side ownership with ",
      React.createElement("code", null, "requireOwner()"),
    );
    expect(nextId(withCode)).toBe("chapter-2-server-side-ownership-with-requireowner");

    // Collision sequence: ["Summary", "Summary 2", "Summary"] must stay unique.
    expect(nextId("Summary")).toBe("summary");
    expect(nextId("Summary 2")).toBe("summary-2");
    expect(nextId("Summary")).toBe("summary-3");

    // Collision sequence: ["Step 2", "Step", "Step"] must stay unique.
    expect(nextId("Step 2")).toBe("step-2");
    expect(nextId("Step")).toBe("step");
    expect(nextId("Step")).toBe("step-3");

    // Reserved layout skip-link target id="main" must not be hijacked.
    expect(nextId("Main")).toBe("main-2");

    // Edge hyphens, punctuation-only headings, NFKD diacritics, and Object.prototype keys.
    expect(nextId("---")).toBe("section");
    expect(nextId("  --Leading & Trailing--  ")).toBe("leading-trailing");
    expect(nextId("Café & Résumé")).toBe("cafe-resume");
    expect(nextId("constructor")).toBe("constructor");
    expect(nextId("constructor")).toBe("constructor-2");
    expect(nextId("__proto__")).toBe("proto");
    expect(nextId("toString")).toBe("tostring");
  });
});

describe("policy guard negative fixtures and helper verification", () => {
  test("helpers and regexes catch money/revenue, secret/infra leaks, raw HTML, checkboxes, and box drawing", () => {
    expect(withoutCanonicalFieldGuideUrl(`See ${PROFILE.fieldGuideUrl} for details`)).toBe(
      "See  for details",
    );
    expect(
      MONEY_OR_REVENUE_RE.test(
        withoutCanonicalFieldGuideUrl(`See ${PROFILE.fieldGuideUrl} for $99 MRR`),
      ),
    ).toBe(true);
    expect(MONEY_OR_REVENUE_RE.test("Buy now for $1.99")).toBe(true);
    expect(MONEY_OR_REVENUE_RE.test("Monthly revenue reached 12k USD")).toBe(true);
    expect(MONEY_OR_REVENUE_RE.test("Annual ARR and MRR numbers")).toBe(true);

    // Synthetic infra & token patterns (must reject leaks without flagging normal identifiers).
    expect(INFRA_OR_SECRET_RE.test("prod:example-animal-123")).toBe(true);
    expect(INFRA_OR_SECRET_RE.test("https://demo.convex.cloud")).toBe(true);
    expect(INFRA_OR_SECRET_RE.test(["cplan", "example123456"].join("_"))).toBe(true);
    expect(INFRA_OR_SECRET_RE.test(["whsec", "example123456"].join("_"))).toBe(true);
    expect(INFRA_OR_SECRET_RE.test(["sk", "test", "example123456"].join("_"))).toBe(true);
    expect(INFRA_OR_SECRET_RE.test(["user", "2aBcDeFgHiJkLmNo"].join("_"))).toBe(true);
    expect(INFRA_OR_SECRET_RE.test("/Users/example/secret")).toBe(true);
    expect(INFRA_OR_SECRET_RE.test("const user_id = args.price_id;")).toBe(false);

    expect(stripCodeFences("Before\n```html\n<script>x()</script>\n```\nAfter")).toBe(
      "Before\n\nAfter",
    );
    expect(RAW_HTML_OR_UNSAFE_URI_RE.test("<script>alert(1)</script>")).toBe(true);
    expect(RAW_HTML_OR_UNSAFE_URI_RE.test("<!-- hidden comment -->")).toBe(true);
    expect(RAW_HTML_OR_UNSAFE_URI_RE.test("javascript:alert(1)")).toBe(true);

    expect(TASK_CHECKBOX_RE.test("- [ ] Unlabeled checkbox")).toBe(true);
    expect(BOX_DRAWING_RE.test("┌── box ──┐")).toBe(true);
  });
});

function loadAllGuideFixtures(): Array<{ file: string; raw: string; post: StaticPost }> {
  const files = fs
    .readdirSync(GUIDES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort();
  return files.map((file) => {
    const raw = fs.readFileSync(path.join(GUIDES_DIR, file), "utf8");
    return { file, raw, post: parseGuideMarkdown(raw, file) };
  });
}

describe("all content/guides/*.md guides meet editorial, policy, SEO, and a11y contracts", () => {
  const guides = loadAllGuideFixtures();

  test("guide metadata, tags, slug uniqueness, and cover asset budgets are valid", () => {
    expect(guides.map((g) => g.file)).toContain(`${TARGET_SLUG}.md`);

    const rawSlugs = guides.map((g) => g.post.slug);
    expect(new Set(rawSlugs).size).toBe(rawSlugs.length);

    for (const { raw, post } of guides) {
      expect(Buffer.byteLength(raw, "utf8")).toBeLessThanOrEqual(60 * 1024);
      expect(post._id).toBe(`static:${post.slug}`);
      expect(post.published).toBe(true);
      expect(post.title.length).toBeLessThanOrEqual(60);
      expect(post.excerpt.length).toBeGreaterThanOrEqual(100);
      expect(post.excerpt.length).toBeLessThanOrEqual(160);
      expect(post.publishedAt).toBeGreaterThan(FEED_CUTOFF_MS);
      expect(post.readingTime).toBeGreaterThanOrEqual(8);
      expect(post.tags.length).toBeGreaterThanOrEqual(3);
      expect(post.tags).toContain("guide");
      expect(post.tags.every((t) => /^[a-z0-9.-]+$/.test(t) && t !== "content-factory")).toBe(true);

      // Must not be shadowed by an earlier entry in staticPosts.
      expect(getStaticPostBySlug(post.slug)?.content).toBe(post.content);

      expect(post.coverImage).toBeDefined();
      const coverPath = path.join(process.cwd(), "public", post.coverImage!.replace(/^\//, ""));
      expect(fs.existsSync(coverPath)).toBe(true);
      if (coverPath.endsWith(".png")) {
        const png = readPngHeader(coverPath);
        expect(png.validSignature).toBe(true);
        expect(png.chunkType).toBe("IHDR");
        expect(png.width).toBe(1200);
        expect(png.height).toBe(630);
        expect(png.bytes).toBeLessThanOrEqual(100 * 1024);
      }
    }
  });

  test("guide content satisfies zero-revenue, secret hygiene, HTML safety, and formatting policies", () => {
    for (const { post } of guides) {
      const combined = `${post.title}\n${post.excerpt}\n${post.tags.join(" ")}\n${post.content}`;
      expect(MONEY_OR_REVENUE_RE.test(withoutCanonicalFieldGuideUrl(combined))).toBe(false);
      expect(INFRA_OR_SECRET_RE.test(combined)).toBe(false);

      const proseOnly = stripCodeFences(post.content);
      expect(RAW_HTML_OR_UNSAFE_URI_RE.test(proseOnly)).toBe(false);
      expect(TASK_CHECKBOX_RE.test(proseOnly)).toBe(false);
      expect(BOX_DRAWING_RE.test(post.content)).toBe(false);

      const mdImages = [...proseOnly.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((m) => m[1] ?? "");
      expect(
        mdImages.every(
          (src) =>
            src.startsWith("/") &&
            !src.startsWith("http") &&
            fs.existsSync(path.join(process.cwd(), "public", src.slice(1))),
        ),
      ).toBe(true);
    }
  });

  test("guide headings, code fences, and links meet accessibility and readability contracts", () => {
    for (const { post } of guides) {
      const proseOnly = stripCodeFences(post.content);
      const headings = [...proseOnly.matchAll(/^(#{1,6})\s+(.+)$/gm)].map((m) => ({
        level: (m[1] ?? "").length,
      }));
      expect(headings.length).toBeGreaterThanOrEqual(8);
      expect(headings[0]?.level).toBe(2);
      for (let i = 1; i < headings.length; i++) {
        expect(headings[i]!.level).toBeGreaterThanOrEqual(2);
        expect(headings[i]!.level).toBeLessThanOrEqual(headings[i - 1]!.level + 1);
      }

      const blocks = extractCodeBlocks(post.content);
      expect(blocks.length).toBeGreaterThanOrEqual(4);
      expect(
        blocks.every(
          (block) =>
            block.lang.length > 0 && block.body.split("\n").every((line) => line.length <= 72),
        ),
      ).toBe(true);

      const links = [...proseOnly.matchAll(/(?<!!)\[([^\]]+)\]\(([^)]+)\)/g)];
      expect(links.length).toBeGreaterThanOrEqual(8);
      expect(
        links.every(([, rawLabel = "", href = ""]) => {
          const label = rawLabel.trim();
          return (
            label.length > 2 &&
            !/^https?:\/\//i.test(label) &&
            !/^(?:here|click here|read more|link|this)$/i.test(label) &&
            /^(?:#[a-z0-9-]+|https:\/\/[^\s)]+)$/.test(href)
          );
        }),
      ).toBe(true);
    }
  });

  test("getat.me guide includes PROFILE.fieldGuideUrl verbatim and avoids legacy broken post", () => {
    const post = getStaticPostBySlug(TARGET_SLUG);
    expect(post).not.toBeNull();
    expect(post!.content).toContain(PROFILE.fieldGuideUrl);
    expect(post!.content).not.toContain("getat-me-relationship-first-link-in-bio");
  });
});

describe("static-posts precedence, SSR pages, metadata, feeds, sitemap, Markdown, and MCP", () => {
  test("getGuidePosts slugs are unique and getStaticPostBySlug supports fast path and Oma fallback", () => {
    const rawGuides = getGuidePosts();
    expect(new Set(rawGuides.map((g) => g.slug)).size).toBe(rawGuides.length);
    expect(getStaticTags()).toContain("guide");
    expect(getStaticPosts("guide").some((p) => p.slug === TARGET_SLUG)).toBe(true);

    expect(getStaticPostBySlug(TARGET_SLUG)?.slug).toBe(TARGET_SLUG);
    expect(getStaticPostBySlug("omadesign-0-5-8-export-frame")?.slug).toBe(
      "omadesign-0-5-8-export-frame",
    );
    expect(getStaticPostBySlug("non-existent-slug-xyz")).toBeNull();
  });

  test("generateMetadata covers guide metadata cleanly", async () => {
    expect(postRevalidate).toBe(3600);
    expect(generateStaticParams()).toContainEqual({ slug: TARGET_SLUG });

    const meta = await generatePostMetadata({ params: Promise.resolve({ slug: TARGET_SLUG }) });
    const og = meta.openGraph as Record<string, unknown>;
    const tw = meta.twitter as Record<string, unknown>;
    expect(meta.title).toBe("GetAt.Me Guide: Next.js 16, Convex & Clerk in Production");
    expect(String(meta.title)).not.toContain("Michael C. Hurley");
    expect((meta.description ?? "").length).toBeGreaterThanOrEqual(100);
    expect(meta.alternates?.canonical).toBe(`/blog/${TARGET_SLUG}`);
    expect(og.url).toBe(`/blog/${TARGET_SLUG}`);
    expect(og.siteName).toBe(PROFILE.name);
    expect(og.type).toBe("article");
    expect(og.publishedTime).toBe("2026-12-06T18:00:00.000Z");
    expect(JSON.stringify(og.images)).toContain(`/blog/${TARGET_SLUG}/cover.png`);
    expect(tw.card).toBe("summary_large_image");
    expect(JSON.stringify(tw.images)).toContain(`/blog/${TARGET_SLUG}/cover.png`);
  });

  test("generateMetadata preserves /og-image.png fallback on coverless posts and handles missing slugs", async () => {
    const coverlessMeta = await generatePostMetadata({
      params: Promise.resolve({ slug: "codex-29k-token-budget" }),
    });
    expect(JSON.stringify(coverlessMeta.openGraph?.images)).toContain("/og-image.png");
    expect(JSON.stringify(coverlessMeta.twitter?.images)).toContain("/og-image.png");

    const missingMeta = await generatePostMetadata({
      params: Promise.resolve({ slug: "does-not-exist-xyz" }),
    });
    expect(missingMeta.title).toBe("Post Not Found");
    await expect(
      BlogPostPage({ params: Promise.resolve({ slug: "does-not-exist-xyz" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  test("BlogPostPage SSR satisfies SEO, TOC parity, keyboard accessibility, and zero-revenue contracts", async () => {
    const element = await BlogPostPage({ params: Promise.resolve({ slug: TARGET_SLUG }) });
    const html = renderToStaticMarkup(element);

    // Single H1, no CommentSection, hero image dimensions + high fetchpriority.
    expect((html.match(/<h1\b/g) ?? []).length).toBe(1);
    expect(html).not.toContain(">Comments</h2>");
    expect(html).not.toContain("Write your comment...");
    expect(html).not.toContain("<form");
    expect(html).toContain('width="1200"');
    expect(html).toContain('height="630"');
    expect(html).toMatch(/fetchpriority="high"/i);

    // Scrollable table wrapper (role="group", NOT role="region") + fixed mobile min-width + <pre> focus ring.
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Scrollable table"');
    expect(html).not.toContain('role="region"');
    expect(html).toMatch(/<table[^>]*min-w-144[^>]*\[overflow-wrap:normal\]/);
    expect(html).toMatch(/<pre[^>]*tabindex="0"[^>]*focus-visible:outline-foreground/);
    expect(html).toMatch(/<h2[^>]*scroll-mt-36/);

    // Rendered TOC href="#..." links all resolve to unique rendered h2/h3 id="..." targets.
    const renderedIds = [...html.matchAll(/<h[23][^>]*\sid="([^"]+)"/g)].map((m) => m[1] ?? "");
    expect(renderedIds.length).toBeGreaterThanOrEqual(8);
    expect(new Set(renderedIds).size).toBe(renderedIds.length);
    expect(
      renderedIds.every((id) => id.length > 0 && !id.includes("object") && id !== "main"),
    ).toBe(true);

    const tocTargets = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1] ?? "");
    expect(tocTargets.length).toBeGreaterThanOrEqual(8);
    const idSet = new Set(renderedIds);
    expect(tocTargets.every((target) => idSet.has(target))).toBe(true);

    // JSON-LD embedded cleanly and zero money/revenue/secret strings in rendered HTML.
    expect(html).toContain('"@type":"BlogPosting"');
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(MONEY_OR_REVENUE_RE.test(withoutCanonicalFieldGuideUrl(html))).toBe(false);
    expect(INFRA_OR_SECRET_RE.test(html)).toBe(false);
  });

  test("BlogPage SSR renders non-duplicated title metadata, LCP priority once, and ?tag=guide filtering", async () => {
    expect(blogIndexMetadata.title).toBe("Blog");

    const element = await BlogPage({ searchParams: Promise.resolve({}) });
    const html = renderToStaticMarkup(element);
    expect(html).toContain(`/blog/${TARGET_SLUG}`);
    expect(html).toContain('alt=""');
    expect(html).toContain('width="1200"');
    expect(html).toContain('height="630"');
    expect(html).toContain('loading="eager"');
    expect(html).toContain('loading="lazy"');
    expect((html.match(/<img\b[^>]*fetchpriority="high"/gi) ?? []).length).toBe(1);

    const filtered = renderToStaticMarkup(
      await BlogPage({ searchParams: Promise.resolve({ tag: "guide" }) }),
    );
    expect(filtered).toContain(`/blog/${TARGET_SLUG}`);
    expect(filtered).not.toContain("/blog/omadesign-0-5-8-export-frame");
  });

  test("feeds, sitemap, blog.json, JSON-LD, and .md route expose guides cleanly", async () => {
    const llmsPosts = await getLlmsPosts();
    expect(llmsPosts.some((p) => p.slug === TARGET_SLUG)).toBe(true);
    const isDescending = llmsPosts.every(
      (post, i) => i === 0 || (llmsPosts[i - 1]!.publishedAt ?? 0) >= (post.publishedAt ?? 0),
    );
    expect(isDescending).toBe(true);

    const post = getStaticPostBySlug(TARGET_SLUG)!;
    const postingLd = JSON.stringify(blogPostingSchema(post));
    const crumbLd = JSON.stringify(
      breadcrumbSchema([
        ["Blog", "/blog"],
        [post.title, `/blog/${post.slug}`],
      ]),
    );
    expect(MONEY_OR_REVENUE_RE.test(postingLd)).toBe(false);
    expect(INFRA_OR_SECRET_RE.test(postingLd)).toBe(false);
    expect(crumbLd).toContain(`${SITE_URL}/blog/${TARGET_SLUG}`);

    // blog.json
    const blogIndex = blogJson(llmsPosts);
    expect(blogIndex.posts.some((p) => p.slug === TARGET_SLUG)).toBe(true);
    const blogJsonRes = await getBlogJson();
    expect(blogJsonRes.status).toBe(200);
    const blogJsonBody = (await blogJsonRes.json()) as { posts: Array<{ slug: string }> };
    expect(blogJsonBody.posts.some((p) => p.slug === TARGET_SLUG)).toBe(true);

    // RSS 2.0 /feed.xml & JSON Feed 1.1 /feed.json (verify newest 50 window without cross-item regex bleed)
    const rssRes = await getFeedXml();
    expect(rssRes.status).toBe(200);
    expect(rssRes.headers.get("Content-Type")).toContain("application/rss+xml");
    const rss = await rssRes.text();
    expect(rss).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;)/);

    const feedJsonRes = await getFeedJson();
    expect(feedJsonRes.status).toBe(200);
    const feedJsonBody = (await feedJsonRes.json()) as {
      items: Array<{ id: string; content_text: string; _markdown: string }>;
    };

    const newestFiftySlugs = new Set(llmsPosts.slice(0, 50).map((p) => p.slug));
    if (newestFiftySlugs.has(TARGET_SLUG)) {
      const rssItems = rss.match(/<item>[\s\S]*?<\/item>/g) ?? [];
      const targetRssItem = rssItems.find((item) =>
        item.includes(`${SITE_URL}/blog/${TARGET_SLUG}`),
      );
      expect(targetRssItem).toBeDefined();
      expect(targetRssItem).toContain(
        "GetAt.Me Guide: Next.js 16, Convex &amp; Clerk in Production",
      );
      expect(targetRssItem).toMatch(/<pubDate>Sun, 06 Dec 2026 18:00:00 GMT<\/pubDate>/);
      expect(MONEY_OR_REVENUE_RE.test(withoutCanonicalFieldGuideUrl(targetRssItem!))).toBe(false);
      expect(INFRA_OR_SECRET_RE.test(targetRssItem!)).toBe(false);

      const feedItem = feedJsonBody.items.find((item) => item.id.endsWith(`/${TARGET_SLUG}`));
      expect(feedItem).toBeDefined();
      expect(feedItem!._markdown).toBe(`${SITE_URL}/blog/${TARGET_SLUG}.md`);
      expect(
        MONEY_OR_REVENUE_RE.test(withoutCanonicalFieldGuideUrl(JSON.stringify(feedItem))),
      ).toBe(false);
      expect(INFRA_OR_SECRET_RE.test(JSON.stringify(feedItem))).toBe(false);
    }

    // Sitemap & Markdown twin route headers and body
    const map = await sitemap();
    expect(map.some((entry) => entry.url === `${SITE_URL}/blog/${TARGET_SLUG}`)).toBe(true);

    const mdRes = await getMarkdownRoute(new Request(`${SITE_URL}/md/blog/${TARGET_SLUG}`), {
      params: Promise.resolve({ path: ["blog", TARGET_SLUG] }),
    });
    expect(mdRes.status).toBe(200);
    expect(mdRes.headers.get("Content-Type")).toContain("text/markdown");
    expect(mdRes.headers.get("Link")).toContain(
      `<${SITE_URL}/blog/${TARGET_SLUG}>; rel="canonical"`,
    );
    const mdBody = await mdRes.text();
    expect(mdBody).toContain(`Source: ${SITE_URL}/blog/${TARGET_SLUG}`);
    expect(MONEY_OR_REVENUE_RE.test(withoutCanonicalFieldGuideUrl(mdBody))).toBe(false);
    expect(INFRA_OR_SECRET_RE.test(mdBody)).toBe(false);
  });

  test("llms.txt, llms-full.txt, and MCP endpoints expose guides cleanly", async () => {
    const llms = llmsTxt();
    expect(llms).toContain(`${SITE_URL}/blog?tag=guide`);
    const guidesSection = llms.match(/## Engineering Guides[\s\S]*?(?=\n## )/)?.[0] ?? "";
    const newestGuide = getGuidePosts().find((p) => p.published);
    expect(newestGuide).toBeDefined();
    expect(guidesSection).toContain(`${SITE_URL}/blog/${newestGuide!.slug}`);
    expect(MONEY_OR_REVENUE_RE.test(withoutCanonicalFieldGuideUrl(guidesSection))).toBe(false);

    const fullMd = await fullSiteMarkdown();
    expect(fullMd).toContain(`${SITE_URL}/blog/${TARGET_SLUG}`);

    const mcpHeaders = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": "2025-11-25",
    };
    const mcpCall = async (method: string, params?: Record<string, unknown>) => {
      const res = await postMcp(
        new Request(`${SITE_URL}/mcp`, {
          method: "POST",
          headers: mcpHeaders,
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, ...(params ? { params } : {}) }),
        }),
      );
      expect(res.status).toBe(200);
      return (await res.json()) as { result?: Record<string, unknown> };
    };

    const discover = await mcpCall("server/discover");
    expect(discover.result).toBeDefined();

    const tools = await mcpCall("tools/list");
    expect(Array.isArray(tools.result?.tools)).toBe(true);

    const listRes = await mcpCall("tools/call", {
      name: "list_blog_posts",
      arguments: { tag: "guide" },
    });
    expect(JSON.stringify(listRes.result)).toContain(TARGET_SLUG);

    const postRes = await mcpCall("tools/call", {
      name: "get_blog_post",
      arguments: { slug: TARGET_SLUG },
    });
    const postResText = JSON.stringify(postRes.result);
    expect(postResText).toContain("requireOwner");
    expect(MONEY_OR_REVENUE_RE.test(withoutCanonicalFieldGuideUrl(postResText))).toBe(false);

    const pageRes = await mcpCall("tools/call", {
      name: "get_page_markdown",
      arguments: { path: `/blog/${TARGET_SLUG}` },
    });
    expect(JSON.stringify(pageRes.result)).toContain("Svix");

    for (const term of ["Clerk Billing", "Svix webhooks", "Convex egress", "proxy.ts"]) {
      const searchRes = await mcpCall("tools/call", {
        name: "search_site",
        arguments: { query: term },
      });
      expect(JSON.stringify(searchRes.result)).toContain(TARGET_SLUG);
    }
  });

  test("drafts directory is gitignored except the allowlisted generator prompt and never exposed on any public surface", async () => {
    const gitignore = fs.readFileSync(path.join(process.cwd(), ".gitignore"), "utf8");
    expect(gitignore).toMatch(/^\/drafts\/\*$/m);
    const draftNegations = gitignore.split(/\r?\n/).filter((line) => line.startsWith("!/drafts/"));
    expect(draftNegations).toEqual(["!/drafts/nightly-generator-prompt.md"]);

    expect(await pageMarkdown(["drafts"])).toBeNull();
    const draftMdRes = await getMarkdownRoute(new Request(`${SITE_URL}/md/drafts`), {
      params: Promise.resolve({ path: ["drafts"] }),
    });
    expect(draftMdRes.status).toBe(404);

    const map = await sitemap();
    expect(map.some((entry) => entry.url.includes("/drafts"))).toBe(false);
    expect(getStaticPosts().some((post) => post.slug.includes("draft"))).toBe(false);
  });
});
