import { describe, expect, test } from "bun:test";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { renderToReadableStream } from "react-dom/server";
import sitemap from "@/app/sitemap";
import Wrapped2026Page from "@/app/wrapped/2026/page";
import { HomeWrappedTakeover } from "@/components/wrapped/home-wrapped-takeover";
import { llmsTxt } from "@/lib/llms";
import { fullSiteMarkdown, pageMarkdown } from "@/lib/page-markdown";
import { listPieces } from "@/lib/portfolio/pieces";
import { RESUME } from "@/lib/resume";
import { SITE_URL } from "@/lib/site-profile";
import { getStaticPosts } from "@/lib/static-posts";
import { WRAPPED_2026 } from "@/lib/wrapped-2026-data";
import nextConfig from "@/next.config.mjs";
import { isRetiredBlogPath, RETIRED_BLOG_SLUG_SHA256 } from "@/proxy";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const WRAPPED_DIR = path.join(PUBLIC_DIR, "wrapped-2026");

const EXCLUDED_TERM_SHA256 = new Set([
  "bdf4f55f980aa53cc1327e254b20b6938d47acb5cd38432d6175506630da554e",
  "7c8afde0cf051a9825151e5d24e04d6fbb2bdc98b52a461e94b9bd01d541b686",
  "46ed40d3c0be817f46d0f176b9334328a795fe55634fbda28d4e046843feb9f1",
  "e7659c890fc89cc1f93f05eabde42e3b17db84f62ad7d3a44d0a076f291a7e2f",
  "9fd0362762c42f4f56e596dbf52940acaa22613818ba0953cb6a78d52f7b4423",
  "02468f34d5b41b7ad2e11943bec492bc4bdde1899a6f6baa0513355f29ec7f3f",
  "de0315bb2c13def40947f6dacb85733a3296d6cf5b7841c8d1d5689d809da3ad",
  "b5eac2b9d15e59d3109125a14ba6270c55a8cc2d6f9eda744568e52a7c26ae32",
  "16e074bfef77172f2d425b5d3eac97cdc01285b98cea262fe4c613f0a257a31d",
  "887c863551f84c3f67ecd33dce479899847aed44a5001a1a059e067824e506cb",
  "279aee9ca779721f332c193ed313399d213f11a418bf57ea70776223b4f643c6",
  "2517d490e51af1beb5f112883d2e30ebf1ad363be5f70597b27077971003cba8",
  "6deb06c926d8fdbecdd25d9022eaa56691dbf64fc578ea3e64e65d8fb19c7c4c",
  "bd7ef19a9db2826609100e79779e8316a39d394d0408e3d86690389576486315",
  "2a627efc59b6fbc55fdc9ba048f911803f0d5c115090eb8f9ca1732fea4f1d9d",
]);

const ALLOWED_PHONES = new Set([
  "8285931935",
  "8282462193",
  "8282698280",
  "8282796896",
  "8284562888",
  "8285083602",
  "8285550123",
  "8286312520",
  "8287432307",
]);

const ALLOWED_URL_TLDS = new Set([
  "ai",
  "app",
  "cloud",
  "com",
  "dev",
  "in",
  "io",
  "localhost",
  "me",
  "org",
  "site",
  "us",
]);

const DRAFT_LEFTOVER_RE =
  /(?:\/tmp\/cf-inspect\/|\b(?:Do not publish|draft pack|draft only|draft \+ assets|Draft and assets|slug [^\n]*unused|pack drafted|this draft|wrote this draft|content[- ]factory|pack[- ]day|pack[- ]time|at pack time|pack prepared|from pack hosts|at draft time|for (?:this|the) pack|this pack|already packed|pack box|pack machine|packs (?:that|flagged)|Local inspect clone|Local clone audited|Local checkout audited|Queue `?pushed_at|Queue push|publish-stack|Brain `?_src|empty-junk|in my queue|this brief is for you)\b)/i;

const UPPER_TRIAGE_RE = /\bEXTEND\b/;
const ENGAGEMENT_PREFIX_RE = /^(?:\*\*)?Engagement:/im;
const FIRST_PERSON_RE = /\b(I|I'm|I've|I'd|I'll|my|me|mine)\b/;
const ALLOWED_PNG_CHUNKS = new Set(["IHDR", "PLTE", "tRNS", "IDAT", "IEND"]);

