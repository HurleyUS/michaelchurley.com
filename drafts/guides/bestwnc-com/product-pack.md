# Standalone $1.99 Educational Guide Product Pack — BestWNC

**Status:** DRAFT PACKAGING SPEC ONLY — no live Stripe product, price, or payment link has been created. For Michael's manual setup when ready.

## 1. Free Web Guide vs. $1.99 Standalone Downloadable Pack Boundary

| Surface | Included Deliverables | Goal |
| --- | --- | --- |
| Free web guide (`/blog/bestwnc-com-engineering-guide` + `.md` twin) | Complete 7-chapter architecture walkthrough, 2 SVG diagrams, audit checklist, and FAQ | Organic SEO/AEO discovery, developer authority, and top-of-funnel trust |
| $1.99 standalone pack (optional paid download) | Offline printable PDF + clean offline HTML edition, copy-pasteable CSV engineering audit ledger, and sanitized starter reference snippets (`proxy.ts` allowlist template, Convex `internalMutation` capability bridge template, `null`-typed analytics contract, and conversion-safe honeypot helper) | Low-friction entry-tier digital product for solo builders and agency teams |
| $49 Individual / $249 Team Field Guide (`Technical SEO in the Age of Agentic AI`) | 68-page reading edition, workbook, 4 sector playbooks, 5 editable CSV forms, 3 SVG diagrams, and tested local Python page-inspector toolkit | Flagship practitioner and team conversion offer |

## 2. Draft Stripe Payment Link Setup Spec (For Manual Creation by Michael)

- **Product name:** `BestWNC Engineering Guide — Production Patterns Pack (Next.js 16, Convex & Stripe)`
- **Pricing:** `$1.99` USD, one-time payment (no subscription, no recurring charge)
- **Checkout description:** `Offline PDF and HTML edition of the 7-chapter BestWNC Engineering Guide, plus an editable audit checklist CSV and sanitized Next.js 16 / Convex / Stripe reference templates. Delivered by email.`
- **Payment mode:** Create both a **Test-mode** Payment Link (for automated end-to-end checkout QA) and a **Live-mode** Payment Link (for production sales) inside Stripe Dashboard.
- **Tax / receipts:** Enable Stripe email receipt; capture customer email at checkout.
- **Delivery workflow:** Deliver the zipped static pack (`bestwnc-engineering-guide-pack.zip`) via automated webhook/Resend fulfillment or manual 1-business-day email dispatch matching the Field Guide flow.
- **Refund policy:** Clear 14-day no-questions-asked refund via email support, matching the Field Guide terms.

## 3. Natural Upsell Ladder into the Field Guide ($49 / $249)

- **Inside the $1.99 pack appendix:** Include a dedicated "From Directory Code to Crawlable Revenue" bridge referencing Chapter 6's real crawlability findings (`sitemap.ts` enumeration, `robots.index` vs. sponsored flags, inquiry conversion verification) and pointing readers to the free 8-page sample of *Technical SEO in the Age of Agentic AI* at `https://hustle-revenue-path.michaelh-rley.chatgpt.site/field-guide`.
- **Order confirmation follow-up (manual/draft):** Offer the free 8-page Field Guide sample as the next step for teams auditing rendering, structured data, and inquiry delivery across client sites.

## 4. Packaging Checklist Before Turning On Sales

- [ ] Export `bestwnc-com-engineering-guide.md` + both SVGs to clean offline HTML and PDF.
- [ ] Bundle sanitized TypeScript starter snippets (zero secrets, zero private business data, zero live anti-abuse sentinels).
- [ ] Add an editable CSV audit checklist matching Chapter 7's 7 verification domains.
- [ ] Create Stripe Test-mode Payment Link and run one full test-card checkout + fulfillment verification.
- [ ] Create Stripe Live-mode Payment Link and wire CTA on the guide or dedicated catalog page once Michael approves live sales.
