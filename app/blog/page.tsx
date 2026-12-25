import { fetchQuery } from "convex/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { TagFilter } from "@/components/blog/tag-filter";
import { ContainerBoxedCenter } from "@/components/layout/containers";
import { api } from "@/convex/_generated/api";
import { getStaticPosts, getStaticTags, versionedCoverUrl } from "@/lib/static-posts";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Field notes, build logs, and production guides from Michael C. Hurley on technical SEO, AEO/GEO, Rust desktop apps, Next.js, and AI agents.",
  alternates: { canonical: "/blog" },
};

function formatDate(timestamp: number | undefined) {
  if (!timestamp) return "";
  return new Date(timestamp).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

type BlogListItem = {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage?: string;
  coverVersion?: string;
  tags: string[];
  featured: boolean;
  publishedAt?: number;
  readingTime?: number;
};

async function loadRemoteBlogData(selectedTag?: string): Promise<{
  remotePosts: BlogListItem[];
  remoteAllForCounts: { slug: string; tags: string[] }[];
}> {
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
    return { remotePosts: [], remoteAllForCounts: [] };
  }
  try {
    const [posts, allRemote] = await Promise.all([
      fetchQuery(api.blog.list, {
        onlyPublished: true,
        tag: selectedTag || undefined,
      }),
      selectedTag ? fetchQuery(api.blog.list, { onlyPublished: true }) : Promise.resolve(null),
    ]);
    const remotePosts: BlogListItem[] = (posts ?? []).map((p) => ({
      _id: String(p._id),
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      coverImage: p.coverImage,
      tags: p.tags,
      featured: p.featured,
      publishedAt: p.publishedAt,
      readingTime: p.readingTime,
    }));
    const remoteAllForCounts = (allRemote ?? posts ?? []).map((p) => ({
      slug: p.slug,
      tags: p.tags,
    }));
    return { remotePosts, remoteAllForCounts };
  } catch {
    return { remotePosts: [], remoteAllForCounts: [] };
  }
}

function buildTagsWithCounts(posts: { slug: string; tags: string[] }[]) {
  const tagCounts = new Map<string, number>();
  const countedSlugs = new Set<string>();
  for (const post of posts) {
    if (countedSlugs.has(post.slug)) continue;
    countedSlugs.add(post.slug);
    for (const tag of post.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }
  const tags = Array.from(new Set([...getStaticTags(), ...tagCounts.keys()])).sort();
  return tags.map((tag) => ({ tag, count: tagCounts.get(tag) ?? 0 }));
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag: selectedTag } = await searchParams;

  const allStaticPosts = getStaticPosts();
  const staticPosts = selectedTag
    ? allStaticPosts.filter((p) => p.tags.includes(selectedTag))
    : allStaticPosts;
  const { remotePosts, remoteAllForCounts } = await loadRemoteBlogData(selectedTag);
  const seen = new Set(allStaticPosts.map((p) => p.slug));
  const blogPosts = [...staticPosts, ...remotePosts.filter((p) => !seen.has(p.slug))].sort(
    (a, b) => (b.publishedAt ?? 0) - (a.publishedAt ?? 0),
  );
  const tagsWithCounts = buildTagsWithCounts([...allStaticPosts, ...remoteAllForCounts]);

  return (
    <section className="flex flex-col py-4xl bg-gradient-to-b from-Base to-Crust">
      <ContainerBoxedCenter
        propsInner={{
          className: "flex flex-col items-stretch justify-start gap-lg grow w-full",
        }}
      >
        <div className="text-center">
          <h1 className="text-2xl font-black">Blog</h1>
          <p className="text-lg text-muted-foreground">
            Build logs, field notes, and shipped code from Western North Carolina
          </p>
        </div>

        {tagsWithCounts.length > 0 && <TagFilter tags={tagsWithCounts} selectedTag={selectedTag} />}

        {blogPosts.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {selectedTag ? (
              <p>No posts found with tag &quot;{selectedTag}&quot;.</p>
            ) : (
              <p>No blog posts yet. Check back soon!</p>
            )}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {blogPosts.map((post, index) => (
              <Link
                key={post._id}
                href={`/blog/${post.slug}`}
                className="group rounded-lg border bg-card text-card-foreground hover:text-card-foreground overflow-hidden hover:shadow-lg transition-shadow"
              >
                {post.coverImage && (
                  <div className="aspect-video relative overflow-hidden">
                    <img
                      src={versionedCoverUrl(post.coverImage, post.coverVersion)}
                      alt=""
                      width={1200}
                      height={630}
                      loading={index < 3 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : undefined}
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{formatDate(post.publishedAt)}</span>
                    {post.readingTime && (
                      <>
                        <span>•</span>
                        <span>{post.readingTime} min read</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-card-foreground group-hover:underline dark:group-hover:text-cyan transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>
                  <div className="flex flex-wrap gap-1">
                    {post.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-0.5 bg-Surface0 text-foreground rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  {post.featured && (
                    <span className="inline-block text-xs px-2 py-0.5 bg-primary text-primary-foreground rounded">
                      Featured
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </ContainerBoxedCenter>
    </section>
  );
}
