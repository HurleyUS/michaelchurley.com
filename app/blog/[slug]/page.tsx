import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ContainerBoxedCenter } from "@/components/layout/containers";
import CommentSection from "@/components/comments/comment-section";
import { getStaticPostBySlug } from "@/lib/static-posts";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { blogPostingSchema, breadcrumbSchema } from "@/lib/structured-data";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post =
    getStaticPostBySlug(slug) ?? (await fetchQuery(api.blog.getBySlug, { slug }).catch(() => null));

  if (!post || !post.published) {
    return { title: "Post Not Found" };
  }

  const description = post.excerpt || post.title;
  const ogImage = post.coverImage || "/og-image.png";

  return {
    title: post.title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description,
      url: `/blog/${post.slug}`,
      siteName: "Michael C. Hurley",
      locale: "en_US",
      type: "article",
      publishedTime: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [ogImage],
      site: "@michaelh_rley",
      creator: "@michaelh_rley",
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
  const post =
    getStaticPostBySlug(slug) ?? (await fetchQuery(api.blog.getBySlug, { slug }).catch(() => null));

  if (!post || !post.published) {
    notFound();
  }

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
            poster={post.coverImage}
            controls
            playsInline
            preload="metadata"
            className="w-full rounded-lg bg-black"
          />
        ) : (
          post.coverImage && (
            <div className="aspect-video relative rounded-lg overflow-hidden">
              <img
                src={post.coverImage}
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
                className="px-3 py-1 bg-muted rounded-full text-sm hover:bg-muted/80 transition-colors"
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
              table: ({ node: _node, ...props }) => (
                <div className="my-6 max-w-full overflow-x-auto">
                  <table {...props} className="my-0 min-w-lg" />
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