const TIMELINE_IDS = [
  "wrapped-intro",
  "month-01",
  "month-02",
  "month-03",
  "month-04",
  "month-05",
  "month-06",
  "month-07",
  "month-08",
  "month-09",
  "month-10",
  "month-11",
  "month-12",
  "wrapped-builds",
  "wrapped-finale",
];

function sha256(s: string): string {
  return crypto.createHash("sha256").update(s).digest("hex");
}

function findPrivacyViolations(text: string): string[] {
  const lower = text.toLowerCase();
  const hits: string[] = [];

  const words = lower.match(/[a-z0-9]+/g) ?? [];
  for (let i = 0; i < words.length; i += 1) {
    const w1 = words[i] ?? "";
    if (EXCLUDED_TERM_SHA256.has(sha256(w1))) hits.push(`token#${i}`);
    if (i + 1 < words.length) {
      const w2 = `${w1} ${words[i + 1]}`;
      if (EXCLUDED_TERM_SHA256.has(sha256(w2))) hits.push(`bigram#${i}`);
    }
    if (i + 2 < words.length) {
      const w3 = `${w1} ${words[i + 1]} ${words[i + 2]}`;
      if (EXCLUDED_TERM_SHA256.has(sha256(w3))) hits.push(`trigram#${i}`);
    }
  }

  for (const m of text.matchAll(
    /(?<!\d)(?:\+?1[-.\s]?)?\(?(\d{3})\)?[-.\s](\d{3})[-.\s](\d{4})(?!\d)/g,
  )) {
    const digits = `${m[1]}${m[2]}${m[3]}`;
    if (!ALLOWED_PHONES.has(digits)) hits.push(`unapproved-phone:${digits.slice(0, 3)}***`);
  }

  for (const m of lower.matchAll(/https?:\/\/[a-z0-9.-]+\.([a-z]{2,12})\b/g)) {
    const tld = m[1] ?? "";
    if (!ALLOWED_URL_TLDS.has(tld)) hits.push(`unapproved-tld:.${tld}`);
  }

  return hits;
}

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function inspectWebp(buf: Buffer): {
  metadataChunks: string[];
  width: number;
  height: number;
} {
  expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
  expect(buf.subarray(8, 12).toString("ascii")).toBe("WEBP");
  const metadataChunks: string[] = [];
  let width = 0;
  let height = 0;
  let offset = 12;

  while (offset + 8 <= buf.length) {
    const fourcc = buf.subarray(offset, offset + 4).toString("ascii");
    const size = buf.readUInt32LE(offset + 4);
    const dataStart = offset + 8;

    if (fourcc === "EXIF" || fourcc === "XMP " || fourcc === "ICCP") {
      metadataChunks.push(fourcc);
    } else if (fourcc === "VP8 " && size >= 10 && width === 0) {
      width = buf.readUInt16LE(dataStart + 6) & 0x3fff;
      height = buf.readUInt16LE(dataStart + 8) & 0x3fff;
    } else if (fourcc === "VP8L" && size >= 5 && width === 0) {
      const bits = buf.readUInt32LE(dataStart + 1);
      width = (bits & 0x3fff) + 1;
      height = ((bits >> 14) & 0x3fff) + 1;
    } else if (fourcc === "VP8X" && size >= 10 && width === 0) {
      width = 1 + (buf[dataStart + 4]! | (buf[dataStart + 5]! << 8) | (buf[dataStart + 6]! << 16));
      height = 1 + (buf[dataStart + 7]! | (buf[dataStart + 8]! << 8) | (buf[dataStart + 9]! << 16));
    }

    offset += 8 + size + (size % 2);
  }

  return { metadataChunks, width, height };
}

