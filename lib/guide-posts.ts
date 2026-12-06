import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import type { StaticPost } from "./static-posts";

const GUIDES_ROOT = path.join(process.cwd(), "content", "guides");

const ISO_UTC_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{3})?Z$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COVER_IMAGE_RE = /^\/blog\/[a-z0-9-]+\/[a-z0-9._-]+\.(?:png|jpe?g|webp|avif)$/;

function parseStrictUtcTimestamp(value: string): number | null {
  const match = ISO_UTC_RE.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) return null;
  const date = new Date(ms);
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day ||
    date.getUTCHours() !== hour ||
    date.getUTCMinutes() !== minute ||
    date.getUTCSeconds() !== second
  ) {
    return null;
  }
  return ms;
}

const frontmatterSchema = z.object({
  title: z.string().trim().min(1, "title is required"),
  slug: z.string().regex(SLUG_RE, "slug must be lowercase kebab-case"),
  excerpt: z.string().trim().min(1, "excerpt is required"),
  publishedAt: z.string().transform((value, ctx) => {
    const ms = parseStrictUtcTimestamp(value);
    if (ms === null) {
      ctx.addIssue({
        code: "custom",
        message: "publishedAt must be a valid UTC ISO-8601 timestamp",
      });
      return z.NEVER;
    }
    return ms;
  }),
  coverImage: z
    .string()
    .regex(COVER_IMAGE_RE, "coverImage must be a same-origin /blog/<slug>/<file> image")
    .optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

function unquoteScalar(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return JSON.parse(trimmed) as string;
  }
  if (trimmed.length >= 2 && trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  return trimmed;
}

function parseInlineArray(raw: string, sourceLabel: string, key: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("[") || !trimmed.endsWith("]")) {
    throw new Error(`${sourceLabel}: ${key} must be an array`);
  }
  const inner = trimmed.slice(1, -1).trim();
  if (!inner) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return inner.split(",").map(unquoteScalar);
  }
  if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
    throw new Error(`${sourceLabel}: ${key} must be an array of strings`);
  }
  return parsed;
}

function collectBlockList(
  lines: string[],
  startIndex: number,
): { items: string[]; nextIndex: number } {
  const items: string[] = [];
  let index = startIndex;
  for (let probe = startIndex + 1; probe < lines.length; probe++) {
    const candidate = lines[probe]!;
    const trimmed = candidate.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    if (!/^\s*-\s+/.test(candidate)) break;
    items.push(unquoteScalar(candidate.replace(/^\s*-\s+/, "")));
    index = probe;
  }
  return { items, nextIndex: index };
}

function parseBooleanScalar(rawValue: string): boolean | string {
  if (rawValue === "true") return true;
  if (rawValue === "false") return false;
  return rawValue;
}

function parseFieldValue(key: string, rawValue: string, sourceLabel: string): unknown {
  if (key === "tags") return parseInlineArray(rawValue, sourceLabel, key);
  if (key === "featured" || key === "published") return parseBooleanScalar(rawValue);
  return unquoteScalar(rawValue);
}

function parseFrontmatterBlock(front: string, sourceLabel: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const lines = front.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colonIndex = line.indexOf(":");
    if (colonIndex <= 0) {
      throw new Error(`${sourceLabel}: malformed frontmatter line: ${line}`);
    }
    const key = line.slice(0, colonIndex).trim();
    const rawValue = line.slice(colonIndex + 1).trim();
    if (key === "tags" && rawValue === "") {
      const list = collectBlockList(lines, i);
      result[key] = list.items;
      i = list.nextIndex;
      continue;
    }
    result[key] = parseFieldValue(key, rawValue, sourceLabel);
  }
  return result;
}

function stripFencedCode(markdown: string): string {
  return markdown.replace(/^```[\s\S]*?^```\s*$/gm, " ");
}

/** Parse and structurally validate one guide Markdown document into a StaticPost. */
export function parseGuideMarkdown(raw: string, sourceLabel = "guide.md"): StaticPost {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    throw new Error(`${sourceLabel}: missing opening frontmatter delimiter`);
  }
  const closeIdx = normalized.indexOf("\n---", 3);
  if (closeIdx < 0) {
    throw new Error(`${sourceLabel}: missing closing frontmatter delimiter`);
  }
  const afterClose = normalized.slice(closeIdx + 4);
  if (afterClose.length > 0 && !afterClose.startsWith("\n")) {
    throw new Error(`${sourceLabel}: invalid closing frontmatter delimiter`);
  }
  const frontRaw = normalized.slice(4, closeIdx);
  const body = afterClose.replace(/^\n+/, "").trim();
  if (!body) {
    throw new Error(`${sourceLabel}: guide body is empty`);
  }

  const parsedFields = parseFrontmatterBlock(frontRaw, sourceLabel);
  const meta = frontmatterSchema.parse(parsedFields);
  const proseWords = stripFencedCode(body).split(/\s+/).filter(Boolean).length;

  return {
    _id: `static:${meta.slug}`,
    title: meta.title,
    slug: meta.slug,
    excerpt: meta.excerpt,
    content: body,
    ...(meta.coverImage ? { coverImage: meta.coverImage } : {}),
    tags: meta.tags,
    featured: meta.featured,
    published: meta.published,
    publishedAt: meta.publishedAt,
    readingTime: Math.max(1, Math.round(proseWords / 220)),
  };
}

/**
 * Parse a set of raw Markdown guide entries with per-file error isolation and
 * duplicate published-slug protection. Pure (no filesystem I/O) so tests can
 * exercise isolation and deduplication without introducing dynamic fs paths.
 */
export function loadGuidesFromEntries(
  entries: ReadonlyArray<{ name: string; raw: string }>,
): StaticPost[] {
  const sorted = [...entries].sort((a, b) => a.name.localeCompare(b.name));
  const seenPublishedSlugs = new Set<string>();
  const posts: StaticPost[] = [];

  for (const entry of sorted) {
    let post: StaticPost;
    try {
      post = parseGuideMarkdown(entry.raw, entry.name);
    } catch (error) {
      console.error(`Failed to load guide ${entry.name}:`, error);
      continue;
    }
    if (post.published) {
      if (seenPublishedSlugs.has(post.slug)) {
        console.error(`Duplicate published guide slug "${post.slug}" in ${entry.name}; skipping.`);
        continue;
      }
      seenPublishedSlugs.add(post.slug);
    }
    posts.push(post);
  }

  return posts.sort((a, b) => (b.publishedAt ?? 0) - (a.publishedAt ?? 0));
}

let cache: StaticPost[] | null = null;

/**
 * Lazily load educational guides from content/guides/*.md.
 * Uses only the static GUIDES_ROOT constant so Next.js NFT traces strictly content/guides/.
 */
export function getGuidePosts(): StaticPost[] {
  if (cache) return cache;
  if (!fs.existsSync(GUIDES_ROOT)) {
    cache = [];
    return cache;
  }

  const filenames = fs
    .readdirSync(GUIDES_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const entries: Array<{ name: string; raw: string }> = [];
  for (const name of filenames) {
    try {
      entries.push({
        name,
        raw: fs.readFileSync(path.join(GUIDES_ROOT, name), "utf8"),
      });
    } catch (error) {
      console.error(`Failed to read guide ${name}:`, error);
    }
  }

  cache = loadGuidesFromEntries(entries);
  return cache;
}
