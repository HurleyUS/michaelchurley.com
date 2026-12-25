import fs from "node:fs";
import path from "node:path";
import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CommentSection from "@/components/comments/comment-section";
import { ContainerBoxedCenter } from "@/components/layout/containers";
import { JsonLd } from "@/components/seo/json-ld";
import { api } from "@/convex/_generated/api";
import { getGuidePosts } from "@/lib/guide-posts";
import { createHeadingIdFactory } from "@/lib/heading-id";
import { PROFILE } from "@/lib/site-profile";
import { getStaticPostBySlug, versionedCoverUrl } from "@/lib/static-posts";
import { blogPostingSchema, breadcrumbSchema } from "@/lib/structured-data";

export const dynamic = "force-static";
export const revalidate = 3600;

export function generateStaticParams() {
  return getGuidePosts()
    .filter((post) => post.published)
    .map((post) => ({ slug: post.slug }));
}

function resolveCoverImage(post: { coverImage?: string; coverVersion?: string }) {
  if (!post.coverImage) return undefined;
  return versionedCoverUrl(post.coverImage, post.coverVersion);
}

const PUBLIC_ROOT = path.join(process.cwd(), "public");
const localImageDimCache = new Map<string, { width: number; height: number } | null>();

function readLocalImageDimensions(src: string): { width: number; height: number } | null {
  if (!src.startsWith("/")) return null;
  const cleanSrc = src.split("?")[0]?.split("#")[0] ?? "";
  if (localImageDimCache.has(cleanSrc)) return localImageDimCache.get(cleanSrc) ?? null;

  const fullPath = path.resolve(PUBLIC_ROOT, cleanSrc.slice(1));
  if (!fullPath.startsWith(PUBLIC_ROOT) || !fs.existsSync(fullPath)) {
    localImageDimCache.set(cleanSrc, null);
    return null;
  }

  try {
    const buf = fs.readFileSync(fullPath);
    let dims: { width: number; height: number } | null = null;
    // PNG IHDR
    if (buf.length >= 24 && buf.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") {
      dims = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    } else if (
      buf.length >= 30 &&
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    ) {
      const fourcc = buf.subarray(12, 16).toString("ascii");
      if (fourcc === "VP8 " && buf.length >= 30) {
        dims = { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
      } else if (fourcc === "VP8L" && buf.length >= 25) {
        const b = buf.readUInt32LE(21);
        dims = { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
      } else if (fourcc === "VP8X" && buf.length >= 30) {
        dims = {
          width: (buf.readUIntLE(24, 3) ?? 0) + 1,
          height: (buf.readUIntLE(27, 3) ?? 0) + 1,
        };
      }
    } else if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      // JPEG SOF0/SOF2
      let offset = 2;
      while (offset + 9 < buf.length) {
        if (buf[offset] !== 0xff) break;
        const marker = buf[offset + 1] ?? 0;
        const len = buf.readUInt16BE(offset + 2);
        if (
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf)
        ) {
          dims = { width: buf.readUInt16BE(offset + 7), height: buf.readUInt16BE(offset + 5) };
          break;
        }
        offset += 2 + len;
      }
    } else if (cleanSrc.endsWith(".svg")) {
      const text = buf.toString("utf8", 0, Math.min(buf.length, 4096));
      const vb = /viewBox=["'][\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)["']/i.exec(text);
      if (vb?.[1] && vb[2]) {
        dims = { width: Math.round(Number(vb[1])), height: Math.round(Number(vb[2])) };
      }
    }
    localImageDimCache.set(cleanSrc, dims);
    return dims;
  } catch {
    localImageDimCache.set(cleanSrc, null);
    return null;
  }
}

const getBlogPost = cache(async (slug: string) => {
  const staticPost = getStaticPostBySlug(slug);
  if (staticPost) return staticPost;
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) return null;
  return fetchQuery(api.blog.getBySlug, { slug }).catch(() => null);
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post || !post.published) {
    return { title: "Post Not Found" };
  }

  const description = post.excerpt || post.title;
  const ogImage = resolveCoverImage(post) ?? "/og-image.png";
  const modifiedAt = ("updatedAt" in post ? post.updatedAt : undefined) ?? post.publishedAt;

  return {
    title: post.title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description,
      url: `/blog/${post.slug}`,
      siteName: PROFILE.name,
      locale: "en_US",
      type: "article",
      publishedTime: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
      modifiedTime: modifiedAt ? new Date(modifiedAt).toISOString() : undefined,
      tags: post.tags,
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      site: "@michaelh_rley",
      creator: "@michaelh_rley",
      images: [ogImage],
    },
  };
}

