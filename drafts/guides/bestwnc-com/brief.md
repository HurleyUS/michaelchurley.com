# Content Factory Brief — BestWNC Engineering Guide

**Status:** Draft pack ready for Michael (guide wired to `/blog/bestwnc-com-engineering-guide`; social copy and standalone edition strictly draft-only — nothing posted, sent, or emailed).  
**Prepared:** 2026-12-06  
**Subject product:** BestWNC ([bestwnc.com](https://www.bestwnc.com/)) — Western North Carolina local business directory  
**Source baseline:** Private `HurleyUS/bestwnc.com` main branch at commit `532177b` (262 commits, including PRs #109–#112)  
**Canonical public guide:** `https://www.michaelchurley.com/blog/bestwnc-com-engineering-guide`  
**Companion launch build log:** `https://www.michaelchurley.com/blog/bestwnc-honest-analytics-local-directory`

## Target Audience

- Indie builders and agency engineers shipping Next.js 16 + Convex + Clerk + Stripe applications.
- Local-SEO and directory operators looking for real production trade-offs rather than toy boilerplate.

## Seven Verified Engineering Patterns Covered

1. **Next.js 16 `proxy.ts` explicit allowlist matcher:** Keeping browser-session auth on owner routes while letting signed Stripe webhooks reach `/api/stripe/webhook`.
2. **Identity-bound ownership claims (`convex/claims.ts`):** Requiring `emailVerified === true`, stripping tokens in `publicClaim()`, enforcing 5-day expiry and 60-second retry throttling, and failing closed when mailbox proof is missing.
3. **Server-authoritative Stripe billing and Convex capability bridge (`lib/billing.ts`, `lib/stripe-products.ts`, `lib/server/billing-sync.ts`, `convex/http.ts`, `convex/stripe.ts`):** Defining plans and manual add-ons in code, returning HTTP 503 on unimplemented boosts, requiring `payment_status === "paid"`, keeping manual add-ons `pending`, and isolating subscription patches inside Convex `internalMutation`.
4. **Honest owner analytics (`app/api/dashboard/analytics/route.ts` and `app/dashboard/[slug]/analytics/client.tsx`):** Decoupling the authenticated JSON API (which returns `null` + `availability` for unmeasured period fields and `Cache-Control: private, no-store`) from the owner dashboard UI (which reads `api.businesses.getBySlug` directly and labels unmeasured metrics `"Unavailable"`).
5. **Quiet-success honeypots and conversion integrity (PR #111 and PR #112):** Returning quiet HTTP 200 on bot submissions without database writes or emails, paired with server-side and client-side PostHog guards so blocked bots never register as real conversions.
6. **Crawlable directory SEO and Bun/Vercel production release hygiene:** Examining `app/robots.ts`, `vercel.json`, the static-only `app/sitemap.ts` gap, the `isSponsored` noindex pitfall on listing metadata, build-time `dependencies` for `bun install --production --frozen-lockfile`, and `lib/env.ts` build-time scope.
7. **Reusable production audit checklist and FAQ:** Actionable verification steps bridging naturally to the *Technical SEO in the Age of Agentic AI* Field Guide and `/book`.

## Assets Produced

- `public/blog/bestwnc-com-engineering-guide/cover.png` (1200×630 PNG, Catppuccin Mocha high-contrast OG card, safe-zone padded for 16:9 crop)
- `public/blog/bestwnc-com-engineering-guide/trust-and-billing-bridge.svg` (960×420 self-contained WCAG 2.1 AA architecture diagram)
- `public/blog/bestwnc-com-engineering-guide/honeypot-conversion-guard.svg` (960×400 self-contained WCAG 2.1 AA flow diagram)

## Policy Guardrails Verified

- Zero revenue or currency figures on public pages, metadata, diagrams, or cover art.
- Zero live anti-abuse sentinel disclosures or unpatched live endpoint roadmaps in public files.
- Zero automated sends, social posts, emails, or live Stripe changes.