function inspectAvif(buf: Buffer): {
  metadataHits: string[];
  width: number;
  height: number;
} {
  const metadataHits: string[] = [];
  let width = 0;
  let height = 0;

  const walkBoxes = (start: number, end: number) => {
    let pos = start;
    while (pos + 8 <= end) {
      let size = buf.readUInt32BE(pos);
      const type = buf.subarray(pos + 4, pos + 8).toString("ascii");
      let headerSize = 8;
      if (size === 1 && pos + 16 <= end) {
        size = Number(buf.readBigUInt64BE(pos + 8));
        headerSize = 16;
      } else if (size === 0) {
        size = end - pos;
      }
      if (size < headerSize || pos + size > end) break;
      const bodyStart = pos + headerSize;
      const bodyEnd = pos + size;

      // Never scan compressed image payload
      if (type === "mdat") {
        pos = bodyEnd;
        continue;
      }

      if (type === "uuid" || type === "udta") {
        metadataHits.push(type);
      } else if (type === "meta" && bodyStart + 4 <= bodyEnd) {
        // FullBox: 4-byte version+flags then child boxes
        walkBoxes(bodyStart + 4, bodyEnd);
      } else if (type === "iprp" || type === "ipco") {
        walkBoxes(bodyStart, bodyEnd);
      } else if (type === "iinf" && bodyStart + 4 <= bodyEnd) {
        const version = buf[bodyStart] ?? 0;
        const countOffset = bodyStart + 4;
        const childrenStart = version === 0 ? countOffset + 2 : countOffset + 4;
        walkBoxes(childrenStart, bodyEnd);
      } else if (type === "infe" && bodyStart + 12 <= bodyEnd) {
        const version = buf[bodyStart] ?? 0;
        const itemTypeOffset = version >= 3 ? bodyStart + 10 : bodyStart + 8;
        if (itemTypeOffset + 4 <= bodyEnd) {
          const itemType = buf.subarray(itemTypeOffset, itemTypeOffset + 4).toString("ascii");
          if (itemType === "Exif" || itemType === "mime") {
            metadataHits.push(`infe:${itemType}`);
          }
        }
      } else if (type === "colr" && bodyStart + 4 <= bodyEnd) {
        const colorType = buf.subarray(bodyStart, bodyStart + 4).toString("ascii");
        if (colorType === "rICC" || colorType === "prof") {
          metadataHits.push(`colr:${colorType}`);
        }
      } else if (type === "ispe" && bodyStart + 12 <= bodyEnd && width === 0) {
        width = buf.readUInt32BE(bodyStart + 4);
        height = buf.readUInt32BE(bodyStart + 8);
      }

      pos = bodyEnd;
    }
  };

  walkBoxes(0, buf.length);
  return { metadataHits, width, height };
}

function findUnstrippedPngChunks(buf: Buffer): string[] {
  expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  const extra: string[] = [];
  let offset = 8;
  while (offset + 12 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString("ascii");
    if (!ALLOWED_PNG_CHUNKS.has(type)) extra.push(type);
    offset += 12 + length;
  }
  return extra;
}

