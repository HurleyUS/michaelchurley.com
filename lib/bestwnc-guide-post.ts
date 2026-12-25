import { PROFILE } from "./site-profile";
import type { StaticPost } from "./static-posts";

const CONTENT = `## Who

I built BestWNC ([bestwnc.com](https://www.bestwnc.com/)) for Western North Carolina business owners and residents who want a local directory without scraped listings, invented analytics, or broken claim flows. This engineering guide is written for full-stack engineers building production directories and multi-tenant SaaS apps on Next.js 16, Convex, Clerk, and Stripe.

## What

This walkthrough documents seven production architecture patterns I verified directly inside the BestWNC codebase (Next.js 16.2.6, React 19, Convex 1.38.0, Clerk, Stripe, Resend, PostHog, and Sentry): explicit \`proxy.ts\` route boundaries, identity-bound ownership claims, a server-authoritative Stripe-to-Convex capability bridge, honest \`null\`-typed owner analytics, quiet-success honeypots with conversion guards, crawlable directory SEO, and Bun/Vercel release hygiene.

If you want the short September 8 launch build log instead of the deep architecture walkthrough, read [BestWNC: I built a WNC directory that returns null instead of fake analytics](/blog/bestwnc-honest-analytics-local-directory).

## Where

The production app serves Western North Carolina at [bestwnc.com](https://www.bestwnc.com/) on Vercel and Convex, backed by the patterns in \`proxy.ts\`, \`convex/claims.ts\`, \`lib/server/billing-sync.ts\`, \`convex/http.ts\`, and \`app/api/dashboard/analytics/route.ts\`.

## When

I built BestWNC across 2026 and compiled this architectural audit in December 2026 directly from production commits, security fixes, and regression tests.

## Why

Most local directory codebases cut corners in the exact same places: catch-all auth middleware that breaks webhooks, email-spoofable claim forms, client-trusted billing state, and fabricated analytics charts. I wrote these seven patterns down so every boundary is concrete and verifiable against real code.

## At a Glance: Architecture Map

| Pattern | Primary Surface | Failure Mode Prevented |
| --- | --- | --- |
| Explicit proxy allowlist | \`proxy.ts\` | Clerk middleware blocking signed Stripe webhooks |
| Identity-bound claims | \`convex/claims.ts\` | Account takeover via caller-supplied email spoofing |
| Server capability bridge | \`lib/server/billing-sync.ts\`, \`convex/http.ts\` | Client-tampered prices or unpaid entitlement grants |
| Honest analytics contract | \`app/api/dashboard/analytics/route.ts\` | Fabricated CTR, impressions, and weekly charts |
| Conversion-safe honeypot | \`platform-inquiry-form.tsx\`, \`/api/inquiries\` | Bot spam inboxes and fake PostHog conversions |
| Directory SEO audit | \`app/robots.ts\`, \`app/sitemap.ts\`, \`business/[slug]\` | Unindexed listing pages and sponsored noindex bugs |
| Production dep discipline | \`package.json\`, \`.github/workflows/ship.yml\` | Broken frozen production installs on Vercel |

## 1. System Topology and Trust Boundaries

### Failure mode

Full-stack directories often blur public discovery pages, authenticated owner dashboards, and third-party webhooks behind a single catch-all middleware. When browser session checks wrap webhook endpoints, Stripe deliveries fail with redirects or HTTP 401 errors. When public discovery routes pull private tables without projection stripping, verification tokens leak to every visitor.

### Pattern

BestWNC runs Next.js 16.2.6 App Router on Bun with Convex 1.38.0 managing 30+ tables in \`convex/schema.ts\` (listings, categories, reviews, claims, subscriptions, add-ons, inquiries, and social records). In Next.js 16, request interception lives in \`proxy.ts\` rather than legacy \`middleware.ts\`. Instead of a negative regex trying to carve exceptions out of every route, \`proxy.ts\` declares an explicit allowlist \`matcher\` covering only browser-authenticated surfaces:

\`\`\`ts
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPrivateRoute = createRouteMatcher([
  "/admin(.*)",
  "/dashboard(.*)",
  "/claim(.*)",
  "/verify-claim(.*)",
  "/api/dashboard(.*)",
  "/api/stripe/checkout",
  "/api/stripe/portal",
]);

export default clerkMiddleware(async (auth, request) => {
  if (isPrivateRoute(request)) {
    await auth.protect();
  }
});
\`\`\`

Because \`/api/stripe/webhook\` is absent from both \`isPrivateRoute\` and \`config.matcher\`, Clerk never requires a browser session on incoming Stripe events. Public discovery pages (\`/explore\`, \`/categories\`, \`/city/[slug]\`, \`/business/[slug]\`) stay fast and cacheable without session middleware overhead.

### Trade-off and hardening rule

An explicit allowlist matcher requires discipline: every new private page or owner API route must be added to both \`isPrivateRoute\` and \`config.matcher\`, and every server handler must still call \`auth()\` and enforce object-level ownership checks directly so middleware is never a single point of failure.

### Verification

- Confirm unauthenticated requests to \`/dashboard\` and \`/api/stripe/checkout\` fail closed (redirect or HTTP 401).
- Confirm signed \`POST /api/stripe/webhook\` requests bypass Clerk middleware and reach signature verification.

## 2. Hardening Business Ownership Claims

### Failure mode

Directory claim flows break in three predictable ways: trusting an email address sent in the request body, leaking verification tokens in public listing or claim queries, and allowing repeated claim requests to overwrite an existing verified owner.

### Pattern

In \`convex/claims.ts\`, ownership starts from the authenticated Clerk identity inside Convex (\`ctx.auth.getUserIdentity()\`). The server refuses claims unless \`identity.emailVerified === true\` and the authenticated email matches the supplied address:

\`\`\`ts
async function verifiedIdentity(ctx: ClaimCtx, suppliedEmail: string) {
  const identity = await signedIn(ctx);
  const email = identity.email?.trim().toLowerCase();
  if (!email || identity.emailVerified !== true) {
    throw new Error("Verify your account email before claiming.");
  }
  if (email !== suppliedEmail.trim().toLowerCase()) {
    throw new Error("Unauthorized");
  }
  return { userId: identity.subject, email };
}
\`\`\`

Three additional guards keep claim state tight:

1. **Projection stripping:** \`publicClaim()\` omits \`verificationToken\` and \`secureVerification\` before returning any claim document to the client.
2. **Fail-closed mailbox proof:** If the listing has no stored \`business.email\`, \`submit\` rejects automatic claims and routes the caller to manual review. If the verified Clerk email matches \`business.email\`, ownership approves immediately; otherwise a time-bounded mailbox proof expires after five days (\`FIVE_DAYS_MS\`) and enforces a 60-second retry throttle via \`verificationRequestedAt\`.
3. **Owner immutability and legacy token rejection:** \`claimableBusiness()\` aborts whenever \`business.isClaimed\` or \`business.ownerId\` is already set, and redemption binds proof to the requesting \`userId\` while rejecting legacy tokens created before \`secureVerification\`.

### Trade-off and hardening rule

Requiring a verified account email and a stored listing mailbox adds friction for businesses seeded without an email address. That friction is intentional: an easy automatic fallback becomes an easy hijacking vector. Keep manual verification as the fallback rather than weakening email proof.

### Verification

- Unit test \`claims.submit\` with an unverified Clerk identity, a mismatched body email, an already-claimed listing, and a rapid second retry inside 60 seconds.
- Assert public claim query responses never serialize token fields.

## 3. Server-Authoritative Stripe Billing and the Convex Bridge

### Failure mode

Two billing bugs regularly bite Next.js + Convex apps: trusting client-submitted pricing or plan metadata during checkout, and exposing public Convex mutations that let any authenticated browser client grant itself paid entitlements without a verified Stripe webhook.

![BestWNC server-authoritative Stripe billing and Convex capability bridge showing Next.js proxy allowlist, Stripe checkout, signed webhook validation, authenticated HTTP bridge, and Convex internalMutation](/blog/bestwnc-com-engineering-guide/trust-and-billing-bridge.svg)

### Architecture walkthrough of the billing bridge

| Stage | Component | Responsibility |
| --- | --- | --- |
| 1. Checkout request | \`app/api/stripe/checkout/route.ts\` | Verifies Clerk user, business ownership, and server catalog |
| 2. Fail-closed gate | \`checkout/route.ts\` | Returns HTTP 503 for unimplemented boost products |
| 3. Hosted payment | Stripe Checkout | Collects payment using server-built \`price_data\` |
| 4. Webhook verify | \`app/api/stripe/webhook/route.ts\` | Checks Stripe signature and \`payment_status === "paid"\` |
| 5. Server bridge | \`lib/server/billing-sync.ts\` | Calls Convex HTTP action with server-only secret |
| 6. State update | \`convex/http.ts\`, \`convex/stripe.ts\` | Runs \`internalMutation\` to update plan or pending add-on |

### Pattern

BestWNC defines its commercial catalog in code inside \`lib/billing.ts\`—plan tiers (\`free\`, \`unlimited\`, \`featured\`, \`max\`), manual add-ons (\`online_presence_analysis\`, \`vetted_badge\`, \`listing_sync\`, each marked \`fulfillmentType: "manual"\`), and visibility boosts (\`LISTING_FEE_DEFINITIONS\`)—and builds Stripe Checkout line items dynamically in \`lib/stripe-products.ts\`:

\`\`\`ts
export function getPlanCheckoutLineItem(
  planSlug: Exclude<PlanSlug, "free">,
  billingInterval: BillingInterval,
): CheckoutLineItem {
  const plan = PLAN_DEFINITIONS[planSlug];
  const amount =
    billingInterval === "monthly"
      ? plan.monthlyAmountCents
      : plan.annualAmountCents;

  return {
    quantity: 1,
    price_data: {
      currency: DEFAULT_CURRENCY,
      unit_amount: amount,
      recurring: { interval: billingInterval === "monthly" ? "month" : "year" },
      product_data: {
        name: plan.label + " Plan",
        description: plan.description,
      },
    },
  };
}
\`\`\`

Three server invariants protect fulfillment:

- **Do not sell unimplemented entitlements:** In \`app/api/stripe/checkout/route.ts\`, \`listingFee\` boost checkout fails closed with HTTP 503 until boost expiration and ranking fulfillment exist end to end.
- **Keep manual services pending:** Purchased manual add-ons record in a \`pending\` state rather than immediately toggling completed badges before human delivery.
- **Isolate billing writes to \`internalMutation\`:** After \`app/api/stripe/webhook/route.ts\` validates the Stripe signature and confirms \`session.payment_status === "paid"\`, it invokes \`syncBilling()\` in \`lib/server/billing-sync.ts\`, which posts to Convex's \`/billing-sync\` HTTP action (\`convex/http.ts\`) with a server-only bearer secret. Convex dispatches only allowlisted internal mutations (\`internal.stripe.syncSubscription\`, \`cancelSubscription\`, \`recordAddOnPurchase\`), and \`syncSubscription\` re-verifies \`business.isClaimed && business.ownerId === args.userId\` before patching plan entitlements.

### Trade-off and hardening rule

Keeping billing in code removes fragile Dashboard price-ID drift, but requires strict consistency across lifecycle handlers and downstream feature checks:

- Align subscription failure webhooks with grace-period policy: in \`convex/stripe.ts\`, \`hasActiveAccess()\` treats \`"past_due"\` as active, whereas an \`invoice.payment_failed\` handler that immediately cancels access downgrades the listing to \`free\`. Pick one grace-period rule and test both paths.
- Enforce entitlements from one source of truth: read photo limits directly from \`getPlanEntitlements()\` in \`lib/billing.ts\` rather than maintaining a separate constant in storage upload mutations (\`convex/storage.ts\`).
- General production hardening rules for any Stripe-to-Convex bridge: verify listing ownership consistently across every billing mutation (subscriptions, cancellations, and add-ons), deduplicate webhook events by Stripe event or payment-intent ID for idempotency, and use constant-time secret comparison on internal server bridges.

### Verification

- Replay signed \`checkout.session.completed\` payloads with \`payment_status: "unpaid"\` and confirm zero entitlement writes occur.
- Send requests to the Convex billing HTTP action with missing or invalid authorization headers and confirm HTTP 401.
- Request checkout for an unimplemented boost slug and confirm HTTP 503 before Stripe session creation.

## 4. Honest Owner Analytics Without Metrics Theater

### Failure mode

Local directories routinely fabricate dashboard engagement: multiplying raw page views by an invented ratio to claim "search impressions", inventing prior-period growth deltas, or rendering zero as if zero clicks were measured when no click tracking exists.

### Pattern

BestWNC separates honest measurement across two distinct surfaces that are intentionally decoupled:

1. **Authenticated analytics API (\`app/api/dashboard/analytics/route.ts\`):** Verifies Clerk auth and checks ownership, super-user status, or \`business.manage.all\` platform permission. It returns \`cumulativeViews\`, \`reviewCount\`, and \`averageRating\`, sets uninstrumented period metrics (\`totalViews\`, \`searchImpressions\`, \`totalClicks\`, \`conversionRate\`, \`weeklyData\`) explicitly to \`null\`, attaches \`Cache-Control: private, no-store\`, returns HTTP 503 if Convex is unavailable, and includes an explicit \`availability\` contract:

\`\`\`ts
return NextResponse.json(
  {
    businessId: business._id,
    cumulativeViews: business.viewCount ?? null,
    reviewCount: business.reviewCount ?? null,
    averageRating: business.averageRating || null,
    totalViews: null,
    searchImpressions: null,
    totalClicks: null,
    conversionRate: null,
    weeklyData: null,
    availability: {
      cumulativeViews: "unfiltered_cumulative_counter",
      periodMetrics: "unavailable",
      requestedFiltersApplied: false,
    },
  },
  { headers: { "Cache-Control": "private, no-store" } },
);
\`\`\`

2. **Owner dashboard UI (\`app/dashboard/[slug]/analytics/client.tsx\`):** Does **not** call \`/api/dashboard/analytics\`. Instead, it subscribes directly to Convex via \`useQuery(api.businesses.getBySlug, { slug })\`, shows the stored cumulative view counter with a plain-language disclaimer (noting that \`incrementViewCount\` is unfiltered and includes repeat, owner, and automated visits), and renders explicit \`"Unavailable"\` cards for Search Impressions and Click-throughs.

### Trade-off and hardening rule

Showing \`"Unavailable"\` instead of a colorful sparkline looks starker on a demo screenshot, but it builds durable owner trust and gives your engineering team a clean API contract when verified event pipelines land later. Never map \`null\` (unmeasured) to \`0\` (measured zero).

### Verification

- Request \`GET /api/dashboard/analytics?businessId=...\` as a non-owner and assert HTTP 403.
- Request \`GET /api/dashboard/analytics?businessId=...\` as the listing owner and assert HTTP 200 with \`Cache-Control: private, no-store\`, \`null\` uninstrumented period keys, and \`availability.requestedFiltersApplied === false\`.
- Render \`DashboardAnalyticsClient\` with a listing fixture and verify \`"Unavailable"\` labels appear without fabricated charts.

## 5. Quiet-Success Honeypots and Conversion Integrity

### Failure mode

Public contact, advertising, and newsletter forms attract automated spam bots. Returning HTTP 400 or 422 when a bot triggers a hidden field teaches scrapers to drop that field. Returning a quiet HTTP 200 fixes spam adaptation, **but introduces a hidden analytics bug**: naive client forms treat any HTTP 200 as a real lead and fire PostHog conversion events for every blocked bot.

![BestWNC quiet-success honeypot and conversion integrity flow comparing bot submissions receiving quiet HTTP 200 without database writes or conversion events against human submissions creating real inquiry IDs](/blog/bestwnc-com-engineering-guide/honeypot-conversion-guard.svg)

### Flow walkthrough of the honeypot conversion guard

| Branch | Server Action | Analytics Behavior |
| --- | --- | --- |
| Trap field populated (bot) | Quiet HTTP 200; skips Convex insert and Resend mail | Server skips PostHog; client checks sentinel and skips |
| Trap field empty (human) | Persists inquiry row; sends escaped Resend alert | Server emits PostHog event; client fires after real ID |

### Pattern

PR #111 introduced a shared off-screen honeypot component (\`components/forms/honeypot-field.tsx\`) placed outside tab order and assistive tech (\`aria-hidden="true"\`, \`tabIndex={-1}\`, \`autoComplete="off"\`) alongside a shared server helper (\`lib/server/honeypot.ts\`) across public inquiry, listing contact, messaging, and newsletter forms. When a bot populates the hidden field, routes return a quiet HTTP 200 without inserting a Convex row or sending Resend mail.

PR #112 closed the subtle follow-up bug in \`components/forms/platform-inquiry-form.tsx\` and \`app/api/inquiries/route.ts\`:

- On the server, \`/api/inquiries\` short-circuits before calling \`submitPlatformInquiry()\` or \`captureServerPosthogEvent()\`, returning a reserved sentinel token instead of a real Convex document ID.
- On the client, \`PlatformInquiryForm\` records PostHog conversion events **only** when \`result.success === true\` and \`result.inquiryId\` is a non-blank real ID distinct from the sentinel:

\`\`\`ts
const HONEYPOT_SENTINEL = "filtered_submission";

const isRealConversion =
  result.success === true &&
  typeof result.inquiryId === "string" &&
  result.inquiryId.trim().length > 0 &&
  result.inquiryId.trim() !== HONEYPOT_SENTINEL;

if (isRealConversion) {
  trackEvent(EVENTS.FORM_INQUIRY_CONVERTED, {
    inquiryType: variant,
    sourcePath,
  });
}
\`\`\`

On the platform inquiry routes (\`/api/contact\` and \`/api/inquiries\`), BestWNC pairs honeypot checks with per-IP rate limiting (\`parseRateLimitedJson\`) and HTML escaping (\`escapeHtml\`) on outbound email payloads, and \`convex/claims.ts\` also escapes interpolated values with \`escapeHtml\`.

### Trade-off and hardening rule

Honeypots catch dumb scrapers with zero user friction, but they are not a complete abuse barrier against targeted bots. As a general hardening rule across any directory, route **every** public form endpoint through one shared rate-limiting wrapper and ensure **every** raw HTML email template escapes all user-supplied strings (or renders via React Email JSX templates, which auto-escape text nodes).

### Verification

- Submit \`PlatformInquiryForm\` with a mocked quiet-success sentinel response and assert zero \`trackEvent\` conversion calls fire while the user still sees a generic success state.
- Submit a valid human inquiry fixture and assert both Convex persistence and conversion tracking fire once.

## 6. Crawlable Directory SEO and Bun/Vercel Release Hygiene

### Failure mode

Local directories live or die on two unglamorous realities: whether crawlers can discover and index every valid listing page, and whether production builds actually succeed under a strict production-only install.

### Pattern: Directory crawlability and indexation checks

Inspecting BestWNC's search surfaces highlights three concrete technical SEO lessons directly from production code:

- **Crawl policy:** \`app/robots.ts\` allows \`/\`, disallows transactional/private paths (\`/api/\`, \`/claim/\`, \`/verify-claim/\`, \`/sign-in/\`, \`/sign-up/\`), and advertises \`https://bestwnc.com/sitemap.xml\`, while \`vercel.json\` explicitly sets \`X-Robots-Tag: index, follow\`.
- **Static-only sitemap gap:** \`app/sitemap.ts\` currently enumerates 13 static routes, 10 categories, and 12 WNC city pages, with a code comment noting that dynamic \`/business/[slug]\` URLs still need server-side Convex enumeration. Until individual listing URLs join the sitemap, discovery of long-tail listings depends solely on internal link depth.
- **Accidental \`noindex\` on sponsored listings:** \`app/business/[slug]/page.tsx\` computes metadata robots as \`index: business.isActive && !business.isSponsored\`. Because paid featured tiers set \`isSponsored: true\`, upgrading a listing inadvertently tells search engines to drop that business page from the index—an exact example of why verifying rendered metadata against billing state matters.

I documented the same crawl-policy, rendered-HTML, structured-data, and inquiry-delivery inspection workflow in my [Technical SEO in the Age of Agentic AI field guide](${PROFILE.fieldGuideUrl}).

### Pattern: Bun and Vercel production release hygiene

BestWNC's prebuilt CI pipeline (\`.github/workflows/ship.yml\`) highlights a classic Bun + Vercel release rule: when CI installs with \`bun install --production --frozen-lockfile\` before running \`vercel build --prod\`, any package required by the build—specifically \`tailwindcss\`, \`@tailwindcss/postcss\`, \`postcss\`, and \`typescript\`—must live in \`dependencies\` rather than \`devDependencies\`. The workflow also standardizes on \`bunx vercel\` across its deploy steps, and the repo backs critical security and inquiry flows with Vitest + \`convex-test\` regression suites.

### Trade-off and hardening rule

Know the exact scope of your build-time environment validator. In \`lib/env.ts\`, \`validateEnv()\` fails production builds only when \`RESEND_API_KEY\` or \`NEXT_PUBLIC_CONVEX_URL\` is missing; Stripe keys log optional warnings at build time, while \`CONVEX_SITE_URL\` and \`BILLING_SYNC_SECRET\` fail only when the webhook bridge runs in \`lib/server/billing-sync.ts\`. Treat build-time env checks as a baseline, and add a startup or deploy-time assertion for payment-critical variables in production environments.

### Verification

- Run \`bun install --production --frozen-lockfile\` in a clean container or CI runner before relying on prebuilt Vercel deploys.
- Inspect rendered \`<meta name="robots">\` tags on both free and featured/sponsored listing fixtures.

## 7. Reusable Audit Checklist, FAQ, and Reference Notes

### Production engineering audit checklist

- **Proxy boundaries:** Use an explicit allowlist \`matcher\` in \`proxy.ts\`; keep signed third-party webhooks outside browser-session middleware while calling \`auth()\` inside every protected handler.
- **Ownership claims:** Derive claimant identity strictly from verified auth claims (\`emailVerified === true\`), strip tokens in public projections, enforce expiry and retry throttles, and fail closed when mailbox proof is unavailable.
- **Billing capability bridge:** Define plans and entitlements server-side, return HTTP 503 for unimplemented SKUs, require \`payment_status === "paid"\`, keep manual add-ons \`pending\`, route writes through \`internalMutation\`, and apply consistent ownership checks and idempotency across all billing mutations.
- **Honest analytics:** Return \`null\` plus an explicit \`availability\` object for unmeasured metrics; never cast unmeasured data to zero or invent charts.
- **Form abuse and conversions:** Pair off-screen accessible honeypots with shared rate limiting, HTML escaping on every email handler, and client/server conversion guards tied to persisted inquiry IDs.
- **Technical SEO:** Dynamically enumerate detail pages in \`sitemap.ts\` and verify paid/featured flags never flip \`robots.index\` to \`false\`.
- **Release hygiene:** Keep build-required Tailwind/PostCSS/TypeScript tools in \`dependencies\` when CI uses \`--production --frozen-lockfile\`.

### Frequently Asked Questions

#### Why does BestWNC keep Stripe webhooks outside Next.js \`proxy.ts\`?

Stripe webhook deliveries authenticate with a cryptographic \`stripe-signature\` header, not a Clerk browser cookie. Putting \`/api/stripe/webhook\` behind \`clerkMiddleware\` causes valid Stripe events to fail before reaching signature verification.

#### Why does the BestWNC analytics API return \`null\` instead of \`0\` for click-throughs?

Returning \`0\` claims that click tracking ran and measured zero clicks. Returning \`null\` alongside an explicit \`availability\` contract tells both API consumers and UI components that the metric is not instrumented yet.

#### Why can a quiet-success honeypot break conversion analytics?

When a server returns HTTP 200 for a trapped bot submission to avoid tipping off scrapers, any client form that triggers analytics on \`response.ok\` will count blocked spam as real leads unless it checks for a persisted non-sentinel inquiry ID.

### Reference notes

The crawl directives, pre-JavaScript HTML checks, structured-data validation, and inquiry-path verification used in this audit match the checklist I keep in my [Technical SEO in the Age of Agentic AI field guide](${PROFILE.fieldGuideUrl}).

Which production directory boundary has tripped you up most often—keeping webhooks outside auth middleware, enforcing verified ownership claims, or stopping bot honeypots from polluting conversion analytics?
`;

