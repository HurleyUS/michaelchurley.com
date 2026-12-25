import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { type NextFetchEvent, type NextRequest, NextResponse } from "next/server";
import { markdownPath } from "@/lib/markdown-path";

// ONLY protect the /manage routes — everything else is public
const isPrivateRoute = createRouteMatcher(["/manage(.*)"]);

// Pages with a Markdown twin (everything except APIs, auth, admin, and files with an extension).
const NO_MARKDOWN = /^\/(api|trpc|manage|sign-in|sign-up|mcp|md|_next|\.well-known)(\/|$)/;

/** SHA-256 digests of retired blog slugs that permanently redirect (HTTP 301) to /blog. */
export const RETIRED_BLOG_SLUG_SHA256 = new Set([
  "33c49f3a6f4c5be7f03f38430fe7311028d0907bbe5eb6f0960cb573e720c217",
  "55505b4801568fa068f964e274551128ad76ba369687f1820a36891e4d4bb322",
  "00c7f80533830576b782e50ed7acc8024fbcf0f9d4695469e9e5095118e8fb3c",
  "7aa8a7510a289a4f5cf234acce0acadf23d072414ba2d7bc67f84e59df129ef2",
  "dab38c94dd38ab8f609d169e4cfd37c51e59089f62bfdcd3ffeab70defa43148",
  "a78fb33bda6abbbc6c251430224e87a5d829d4151c6490de4963da10674d9a77",
  "f814fbd8c5f31b07003aac4e2df889b3174b28a1210417eab38753d946633c9c",
  "73ec716c77ef710036bd309df7779f7b789559089c262f354d31fcd2a3a25ac5",
  "86b5797cd83eaf4b9b951f8f343040e9e2738fe48ee1a0c7848bf381bc66f07a",
]);

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function isRetiredBlogPath(pathname: string): Promise<boolean> {
  const match = /^\/blog\/([^/]+?)(?:\.md)?\/?$/.exec(pathname);
  if (!match?.[1]) return false;
  const slug = match[1].toLowerCase();
  return RETIRED_BLOG_SLUG_SHA256.has(await sha256Hex(slug));
}

function hasMarkdownTwin(pathname: string) {
  return !NO_MARKDOWN.test(pathname) && !/\.[a-z0-9]+$/i.test(pathname);
}

/** Wants Markdown: "/blog/foo.md", or "Accept: text/markdown" on a page URL. */
function markdownTarget(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.endsWith(".md") && !pathname.startsWith("/md/")) {
    return `/md${pathname.slice(0, -3).replace(/^\/index$/, "")}`;
  }
  const accept = request.headers.get("accept") ?? "";
  if (request.method === "GET" && /text\/markdown/i.test(accept) && hasMarkdownTwin(pathname)) {
    return `/md${pathname.replace(/\/+$/, "")}`;
  }
  return null;
}

const clerk = clerkMiddleware(async (auth, request) => {
  if (isPrivateRoute(request)) {
    await auth.protect();
  }
});

export default async function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/blog/") && (await isRetiredBlogPath(pathname))) {
    return NextResponse.redirect(new URL("/blog", request.url), 301);
  }
  const target = markdownTarget(request);
  if (target) {
    const url = request.nextUrl.clone();
    url.pathname = target;
    const response = NextResponse.rewrite(url);
    response.headers.set("Vary", "Accept");
    return response;
  }
  const response = (await clerk(request, event)) ?? NextResponse.next();
  if (hasMarkdownTwin(pathname)) {
    response.headers.set(
      "Link",
      `<${markdownPath(pathname)}>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain", </agents.md>; rel="help"; type="text/markdown"`,
    );
    response.headers.append("Vary", "Accept");
  }
  return response;
}

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|mp4|webm|avif)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