describe("Michael C. Hurley 2026 Wrapped", () => {
  test("standalone /wrapped/2026 SSR renders the Jan–Dec timeline, 14 family milestones, 20 people photos, and zero privacy/money leaks", async () => {
    const stream = await renderToReadableStream(<Wrapped2026Page />);
    await stream.allReady;
    const html = (await new Response(stream).text()).replaceAll("<!-- -->", "");

    for (const id of TIMELINE_IDS) {
      expect(html).toContain(`id="${id}"`);
    }
    expect(WRAPPED_2026.familyMilestones.length).toBe(14);
    expect(WRAPPED_2026.photos.length).toBe(20);
    expect(html).toContain("Michael C. Hurley");
    expect(html).toContain("7,517");
    expect(html).toContain("9,758");
    expect(html).toContain("@MichaelH_rley");
    expect(html).toContain("155,675");
    expect(html).toContain("Venice");
    expect(html).toContain("Music Drive");
    expect(html).toContain("China");
    expect(html).toContain("Lilu");
    expect(html).toContain("Easton");
    expect(html).toContain("Eli");
    for (const photo of WRAPPED_2026.photos) {
      expect(html).toContain(photo.webp);
      expect(html).toContain(photo.avif);
    }
    // Interactive arcade motion widgets, chronological act dividers, & semantic SSR text
    expect(html).not.toContain("PLAYER 1 READY");
    expect(html).not.toContain("ALL STAGES CLEAR");
    expect(html).not.toContain("JAN–DEC CLEAR");
    expect(html).toContain("PRESS START");
    expect(html).toContain("ACT I · WINTER LAUNCH");
    expect(html).toContain("ACT II · SPRING SURGE");
    expect(html).toContain("ACT III · LAKE, PORCH &amp; OMARCHY");
    expect(html).toContain("ACT IV · PEAK VELOCITY &amp; VENICE");
    expect(html).toContain("ARCADE CARTRIDGE DECK");
    expect(html).toContain("2026 Rhythm Visualizer");
    expect(html).toContain("Filter shipped builds by language");
    expect(html).toContain("Human + Agent");
    expect(html).toContain("Replay 2026 Stage Clear confetti burst");
    const escapeHtml = (s: string) => s.replaceAll("&", "&amp;").replaceAll("'", "&#x27;");
    for (const month of WRAPPED_2026.timeline) {
      expect(html).toContain(escapeHtml(month.headline));
    }
    for (const ms of WRAPPED_2026.familyMilestones) {
      expect(html).toContain(escapeHtml(ms.title));
    }
    for (const proj of WRAPPED_2026.projects) {
      expect(html).toContain(escapeHtml(proj.name));
    }
    expect(html).not.toMatch(/\$\s*\d/);
    expect(findPrivacyViolations(html)).toEqual([]);
    expect(findPrivacyViolations(JSON.stringify(WRAPPED_2026))).toEqual([]);
  });

  test("HomeWrappedTakeover renders empty on SSR so crawlers see the normal home page", async () => {
    const stream = await renderToReadableStream(<HomeWrappedTakeover />);
    await stream.allReady;
    const html = await new Response(stream).text();
    expect(html.trim()).toBe("");
  });

  test("all 20 published Wrapped 2026 photos & og.png match exact dimensions with zero orphans and zero EXIF/XMP/ICC chunks", () => {
    expect(WRAPPED_2026.photos.length).toBe(20);
    const expectedPaths = new Set<string>(["/wrapped-2026/og.png"]);
    for (const photo of WRAPPED_2026.photos) {
      expectedPaths.add(photo.webp);
      expectedPaths.add(photo.avif);

      const webpFull = path.join(PUBLIC_DIR, photo.webp);
      const avifFull = path.join(PUBLIC_DIR, photo.avif);
      expect(fs.existsSync(webpFull)).toBe(true);
      expect(fs.existsSync(avifFull)).toBe(true);

      const webpInfo = inspectWebp(fs.readFileSync(webpFull));
      expect(webpInfo.metadataChunks, `Metadata chunk in ${photo.webp}`).toEqual([]);
      expect(
        { width: webpInfo.width, height: webpInfo.height },
        `WebP dimensions mismatch for ${photo.id}`,
      ).toEqual({ width: photo.width, height: photo.height });

      const avifInfo = inspectAvif(fs.readFileSync(avifFull));
      expect(avifInfo.metadataHits, `Metadata box in ${photo.avif}`).toEqual([]);
      expect(
        { width: avifInfo.width, height: avifInfo.height },
        `AVIF dimensions mismatch for ${photo.id}`,
      ).toEqual({ width: photo.width, height: photo.height });
    }

    const diskPaths = walkFiles(WRAPPED_DIR).map(
      (abs) => `/${path.relative(PUBLIC_DIR, abs).replaceAll(path.sep, "/")}`,
    );
    expect(diskPaths.sort()).toEqual([...expectedPaths].sort());

    const ogPath = path.join(PUBLIC_DIR, "wrapped-2026", "og.png");
    const ogBuf = fs.readFileSync(ogPath);
    expect(ogBuf.length).toBeLessThanOrEqual(100 * 1024);
    expect(findUnstrippedPngChunks(ogBuf)).toEqual([]);
  });

  test("/wrapped/2026 is wired in sitemap, llms.txt, llms-full.txt, agents.md, index.md, and wrapped/2026.md", async () => {
    const entries = await sitemap();
    expect(entries.some((e) => e.url === `${SITE_URL}/wrapped/2026`)).toBe(true);
    expect(llmsTxt()).toContain(`${SITE_URL}/wrapped/2026`);

    const agentsMd = await pageMarkdown(["agents"]);
    expect(agentsMd).toContain("/wrapped/2026");

    const indexMd = await pageMarkdown([]);
    expect(indexMd).toContain("/wrapped/2026");

    const wrappedMd = await pageMarkdown(["wrapped", "2026"]);
    expect(wrappedMd).not.toBeNull();
    expect(wrappedMd).toContain("4-machine fleet");
    expect(wrappedMd).toContain("7,517");
    expect(wrappedMd).toContain("9,758");
    expect(wrappedMd).toContain("8 PR reviews");
    expect(wrappedMd).toContain("Venice");

    const fullMd = await fullSiteMarkdown();
    expect(fullMd).toContain(`${SITE_URL}/wrapped/2026`);
    expect(fullMd).toContain("Michael C. Hurley 2026 Wrapped");
  });

  test("/wrapped 301 redirect and hashed retired blog 301 redirects stay active with zero retired posts published or in sitemap", async () => {
    const redirects = await nextConfig.redirects();
    const bySource = new Map(redirects.map((r) => [r.source, r]));

    expect(bySource.get("/wrapped")).toEqual({
      source: "/wrapped",
      destination: "/wrapped/2026",
      statusCode: 301,
    });

    expect(RETIRED_BLOG_SLUG_SHA256.size).toBe(9);
    expect(await isRetiredBlogPath("/blog/codex-29k-token-budget")).toBe(false);

    for (const post of getStaticPosts()) {
      expect(
        RETIRED_BLOG_SLUG_SHA256.has(sha256(post.slug.toLowerCase())),
        `Retired slug still published: ${post.slug}`,
      ).toBe(false);
    }

    const entries = await sitemap();
    for (const entry of entries) {
      const m = /^https:\/\/www\.michaelchurley\.com\/blog\/([^/]+)$/.exec(entry.url);
      if (m?.[1]) {
        expect(
          RETIRED_BLOG_SLUG_SHA256.has(sha256(m[1].toLowerCase())),
          `Retired slug leaked into sitemap: ${m[1]}`,
        ).toBe(false);
      }
    }
  });

  test("4-machine topRepos and flagship projects commit counts stay consistent in WRAPPED_2026", () => {
    const topByName = new Map(WRAPPED_2026.topRepos.map((r) => [r.name, r.human]));
    const pairs: [string, string][] = [
      ["omadesign", "omadesign"],
      ["omatainer", "omatainer"],
      ["editbay", "editbay"],
      ["bestwnc", "bestwnc.com"],
      ["michaelchurley-com", "michaelchurley.com"],
      ["my-hustlelaunch", "my.hustlelaunch.com"],
    ];
    for (const [projectId, topName] of pairs) {
      const proj = WRAPPED_2026.projects.find((p) => p.id === projectId);
      expect(proj).toBeDefined();
      expect(proj?.commits).toBe(topByName.get(topName));
    }
  });

  test("zero excluded terms, zero 'conclusion', zero draft leftovers, first-person voice, 5W order, and closing '?' across all published posts", () => {
    const posts = getStaticPosts();
    expect(posts.length).toBeGreaterThanOrEqual(250);

    for (const post of posts) {
      const combined = `${post.slug}\n${post.title}\n${post.excerpt}\n${post.tags.join(" ")}\n${post.content}`;
      expect(findPrivacyViolations(combined), `Excluded term in ${post.slug}`).toEqual([]);
      expect(combined.toLowerCase().includes("conclusion"), `'conclusion' in ${post.slug}`).toBe(
        false,
      );
      expect(DRAFT_LEFTOVER_RE.test(combined), `Draft leftover in ${post.slug}`).toBe(false);
      expect(UPPER_TRIAGE_RE.test(combined), `Triage marker in ${post.slug}`).toBe(false);
      expect(ENGAGEMENT_PREFIX_RE.test(post.content), `Engagement label in ${post.slug}`).toBe(
        false,
      );
      expect(FIRST_PERSON_RE.test(post.content), `Missing first-person in ${post.slug}`).toBe(true);
      expect(post.content.trim().endsWith("?"), `Missing closing question in ${post.slug}`).toBe(
        true,
      );

      const h2s = [...post.content.matchAll(/^##\s+(.+)$/gm)].map((m) => (m[1] ?? "").trim());
      expect(h2s.slice(0, 5), `5W heading order mismatch in ${post.slug}`).toEqual([
        "Who",
        "What",
        "Where",
        "When",
        "Why",
      ]);
    }

    expect(findPrivacyViolations(JSON.stringify(RESUME))).toEqual([]);
    expect(findPrivacyViolations(JSON.stringify(listPieces()))).toEqual([]);
  });
});
