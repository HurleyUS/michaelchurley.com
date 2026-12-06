# Technical SEO Field Guide ($49 / $249) — Checkout Verification Audit

**Audit timestamp (UTC):** `2026-12-06T19:21:00Z`  
**Scope:** Read-only pre-payment verification of the Field Guide landing page, companion sample/license assets, CTA link mapping, and hosted Stripe Checkout rendering.  
**Repo reference:** `lib/site-profile.ts` (`PROFILE.fieldGuideUrl` -> `https://hustle-revenue-path.michaelh-rley.chatgpt.site/field-guide`), exposed publicly in `lib/llms.ts` (`/llms.txt`) and linked from `lib/bestwnc-guide-post.ts`.  
**Local repo Stripe status:** `HurleyUS/michaelchurley.com` has no `stripe` dependency in `package.json`, no Stripe checkout/webhook routes in `app/`, and no `STRIPE_SECRET_KEY` in `.env.local`. Checkout is handled externally via hosted Stripe Payment Links on the Field Guide landing page.

---

## 1. Verified Pre-Payment Surfaces (PASS)

### Landing Page & Companion Assets

| Surface | HTTP Status | MIME `Content-Type` | Byte Size | Integrity Check |
| --- | --- | --- | --- | --- |
| `/field-guide` | 200 | `text/html; charset=utf-8` | 33,684 | Rendered cleanly in headless Chrome; zero page errors |
| `/technical-seo-field-guide-sample.html` | 200 | `text/html` | 20,890 | Valid HTML sample |
| `/technical-seo-field-guide-sample.pdf` | 200 | `application/pdf` | 63,305 | Verified `%PDF-1.4` magic bytes (not a soft-404) |
| `/field-guide-license.txt` | 200 | `text/plain` | 2,001 | Verified Individual (1 person) vs. Team (up to 5 people incl. contractors) scope |
| `/field-guide-cover.png` | 200 | `image/png` | 67,399 | Verified PNG signature (`89504e470d0a1a0a`) |

### Hosted Stripe Checkout Rendering (Read-Only, Zero Submissions)

| Tier | Landing CTA Label | Checkout Brand | Rendered SKU & Price | Payment Mode | Page Errors |
| --- | --- | --- | --- | --- | --- |
| Individual | `Buy the individual edition` | `HLaunch` | `Technical SEO in the Age of Agentic AI — Individual professional-use license`, `$49.00` USD one-time | **Stripe Live mode** (`Test data not accepted`) | 0 |
| Team | `Buy the team edition` | `HLaunch` | `Technical SEO in the Age of Agentic AI — Team license — up to five people`, `$249.00` USD one-time | **Stripe Live mode** (`Test data not accepted`) | 0 |

- Verified landing-page CTA `href` attributes are **unswapped** (Individual CTA opens the `$49.00` SKU; Team CTA opens the `$249.00` SKU).
- Verified both hosted Stripe Checkout pages render active payment forms (Card, US bank account, Cash App Pay, Klarna, Afterpay) and active `Pay` buttons with refund/delivery terms matching `/field-guide` and `/field-guide-license.txt` ("Files emailed within one business day. 14-day refund on request.").

---

## 2. Explicitly Unverified by Policy (Requires Stripe Test-Mode Links)

Because both hosted Stripe Payment Links operate exclusively in **Stripe Live mode** (`"Payment mode: Live mode. Test data not accepted."`), and policy strictly prohibits live purchases, entering test cards/emails into Live Checkout, or creating/modifying live Stripe products/prices/links:

- **Not tested:** Card submission / payment authorization (`4242...` test card rejected by Live mode)
- **Not tested:** 3D Secure / payment method redirect handling
- **Not tested:** Post-payment success redirect URL
- **Not tested:** Stripe webhook delivery or order logging (no Stripe webhook exists in `HurleyUS/michaelchurley.com`)
- **Not tested:** Stripe receipt email and manual 1-business-day digital package delivery

## 3. Recommended Follow-Up for Michael

1. Create paired **Stripe Test-mode** Payment Links (Individual `$49` and Team `$249`) in the Stripe Test dashboard if end-to-end automated checkout/delivery regression testing is desired without touching live billing.
2. Confirm the manual fulfillment inbox/alert on `HLaunch` Stripe Live purchases is monitored so 1-business-day delivery SLA stays intact.
