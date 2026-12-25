---
title: "Mission Control OS Guide: TanStack, Convex & Rust Agent"
slug: "mission-control-os-production-guide"
excerpt: "Production guide from mc.hustlelaunch.com: TanStack Start, Clerk org sessions, Convex multi-tenant ACLs, Rust crawl agents, and cron storm guards."
publishedAt: "2026-12-17T06:00:00Z"
coverImage: "/blog/mission-control-os-production-guide/cover.png"
tags: ["guide", "tanstack-start", "rust", "convex", "clerk", "mission-control-os", "mc.hustlelaunch.com", "stripe", "architecture", "security"]
featured: true
published: true
---

## Who

I wrote this guide for engineers operating multi-tenant agency SaaS platforms on TanStack Start, Convex, Clerk Organizations, and local Rust daemons who need concrete tenancy, auth, and background-job guardrails.

## What

This guide breaks down the production architecture I built for [Mission Control OS](https://mc.hustlelaunch.com) (125 commits, 46 ADRs, and 9 unit test suites): Clerk Organization vs client-portal isolation, pending-session OAuth fixes, SHA-256-authenticated Rust crawl agents (`mc-agent`), Convex cron-storm elimination, pure Web Crypto Stripe webhooks, and Nitro Build Output API promotion on Vercel.

## Where

Mission Control OS runs at [mc.hustlelaunch.com](https://mc.hustlelaunch.com) across a Bun workspace monorepo deployed on Vercel and Convex — separate from my standalone Go terminal portfolio TUI and my separate human-agent comms plane.

## When

I built Mission Control OS across 2026 and compiled this architectural breakdown on December 17, 2026 directly from production incidents, ADRs, and main-branch tests.

## Why

Multi-tenant agency tools run into sharp operational walls: client contacts colliding with agency Clerk seats, per-minute crons triggering Convex call storms, and monorepo TanStack Start builds missing root `.vercel/output`. I recorded the exact production fixes here.

## Overview and architecture map

This engineering guide documents the production architecture I built behind [Mission Control OS](https://mc.hustlelaunch.com), a multi-tenant operating system for local SEO and digital marketing agencies built on TanStack Start, TanStack Router, Vite 8, Nitro, React 19, Tailwind CSS v4, Convex (32 tables), Clerk Organizations, a Rust local crawl daemon and TUI (`mc-agent` and `mc-tui`), an Electron plus Effect desktop shell, and a Trigger.dev-compatible automation handoff worker (125 commits, 46 architecture decision records, and 9 unit test suites on its main branch). To disambiguate across sibling tools in the same portfolio, Mission Control OS (`mc.hustlelaunch.com`) is the TanStack Start, Convex, and Rust agency platform—separate from my standalone Go terminal portfolio TUI and separate human-agent comms plane.

Requests and background work cross six explicit boundaries: TanStack Start request middleware stamps security headers, short-circuits public uptime and alias paths, and conditionally registers Clerk sessions; Convex auth helpers isolate Clerk Organization agency workspaces from grant-based external client portals; a local Rust daemon executes rendered and Core Web Vitals crawls against a fail-closed, SHA-256-authenticated Convex HTTP queue; low-frequency crons and inline-first handoffs prevent scheduler storms; pure Web Crypto Stripe webhook handlers reconcile seat entitlements without pulling a Node SDK into V8 isolates; and a Vercel Build Output API promotion step keeps the Bun monorepo deployable on Blacksmith runners.

### What you will learn

- How to separate Clerk Organization agency staff from external client portal users using verified-email Convex grants and three-hop relational ownership checks.
- How to eliminate Clerk Google OAuth `choose-organization` redirect loops on TanStack Start using `treatPendingAsSignedOut: false`, conditional SSR middleware, and a static CI check.
- How to offload rendered SEO and Core Web Vitals crawls to a local Rust daemon authenticated by SHA-256 hashed per-agency tokens, O(1) idle queue polling, and bounded site structure graphs.
- How to stop Convex free-tier cron call storms by banning per-minute lease-expiry sweeps and pairing 15-minute presence-gated schedules with idempotent automation handoffs.
- How to verify multi-signature Stripe webhooks using pure Web Crypto in Convex, enforce active-only team seat caps, block SSRF and sandbox email spoofing, and neutralize CSV formula injection.
- How to deploy a Bun workspace TanStack Start monorepo to Vercel via Nitro Build Output API promotion, explicit `NITRO_PRESET=vercel` builds, and indexable production headers.
- How to share one versionless protocol catalog across web, Rust, and desktop surfaces while failing closed on dev-only API stubs and documenting honest multi-surface gaps.

### Table of contents

1. [Chapter 1: Multi-tenant agency and client portal isolation](#chapter-1-multi-tenant-agency-and-client-portal-isolation)
2. [Chapter 2: Clerk pending sessions and SSR guards on TanStack Start](#chapter-2-clerk-pending-sessions-and-ssr-guards-on-tanstack-start)
3. [Chapter 3: Local Rust SEO crawler and fail-closed agent auth](#chapter-3-local-rust-seo-crawler-and-fail-closed-agent-auth)
4. [Chapter 4: Stopping Convex cron call storms and durable handoffs](#chapter-4-stopping-convex-cron-call-storms-and-durable-handoffs)
5. [Chapter 5: Web Crypto Stripe webhooks, seat caps, and input hygiene](#chapter-5-web-crypto-stripe-webhooks-seat-caps-and-input-hygiene)
6. [Chapter 6: Monorepo TanStack Start deploys with Nitro and Blacksmith](#chapter-6-monorepo-tanstack-start-deploys-with-nitro-and-blacksmith)
7. [Chapter 7: Shared protocol contracts, test suites, and multi-surface scope](#chapter-7-shared-protocol-contracts-test-suites-and-multi-surface-scope)
8. [Production readiness checklist](#production-readiness-checklist)
9. [Reference links](#reference-links)

## Chapter 1: Multi-tenant agency and client portal isolation

Agency SaaS products break when teams force external client contacts into the same Clerk Organization as agency staff. Doing so muddies seat billing, leaks internal agency CRM records, and forces brittle role checks across every query. Mission Control OS splits tenancy into two explicit models across its 32 Convex tables: agency staff map one-to-one to a Clerk Organization, while external client portal users stay completely outside the organization and authorize strictly through Convex grants.

### Six enforcement boundaries across the stack

| Boundary | Module | Concrete defense |
| --- | --- | --- |
| Request middleware | `apps/web/src/start.ts` | Applies security headers and short-circuits health routes before Clerk |
| Agency and portal ACLs | `apps/web/convex/lib/auth.ts` | Normalizes Clerk org claims and requires verified email for portal grants |
| Indexed tenant queries | `apps/web/convex/lib/tenant.ts` | Scopes tasks and CRM workspaces by agency indexes without full scans |
| Agent HTTP ingestion | `apps/web/convex/http.ts` | Resolves agency scope from SHA-256 per-agency tokens with constant-time checks |
| Billing and SSRF | `apps/web/convex/lib/stripeWebhook.ts` and `security.ts` | Verifies Web Crypto HMAC signatures, blocks private IPs, and validates senders |
| Monorepo deploy | `scripts/vercel-promote-boa.mjs` | Promotes Nitro Vercel output to repo root and writes security headers |

Inside `apps/web/convex/lib/auth.ts`, `orgClaims()` normalizes both flat Clerk JWT template claims (`org_id`, `org_role`, `org_name`) and nested JWT v2 organization claims (`o.id`, `o.rol`). Every staff handler calls `requireAgencyOrg()`, `requireAgency()`, or `requireAgencyAdmin()` (or `requireActionAgencyOrg()` / `requireActionAgencyAdmin()` inside Convex actions).

```ts
export function orgClaims(identity: Record<string, unknown>) {
  const nested = identity.o as
    | { id?: unknown; rol?: unknown }
    | undefined;
  const nonEmpty = (v: unknown): string | undefined =>
    typeof v === "string" && v.trim() ? v.trim() : undefined;
  const orgId =
    nonEmpty(identity.org_id) ??
    nonEmpty(identity.orgId) ??
    nonEmpty(nested?.id);
  const orgRole =
    nonEmpty(identity.org_role) ??
    nonEmpty(identity.orgRole) ??
    nonEmpty(nested?.rol);
  const orgName =
    nonEmpty(identity.org_name) ?? nonEmpty(identity.orgName);
  return { orgId, orgRole, orgName };
}
```

When a newly created Clerk Organization opens `/app`, `apps/web/convex/agencies.ts:ensureMine` provisions four records inside a single ACID Convex mutation: the `agencies` row indexed by `by_clerkOrg`, an `isSelf: true` Self Client so the agency can dogfood audits and delivery on its own brand, an Agency CRM workspace (`kind: "agency"`), and a Client CRM workspace (`kind: "client"`).

### Verified-email portal grants and three-hop ownership checks

External client users authenticate with Clerk but never join the agency's Clerk Organization. Instead, an agency admin invokes `apps/web/convex/portal.ts:invite`, which idempotently inserts rows in `portalGrants` and `portalAllowlist`. When a client signs in, `getActivePortalGrants()` in `apps/web/convex/lib/auth.ts` matches grants bound to `identity.subject` via `by_clerkUser`, and only falls back to matching unbound grants via `by_email` when `extractVerifiedIdentityEmail()` confirms `emailVerified === true` (or `"true"`). That prevents an unverified sign-up from hijacking a pending client invite by typing someone else's address.

Deeper entities inherit tenancy relationally rather than trusting client-supplied IDs. In `apps/web/convex/crawl.ts` and `apps/web/convex/jobs.ts`, `assertSiteInAgency()` and `agencyIdForSite()` traverse three lookups—`site -> location -> client`—and verify `client.agencyId === agency._id`. Likewise, `apps/web/convex/lib/tenant.ts` separates read-only `findCrmWorkspace()` (safe for queries) from mutating `ensureCrmWorkspace()`, while `collectAgencyTasks()` unions indexed `by_client` and `by_workspace` buckets in parallel via `Promise.all` instead of scanning the `tasks` table.

## Chapter 2: Clerk pending sessions and SSR guards on TanStack Start

Moving an agency cockpit onto TanStack Start with Clerk Organizations surfaced two sharp production failures that rarely appear in single-tenant demos: Google OAuth redirecting into an endless sign-in loop when organization membership is required, and server-side rendering crashing with HTTP 500 when an environment configures only the client publishable key.

### Keeping pending organization tasks signed in across Clerk and Convex

When a Clerk instance requires an active organization, a new Google OAuth user lands back on the application with a pending `choose-organization` session task rather than an active session. Clerk's default `useAuth()` option sets `treatPendingAsSignedOut: true`, which makes `isSignedIn` evaluate to `false` and strands freshly authenticated users on a dead Sign-In screen while depriving `ConvexProviderWithClerk` of a JWT.

Mission Control OS centralizes the fix in `apps/web/src/lib/clerk-auth.ts`, `apps/web/src/routes/__root.tsx`, `apps/web/src/lib/auth-guards.tsx`, and `apps/web/src/routes/select-agency.tsx`:

```ts
import { useAuth } from "@clerk/tanstack-react-start";

export const PENDING_SESSION_AUTH = {
  treatPendingAsSignedOut: false,
} as const;

export function useMcAuth() {
  return useAuth(PENDING_SESSION_AUTH);
}

export function useAuthForConvex() {
  return useAuth(PENDING_SESSION_AUTH);
}
```

Four complementary invariants lock this flow end to end:

1. **Mapped session task URL:** `apps/web/src/routes/__root.tsx` configures `<ClerkProvider taskUrls={{ "choose-organization": "/select-agency" }}>` and passes `useAuth={useAuthForConvex}` into `<ConvexProviderWithClerk>`.
2. **No empty publishable-key override:** `__root.tsx` omits `publishableKey` from `clerkProps` when `VITE_CLERK_PUBLISHABLE_KEY` is absent rather than passing `publishableKey=""`, which would wipe SSR middleware state and turn sign-in buttons into silent no-ops.
3. **Bounded org activation with cookie refresh:** `apps/web/src/routes/select-agency.tsx` wraps `createOrganization` and `setActive` in a `withTimeout` guard so hanging SDK promises surface an actionable error instead of freezing the Continue button, then triggers a full navigation via `window.location.assign(...)` (routing new organizations to `/onboarding`, plan-intent flows to `/app/settings`, and returning users to `/app`) so TanStack Start reloads with fresh SSR session cookies.
4. **Static CI regression check:** `scripts/check-auth-pending-pattern.mjs` (`bun run check:auth-pending`) statically verifies that `clerk-auth.ts`, `auth-guards.tsx`, `select-agency.tsx`, `__root.tsx`, `start.ts`, and `docs/auth-start-clerk.md` retain every piece of this contract on every CI run.

### Ordered TanStack Start request middleware

In `apps/web/src/start.ts`, request middleware executes in a strict three-stage pipeline: `securityHeadersMiddleware` wraps both normal responses and thrown special `Response` redirects (such as Clerk 307 handshakes) with strict security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `Permissions-Policy`, `X-Content-Type-Options`); `publicShortCircuitMiddleware` answers `GET`/`HEAD` requests to `/api/health` and `/pricing` before Clerk runs so uptime probes avoid handshake latency and `Set-Cookie` cache busting; and `clerkMiddleware()` is appended only when `hasClerkSecretKey()` detects `CLERK_SECRET_KEY`, keeping public marketing SSR routes returning HTTP 200 even in minimal environments.

## Chapter 3: Local Rust SEO crawler and fail-closed agent auth

Running headless Chromium crawls across dozens of client websites from cloud serverless functions burns compute budgets fast and triggers aggressive bot blocks from shared datacenter IP ranges. Mission Control OS moves crawling out of the cloud and onto the operator's workstation via `apps/agent`, a Rust 2021 binary (`mc-agent`) built on `tokio`, `reqwest` with `rustls-tls`, `clap`, and `directories`, paired with `apps/desktop/effect-program.mjs` for Electron daemon supervision.

### Per-agency SHA-256 tokens and fail-closed Convex HTTP routes

For operator workstations, `apps/web/convex/agent.ts:issueToken` restricts token issuance to organization admins (`requireAgencyAdmin`), generates a 256-bit cryptographic refresh token via `generateAgentRefreshToken()` (`crypto.getRandomValues` inside `apps/web/convex/lib/security.ts`), revokes prior tokens for that user and agency, and stores strictly the lowercase hex `sha256Hex(refreshToken)` digest in `agentTokens` (indexed by `by_refreshHash`). Querying `agent.listMine` returns device labels and IDs without ever exposing `refreshHash`.

On agent HTTP requests inside `apps/web/convex/http.ts`, `authenticateAgentRequest()` hashes per-agency bearer tokens via `sha256Hex()`, resolves the owning agency server-side via `internal.agent.verifyTokenInternal`, rejects agency-scope mismatches with HTTP 403, and fails closed (HTTP 401 or 503 when unconfigured) on missing or invalid credentials, relying on constant-time UTF-8 byte comparison (`timingSafeEqual()` in `apps/web/convex/lib/security.ts`) with no early length-return timing leak:

```ts
export function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ba = enc.encode(a);
  const bb = enc.encode(b);
  const len = Math.max(ba.length, bb.length);
  let diff = ba.length ^ bb.length;
  for (let i = 0; i < len; i++) {
    diff |= (ba[i] ?? 0) ^ (bb[i] ?? 0);
  }
  return diff === 0;
}
```

### Bounded crawl execution, O(1) idle polling, and local cleanup

When a staff user queues a crawl (`apps/web/convex/crawl.ts:queueRun`), the Rust daemon polls `/agent/jobs`, claims a queued run via `/agent/jobs/claim`, executes BFS crawling in `apps/agent/src/crawl.rs`, bulk-streams findings to `/agent/findings`, and closes the run via `/agent/complete`. Five concrete design choices keep both the daemon and Convex predictable under real agency workloads:

- **O(1) idle queue check:** `apps/web/convex/jobs.ts:listQueuedInternal` checks `.withIndex("by_status_startedAt", (q) => q.eq("status", "queued")).first()` before touching `clients`, `locations`, or `sites`. When nothing is queued, agent polls cost a single indexed read.
- **Chunked ingestion and regression reopening:** `mc-agent` batches findings (`MAX_FINDINGS_BATCH = 200` over HTTP, sliced into `<= 50`-item chunks inside `streamFindingsBatchInternal`). Each finding computes a deterministic fingerprint `${type}|${url}|${message}` (capped at 400 characters) against `openIssues` (`by_site_fingerprint`); if an issue previously marked `done` or `wont_fix` reappears on a later crawl, Convex automatically flips it back to `open`.
- **Sitebulb-class heuristics plus local Playwright CWV:** `apps/agent/src/crawl.rs` supports `rendered`, `http_only`, and `cwv` modes, parses `robots.txt` (with explicit override support), flags broken links, duplicate titles, off-origin canonicals (`canonical_off_origin`), `noindex`, missing JSON-LD, un-dimensioned images (CLS risk), and render-blocking `<head>` scripts, and samples Playwright Core Web Vitals on the origin plus up to four shallow pages.
- **Dual-side graph caps and artifact cleanup:** `apps/agent/src/crawl.rs` truncates site structure graphs to at most 200 shallow nodes (dropping orphan edges first) and 500 internal edges, while `apps/web/convex/jobs.ts:completeInternal` enforces those exact caps server-side by throwing if `structure.nodes` exceeds 200 or `structure.edges` exceeds 500—preventing oversized crawls from exceeding Convex document limits or spiking reactive dashboard egress. Once results stream out, `cleanup_artifacts()` deletes local run artifacts from the user's application data directory.
- **Effect-supervised desktop lifecycle:** `apps/desktop/effect-program.mjs` models daemon bootstrap (`pair -> install -> retryHealth -> heartbeat`), status polling, restarts, and token unpairing as composable Effect programs with bounded health retries (2 retries, 400ms delay).

> **Technical SEO and crawl diagnostics notes:** For a structured inspection methodology covering pre-JavaScript vs rendered HTML, `robots.txt` directives, canonical tags, structured data, and Core Web Vitals signals like the ones `mc-agent` audits above, I keep the full checklist in my [Technical SEO Field Guide](https://hustle-revenue-path.michaelh-rley.chatgpt.site/field-guide).

## Chapter 4: Stopping Convex cron call storms and durable handoffs

Background schedulers look harmless in local development and turn lethal in production once hundreds of rows or tight polling intervals compound. Mission Control OS hit a classic Convex free-tier call storm caused by a 1-minute `jobs:expireLeases` cron—and simultaneously learned an operational lesson about schema rollouts during emergency fixes.

### Replacing per-minute sweeps with presence-gated schedules

When the team pushed the emergency commit removing the 1-minute lease-expiry cron, pre-existing production CRM rows carried legacy lead fields that failed strict validation and blocked the deploy from landing. The recovery resolved both issues together: banning per-minute lease crons permanently (shifting lease and stale-run handling into `claim` and `complete` paths), widening optional fields on the schema, and pairing relaxed schema-level rollout validation with explicit `v.*` argument validators on Convex functions while legacy rows are normalized.

Today, `apps/web/convex/crons.ts` registers only two low-frequency intervals:

```ts
const crons = cronJobs();

// Heartbeat log every hour — proves scheduler plane is alive
crons.interval(
  "system heartbeat",
  { hours: 1 },
  internal.cronsHandlers.heartbeat,
  {},
);

// Queue due crawl schedules when agent is online
crons.interval(
  "crawl schedules tick",
  { minutes: 15 },
  internal.schedules.tickDue,
  {},
);
```

Inside `apps/web/convex/schedules.ts:tickDue`, the 15-minute sweep stays bounded by querying `crawlSchedules` through the `by_enabled_next` index with `q.eq("enabled", true).lte("nextRunAt", now).take(50)` and only enqueueing a `crawlRuns` row when the agency's `agentPresence` table shows a heartbeat within the last 10 minutes. Offline workstations never accumulate runaway crawl backlogs overnight.

### Inline-first automations with idempotent Trigger handoffs

Agency CRM and operational automations (`apps/web/convex/automations.ts`) follow an inline-first execution model: fast actions finish synchronously inside the control plane, while long delays or transient external failures write a durable row into `automationHandoffs` (`apps/web/convex/handoffs.ts`) keyed by `by_idempotency`.

A standalone worker (`packages/trigger-worker/src/dev-runner.mjs`) polls `/trigger/handoffs`, claims queued jobs via `/trigger/handoffs/claim`, validates each payload with `zod`, resumes delayed steps, and reports `done` or `failed` to `/trigger/handoffs/complete`. Two small guardrails prevent the worker itself from becoming another call storm: a `polling` lock skips overlapping interval ticks when a batch runs slow, and every outbound `fetch` uses an `AbortController` bounded by `MC_TRIGGER_FETCH_MS` (default 20 seconds) so stalled sockets cannot hang the worker loop forever.

## Chapter 5: Web Crypto Stripe webhooks, seat caps, and input hygiene

Importing the full Node Stripe SDK into Convex V8 HTTP actions adds bundle weight and runtime constraints that are unnecessary when your billing plane only needs Checkout creation, Billing Portal redirection, subscription cancellation, and signed webhook verification. Mission Control OS implements its webhook verifier and billing guardrails directly on standard Web Crypto APIs.

### Zero-SDK signature verification, idempotency, and active-only seat caps

Inside `apps/web/convex/http.ts`, `POST /stripe/webhook` fails closed with HTTP 503 if `STRIPE_WEBHOOK_SECRET` is unconfigured, reads the raw request body before JSON parsing, and passes it to `verifyStripeSignature()` in `apps/web/convex/lib/stripeWebhook.ts`:

```ts
export async function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string,
  toleranceSec = 300,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!signatureHeader) {
    return { ok: false, error: "missing Stripe-Signature" };
  }
  // Parse timestamp `t` and every `v1` signature for rotation,
  // reject |now - t| > toleranceSec, then verify via Web Crypto:
  const expected = await hmacSha256Hex(
    webhookSecret,
    `${t}.${rawBody}`,
  );
  if (!v1List.some((sig) => timingSafeEqual(expected, sig))) {
    return { ok: false, error: "signature mismatch" };
  }
  return { ok: true };
}
```

Four downstream controls in `apps/web/convex/billing.ts` and `apps/web/convex/lib/plans.ts` turn verified events into safe tenant entitlements:

1. **Deduplicated event ledger:** `applyStripeEvent` checks `stripeWebhookEvents` via `by_event` before patching `subscriptions`, turning retried or out-of-order Stripe deliveries into safe no-ops.
2. **Literal plan allowlist and active-only seat caps:** `apps/web/convex/lib/plans.ts` validates plan IDs with a strict literal check (`value === "starter" || value === "pro" || value === "enterprise"` rather than `value in PLANS`, avoiding `Object.prototype` collisions). `resolvePlanSeats()` and `computeAuthoritativeSeats()` grant paid team seat allowances (`3`, `15`, or `100` seats) strictly when a non-mock subscription is `"active"` or `"trialing"`—unpaid `"past_due"` or `"incomplete"` states automatically fall back to `DEFAULT_FREE_SEATS` (`3`) before syncing to Clerk Organizations.
3. **Admin-only billing actions and Billing Portal cancellation safety:** Checkout, Billing Portal, and cancellation handlers enforce Clerk organization admin checks (`requireActionAgencyAdmin` / `isAdmin`). `cancelMine` refuses local-only database cancellation on any real (non-mock) subscription regardless of runtime env, and the deprecated `cancelViaStripe` action always returns `{ ok: false }`, funneling live cancellations strictly through the hosted Stripe Billing Portal (`createPortalSession`) so Stripe webhooks remain the single source of truth.
4. **Pure V8 input hygiene across SSRF, email, and CSV exports:** `apps/web/convex/lib/security.ts` parses decimal, hex, octal, shorthand IPv4 (`parseIpv4Numeric`) and IPv6-embedded IPv4 (`parseIpv6Groups`) to reject loopback, RFC 1918, CGNAT, and cloud link-local targets; `normalizeEmailDomain()` blocks reserved platform domains (`hustlelaunch.com`) while `validateResendFromAddress()` rejects newline control characters, multi-address spoofing, and sandbox `@resend.dev` senders; and `apps/web/src/lib/export-csv.ts` neutralizes spreadsheet formula injection by prefixing any cell matching `/^\s*[=+\-@|\t\r]/` with a leading single quote before quoting commas and newlines.

## Chapter 6: Monorepo TanStack Start deploys with Nitro and Blacksmith

Shipping a TanStack Start app inside a Bun workspace monorepo (`apps/web` under repository root `.`) exposes a subtle platform mismatch on Vercel. Nitro builds the Vercel Build Output API (BOA) tree into `apps/web/.vercel/output`, while Vercel projects whose Root Directory is `.` look strictly for `.vercel/output` at the repository root and fail with `STATIC_BUILD_NO_OUT_DIR` if it is missing.

### Promoting Nitro output and pinning Blacksmith deploy invariants

Mission Control OS fixes the monorepo mismatch with a 67-line promotion script (`scripts/vercel-promote-boa.mjs`) chained onto `vercel.json`'s `buildCommand` (`bun run build && node scripts/vercel-promote-boa.mjs`) that copies the Nitro output to root `.vercel/output` and injects static security headers into `.vercel/output/config.json`:

```ts
const src = join(root, "apps/web/.vercel/output");
const dest = join(root, ".vercel/output");
if (!existsSync(src)) process.exit(1);
if (
  !existsSync(join(src, "config.json")) &&
  !existsSync(join(src, "nitro.json"))
) {
  process.exit(1);
}
rmSync(dest, { recursive: true, force: true });
mkdirSync(join(root, ".vercel"), { recursive: true });
cpSync(src, dest, { recursive: true });
```

Alongside that promotion script, `vercel.json` sets `"framework": "tanstack-start"`, disables automatic Git deploys on `"main"` and `"master"` (`git.deploymentEnabled`), and configures baseline `X-Content-Type-Options`, `X-Frame-Options`, and `Referrer-Policy` headers on `/(.*)`.

Three deployment lessons from production incidents are baked into that configuration and the Blacksmith deploy pipeline:

- **Verify complete BOA and security headers before promotion:** `scripts/vercel-promote-boa.mjs` fails fast unless `apps/web/.vercel/output` exists and contains `config.json` or `nitro.json`, cleanly replaces root `.vercel/output`, and merges security header rules directly into `.vercel/output/config.json`.
- **Pin `NITRO_PRESET=vercel` and `vercel pull` on CI runners:** Building on a generic runner without pulling Vercel environment state caused Nitro to emit a Node server `.output` folder instead of `.vercel/output`. Running `vercel pull` before the build with `NITRO_PRESET=vercel` on Blacksmith runners eliminated the silent preset fallback.
- **Deliberate production deploys and host-aware crawl directives:** Disabling automatic Vercel Git deploys on `main` and `master` avoids burning build minutes on documentation or worker commits while keeping production releases tied to the gated deploy workflow. Rather than hardcoding a static `X-Robots-Tag` in `vercel.json`, `apps/web/src/server/security-headers.ts` sets `X-Robots-Tag: index, follow` strictly on the canonical public host and stamps `noindex, nofollow` on previews, aliases, and private routes (verified in `apps/web/tests/api.test.ts`).

## Chapter 7: Shared protocol contracts, test suites, and multi-surface scope

Maintaining a web cockpit, a Rust local agent, a Rust TUI (`apps/tui`), and an Electron desktop wrapper inside one monorepo drifts quickly unless DTOs, status enums, and release gates share a single contract.

### Versionless protocol catalog and fail-closed production boundaries

`packages/protocol/src/index.ts` exports the shared `API` route catalog without embedded version segments, alongside `FINDING_STATUSES` (`open`, `triaged`, `in_progress`, `done`, `wont_fix`, `false_positive`), `FINDING_TYPES`, `CrawlRunBody`, and `MetricsSnapshot`. During local Vite development, `apps/web/vite.config.ts` mounts an in-memory dual-write API plugin backed by `apps/web/src/server/api.ts`; on production Vercel deployments, that handler fails closed with HTTP 501 so in-memory development stubs can never silently accept real tenant traffic.

Nine automated unit test suites under `apps/web/tests/` (`api.test.ts`, `authSecurity.test.ts`, `billingE2eTestMode.test.ts`, `billingUi.test.ts`, `deployProduction.test.ts`, `exportCsv.test.ts`, `onboardingLogic.test.ts`, `plansParity.test.ts`, and `stripeWebhook.test.ts`) plus `scripts/check-auth-pending-pattern.mjs` gate CI and production deploys, including a repeatable Stripe test-mode dry-run harness that verifies webhook and plan-seat reconciliation without touching live customer records.

### Honest multi-surface scope and sibling architecture comparisons

Clear engineering documentation also records what is scaffolded rather than finished: the native iOS (`apps/ios`) and Android (`apps/android`) packages are auth-shell scaffolds awaiting live Clerk mobile SDK wiring, and Interaction to Next Paint (INP) measurement in Playwright is explicitly deferred in `docs/PRE-GTM.md` and `IMPLEMENTATION.md` while LCP, CLS, FCP, and TTFB ship today.

To contrast this TanStack Start, Clerk Organizations, and Rust daemon topology with Next.js 16 multi-tenant patterns, compare it with the [My.HustleLaunch production engineering guide](https://www.michaelchurley.com/blog/my-hustlelaunch-com-production-guide) (Convex Workpool leases, quota reservations, and signed WordPress delivery) and the [GetAt.Me production engineering guide](https://www.michaelchurley.com/blog/getat-me-production-guide) (Clerk Billing, Svix webhooks, and reactive Convex egress bounds). For how this site itself structures `/llms.txt`, `.md` twins, and Streamable HTTP MCP, read [How this site is built for AI search and agents](https://www.michaelchurley.com/aeo).

## Production readiness checklist

Run these twelve verification checks before shipping a multi-tenant TanStack Start, Convex, Clerk Organizations, and local-agent platform:

1. Normalize both flat (`org_id`, `org_role`) and nested JWT v2 (`o.id`, `o.rol`) Clerk organization claims inside every Convex query, mutation, and action guard.
2. Keep external client portal users outside the agency Clerk Organization and require verified email addresses (`emailVerified`) before binding email-matched portal invites.
3. Enforce three-hop relational tenancy (`site -> location -> client` checked against `client.agencyId`) and indexed per-agency queries so no read path falls back to full-table scans.
4. Pass `treatPendingAsSignedOut: false` to both client auth hooks and `ConvexProviderWithClerk`, map `choose-organization` to a dedicated agency setup route, and enforce the pattern with a static CI script.
5. Guard `clerkMiddleware()` when `CLERK_SECRET_KEY` is unset and short-circuit `/api/health` before auth middleware while wrapping normal and thrown responses in strict security headers.
6. Issue per-agency cryptographic agent tokens strictly to organization admins, store only SHA-256 digests at rest, authenticate HTTP ingestion fail-closed with constant-time comparison, and bind `agencyId` server-side.
7. Add an O(1) indexed idle fast-path ahead of queued-job lookups, chunk finding ingestion mutations, cap site structure graphs (`<= 200` nodes, `<= 500` edges) on both crawler and server, and clean local run artifacts.
8. Ban per-minute lease-expiry crons in Convex; keep system crons low-frequency, bound schedule sweeps with indexed `.take()` limits gated by live agent presence, and use non-overlapping `AbortController`-timed workers for automation handoffs.
9. Verify Stripe webhooks in Convex using Web Crypto HMAC-SHA256 across all `v1` signatures with a 300-second replay window, deduplicate via `stripeWebhookEvents`, and fail closed when the webhook secret is absent.
10. Compute team seat allowances from a literal plan allowlist strictly for `"active"` or `"trialing"` non-mock subscriptions, and require live cancellations to route through Stripe rather than local-only mutations.
11. Validate outbound URLs against alternate IPv4/IPv6 private ranges, block control characters and sandbox domains in `From` headers, and neutralize spreadsheet formula prefixes on CSV exports.
12. Promote `apps/web/.vercel/output` to root `.vercel/output` with `NITRO_PRESET=vercel`, disable unintentional auto-deploys on `main`, verify HTTP 501 gating on dev memory stubs, and gate releases on unit tests.

## Reference links

- **Live deployment:** The agency operating system and onboarding spine run at [Mission Control OS](https://mc.hustlelaunch.com).
- **Technical SEO and AEO reference:** My separate [Technical SEO Field Guide](https://hustle-revenue-path.michaelh-rley.chatgpt.site/field-guide) covers rendered HTML verification, crawl hygiene, structured data, and answer-engine discovery.
- **Agent-ready site architecture:** Notes on how this site serves `/llms.txt`, `.md` twins, and MCP tools live at [How this site is built for AI search and agents](https://www.michaelchurley.com/aeo).

Which boundary has been hardest to keep predictable in your own multi-tenant stack—Clerk organization session tasks, local-to-cloud worker auth, or preventing background crons from turning into billing spikes?
