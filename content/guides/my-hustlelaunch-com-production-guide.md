---
title: "My.HustleLaunch Guide: Convex Workpool, Stripe & MCP"
slug: "my-hustlelaunch-com-production-guide"
excerpt: "Production guide from my.hustlelaunch.com: Convex Workpool leases, quota reservations, Stripe reconciliation, company MCP keys, and WordPress signing."
publishedAt: "2026-12-15T06:00:00Z"
coverImage: "/blog/my-hustlelaunch-com-production-guide/cover.png"
tags: ["guide", "my.hustlelaunch.com", "workpool", "nextjs", "convex", "stripe", "clerk", "mcp", "wordpress", "security", "architecture"]
featured: true
published: true
---

## Who

I wrote this guide for engineers shipping multi-tenant AI content workspaces on Next.js 16, Convex, Stripe, MCP, and WordPress integrations who need deterministic retry leases, quota accounting, and safe outbound publishing.

## What

This walkthrough documents the production architecture I built behind [My.HustleLaunch](https://my.hustlelaunch.com) (26 `bun:test` suites): Next.js 16 `proxy.ts` clean-URL rewrites, fenced `@convex-dev/workpool` job leases, artifact-first AI persistence, atomic monthly quota reservations, Stripe preview-key isolation, draft-only HTTP MCP and WebMCP tools, and DNS-pinned HMAC-signed WordPress delivery.

## Where

The workspace runs live at [my.hustlelaunch.com](https://my.hustlelaunch.com) on Vercel and Convex, with public checklists and publishing notes at [My.HustleLaunch Resources](https://my.hustlelaunch.com/resources).

## When

I built and iterated on My.HustleLaunch across 2026 and compiled this production architecture walkthrough in December 2026 straight from the test suites and live deployment boundaries.

## Why

AI publishing SaaS apps break in predictable places: duplicate provider billing on retried jobs, race conditions in metered quotas, live Stripe keys booting in previews, and SSRF gaps on customer webhook/WordPress targets. I wrote down every invariant I enforce in production.

## Overview and architecture map

This engineering guide documents the production architecture behind [My.HustleLaunch](https://my.hustlelaunch.com), a multi-tenant marketing workspace built on Next.js 16, React 19, Convex, `@convex-dev/workpool`, Clerk, Stripe, Svix, PostHog, Sentry, Serwist PWA, Model Context Protocol (MCP), browser WebMCP, and a companion WordPress receiver plugin (325 commits in its private production repository). Every architectural pattern below comes from verified source modules, failure-mode fixes, and automated regression suites.

Requests move across five distinct boundaries: Next.js 16 `proxy.ts` enforces Clerk sessions, URL rewriting, cross-account redirects, and crawl headers; `convex/lib/auth.ts` validates document and file-storage ownership across 36 Convex tables; `@convex-dev/workpool` drives multi-stage campaign generation with fenced leases and transactional quota reservations; Next.js billing handlers reconcile Stripe subscriptions into Convex with same-origin CSRF guards and constant-time bridge checks; and dual agent/publishing layers connect company-scoped MCP clients, browser WebMCP tools, and signed WordPress webhooks without trusting client state.

### What you will learn

- How to pair Next.js 16 `proxy.ts` URL rewrites and cross-account redirects with cross-table Convex `_storage` access checks.
- How to orchestrate multi-stage AI generation using `@convex-dev/workpool`, fenced `runVersion:attempt` leases, and artifact-first persistence so retries never double-bill upstream model providers.
- How to reserve and settle monthly post, image, and video allowances inside one atomic Convex transaction using idempotent reservation keys.
- How to harden Stripe checkout, portal return sync, and webhook reconciliation with preview key isolation, streaming body caps, deterministic idempotency keys, and retry classification.
- How to expose draft-only HTTP MCP and browser WebMCP tools backed by hashed company keys, live plan gates, and `expectedUpdatedAt` optimistic locking.
- How to publish outbound content to customer WordPress sites using DNS-pinned SSRF protection, HMAC-SHA256 request signing, and InnoDB transactional delivery ledgers.
- How to validate mobile layouts at 375x667 in local headless Chrome over Bun's native WebSocket without external browser automation frameworks.

### Table of contents

1. [Chapter 1: Edge routing, preview isolation, and storage guards](#chapter-1-edge-routing-preview-isolation-and-storage-guards)
2. [Chapter 2: Durable AI generation with Convex Workpool](#chapter-2-durable-ai-generation-with-convex-workpool)
3. [Chapter 3: Transactional quota reservations and settlement](#chapter-3-transactional-quota-reservations-and-settlement)
4. [Chapter 4: Hardening Stripe checkout, portal sync, and webhooks](#chapter-4-hardening-stripe-checkout-portal-sync-and-webhooks)
5. [Chapter 5: Company-scoped HTTP MCP and browser WebMCP](#chapter-5-company-scoped-http-mcp-and-browser-webmcp)
6. [Chapter 6: Signed WordPress publishing with SSRF pinning](#chapter-6-signed-wordpress-publishing-with-ssrf-pinning)
7. [Chapter 7: Local mobile verification and release discipline](#chapter-7-local-mobile-verification-and-release-discipline)
8. [Production readiness checklist](#production-readiness-checklist)
9. [Reference links](#reference-links)

## Chapter 1: Edge routing, preview isolation, and storage guards

Multi-tenant workspaces often rely on user-scoped URLs and signed file-storage links. Without disciplined edge routing and server-side ownership checks, three subtle leaks appear: authenticated users probing another user's URL segment, preview deployments getting indexed by search engines, and signed storage URLs serving another workspace's uploaded or generated media.

### Separating edge rewrites, redirects, and header policy

In `proxy.ts` and `lib/proxy-policy.ts`, My.HustleLaunch keeps request classification deterministic across 36 Convex tables spanning workspaces, campaigns, generation jobs, billing, publishing deliveries, and client portal records:

| Boundary | Module | Concrete defense |
| --- | --- | --- |
| Public and API routing | `lib/proxy-policy.ts` | Keeps billing APIs and `/api/mcp` on JSON 401/signature checks |
| Cross-account URL guard | `proxy.ts` | Redirects mismatched `/user_*` probes to workspace root `/` |
| Clean workspace URLs | `proxy.ts` | Rewrites `/me/...` to `/[userId]/...` with `NextResponse.rewrite` |
| Crawl and cache policy | `proxyResponseHeaders` | Sets `X-Robots-Tag: noindex, nofollow` on previews and private paths |
| Billing cache guard | `proxyResponseHeaders` | Forces `Cache-Control: private, no-store` on `/api/billing/*` |
| Object and file ACLs | `convex/lib/auth.ts` | Verifies owner, parent company, and cross-table `_storage` refs |

Keeping `/api/billing/checkout`, `/api/billing/confirm`, `/api/billing/portal`, `/api/billing/webhook`, and `/api/mcp` in `PUBLIC_ROUTE_PATTERNS` is deliberate: instead of letting browser middleware redirect an API client or Stripe webhook to `/sign-in`, each handler verifies Clerk authentication, bearer keys, or cryptographic signatures directly and returns clean JSON HTTP 401 or 400 responses.

Inside `proxy.ts`, authenticated browser requests pass through two path transformations before reaching App Router segments:

```ts
const authResult = await auth.protect();

// Redirect cross-account user-prefix probes to workspace root "/"
const explicitUser = /^\/(user_[^/]+)(?:\/|$)/i.exec(pathname);
if (
  explicitUser &&
  authResult.userId &&
  explicitUser[1] !== authResult.userId
) {
  return applyHeaders(
    NextResponse.redirect(new URL("/", resolveAppOrigin(request))),
    pathname,
    hostname,
  );
}

// Rewrite clean /me/... URLs to /[userId]/... without exposing IDs
if (url.pathname.startsWith("/me/") || url.pathname === "/me") {
  url.pathname = url.pathname.replace(/^\/me/, `/${authResult.userId}`);
  return applyHeaders(NextResponse.rewrite(url), pathname, hostname);
}
```

Every response leaving `proxy.ts` passes through `proxyResponseHeaders()`, which stamps `X-Robots-Tag: noindex, nofollow` whenever the request hits a preview environment, a non-canonical production host, a transactional path, or any non-indexable authenticated route. Meanwhile, `isAllowedAppOrigin()` rejects non-HTTPS and loopback origins in production so redirect URLs cannot be poisoned by spoofed `Host` headers.

### Enforcing parent-company and file-storage ownership in Convex

Middleware never acts as the sole authorization boundary. Inside `convex/lib/auth.ts`, `requireOwned()` loads the target record, verifies `record.owner === userId`, and—whenever `companyId` is present—loads the parent `companies` document to verify `company.owner === userId` as well. That stops orphaned or cross-company references from slipping through mutations.

File downloads require an even broader check because Convex `_storage` IDs do not carry an owner column of their own. `requireStorageAccess()` runs seven indexed lookups across four tables—six in `Promise.all` (`storedFiles` by storage, `media` by storage and thumbnail, and `posts` by primary image, video, and video thumbnail) plus `clientDocuments` by storage—and rejects the request if any referencing record belongs to a different identity or, by default (`allowUnclaimed = false`), if no record claims the file.

## Chapter 2: Durable AI generation with Convex Workpool

Browser-driven streaming workflows break the moment a user refreshes the tab, switches mobile apps, or hits a transient upstream timeout during a multi-post campaign run. My.HustleLaunch replaces fragile browser orchestration with a server-side job machine built on `@convex-dev/workpool`, `convex/generationJobs.ts`, and `convex/generationWorker.ts`.

### Bounded parallelism and fenced lease tokens

`convex/lib/generationPool.ts` configures a dedicated Workpool component with `maxParallelism: 3`, `retryActionsByDefault: true`, and `defaultRetryBehavior: { maxAttempts: 3, initialBackoffMs: 5_000, base: 3 }`. Campaign generation fans out through explicit stages (`strategy` -> `outline` -> individual `post` drafts -> per-post `image` items) persisted in `generationJobs`, `generationItems`, and `generationArtifacts`.

To stop a delayed retry or timed-out worker from corrupting newer state after a manual retry, every queued item tracks both a monotonically increasing `runVersion` and an attempt counter. Enqueueing increments `runVersion`, and `internal.generationJobs.claim` issues a composite `leaseToken` (`"${runVersion}:${attempt}"`) with a 300-second `leaseExpiresAt` window:

```ts
export const claim = internalMutation({
  args: { itemId: v.id("generationItems"), runVersion: v.number() },
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.itemId);
    if (
      !item ||
      item.runVersion !== args.runVersion ||
      item.status === "completed" ||
      item.status === "needs_attention"
    ) {
      return null;
    }
    const attempt = item.attempt + 1;
    const leaseToken = `${args.runVersion}:${attempt}`;
    await ctx.db.patch(item._id, {
      status: "running",
      attempt,
      leaseToken,
      leaseExpiresAt: Date.now() + 300_000,
      updatedAt: Date.now(),
    });
    return { item: { ...item, attempt, leaseToken } };
  },
});
```

Every completion mutation (`finishStrategy`, `finishOutline`, `finishPost`, `finishImage`) passes through a shared `claimed()` guard that requires `item.status === "running"` and `item.leaseToken === leaseToken`, plus live owner checks on both `campaign` and `company`. Stale workers become harmless no-ops.

### Artifact-first persistence prevents double billing

The most expensive bug in AI job workers is re-calling an LLM or image provider after a parser bug or transient database write error. `convex/generationWorker.ts` solves this by storing the raw HTTP response envelope in Convex `_storage` via `saveResponse()` -> `internal.generationJobs.saveArtifact` **before** parsing JSON or patching posts.

On retry, `process` checks `internal.generationJobs.latestResponse` first:

- **Text stages (`strategy`, `outline`, `post`):** If the previous artifact returned HTTP 200 with zero recorded error, the worker fetches the stored raw payload and skips the upstream OpenRouter call completely.
- **Image stages (`image`):** If a prior run already persisted the image under provider `"stored-image"` without error, the worker reuses that exact `storageId` and calls `finishImage` without re-invoking Fal.ai.
- **Privacy and timeout discipline:** Outbound OpenRouter requests pass `provider: { data_collection: "deny", zdr: true }` and an explicit `AbortSignal.timeout(120_000)`, while `saveArtifact` deletes newly uploaded blobs automatically if the parent job was removed mid-flight.

## Chapter 3: Transactional quota reservations and settlement

Checking a monthly counter before launching an external AI call and incrementing it afterward creates a classic time-of-check to time-of-use (TOCTOU) race: ten parallel clicks pass the check simultaneously and burn ten times the monthly allowance. Conversely, incrementing the counter upfront without rollback unfairly charges users when an upstream provider crashes.

### Atomic reservation plus single-settlement rollback

My.HustleLaunch defines four company capability tiers in `lib/company-plans.ts`—`Free`, `Starter`, `Agency`, and `Agency 50x PLUS`—each specifying monthly quotas for `posts`, `images`, and `videos` alongside server-enforced feature flags (`publishing`, `frontier`, and `agents`).

Inside `convex/lib/companyAccess.ts`, `reserveUsage()` and `settleUsage()` treat allowance consumption like a lightweight two-phase ledger using two indexed tables: `companyUsage` (`by_company_period_resource`) and `usageReservations` (`by_company_key`). Because Convex mutations execute serially with ACID transactions, checking limits, incrementing `companyUsage.used`, and inserting or updating the `usageReservations` row happen atomically:

```ts
export async function reserveUsage(
  ctx: MutationCtx,
  companyId: Id<"companies">,
  resource: MeteredResource,
  key: string,
) {
  const plan = await companyPlan(ctx, companyId);
  const existing = await ctx.db
    .query("usageReservations")
    .withIndex("by_company_key", (q) =>
      q.eq("companyId", companyId).eq("key", key),
    )
    .unique();
  if (existing && existing.resource !== resource) {
    throw new ConvexError("Key belongs to another generation.");
  }
  if (existing && existing.status !== "released") {
    return { reservationId: existing._id, plan };
  }
  // Check COMPANY_PLANS[plan][resource], increment companyUsage,
  // and record status: "reserved" in one Convex mutation.
}
```

Four invariants make this pattern hold under retries and parallel workers:

1. **Stable operation keys:** `generationJobs.claim` passes `campaign-${item.kind}:${item._id}` as the reservation key. Retrying an existing item returns the already-reserved `reservationId` without charging a second unit.
2. **Cross-resource collision guard:** Reusing an operation key across a different resource type throws immediately instead of masking a bug.
3. **One-time terminal settlement:** `settleUsage(ctx, reservationId, success)` exits early unless `reservation.status === "reserved"`. On success, it flips the status to `"completed"` and keeps the single charge; on terminal failure, it decrements `companyUsage.used` (clamped at zero) and flips the status to `"released"`.
4. **Server-side feature gates:** `requireCompanyFeature(ctx, companyId, feature)` enforces `publishing`, `frontier`, and `agents` inside Convex queries and mutations regardless of what the UI renders.

## Chapter 4: Hardening Stripe checkout, portal sync, and webhooks

Subscription billing fails most often at the seams between environments, duplicate browser tabs, customer portal edits, and delayed webhooks. My.HustleLaunch concentrates billing invariants in four modules: `lib/stripe.ts`, `lib/http-guards.ts`, `app/api/billing/_lib/handlers.ts`, and `convex/lib/secret.ts` (invoked by `convex/billing.ts`).

### Preview isolation, strict price validation, and request guards

Before any Stripe SDK call runs, `billingProvider()` in `lib/stripe.ts` checks `isPreviewEnvironment(env)`. In Vercel preview deployments, it refuses to initialize unless `STRIPE_SECRET_KEY` starts with `sk_test_` or `rk_test_` (`/^(sk|rk)_test_/`), ensuring preview branches can never touch live customers or live subscriptions.

When resolving a plan to a Stripe Price, `resolveCompanyPlanFromPrice()` refuses loose ID matching. It validates active status, exact currency and billing-amount parity against the code-defined plan catalog, monthly `interval_count === 1` licensed `per_unit` recurring shape, and rejects ambiguous duplicate environment-variable mappings or conflicts between configured price IDs and Stripe `lookup_key` values.

Every browser-initiated billing POST (`/api/billing/checkout`, `/api/billing/confirm`, `/api/billing/portal`) passes through `requireSameOriginJson()` in `lib/http-guards.ts`, verifying `Content-Type: application/json`, `Sec-Fetch-Site: same-origin`, and exact `Origin` equality against `resolveAppOrigin()`. On `/api/billing/webhook`, `handleBillingWebhook()` passes `WEBHOOK_MAX_BYTES = 512 * 1024` (defined in `app/api/billing/_lib/handlers.ts`) into `readLimitedText()` in `lib/http-guards.ts`, which streams chunks and cancels the reader immediately if an oversized payload arrives—preventing memory exhaustion before signature verification.

### Idempotent checkout locks and webhook retry classification

Double-clicking an upgrade button or switching plans mid-checkout can easily create orphaned subscriptions. `handleBillingCheckout()` avoids duplicate charges through five coordinated steps:

1. **Discover existing subscriptions first:** Before writing a Convex checkout lock, it scans the customer's existing Stripe subscriptions in parallel, selects the highest-priority company-owned subscription (`active > trialing > past_due > ...`), and routes active changes into a Stripe Billing Portal `subscription_update_confirm` flow (gracefully falling back to the standard portal if Stripe rejects `flow_data` with HTTP 400).
2. **Reuse or expire stale open sessions safely:** If an open Checkout session matches the requested plan and still has more than 120 seconds before expiry, it returns that URL. Otherwise, it expires stale open sessions—and if `sessions.expire()` fails with HTTP 400 because the customer just finished paying in another tab, `expireSessionOrDetectCompletion()` retrieves the session, confirms payment, syncs Convex, and returns the `?synced=1` billing URL in JSON.
3. **Deterministic SHA-256 idempotency keys:** `checkoutIdempotencyKey()` hashes the pending Convex lock key, deterministic `expires_at` timestamp (clamped strictly inside Stripe's 30-minute to 24-hour window), sorted consumed session IDs, and prior session ID into a `company-checkout-v2:` Stripe idempotency key.
4. **Mode parity and constant-time Convex bridge auth:** `handleBillingWebhook()` verifies signatures via `stripe.webhooks.constructEventAsync()`, rejects events whose `event.livemode` disagrees with whether the configured secret key is a test key, and reconciles into `convex/billing.ts`, where `requireServerSecret()` in `convex/lib/secret.ts` verifies the shared server bridge secret using a constant-time XOR loop (`timingSafeStringEqual()`).
5. **Distinguish permanent ignores from transient failures:** Returning HTTP 500 for a deleted company causes Stripe to retry for 72 hours and disable the endpoint. `handleBillingWebhook()` returns HTTP 200 (`{ received: true, ignored: true }`) for permanently unrecoverable cases (deleted company or Stripe `resource_missing` / 404), and reserves HTTP 500 strictly for transient reconciliation failures that should retry.

```ts
function timingSafeStringEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const codeA = i < a.length ? a.charCodeAt(i) : 0;
    const codeB = i < b.length ? b.charCodeAt(i) : 0;
    diff |= codeA ^ codeB;
  }
  return diff === 0;
}
```

## Chapter 5: Company-scoped HTTP MCP and browser WebMCP

Exposing a SaaS workspace to AI agents introduces two distinct threat models: external CLI/IDE agents authenticating over HTTP without a browser cookie, and in-browser agents acting inside an authenticated session. My.HustleLaunch separates those two transports cleanly while enforcing one shared rule across both: agents can read context and edit drafts, never overwrite concurrent human edits, and never auto-publish.

### External HTTP MCP with hashed company bearer keys

External agents talk JSON-RPC 2.0 to `app/api/mcp/route.ts` (`POST` only; `GET` returns HTTP 405 with `Allow: POST`). Rather than accepting a user-wide API key that could touch every client company in an agency account, `convex/agents.ts` issues company-scoped keys stored strictly as 64-character lowercase SHA-256 digests (`agentKeys.tokenHash` indexed via `by_hash`):

- **Bounded lifecycle:** Each company is capped at 10 active keys (`revokedAt === undefined` and `expiresAt > Date.now()`), keys expire automatically after 90 days, owners can revoke any key immediately, and every call re-checks `requireCompanyFeature(ctx, company._id, "agents")` so downgrading a company revokes agent access immediately.
- **Draft-only blast radius:** `app/api/mcp/route.ts` exposes exactly four tools (`company_context`, `list_drafts`, `create_draft`, and `update_draft`), marking every tool with `destructiveHint: false` and `openWorldHint: false`, and tagging read tools with `readOnlyHint: true`.
- **Optimistic concurrency protection:** `update_draft` inside `convex/agents.ts` rejects edits on non-draft posts and requires `input.expectedUpdatedAt === post.updatedAt`. If a human saved a revision in the editor a second earlier, the agent receives `"The draft changed. Read it again before editing."` and must re-read before retrying; successful edits bump `updatedAt` monotonically and clear `reviewedAt`.

### Browser WebMCP through an allowlisted Convex bridge

In-browser agents use a separate path: `lib/webmcp.ts` (mounted by `components/webmcp-provider.tsx`) registers workspace tools prefixed with `hustle_*` on `document.modelContext` using `AbortSignal` cleanup, `zod` input validation, `untrustedContentHint: true` annotations, and `operations.isCurrent()` session-freshness checks before and after reads.

Every tool invocation routes through `convex/agentBridge.ts`:

```ts
const queries = [
  "agentTools:list",
  "companies:get",
  "campaigns:get",
  "posts:get",
  "generationJobs:getByCampaign",
];
const mutations = [
  "companies:create",
  "companies:update",
  "campaigns:create",
  "campaigns:update",
  "posts:create",
  "agentTools:updateDraft",
  "generationJobs:start",
  "generationJobs:retry",
];
```

`agentBridge.execute` checks the explicit allowlist and a 110 KB parameter cap, runs `internal.agentBridge.authorize` (which resolves the Clerk user identity, normalizes the target document ID, verifies `row.owner === owner`, and calls `requireCompanyFeature(ctx, companyId, "agents")`), and then dispatches the allowlisted function. Like the HTTP MCP path, `convex/agentTools.ts:updateDraft` enforces `expectedUpdatedAt` optimistic locking and blocks publishing so human approval remains mandatory.

If you are designing machine-readable surfaces alongside agent tools, see how this site itself structures `/llms.txt`, `.md` twins, and Streamable HTTP MCP in [How this site is built for AI search and agents](https://www.michaelchurley.com/aeo).

## Chapter 6: Signed WordPress publishing with SSRF pinning

Allowing SaaS users to enter arbitrary WordPress site URLs for automated publishing turns your backend into an open server-side request forgery (SSRF) proxy if you only validate URL syntax. And even when outbound requests are safe, network retries between Convex and a customer's WordPress host can silently create duplicate blog posts unless the receiver enforces idempotency inside the database.

### DNS-pinned outbound HTTPS in Convex

`convex/publishingWorker.ts` decrypts the stored per-connection signing key (`decryptToken`), computes an HMAC-SHA256 signature over `POST\n/hustlelaunch/v1/publish\n${timestamp}\n${body}`, and sends the payload through `sendPublicJson()` in `lib/public-json.ts`. That helper closes four common SSRF bypasses at once:

1. **Strict URL policy:** Accepts only `https:`, rejects embedded `username`/`password`, rejects any non-443 port, and uses Node's `https.request` directly without following HTTP redirects.
2. **All-record DNS validation:** Calls `lookup(url.hostname, { all: true })` and fails if any returned IPv4 or IPv6 address fails `isPublicAddress()`.
3. **Socket-level DNS pinning:** Passes a custom `lookup` callback to `https.request` that returns the exact verified address already checked above, preventing time-of-check DNS rebinding attacks.
4. **Bounded timeouts and responses:** Enforces a 20-second socket timeout and destroys the response stream if the remote server sends more than 250,000 bytes.

### HMAC replay windows and InnoDB delivery ledgers in WordPress

On the receiving end, `wordpress/hustlelaunch-receiver/hustlelaunch-receiver.php` is a 92-line companion plugin with zero third-party dependencies. Its `hl_receiver_authorize()` permission callback checks that `X-HustleLaunch-Timestamp` is purely numeric within 300 seconds of server time, validates a 64-hex-character `X-HustleLaunch-Signature` using `hash_equals()`, and confirms the configured WordPress author still holds the `publish_posts` capability.

Inside `hl_receiver_publish()`, the plugin refuses to write unless `information_schema.TABLES` confirms all three tables (`hl_deliveries`, `wp_posts`, and `wp_postmeta`) run on `InnoDB`, then wraps creation in an explicit transaction with row-level locking:

```php
$digest = hash('sha256', wp_json_encode(
  array($body['title'], $body['content'], $body['mode'])
));
$wpdb->query('START TRANSACTION');
$inserted = $wpdb->query($wpdb->prepare(
  "INSERT IGNORE INTO $table (delivery_id,digest,created_at)
   VALUES (%s,%s,%s)",
  $body['deliveryId'], $digest, current_time('mysql', true)
));
$row = $wpdb->get_row($wpdb->prepare(
  "SELECT * FROM $table WHERE delivery_id = %s FOR UPDATE",
  $body['deliveryId']
));
if (!hash_equals($row->digest, $digest)) {
  $wpdb->query('ROLLBACK');
  return new WP_Error('hl_conflict', 'Content mismatch.', array(
    'status' => 409,
  ));
}
if ($row->post_id) {
  $wpdb->query('COMMIT');
  return array(
    'postId' => (int) $row->post_id,
    'url' => get_permalink($row->post_id),
    'status' => get_post_status($row->post_id),
  );
}
```

When a timeout triggers a retry from Convex, the plugin returns the exact saved WordPress `postId`, permalink, and status without creating a duplicate post. If a caller reuses the same `deliveryId` with altered title, body, or mode, `hash_equals($row->digest, $digest)` fails closed with HTTP 409. By contrast, for Buffer deliveries—where an upstream retry could duplicate a post—`convex/publishingWorker.ts` explicitly sets `retry: connection.type === "wordpress"` and polls `checkBuffer` for up to 24 hours instead of blindly resubmitting.

> **Technical SEO and publishing hygiene notes:** For auditing crawl directives, pre-JavaScript HTML, canonical tags, structured data, and publishing pipelines across Next.js and WordPress properties, I documented the end-to-end inspection process in my [Technical SEO Field Guide](https://hustle-revenue-path.michaelh-rley.chatgpt.site/field-guide).

## Chapter 7: Local mobile verification and release discipline

Production UI regressions rarely happen on a 27-inch desktop monitor; they happen at 375px width when a sticky bottom bar covers a primary upgrade CTA, a modal clips off-screen, or a nested form overflows horizontally. Because many teams avoid heavy Playwright cloud runners in CI, mobile regressions slip straight to production.

### Zero-dependency 375x667 headless-Chrome smoke testing

`scripts/smoke-mobile-layout.ts` implements a self-contained local layout smoke test (`bun run smoke:mobile`) with zero external browser-automation dependencies:

- **Real compiled Tailwind v4 CSS:** Compiles the application's actual stylesheet through `postcss` and `@tailwindcss/postcss`, renders presentational React views (`CompanyDetailView`, `CampaignDetailView`, `PostDetailView`, `PostsQueueView`, `ContentGeneratorDialogView`, `CompanyBillingView`, `PricingPageView`, and onboarding screens) via `renderToStaticMarkup`, and serves allowlisted font and brand assets from a local HTTP server.
- **Direct CDP over Bun WebSocket:** Launches local headless Chrome, drives Chrome DevTools Protocol directly over Bun's built-in `WebSocket`, and asserts real layout geometry at `375x667` against explicit constants: above-the-fold ceiling `FOLD_MAX_Y = 603` (accounting for the 64px mobile bottom navigation bar), minimum touch target `MIN_TOUCH_TARGET_PX = 44`, and horizontal overflow checks.
- **Safe artifact handling:** When invoked with `--screenshots-dir`, `assertAllowedScreenshotsPath()` blocks writing into repository source directories (`.git`, `node_modules`, `app`, `components`, `convex`, `lib`, `public`, `scripts`, `tests`, `docs`) or the repository root.

### Targeted regression suites across critical boundaries

Alongside the mobile layout runner, the codebase maintains 26 `bun:test` suites targeting the exact boundaries where multi-tenant SaaS apps break: `backend-security.test.ts`, `backend-mutations.test.ts`, `billing-routes.test.ts`, `billing-webhook-entitlements.test.ts`, `company-billing-security.test.ts`, `company-plans.test.ts`, `stripe-preview.test.ts`, `generation-jobs.test.ts`, `generation-output.test.ts`, `generation-stream.test.ts`, `media-fallback.test.ts`, `webmcp.test.ts`, and `wordpress-content.test.ts`. Each billing and security route accepts injected dependencies (`BillingHandlerDeps`, `WebhookHandlerDeps`), allowing fast deterministic tests without live Stripe keys or network calls.

For a complementary look at Clerk Billing, Svix webhooks, and reactive Convex egress bounds in another multi-tenant codebase, compare this architecture with the [GetAt.Me production engineering guide](https://www.michaelchurley.com/blog/getat-me-production-guide).

## Production readiness checklist

Run these twelve verification checks before shipping a multi-tenant Next.js 16, Convex, Stripe, and MCP workspace:

1. Confirm `proxy.ts` rewrites clean `/me/...` URLs internally, redirects mismatched `/user_*` probes to `/`, and stamps `X-Robots-Tag: noindex, nofollow` on preview and non-canonical hosts.
2. Verify every Convex `query` and `mutation` checks both document ownership and parent `company.owner`, and validate `_storage` downloads across every table that stores file references.
3. Fence background Workpool retries with `runVersion` and `leaseToken` checks on every completion mutation so superseded workers exit as no-ops.
4. Persist raw AI provider envelopes and generated image storage IDs before JSON parsing so retries reuse stored artifacts instead of double-billing upstream providers.
5. Reserve metered quotas atomically inside a single Convex mutation using stable operation keys and settle each reservation at most once on completion or terminal failure.
6. Fail closed when preview environments attempt to boot with a live Stripe key, and validate Stripe Price currency, active status, recurring shape, and lookup-key consistency before opening checkout.
7. Protect browser billing POST routes with same-origin `Content-Type`, `Sec-Fetch-Site`, and `Origin` checks, and cap raw webhook reads with a streaming byte limit before buffering.
8. Verify Stripe webhook `livemode` parity against the configured key, authenticate internal Convex billing bridges with constant-time secret comparison, and return HTTP 200 for permanently unrecoverable events.
9. Hash external MCP bearer keys with SHA-256, cap active keys per company with automatic expiration, re-check plan entitlements on every call, and restrict agents to draft-only tools.
10. Require `expectedUpdatedAt` optimistic locking on both HTTP MCP and browser WebMCP draft edits so autonomous tools never clobber concurrent human revisions.
11. Pin verified public DNS records inside outbound HTTPS sockets to prevent SSRF rebinding, sign WordPress payloads with HMAC-SHA256 plus a 300-second replay window, and lock delivery receipts inside an InnoDB transaction.
12. Gate releases locally with unit suites covering billing, security, and generation state machines alongside a 375x667 headless-Chrome mobile layout check enforcing 44px touch targets and zero horizontal overflow.

## Reference links

- **Live workspace:** The campaign, content, and publishing workflows run at [My.HustleLaunch](https://my.hustlelaunch.com).
- **Publishing documentation:** Public workspace checklists and publishing guides live at [My.HustleLaunch Resources](https://my.hustlelaunch.com/resources).
- **Technical SEO and AEO reference:** My separate [Technical SEO Field Guide](https://hustle-revenue-path.michaelh-rley.chatgpt.site/field-guide) covers crawl architecture, rendered HTML verification, structured data, and answer-engine discovery.

Which of these production boundaries—fenced AI job leases, atomic quota reservations, Stripe reconciliation, or signed WordPress delivery—has caused the nastiest edge case in your own stack?