function formatDate(timestamp: number | undefined) {
  if (!timestamp) return "";
  return new Date(timestamp).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);

  if (!post || !post.published) {
    notFound();
  }

  const nextHeadingId = createHeadingIdFactory();
  const displayCoverImage = resolveCoverImage(post);

  return (
    <section className="flex flex-col py-10 sm:py-14 bg-[var(--arcade-bg)] arcade-pixel-grid">
      <JsonLd data={blogPostingSchema(post)} />
      <JsonLd
        data={breadcrumbSchema([
          ["Blog", "/blog"],
          [post.title, `/blog/${post.slug}`],
        ])}
      />
      <ContainerBoxedCenter
        propsInner={{
          className:
            "flex flex-col items-stretch justify-start gap-6 grow w-full max-w-[54rem] mx-auto",
        }}
      >
        <div>
          <Link
            href="/blog"
            className="arcade-btn border-[var(--arcade-border)] bg-[var(--arcade-surface)] px-3 py-1.5 text-[11px] text-foreground hover:border-[var(--arcade-amber)] hover:text-[var(--arcade-amber)]"
          >
            ← Back to Blog
          </Link>
        </div>

        {"video" in post && post.video ? (
          <video
            src={post.video}
            poster={displayCoverImage}
            width={1280}
            height={720}
            controls
            playsInline
            preload="metadata"
            className="aspect-video w-full border-2 border-[var(--arcade-border)] bg-black shadow-[6px_6px_0_var(--arcade-shadow)]"
          />
        ) : (
          displayCoverImage && (
            <div className="aspect-video relative overflow-hidden border-2 border-[var(--arcade-border)] bg-[#080711] shadow-[6px_6px_0_var(--arcade-shadow)]">
              <img
                src={displayCoverImage}
                alt={post.title}
                width={1200}
                height={630}
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            </div>
          )
        )}

        <div className="arcade-card p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2 font-pixel text-[11px] uppercase tracking-wider text-[var(--arcade-amber)]">
            <span>{formatDate(post.publishedAt)}</span>
            {post.readingTime && (
              <>
                <span aria-hidden="true">·</span>
                <span>{post.readingTime} min read</span>
              </>
            )}
          </div>
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold leading-snug text-foreground">
            {post.title}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">{post.excerpt}</p>

          <div className="flex flex-wrap gap-2 pt-1">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/blog?tag=${encodeURIComponent(tag)}`}
                className="border border-[var(--arcade-border)] bg-[var(--arcade-surface-2)] px-2.5 py-1 font-mono text-xs text-foreground no-underline hover:border-[var(--arcade-amber)] hover:text-[var(--arcade-amber)] hover:no-underline transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        </div>

        <article className="arcade-card p-6 sm:p-10 prose dark:prose-invert arcade-prose min-w-0 max-w-none [overflow-wrap:anywhere]">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              img: ({ node: _node, src, alt, width, height, ...props }) => {
                const postDims =
                  "imageDimensions" in post && typeof src === "string"
                    ? post.imageDimensions?.[src]
                    : undefined;
                const localDims =
                  !postDims && typeof src === "string" ? readLocalImageDimensions(src) : null;
                return (
                  <img
                    {...props}
                    src={src}
                    alt={alt ?? ""}
                    width={postDims?.width ?? localDims?.width ?? width}
                    height={postDims?.height ?? localDims?.height ?? height}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto border-2 border-[var(--arcade-border)] shadow-[4px_4px_0_var(--arcade-shadow)]"
                  />
                );
              },
              h2: ({ node: _node, children, ...props }) => (
                <h2 id={nextHeadingId(children)} className="scroll-mt-36" {...props}>
                  {children}
                </h2>
              ),
              h3: ({ node: _node, children, ...props }) => (
                <h3 id={nextHeadingId(children)} className="scroll-mt-36" {...props}>
                  {children}
                </h3>
              ),
              h4: ({ node: _node, children, ...props }) => (
                <h4 id={nextHeadingId(children)} className="scroll-mt-36" {...props}>
                  {children}
                </h4>
              ),
              pre: ({ node: _node, children, className, ...props }) => (
                <pre
                  tabIndex={0}
                  className={`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${className ?? ""}`}
                  {...props}
                >
                  {children}
                </pre>
              ),
              table: ({ node: _node, children, className, ...props }) => (
                <div
                  role="group"
                  aria-label="Scrollable table"
                  tabIndex={0}
                  className="max-w-full overflow-x-auto my-6 border-2 border-[var(--arcade-border)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--arcade-amber)]"
                >
                  <table
                    className={`my-0 min-w-144 [overflow-wrap:normal] ${className ?? ""}`}
                    {...props}
                  >
                    {children}
                  </table>
                </div>
              ),
            }}
          >
            {post.content}
          </ReactMarkdown>
        </article>

        {!String(post._id).startsWith("static:") && (
          <div className="border-t-2 border-[var(--arcade-border)] pt-8 mt-4">
            <CommentSection
              itemType="blog"
              itemId={post._id as import("@/convex/_generated/dataModel").Id<"blogPosts">}
            />
          </div>
        )}
      </ContainerBoxedCenter>
    </section>
  );
}
