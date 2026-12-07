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
    <section className="flex flex-col py-4xl bg-gradient-to-b from-Base to-Crust">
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
            "flex flex-col items-stretch justify-start gap-lg grow w-full max-w-[56rem] mx-auto",
        }}
      >
        {/* Back link */}
        <Link
          href="/blog"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
        >
          ← Back to Blog
        </Link>

        {"video" in post && post.video ? (
          <video
            src={post.video}
            poster={displayCoverImage}
            controls
            playsInline
            preload="metadata"
            className="w-full rounded-lg bg-black"
          />
        ) : (
          displayCoverImage && (
            <div className="aspect-video relative rounded-lg overflow-hidden">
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

        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{formatDate(post.publishedAt)}</span>
            {post.readingTime && (
              <>
                <span>•</span>
                <span>{post.readingTime} min read</span>
              </>
            )}
          </div>
          <h1 className="text-3xl font-black">{post.title}</h1>
          <p className="text-lg text-muted-foreground">{post.excerpt}</p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/blog?tag=${encodeURIComponent(tag)}`}
                className="px-3 py-1 bg-Surface0 text-foreground rounded-full text-sm hover:bg-Surface0/80 hover:text-foreground transition-colors"
              >
                {tag}
              </Link>
            ))}
          </div>
        </div>

        {/* Content */}
        <article className="prose dark:prose-invert min-w-0 max-w-none [overflow-wrap:anywhere]">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              img: ({ node: _node, src, alt, width, height, ...props }) => {
                const dims =
                  "imageDimensions" in post && typeof src === "string"
                    ? post.imageDimensions?.[src]
                    : undefined;
                return (
                  <img
                    {...props}
                    src={src}
                    alt={alt ?? ""}
                    width={dims?.width ?? width}
                    height={dims?.height ?? height}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto rounded-lg"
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
              pre: ({ node: _node, className, ...props }) => (
                <pre
                  tabIndex={0}
                  className={`${className ?? ""} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground`.trim()}
                  {...props}
                />
              ),
              table: ({ node: _node, ...props }) => (
                <div
                  role="group"
                  aria-label="Scrollable table"
                  tabIndex={0}
                  className="my-6 max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <table {...props} className="my-0 min-w-144 [overflow-wrap:normal]" />
                </div>
              ),
            }}
          >
            {post.content}
          </ReactMarkdown>
        </article>

        {!String(post._id).startsWith("static:") && (
          <div className="border-t pt-8 mt-8">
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
