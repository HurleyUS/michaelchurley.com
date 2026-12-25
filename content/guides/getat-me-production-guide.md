---
title: "GetAt.Me Guide: Next.js 16, Convex & Clerk in Production"
slug: "getat-me-production-guide"
excerpt: "Production guide from HurleyUS/getat.me: Convex ownership, Clerk Billing, Svix webhooks, Convex egress fixes, Next.js 16 proxy.ts, and Bun production builds."
publishedAt: "2026-12-06T18:00:00Z"
coverImage: "/blog/getat-me-production-guide/cover.png"
tags: ["guide", "convex", "clerk", "getat.me", "nextjs", "clerk-billing", "webhooks", "svix", "security", "architecture", "bun"]
featured: true
published: true
repo: "HurleyUS/getat.me"
headSha: "91b1880"
---

## Who

I wrote this guide for engineers building multi-tenant SaaS on Next.js 16, Convex, and Clerk who want real production commits instead of toy starter demos.

## What

This walkthrough documents the production architecture I shipped in [HurleyUS/getat.me](https://github.com/HurleyUS/getat.me) (178 commits through `91b1880`): seventeen indexed Convex tables, `requireOwner()` server-side tenancy checks, reserved handle guards, Svix-verified Clerk Billing webhooks, reactive egress bounds, and Next.js 16 `proxy.ts`.

## Where

The public source lives at [HurleyUS/getat.me](https://github.com/HurleyUS/getat.me) and runs live in production at [GetAt.Me](https://getat.me) on Vercel and Convex.

## When

I built GetAt.Me across 2026 and compiled this architectural breakdown on December 6, 2026 straight from production commits, incident fixes, and `convex-test` regression suites.

## Why

Multi-tenant apps fail on the exact same seams: trusting caller-supplied account IDs, dynamic handle routes colliding with static paths, out-of-order billing webhooks, and unbounded reactive subscriptions. I documented every fix here so the patterns are repeatable.

## Overview and architecture map

This engineering guide distills the real production architecture I built behind [HurleyUS/getat.me](https://github.com/HurleyUS/getat.me), a public Next.js 16, Convex, and Clerk multi-tenant SaaS application live at [GetAt.Me](https://getat.me) (178 commits through `91b1880`). Rather than showing a toy starter, every pattern below comes straight from production commits, incident fixes, and regression tests in that repository.

At a high level, every request flows through five layers: Next.js 16 `proxy.ts` prepares Clerk session context on public and authenticated routes, App Router routes render handles and owner dashboards, `requireOwner()` verifies caller identity inside every protected Convex handler, seventeen indexed Convex tables store tenant data under a single `userId` key, and Svix-verified HTTP webhooks synchronize Clerk Billing snapshots back into Convex with scheduled expiration timers.

### What you will learn

- How to model a seventeen-table multi-tenant Convex schema with targeted composite indexes.
- How to enforce server-side ownership in Convex so caller-supplied account IDs can never authorize another tenant's data.
- How to prevent dynamic `app/[handle]/page.tsx` routes from colliding with static paths or late account webhooks.
- How to ingest Clerk Billing webhooks via Svix in Convex without hyphenated-header errors, out-of-order downgrades, or stale expiry timers.
- How to eliminate Convex reactive egress fan-out using conditional `"skip"` hooks, bounded `.take()` reads, denormalized counters, and paginated backfills.
- How to combine Next.js 16 `proxy.ts`, resilient dynamic sitemaps, owner-excluded visitor analytics, Bun production dependency discipline, and deterministic `convex-test` suites.

### Table of contents

1. [Chapter 1: Data model for a relationship-first handle](#chapter-1-data-model-for-a-relationship-first-handle)
2. [Chapter 2: Server-side ownership with requireOwner](#chapter-2-server-side-ownership-with-requireowner)
3. [Chapter 3: Safe handle claiming and reserved routes](#chapter-3-safe-handle-claiming-and-reserved-routes)
4. [Chapter 4: Clerk Billing and Svix webhooks in Convex](#chapter-4-clerk-billing-and-svix-webhooks-in-convex)
5. [Chapter 5: Stopping Convex egress fan-out](#chapter-5-stopping-convex-egress-fan-out)
6. [Chapter 6: Next.js 16 proxy, sitemaps, and visitor analytics](#chapter-6-nextjs-16-proxy-sitemaps-and-visitor-analytics)
7. [Chapter 7: Bun production builds and regression testing](#chapter-7-bun-production-builds-and-regression-testing)
8. [Production readiness checklist](#production-readiness-checklist)
9. [Reference links](#reference-links)

## Chapter 1: Data model for a relationship-first handle

Most link-in-bio applications store a flat list of links. GetAt.Me treats a public handle (`/{handle}`) as a tenant workspace holding links, sections, bookings, referrals, messages, threaded posts, likes, recommendations, verifications, notifications, billing snapshots, and analytics inside one Convex schema (`convex/schema.ts`).

### Co-locating seventeen tables under one tenant key

Every tenant-scoped table stores the Clerk subject ID in `userId` (or directional pair fields such as `senderUserId` / `receiverUserId` and `referrerUserId` / `referredUserId`) and pairs it with selective indexes so owner queries never scan unrelated accounts.

| Domain | Convex tables | Key indexes |
| --- | --- | --- |
| Identity and plans | `users`, `clerkBillingSnapshots`, `subscriptions` | `by_userId`, `by_handle`, `by_subscriptionPlan` |
| Profile links | `links`, `sections` | `by_userId` |
| Bookings | `bookingAvailability`, `appointments` | `by_userId`, `by_userId_date` |
| Social and threads | `posts`, `likes`, `recommendations` | `by_parentId`, `by_repostOfId_userId`, `by_userId_postId` |
| Messaging and alerts | `messages`, `notificationSettings` | `by_conversationId`, `by_receiverUserId`, `by_senderUserId` |
| Referrals and trust | `referrals`, `commissions`, `paymentSettings`, `verifications` | `by_referrerUserId`, `by_referralId`, `by_userId_type` |
| Telemetry | `analytics` | `by_userId_eventType`, `by_userId_createdAt` |

### Why composite indexes matter before launch

Notice three composite indexes in `convex/schema.ts` that prevent full-partition scans as accounts grow:

- `appointments.by_userId_date` (`["userId", "appointmentDate"]`) scopes calendar day lookups directly to one owner and one date.
- `analytics.by_userId_createdAt` (`["userId", "createdAt"]`) lets a 30-day dashboard read only the recent time window via `.gte("createdAt", startTime)`.
- `likes.by_userId_postId` and `posts.by_repostOfId_userId` turn per-post viewer state checks into single `.first()` index probes instead of collecting entire engagement tables.

## Chapter 2: Server-side ownership with requireOwner

In Convex, every exported `query` and `mutation` is a public internet endpoint. Passing `userId` from a React client makes prototyping fast, but it creates an insecure direct object reference (IDOR) if the handler trusts that argument instead of the verified JWT subject.

### Never trust a caller-supplied account ID

In PR #43 (`ccd77b4`), GetAt.Me centralized tenant authorization in a ten-line helper (`lib/convex-auth.ts`) and rolled it out across fifteen Convex modules (`users`, `links`, `sections`, `analytics`, `booking`, `commissions`, `files`, `messages`, `notifications`, `payments`, `posts`, `recommendations`, `referrals`, `subscriptions`, and `verifications`).

The snippet below shows the exact guard pattern from `lib/convex-auth.ts`:

```ts
import type {
  ActionCtx,
  MutationCtx,
  QueryCtx,
} from "../convex/_generated/server";

/** A caller-supplied account ID is never evidence of ownership. */
export async function requireOwner(
  ctx: QueryCtx | MutationCtx | ActionCtx,
  userId?: string,
) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Please sign in");
  if (userId !== undefined && userId !== identity.subject) {
    throw new Error("You can only access your own account");
  }
  return identity.subject;
}
```

### Separating public mutations from internal writes

Two rules keep the Convex API boundary airtight:

1. **Derive the actor from `requireOwner(ctx, args.userId)` on every owner mutation or private query.** Even when a legacy client still sends `args.userId`, passing it into `requireOwner()` forces an exact match against `identity.subject` before any read or write. Mutations that target a record by ID (`linkId`, `sectionId`, `postId`) must also load that document and verify `doc.userId === ownerId` before patching or deleting.
2. **Isolate privileged writes in `internalMutation` and `internalAction`.** Webhook handlers (`internal.users.createUser`, `internal.subscriptions.applyClerkSnapshot`), scheduled expiration jobs (`internal.subscriptions.expireClerkPlan`), and maintenance backfills (`internal.posts.recomputePostCounts`) are never exposed to browser clients.

## Chapter 3: Safe handle claiming and reserved routes

A multi-tenant app with root-level profile routes (`app/[handle]/page.tsx`) faces three failure modes during onboarding: users claiming static route names, duplicate submissions racing against themselves, and asynchronous identity webhooks overwriting a profile that the user just created.

### Shared reserved-handle validation enforced on the server

GetAt.Me defines a single module (`lib/handles.ts`) holding twenty-five `RESERVED_HANDLES` (`account`, `admin`, `advertising`, `api`, `about`, `blog`, `contact`, `dashboard`, `faq`, `features`, `help`, `login`, `onboarding`, `pricing`, `privacy`, `register`, `sentry-example-page`, `settings`, `sign-in`, `sign-up`, `support`, `terms`, `thanks`, `upgraded`, and `upload`) plus a pure `getHandleError()` validator.

Here is the core validation helper from `lib/handles.ts`:

```ts
export const RESERVED_HANDLES = new Set([
  "account", "admin", "advertising", "api", "about",
  "blog", "contact", "dashboard", "faq", "features",
  "help", "login", "onboarding", "pricing", "privacy",
  "register", "sentry-example-page", "settings", "sign-in",
  "sign-up", "support", "terms", "thanks", "upgraded", "upload",
]);

export function getHandleError(handle: string): string | null {
  if (handle.length < 3 || handle.length > 32) {
    return "Handle must be between 3 and 32 characters";
  }
  if (!/^[a-z0-9_-]+$/.test(handle)) {
    return "Use lowercase letters, numbers, underscores, or hyphens";
  }
  if (RESERVED_HANDLES.has(handle)) {
    return "This handle is reserved and cannot be used.";
  }
  return null;
}
```

Client-side feedback in `app/onboarding/page.tsx` is only a UX convenience. The actual security invariant runs inside `convex/users.ts`'s `setHandle` mutation, which authenticates the caller, normalizes whitespace and casing (`trim().toLowerCase()`), re-runs `getHandleError()`, and verifies uniqueness against the `by_handle` index.

### Debounced checks and late-webhook resilience

In `app/onboarding/page.tsx`, handle availability checks wait 300ms via `useDebounce` and pass `"skip"` to `useQuery(api.users.getUserByHandle, ...)` whenever `getHandleError(debouncedHandle)` returns a validation error. That prevents invalid keystrokes from creating unnecessary Convex subscriptions.

Two additional invariants verified in `tests/onboarding.test.ts` prevent real customer lockouts:

- **Idempotent claiming:** Submitting the same normalized handle twice for the same authenticated owner returns the existing user document ID instead of failing with a false "handle taken" error.
- **Late `user.created` webhooks:** If a user completes onboarding before Clerk's `user.created` webhook arrives (or if Clerk retries delivery), `internal.users.createUser` checks `by_userId` first and preserves the already-claimed handle rather than overwriting it with `undefined`.

## Chapter 4: Clerk Billing and Svix webhooks in Convex

Billing state drift is one of the highest-impact failure modes in SaaS apps. GetAt.Me uses Clerk Billing alongside a historical Stripe `subscriptions` table, reconciling verified webhook snapshots into `users.subscriptionPlan` inside Convex (`convex/http.ts`, `convex/clerk.ts`, `lib/clerk-billing.ts`, and `convex/subscriptions.ts`).

### Verifying raw payloads and avoiding hyphenated action args

Clerk delivers webhooks signed with Svix headers (`svix-id`, `svix-timestamp`, `svix-signature`). Always pass the exact raw body string (`await request.text()`) into `wh.verify()`; parsing and re-serializing JSON breaks HMAC verification.

Commit `94625d9` fixed a subtle Convex validator pitfall: Convex rejects object field names containing hyphens inside `internalAction` argument validators. The fix passes identifier-safe keys (`{ id, timestamp, signature }`) across the `httpAction` -> `internalAction` boundary, fails closed when headers or `process.env.CLERK_CONVEX_WEBHOOK_SECRET` are missing, and reconstructs the Svix header object right before verification.

```ts
// convex/http.ts -> validate required headers before calling action
const id = request.headers.get("svix-id");
const timestamp = request.headers.get("svix-timestamp");
const signature = request.headers.get("svix-signature");
if (!id || !timestamp || !signature) {
  return new Response("Missing signature headers", { status: 400 });
}

const payload = await request.text();
const event = await ctx.runAction(internal.clerk.fulfill, {
  payload,
  headers: { id, timestamp, signature },
});
```

Inside `convex/clerk.ts`, `fulfill` checks that `CLERK_CONVEX_WEBHOOK_SECRET` is configured, passes `{ "svix-id": headers.id, "svix-timestamp": headers.timestamp, "svix-signature": headers.signature }` to `wh.verify(args.payload, ...)`, parses billing events with `parseClerkSubscription()`, and routes `user.created`, `user.updated`, and `user.deleted` mutations in `convex/http.ts`.

### Strict parsing, monotonic updates, and legacy reconciliation

`lib/clerk-billing.ts` parses only verified personal-payer Clerk subscription events (`subscription.created`, `subscription.updated`, `subscription.active`, and `subscription.pastDue`) using a `zod` schema, ignoring organization payers (`organization_id` present) and validating each item's status, `plan_id`, and `period_end`.

Inside `convex/subscriptions.ts`, four safeguards keep entitlements deterministic:

1. **Monotonic snapshot guard:** `applyClerkSnapshot` checks `if (previous && previous.updatedAt >= args.updatedAt) return null`. Out-of-order or replayed webhooks can never roll back newer billing state.
2. **Clerk plus legacy reconciliation:** `reconcileClerkPlan` merges the latest `clerkBillingSnapshots` items with historical rows from `subscriptions` (bounded to `.take(100)`), failing visibly if a customer hits the 100-row cap or has an active legacy record with an unmapped `priceId`. `planFromId()` maps both current plan IDs and historical legacy plan IDs configured from environment/plan mappings (such as `<plan-id>` constants) so existing subscribers never lose access during catalog updates.
3. **Highest active tier across trials and cancellations:** `highestClerkPlan(items, now)` ranks Free, Premium, Pro, and ProMax. Active trials grant full access; canceled items retain access until `periodEnd <= now`, ensuring paid periods are honored cleanly.
4. **Scheduled expiry with stale-job guard:** Whenever reconciled items have future `periodEnd` timestamps, `reconcileClerkPlan` schedules `ctx.scheduler.runAt(Math.min(...ends), internal.subscriptions.expireClerkPlan, { userId, updatedAt: snapshot.updatedAt })`. When `expireClerkPlan` fires later, it checks `if (snapshot?.updatedAt === args.updatedAt)` before reconciling. If the customer renewed or upgraded in the meantime, `updatedAt` has advanced and the stale timer exits as a safe no-op.

### Client JWT claims versus Convex reads and slug drift

On the client, Clerk's `has()` reads signed session JWT claims immediately after checkout, whereas Convex's `users.subscriptionPlan` updates asynchronously once the Svix webhook finishes. Treating `app/upgraded/page.tsx` and `FeatureGate` as eventually consistent—showing a clear confirmation state when `has()` confirms a plan and a calm "review your subscription" state otherwise—prevents false error flashes.

GetAt.Me also retains a narrow, explicitly allowlisted fallback for an early Clerk slug typo (`"permium"` alongside `"premium"` in `.config/plans.ts` and `app/upgraded/page.tsx`) rather than performing loose substring matching. Keep historical compatibility aliases explicit and finite so they never bypass plan gates.

## Chapter 5: Stopping Convex egress fan-out

Convex reactive queries push updates automatically whenever any document touched by a query changes. That model feels effortless until an accidental global subscription turns every single page load into a multiplier on database bandwidth.

### Anatomy of a reactive egress blow-up

Commit `91b1880` resolved a real production Convex egress incident caused by two compounding bugs:

1. **Missing `"skip"` on conditional `useQuery` hooks:** In `components/views/posts/list-all.tsx`, `PostsList` called both `useQuery(api.posts.getPosts, ...)` and `useQuery(api.posts.getAllPosts, ...)` unconditionally. Every visitor opening an individual creator's profile silently subscribed to the global feed.
2. **Unbounded `.collect()` plus N+1 count fan-out:** Inside `convex/posts.ts`, `getAllPosts` collected every top-level post in the database and then launched three more `.collect()` queries per post (`likes`, `replies`, and `reposts`) solely to read `.length`. Every single like or reply invalidated every subscribed client and re-read all engagement rows.

### The three-part fix: skip, cap, and denormalize

First, gate every conditional subscription with Convex's `"skip"` sentinel in `components/views/posts/list-all.tsx`:

```tsx
const userPosts = useQuery(
  api.posts.getPosts,
  user?.id ? { userId: user.id } : "skip",
);

// Public global feed only: profile pages skip getAllPosts.
// Private or auth-sensitive reads must use ctx.auth.getUserIdentity().
const allPosts = useQuery(
  api.posts.getAllPosts,
  user ? "skip" : { currentUserId, limit: 20 },
);
```

Because `getAllPosts` serves a public timeline, `currentUserId` only toggles non-sensitive UI indicators (whether a heart icon starts filled); any private or owner-scoped query still derives the viewer from `ctx.auth.getUserIdentity()`.

Second, replace unbounded `.collect()` queries with indexed, clamped `.take(limit)` queries and store denormalized `likeCount`, `replyCount`, and `repostCount` fields directly on `posts` (`convex/schema.ts`), updating them atomically inside `toggleLike`, `createPost` (replies), `repost`, and `undoRepost`:

```ts
const limit = Math.min(Math.max(args.limit ?? 20, 1), 50);
const posts = await ctx.db
  .query("posts")
  .withIndex("by_parentId", (q) => q.eq("parentId", undefined))
  .order("desc")
  .take(limit);
```

Third, ship a paginated `internalMutation` (`recomputePostCounts`) processing 50 posts per cursor page so production counters can be backfilled safely without hitting transaction limits:

```ts
export const recomputePostCounts = internalMutation({
  args: { cursor: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const page = await ctx.db
      .query("posts")
      .paginate({ numItems: 50, cursor: args.cursor ?? null });
    for (const post of page.page) {
      // Recompute likes, replies, and reposts and patch post once.
    }
    return {
      continueCursor: page.continueCursor,
      isDone: page.isDone,
      processed: page.page.length,
    };
  },
});
```

## Chapter 6: Next.js 16 proxy, sitemaps, and visitor analytics

Public SaaS profile pages need clean crawlability, reliable Clerk session detection, and metrics owners can actually trust.

### Next.js 16 proxy.ts is session wiring, not an auth boundary

Commits `4bbc614` and `4fe7c4e` migrated `middleware.ts` to Next.js 16's `proxy.ts` convention using a catch-all matcher that excludes Next internals and static assets:

```ts
import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|svg)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

This ensures Clerk `auth()` can detect session state on public pages that mount auth-aware header or checkout components. Never treat `proxy.ts` as a standalone authorization boundary; every private Convex query, mutation, and API route still enforces `requireOwner()` or server-side session checks independently.

### Dynamic profile sitemaps and owner-excluded analytics

In `app/sitemap.ts` (`5718df3`), GetAt.Me combines its static marketing pages with live public profiles from `fetchQuery(api.users.getAllPublicHandles)` wrapped in a `try/catch` that degrades cleanly to static URLs if Convex is temporarily unreachable. Pair that with `X-Robots-Tag: index, follow` (`582c1a0`) on production hosts so Vercel preview/header overrides never silently de-index live profile pages.

For owner dashboards (`convex/analytics.ts`, `f590cfb`), two design choices keep telemetry honest:

- **Owner exclusion at capture time:** Public profile view and click trackers ignore events when the signed-in viewer is the profile owner, preventing creators from inflating their own dashboards while editing.
- **Bounded time-window aggregation:** `getAnalytics` requires `requireOwner(ctx, args.userId)` and queries only the requested lookback window via `by_userId_createdAt`, grouping `page_view`, `link_click`, `booking_request`, and `message` counts into sorted daily buckets.

> **Crawlability and AI search notes:** For hardening dynamic sitemaps, canonical headers, structured data, and answer-engine discovery beyond Convex and Clerk, I documented the full checklist in my [Technical SEO Field Guide](https://hustle-revenue-path.michaelh-rley.chatgpt.site/field-guide).

## Chapter 7: Bun production builds and regression testing

Shipping clean application code is only half the work; production installs and webhook regressions break quietly when CI differs from local laptops.

### Production dependency discipline under Bun

Blacksmith and Vercel prebuilt workflows install with `bun install --production --frozen-lockfile`. Commits `1f0f59c` (PR #44) and `a8e1dad` (PR #45) caught a classic failure mode: `next build` needs `@tailwindcss/postcss`, `postcss`, `@types/node`, and `@types/react` at build time, so keeping them in `devDependencies` breaks production builds when dev dependencies are omitted.

Three complementary hardening commits keep CI builds deterministic without leaking secrets:

- **Defer SDK clients until request time (`ed7b41b`):** Construct Resend and similar third-party clients lazily inside request handlers rather than at module import time so builds never crash when API keys are absent.
- **Explicit CI build fallbacks (`04698c3`, `64c4e7c`):** Keep build-time environment handling explicit for public configuration while ensuring runtime webhook and mutation paths fail closed if secrets are missing.
- **Gate typechecks locally (`next.config.ts`):** Run `tsgo --noEmit` locally before pushing and pass `NEXT_SKIP_BUILD_TYPECHECK=1` during prebuilt CI builds so deploy minutes stay predictable.

### Testing billing expiry and ownership with convex-test

PR #43 added three high-signal `bun:test` suites (`tests/billing.test.ts`, `tests/ownership.test.ts`, and `tests/onboarding.test.ts`) built on `convex-test` and real Svix signing. Instead of mocking away webhook verification or time, the tests sign real payloads with `new Webhook(testSecret).sign(...)` and advance virtual clocks with `setSystemTime()` to prove:

- Anonymous callers and authenticated impersonators are rejected across all link, section, dashboard, and handle mutations.
- Invalid Svix signatures are rejected with HTTP 400 and never mutate `clerkBillingSnapshots` or `users.subscriptionPlan`.
- Older `updated_at` events cannot overwrite newer entitlements, canceled plans stay active through `period_end`, and scheduled `expireClerkPlan` jobs downgrade expired accounts without cancelling renewed plans.

```ts
import { expect, setSystemTime, test } from "bun:test";
import { convexTest } from "convex-test";
import schema from "../convex/schema";

test("impersonating another tenant fails closed", async () => {
  setSystemTime(Date.UTC(2026, 8, 8));
  const t = convexTest(schema, modules);
  const attacker = t.withIdentity({ subject: "attacker" });
  await expect(
    attacker.mutation(api.users.setHandle, {
      handle: "studio_one",
      userId: "owner",
    }),
  ).rejects.toThrow("own account");
});
```

## Production readiness checklist

Run these twelve checks against any Next.js 16, Convex, and Clerk multi-tenant application before opening traffic:

1. Verify every private Convex `query`, `mutation`, and `action` derives caller identity via `ctx.auth.getUserIdentity()` and rejects mismatched `userId` arguments.
2. Confirm all webhook processors, billing reconcilers, scheduled expiry jobs, and backfill scripts are registered as `internalMutation` or `internalAction`, never public functions.
3. Enforce reserved handle lists and format regexes inside the Convex `setHandle` mutation, not only in client form validation.
4. Confirm `user.created` webhook handlers check existing profiles first so late or retried deliveries never clear a claimed handle.
5. Verify Svix webhooks read raw `request.text()`, fail closed on missing signature headers or webhook secrets, and remap hyphenated header keys to valid Convex action argument names.
6. Confirm subscription snapshot ingestion enforces a monotonic `updatedAt` guard so out-of-order webhooks cannot downgrade active plans.
7. Schedule period-end downgrade jobs via `ctx.scheduler.runAt` and verify `expireClerkPlan` checks `snapshot.updatedAt === args.updatedAt` before mutating access.
8. Audit every conditional `useQuery` hook to confirm inactive branches pass `"skip"` instead of empty strings or global feed subscriptions.
9. Cap every public list query with an indexed `.take(limit)` bound and denormalize hot engagement counts (`likeCount`, `replyCount`, `repostCount`) with a paginated backfill job.
10. Confirm `proxy.ts` matches public auth-aware pages cleanly while treating server-side ownership guards as the true security boundary.
11. Wrap dynamic sitemap queries in a fallback to static routes and confirm `X-Robots-Tag: index, follow` on production responses.
12. Test `bun install --production --frozen-lockfile` plus `next build` in CI and verify ownership, onboarding, and billing expiry under `bun:test` and `convex-test`.

## Reference links

- **Source repository:** All 178 commits, schema definitions, and `convex-test` suites live in [HurleyUS/getat.me on GitHub](https://github.com/HurleyUS/getat.me).
- **Live deployment:** The multi-tenant profile and relationship surfaces run at [GetAt.Me](https://getat.me).
- **Technical SEO and AEO reference:** My separate [Technical SEO Field Guide](https://hustle-revenue-path.michaelh-rley.chatgpt.site/field-guide) documents crawl architecture, structured data, and answer-engine visibility.

Which part of a multi-tenant Next.js and Convex stack has bitten your team hardest—enforcing server-side ownership in every mutation, keeping Clerk Billing webhooks monotonic, or taming reactive query egress?