const WORDS = CONTENT.split(/\s+/).filter(Boolean).length;

/**
 * Canonical engineering guide walking through production architecture patterns verified in BestWNC.
 */
export const bestwncGuidePost: StaticPost = {
  _id: "static:bestwnc-com-engineering-guide",
  title: "BestWNC Engineering Guide: Next.js 16, Convex & Stripe",
  slug: "bestwnc-com-engineering-guide",
  excerpt:
    "Architecture walkthrough of BestWNC: Clerk claim verification, Stripe-to-Convex billing sync, honest analytics, honeypot guards, and local SEO.",
  content: CONTENT,
  coverImage: "/blog/bestwnc-com-engineering-guide/cover.png",
  imageDimensions: {
    "/blog/bestwnc-com-engineering-guide/trust-and-billing-bridge.svg": {
      width: 960,
      height: 420,
    },
    "/blog/bestwnc-com-engineering-guide/honeypot-conversion-guard.svg": {
      width: 960,
      height: 400,
    },
  },
  tags: [
    "guide",
    "bestwnc",
    "nextjs",
    "convex",
    "stripe",
    "clerk",
    "architecture",
    "security",
    "local-seo",
    "posthog",
  ],
  featured: true,
  published: true,
  publishedAt: Date.parse("2026-12-06T19:00:00Z"),
  readingTime: Math.max(1, Math.round(WORDS / 220)),
};
