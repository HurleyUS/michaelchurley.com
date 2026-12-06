# Draft Social & Newsletter Copy — BestWNC Engineering Guide

**Status:** DRAFT ONLY — do not send, post, or schedule automatically. Review and post manually if desired.

---

## X (Short Post)

I wrote up the full engineering guide behind BestWNC (Next.js 16, Convex, Clerk, Stripe):

- Explicit `proxy.ts` allowlist so Clerk never blocks Stripe webhooks
- Identity-bound ownership claims with projection stripping
- Server-only Stripe-to-Convex capability bridge (`internalMutation`)
- Honest `null` analytics instead of fake charts
- Quiet-success honeypots that do not pollute PostHog conversions
- Two real local SEO traps caught in production code

Read the full walkthrough:
https://www.michaelchurley.com/blog/bestwnc-com-engineering-guide

---

## X (Thread Opener + 3 Follow-Ups)

**1/** Most Next.js + Convex + Stripe tutorials stop at the happy path. Production directories break on the seams: middleware blocking webhooks, weak claim flows, bots triggering conversion events, and sponsored flags flipping pages to `noindex`.

Here are the 7 patterns we documented from BestWNC:
https://www.michaelchurley.com/blog/bestwnc-com-engineering-guide

**2/** Trap 1: Quiet-success honeypots fix form spam, then quietly poison your analytics. If your server returns HTTP 200 to avoid tipping off bots, any client form firing `trackEvent()` on `response.ok` counts every blocked scraper as a real lead. Guard conversions on a real persisted inquiry ID.

**3/** Trap 2: Billing state should never be writable from a browser JWT. Validate the Stripe signature and `payment_status === "paid"` on the server, cross a server-authenticated Convex HTTP bridge, and run `internalMutation` after re-checking business ownership.

**4/** Trap 3: Directory SEO breaks silently in metadata. Check that `sitemap.ts` enumerates detail pages dynamically and that paid/featured listing flags never invert `robots.index`.

Full 7-chapter engineering guide + checklist:
https://www.michaelchurley.com/blog/bestwnc-com-engineering-guide

---

## LinkedIn

When you ship a local business directory on Next.js 16, Convex, Clerk, and Stripe, the hard work is rarely the CRUD screen. It is the trust boundaries between services.

I put together a seven-chapter engineering walkthrough based on BestWNC covering:

1. Using an explicit allowlist matcher in Next.js 16 `proxy.ts` so browser auth never collides with signed Stripe webhooks
2. Hardening ownership claims around verified Clerk identity, token stripping, and fail-closed mailbox checks
3. Routing verified Stripe webhook events through an authenticated server bridge into Convex `internalMutation` handlers
4. Returning explicit `null` + `availability` contracts in owner analytics instead of fabricated impressions or click-through rates
5. Stopping bot spam with quiet-success honeypots while guarding PostHog conversion events on persisted inquiry IDs
6. Catching directory crawlability traps (`sitemap.ts` static-only gaps and `isSponsored` noindex metadata) plus Bun/Vercel frozen production install hygiene

Read the full guide (HTML or Markdown twin):
https://www.michaelchurley.com/blog/bestwnc-com-engineering-guide

---

## Newsletter Blurb

**Subject idea:** 7 production architecture lessons from BestWNC (Next.js 16, Convex, Stripe)

I just published a full seven-chapter engineering guide unpacking how BestWNC handles the unglamorous parts of running a local directory in production: Next.js 16 `proxy.ts` boundaries, verified business claims, a server-only Stripe-to-Convex capability bridge, honest `null`-typed owner analytics, conversion-safe honeypots, and directory SEO checks.

Read it here: https://www.michaelchurley.com/blog/bestwnc-com-engineering-guide

If you want the deeper technical SEO inspection workbook and local Python page-inspector toolkit, you can also start with the free eight-page sample of *Technical SEO in the Age of Agentic AI*:
https://hustle-revenue-path.michaelh-rley.chatgpt.site/field-guide
