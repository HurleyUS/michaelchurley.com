---
title: "Hustlemail Guide: Multi-Domain Email on Next.js & Convex"
slug: "hustlemail-production-guide"
excerpt: "Production guide from mail.hustlelaunch.com: per-domain DKIM, Resend custom-domain gates, Svix inbound webhooks, draft autosave, and outbound retries."
publishedAt: "2026-12-18T06:00:00Z"
coverImage: "/blog/hustlemail-production-guide/cover.png"
tags: ["guide", "nextjs", "convex", "clerk", "resend", "hustlemail", "mail.hustlelaunch.com", "email", "dkim", "architecture", "security"]
featured: true
published: true
---

## Who

I wrote this guide for engineers building multi-domain email or transactional mail platforms on Next.js 16, Convex, Clerk, and Resend who need concrete patterns for key isolation, webhook security, and retry hygiene.

## What

This walkthrough covers the production architecture I built for [Hustlemail](https://mail.hustlelaunch.com) (66 commits and 6 automated test suites): per-domain RSA-2048 DKIM keys encrypted with HKDF-SHA256 and AES-256-GCM, dual-verified custom sending, pure Web Crypto Svix webhook routing, private draft autosave, a 23-hour idempotent retry queue, and auth-scoped attachment streaming.

## Where

Hustlemail runs live at [mail.hustlelaunch.com](https://mail.hustlelaunch.com) as a Turborepo monorepo on Vercel, Convex, Clerk, and Resend — separate from the archived `hustlemail-com` lander and the standalone `codemail` prototype.

## When

I built and hardened this mail platform through 2026 and compiled this architectural audit on December 18, 2026 directly from the main branch and its six Bun test suites.

## Why

Email apps fail quietly and expensively when DKIM private keys sit in readable tables, inbound webhooks leak BCC recipients across shared accounts, or retries duplicate outbound messages. I wrote every enforcement boundary down so none of them live only in commit history.

## Overview and architecture map

This engineering guide documents the production architecture I built behind [Hustlemail](https://mail.hustlelaunch.com), a multi-domain email and webmail SaaS built on Next.js 16.1.6, React 19, Tailwind CSS v4, Convex (24 tables), Clerk authentication and feature entitlements, Resend transactional and receiving APIs, a TipTap rich composer, and Turborepo workspace packages (`@hustlemail/config` and `@hustlemail/cli`) backed by 66 commits and 6 automated test suites on its main branch. To disambiguate across sibling email experiments in the same portfolio, Hustlemail (`mail.hustlelaunch.com`) is the live Next.js, Convex, Clerk, and Resend multi-domain email application—distinct from both the earlier archived `hustlemail-com` marketing shell and the standalone `codemail` prototype.

Mail delivery, domain provisioning, and webmail state cross six explicit boundaries: Next.js 16 `proxy.ts` shields authenticated `/mail` and `/dashboard` routes while keeping public acquisition, comparison, and pricing routes outside Clerk handshakes; Convex Node actions generate per-domain RSA-2048 DKIM keys encrypted at rest with HKDF-SHA256 and AES-256-GCM while bounded DNS crons verify propagation with compare-and-swap fencing tokens; server-to-server HMAC tokens gate Resend custom-domain syncing, dual-verified custom sending, and self-only test emails; pure Web Crypto Svix verifiers route inbound mail and outbound delivery webhooks without leaking BCC recipients or touching sibling apps on the same Resend account; dual-layer draft autosave pairs with a 23-hour idempotent outbound retry queue; and auth-scoped Convex File Storage streams attachments with zero public CDN URLs alongside 18 database indexes on `messages` and single-budget cascade cleanup.

### What you will learn

- How to isolate per-domain RSA-2048 DKIM private keys in an internal-only Convex table encrypted with HKDF-SHA256, AES-256-GCM, and domain-bound AAD, plus zero-downtime two-step key rotation.
- How to combine local DNS/DKIM ownership proofs with Resend domain verification using fail-closed send-path gates, server-to-server HMAC entitlement tokens, and deletion-proof rate-limit tables.
- How to verify Svix Resend webhooks in Convex V8 isolates, resolve inbound recipients before fetching payloads from Resend Receiving, run ReDoS-free inbox rules, and auto-suppress only single-recipient hard bounces and complaints while protecting BCC privacy.
- How to build dual-layer private draft autosave (debounced Convex mutations plus SSR-safe local backup without persisting BCC) alongside an equal-jitter outbound retry queue bounded inside Resend's 24-hour idempotency window.
- How to serve attachments exclusively through auth-scoped Convex HTTP routes with hardened download headers, active-content sniffing, 18 database indexes on `messages`, and single-budget cascade cleanup.
- How to keep public comparison, use-case, estimator, and static Open Graph card routes cleanly crawlable outside Clerk middleware while documenting honest multi-package scope gaps.

### Table of contents

1. [Chapter 1: Per-domain RSA-2048 DKIM keygen, encryption, and rotation](#chapter-1-per-domain-rsa-2048-dkim-keygen-encryption-and-rotation)
2. [Chapter 2: Custom-domain sending readiness, Resend sync, and test emails](#chapter-2-custom-domain-sending-readiness-resend-sync-and-test-emails)
3. [Chapter 3: Signed Resend inbound ingestion, inbox rules, and delivery webhooks](#chapter-3-signed-resend-inbound-ingestion-inbox-rules-and-delivery-webhooks)
4. [Chapter 4: Private draft auto-save and resilient outbound retry queue](#chapter-4-private-draft-auto-save-and-resilient-outbound-retry-queue)
5. [Chapter 5: Zero-public-URL attachments, zero-filter indexes, and bounded cleanup](#chapter-5-zero-public-url-attachments-zero-filter-indexes-and-bounded-cleanup)
6. [Chapter 6: Public SEO routes, unlimited-mailbox estimator, and static OG cards](#chapter-6-public-seo-routes-unlimited-mailbox-estimator-and-static-og-cards)
7. [Chapter 7: Config-as-code monorepo, verification suites, and honest scope](#chapter-7-config-as-code-monorepo-verification-suites-and-honest-scope)
8. [Production readiness checklist](#production-readiness-checklist)
9. [Reference links](#reference-links)

## Chapter 1: Per-domain RSA-2048 DKIM keygen, encryption, and rotation

Multi-domain email platforms fail fast when private signing material sits in client-readable domain documents or when DNS polling hammers resolvers without backoff. Hustlemail splits domain metadata from key material across two Convex tables (`domains` and internal-only `domainDkimKeys`) and enforces a strict runtime boundary between Node.js cryptography and V8 database queries.

### Six enforcement boundaries across the stack

| Boundary | Module | Concrete defense |
| --- | --- | --- |
| Request routing | `apps/web/proxy.ts` | Protects `/mail` and `/dashboard` while keeping SEO routes outside Clerk |
| DKIM and DNS | `convex/lib/dkim_node.ts` and `dns_verify.ts` | HKDF + AES-256-GCM encrypted keys, CAS fencing locks, 12-step backoff |
| Resend sync and send gate | `convex/lib/resend_domains.ts` and `apps/web/lib/api/send.ts` | Rejects reserved domains, demands local DKIM proof, dual-verified `from` |
| Inbound and delivery webhooks | `convex/lib/svix.ts`, `inbound.ts`, and `delivery.ts` | Fail-closed Web Crypto Svix HMAC, pre-fetch routing, non-PII BCC state |
| Drafts and outbound retries | `convex/lib/drafts.ts`, `outbound.ts`, and `outbound_worker.ts` | Private per-user drafts, 5-attempt equal jitter, 23h idempotency cutoff |
| Storage and cleanup | `convex/lib/attachments.ts`, `http.ts`, and `cleanup.ts` | Zero `getUrl`, sandboxed headers, 18 message indexes, staged purges |

One architectural distinction matters immediately: outbound webmail in `convex/lib/outbound_worker.ts` sends through Resend's REST API (`POST https://api.resend.com/emails`), where Resend applies SMTP DKIM signing using its own synced domain DNS records. Hustlemail still generates and verifies per-domain RSA-2048 keys for two deliberate reasons: local DKIM DNS verification proves real tenant domain ownership before Hustlemail will ever adopt a pre-existing Resend domain record (`dns_ownership_required`) or unlock `isDomainSendReady`, and `convex/dkimActions.ts:signEmailWithDKIM` (`signDkimHeader`) provides RFC 6376 `relaxed/relaxed` RSA-SHA256 signing ready for direct-relay paths.

### Authenticated envelope encryption and key rollover

Inside `convex/lib/dkim_node.ts` (marked `"use node";` on line 1 so Convex bundles it exclusively in Node.js), `generateDkimKeyPair()` creates a 2048-bit RSA keypair with SPKI DER public keys and PKCS#8 PEM private keys paired with a CSPRNG selector (`hm<YYYYMM><8-hex>`, staying within 16 characters to fit RFC 1035 budgets even on 220-character domains). Public queries read `domains` through `toSafeDomain()` in `convex/lib/limits.ts`, which strips the deprecated legacy `dkimPrivateKey` field; live private keys live exclusively in `domainDkimKeys`, never queried by any public Convex function.

Every private key PEM is encrypted before storage using HKDF-SHA256 with a random 16-byte salt (`info = "hustlemail:dkim-private-key:v1"`), AES-256-GCM with a random 12-byte IV, an explicit 16-byte authentication tag, and domain-plus-selector AAD (`${domainId}:${selector}:v1`) so ciphertext cannot be transplanted across domains or selectors:

```ts
export function encryptDkimPrivateKey(
  privateKeyPem: string,
  aad: string,
  primaryKey: Buffer
): string {
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const derivedKey = deriveRecordEncryptionKey(primaryKey, salt);
  try {
    const cipher = crypto.createCipheriv(
      "aes-256-gcm",
      derivedKey,
      iv,
      { authTagLength: 16 }
    );
    cipher.setAAD(Buffer.from(aad, "utf8"));
    const ct = Buffer.concat([
      cipher.update(Buffer.from(privateKeyPem, "utf8")),
      cipher.final(),
    ]);
    return [
      "v1",
      salt.toString("base64"),
      iv.toString("base64"),
      cipher.getAuthTag().toString("base64"),
      ct.toString("base64"),
    ].join(":");
  } finally {
    derivedKey.fill(0);
  }
}
```

Three subtle details harden this envelope in production: `derivedKey.fill(0)` wipes the per-record key buffer inside `finally`; `parseMasterEncryptionKey()` checks even-length pure hex strings before length gating so weak 44–60 character hex inputs (176–240 bits) can never accidentally fall through into base64 decoding; and `resolveDkimEncryptionKeys()` supports an optional decrypt-only `DKIM_ENCRYPTION_KEY_PREVIOUS` rollover key while failing closed if either key is malformed or weaker than 256 bits.

### Zero-downtime DKIM rotation and CAS-fenced DNS verification

Key rotation runs as an explicit two-step flow in `convex/domainActions.ts` so active traffic never breaks during DNS propagation. First, `prepareDkimRotation` generates a fresh RSA-2048 keypair (`convex/dkimActions.ts:generateAndStoreDKIMKeys` handles initial generation) and stages it in `domainDkimKeys` with `status: "staging"`, returning the exact `<selector>._domainkey` TXT value plus 255-byte zone-file splits (`formatZoneFileTxtValue()` in `convex/lib/dkim_shared.ts`). Second, `completeDkimRotation` performs a live server-side DNS lookup via `verifyDkimSelectorOnly()` and invokes `internal.domains.promoteStagedDkimKey` (defined in `convex/domains.ts`, handler in `convex/lib/domains.ts`) to promote the staged key to `"active"` and retire the prior key strictly after an exact SPKI public-key match succeeds.

For ongoing DNS verification (MX, SPF, exact DKIM TXT, and DMARC), `convex/crons.ts` invokes `internal.domainActions.runScheduledVerificationBatch` every 10 minutes. Each tick processes at most `MAX_SCHEDULED_VERIFY_BATCH = 10` due domains from the composite `by_dns_state_next_check` index, acquires a compare-and-swap fencing token (`dnsVerifyLockId`) with a 5-minute lease (`DNS_VERIFY_LEASE_MS`), and follows a 12-attempt stepped schedule (`DNS_RETRY_BACKOFF_MS` in `convex/lib/dkim_shared.ts`: `2m`, `5m`, `10m`, `15m`, `30m`, `1h`, `2h`, `4h`, `6h`, `8h`, `12h`, `12h`—spanning roughly 48 hours of propagation) before marking unpropagated domains failed.

## Chapter 2: Custom-domain sending readiness, Resend sync, and test emails

Verifying local DNS records proves a customer controls their domain, yet sending custom-domain mail through Resend fails unless Resend itself has registered and verified that domain. Treating either check in isolation opens spoofing risks (claiming a domain already verified in a shared Resend account) or broken sends (attempting to send from an unverified `From` address).

### Self-serve Resend domain sync with ownership preconditions

`convex/lib/resend_domains.ts` implements a pure, zero-SDK Resend Domains REST client directly on `fetch` with strict defensive guardrails:

- **Reserved platform domain blocklist:** Before issuing any HTTP call, `isReservedPlatformResendDomain()` rejects `hustlelaunch.com`, `*.hustlelaunch.com`, `resend.dev`, `*.resend.dev`, `HUSTLEMAIL_DOMAIN`, and optional `RESERVED_PLATFORM_DOMAINS`.
- **Bounded transport and parsing:** Every request sets `redirect: "error"`, enforces overall deadlines (`RESEND_SYNC_DEADLINE_MS = 20_000`, `RESEND_VERIFY_DEADLINE_MS = 8_000`), caps responses at `256 KiB` with `body?.cancel()` on abort, and drops malformed or oversized DNS records rather than silently truncating copyable values with ellipses.
- **No blind domain adoption:** If `POST /domains` reports a duplicate domain in the shared Resend account, the client paginates at most `MAX_RESEND_LIST_PAGES = 10` pages (`100` items per page) to look it up—and refuses to adopt an already-verified or partially-verified Resend domain unless Hustlemail's own local per-domain RSA-2048 DKIM/DNS verification has already passed (`dns_ownership_required`).

### Domain-separated HMAC Pro gates and deletion-proof rate limits

Because Clerk billing entitlements live on the Next.js server while domain mutations execute in Convex, Hustlemail bridges the boundary using short-lived, domain-separated HMAC-SHA256 tokens (`convex/lib/pro_gate.ts` and `apps/web/lib/pro-gate.ts`). Using pure Web Crypto `crypto.subtle`, the Next.js API routes derive an isolated subkey under `"hustlemail:pro-feature-gate:v1"` and bind `(userId, mailboxIdOrDomainScope, action, targetDigest)` with a 5-minute TTL and 60-second clock skew tolerance. That single primitive protects `POST /api/domains/resend` (`"domains:resendSync"` in `apps/web/lib/api/domains-resend.ts`), `POST /api/domains/test-email` (`"domains:testEmail"`), and Pro-gated custom label (`labels:*`) and inbox-rule (`rules:*`) routes without ever exposing the signed token to the browser.

Rate-limit counters sit deliberately outside `users` and `domains` inside three internal-only tables (`resendSyncRateLimits`, `testEmailRateLimits`, and `activationEventRateLimits`, each indexed by `by_owner_clerk_id`). Deleting and recreating a user row or fanning out disposable domains cannot reset the 10-second Resend sync cooldown, the 20-syncs-per-day cap (`MAX_DAILY_RESEND_SYNCS_PER_OWNER`), or test-email quotas.

### Fail-closed custom-domain send gate and self-only diagnostic test email

Both `convex/lib/dkim_shared.ts` and `apps/web/lib/domains.ts` expose `isDomainResendVerified()`, paired with `isEffectiveResendVerified()` for member-safe Compose projections where Convex strips raw `resendDomainId` values and returns a server-evaluated boolean `resendVerified`. Inside `apps/web/lib/api/send.ts`, the outbound sender address unlocks custom-domain sending strictly when local DNS/DKIM and Resend verification both pass:

```ts
export function isEffectiveResendVerified(domain: {
  status?: string | null;
  resendDomainId?: string | null;
  resendStatus?: string | null;
  resendVerified?: boolean | null;
}): boolean {
  if (domain.status === "suspended") return false;
  if (typeof domain.resendVerified === "boolean") {
    return domain.resendVerified;
  }
  return isDomainResendVerified(domain);
}

// In apps/web/lib/api/send.ts:
const fromAddress =
  authz.resendVerified === true
    ? authz.address
    : `HustleMail <noreply@${senderDomain}>`;
```

To let domain owners confirm end-to-end delivery without turning a diagnostic button into a spam relay, `POST /api/domains/test-email` (`apps/web/lib/api/domains-test-email.ts`) enforces ten checks before claiming quota: Clerk auth, `managed_outbound` entitlement, strict `{ domainId, mailboxId }` key allowlist, test-mode billing live-relay guard, server secret availability, Clerk Convex JWT, a server-only Clerk Backend API lookup (`clerkClient()`, 8-second timeout) for the caller's own primary verified account email, HMAC-signed `domains:claimTestEmail` (enforcing ownership, non-alias mailbox, send readiness, suppression check, 5-per-UTC-day cap, and 60-second cooldown), in-process delegation to unmodified `handleSendPost` in queued mode, and an explicit `202` DTO that never returns tokens or delivery receipts. `lastTestEmailSentAt` and `lastTestEmailMode` (`"custom"` or `"fallback"`) stamp strictly after a provider 2xx response.

## Chapter 3: Signed Resend inbound ingestion, inbox rules, and delivery webhooks

Hosting multiple products on a single Resend account introduces a quiet multi-tenant hazard: webhook endpoints receive events for every domain on that Resend account unless verified and filtered early. Hustlemail mounts one unified `POST /webhooks/resend` route in `convex/http.ts` backed by pure Web Crypto verification and zero-write sibling isolation.

### Pure Web Crypto Svix verification in Convex V8

`convex/lib/svix.ts` implements `handleResendWebhookRequest()` and `verifySvixSignature()` without Node dependencies. The handler fails closed with HTTP `503` if `RESEND_WEBHOOK_SECRET` is unset, validates bounded `svix-id` (printable ASCII), `svix-timestamp`, and `svix-signature` headers (`400`), enforces a streaming payload byte cap (`413`) before parsing JSON, checks the replay window, and iterates space-delimited `v1` signatures with constant-time comparison to support seamless secret rotation:

```ts
const signedPayload = `${svixId}.${svixTimestamp}.${rawBody}`;
const macBuffer = await crypto.subtle.sign(
  "HMAC",
  cryptoKey,
  encoder.encode(signedPayload)
);
const expectedSig = encodeBase64(new Uint8Array(macBuffer));

const candidates = svixSignature
  .trim()
  .split(/\s+/)
  .slice(0, MAX_SVIX_SIGNATURE_CANDIDATES);
for (const candidate of candidates) {
  const commaIdx = candidate.indexOf(",");
  if (commaIdx <= 0) continue;
  const version = candidate.slice(0, commaIdx);
  const sig = candidate.slice(commaIdx + 1);
  if (version === "v1" && constantTimeEqual(sig, expectedSig)) {
    return { ok: true };
  }
}
```

### Pre-fetch inbound routing, OCC avoidance, and ReDoS-free rules

When `event.eventType === "email.received"`, `convex/lib/inbound.ts` executes four critical reliability steps in order:

1. **Resolve active targets before calling Resend Receiving:** `resolveRecipientTargets` queries only `status === "active"` domains (failing closed if more than one active row matches a domain name) and resolves exact mailbox matches, domain catch-alls, and 1-hop same-domain aliases targeting `personal` or `shared` mailboxes only. If no Hustlemail mailbox matches, the webhook returns HTTP `200` with zero calls to Resend's Receiving API—completely isolating sibling apps sharing the same Resend account.
2. **RFC 5322 spoofing resistance and bounded hydration:** `parseInboundAddress()` scans outside quoted display names so headers containing an `@` symbol inside quotes cannot spoof the extracted address. Content hydration enforces an 8-second per-fetch timeout, a 12-second total hydration deadline, a 4 MiB response cap, and surrogate-safe UTF-8 pre-mutation truncation (`truncateUtf8Safe()`) so oversized payloads never hit Convex's 1 MiB argument limit.
3. **Sequential per-mailbox writes to prevent OCC contention:** When a single inbound email addresses multiple mailboxes on the same domain, `processResendInboundEvent` runs `internal.messages.create` sequentially rather than via `Promise.all`, preventing intra-webhook optimistic concurrency conflicts on shared `domainDailyStats` rows. Partial failures return HTTP `502` so Svix retries safely against `by_mailbox_provider_message_id`.
4. **ReDoS-free server-side inbox rules:** For non-spam deliveries, `convex/lib/rules.ts` evaluates at most `MAX_RULES_PER_MAILBOX = 25` enabled rules using pure case-insensitive substring matching (zero user-supplied regular expressions). To defeat display-name spoofing, `fromContains` checks only normalized `from.address` and `toContains` checks normalized `to` and `cc` addresses individually (alongside `subjectContains` and `hasAttachment`). Empty condition strings are rejected on write and skipped on read so zero-condition rules can never vacuously match, and applied labels are deduplicated and capped at `MAX_RULE_LABELS_APPLIED_PER_MESSAGE = 10` after re-verifying every label belongs to `(mailboxId, domainId)`.

### Outbound delivery state machine, BCC privacy, and selective suppressions

Delivery events (`email.sent`, `email.delivered`, `email.delivery_delayed`, `email.bounced`, `email.complained`) flow into `convex/lib/delivery.ts`. Every event deduplicates first against `deliveryEvents.by_svix_id`. When no matching sent message exists AND `tags.app !== "hustlemail"`, the handler ignores the event with zero database writes; conversely, early-arriving Hustlemail webhooks carrying `tags.app === "hustlemail"` buffer safely in `deliveryEvents` with `applied: false` until the sent message commits.

Two privacy and deliverability choices stand out in `delivery.ts`:

- **Non-PII BCC tracking:** Undisclosed/BCC recipients are never appended to `messages.recipientDeliveries`, and their raw SMTP diagnostic strings are never copied into `messages.deliveryDetails`. Instead, `messages` records only generic aggregate fields (`hiddenDeliveryStatus`, `hiddenDeliveryBounceType`, `hiddenDeliveryUpdatedAt`) while raw diagnostics stay strictly inside owner-only `suppressions` and internal `deliveryEvents`.
- **Single-recipient hard-bounce and complaint suppression:** Auto-suppression writes to `suppressions` (`by_domain_email`) strictly for single-recipient events (`normalizedRecipients.length === 1`) involving permanent/hard bounces or spam complaints—never bulk-suppressing multi-recipient arrays and never suppressing transient soft bounces (`Temporary`, `Undetermined`, `MailboxFull`, `AttachmentRejected`, or 4xx errors).

## Chapter 4: Private draft auto-save and resilient outbound retry queue

Webmail users expect compose windows to survive browser refreshes and transient Resend 5xx outages without sending duplicate messages or leaking half-written replies across shared mailboxes. Hustlemail solves both with private optimistic-concurrency drafts and an idempotent Convex outbound queue.

### Dual-layer private draft autosave without BCC leakage

`apps/web/lib/draft-autosave.ts` pairs a 1000ms debounced Convex save (`DRAFT_AUTOSAVE_DEBOUNCE_MS`) with a 150ms throttled, SSR-safe `localStorage` offline mirror (`DRAFT_LOCAL_MIRROR_THROTTLE_MS`, wrapped in `try/catch` to survive quota limits and private browsing). `normalizeDraftBodyHtml()` collapses TipTap's empty paragraph markup into `""` so opening an untouched Compose sheet never spawns empty server records, and restored HTML from either Convex or local storage passes through `sanitizeEmailHtml()` (`apps/web/lib/mail.ts`) before entering TipTap.

On the Convex side (`convex/lib/drafts.ts`), five invariants govern every mutation:

- **Strict per-user privacy:** Drafts scope to `ownerClerkId === identity.subject` plus live `member`+ RBAC on a non-alias mailbox—shared-mailbox teammates never see each other's drafts.
- **Zero BCC persistence:** `bcc` is intentionally omitted from both `drafts` in Convex and `localStorage` backups, matching Sent BCC privacy across the stack.
- **Optimistic concurrency and resurrection guard:** Each save increments a monotonic `revision` and validates `expectedRevision` (or explicit `forceOverwrite`). If another tab already sent or deleted the draft, `saveDraftHandler` checks both missing `draftId` and `outboundQueue.by_mailbox_compose_key` and returns `{ status: "deleted" }` rather than resurrecting a sent message as a new draft.
- **Bounded storage without autosave read amplification:** Combined `bodyText` + `bodyHtml` is capped at `256 KiB`, `MAX_DRAFTS_PER_USER_MAILBOX = 20` is checked strictly on insert, and `MAX_DRAFT_ATTACHMENTS_PER_MAILBOX = 50` closes free-tier storage bypasses while `userDraftCounters` patches only on create or delete.
- **Drafting before DNS finishes:** Text-only drafts work even on pending-DNS domains so founders can prepare messages while DNS records propagate.

### Equal-jitter outbound retry queue inside Resend's 24-hour key window

When `POST /api/send` runs in queued mode, `apps/web/lib/api/send.ts` mints a 5-minute server-to-server HMAC token (`"hustlemail:outbound-enqueue:v1"` via `apps/web/lib/sent-receipt.ts` and `convex/lib/sent_receipt.ts`) and atomically enqueues into `outboundQueue`, returning HTTP `202`. Deduplication via `outboundQueue.by_mailbox_idempotency_key` executes in O(1) before cap or attachment checks and freezes `fromAddress`, `replyToAddress`, `payloadHash`, headers, and tags so every retry transmits a byte-identical payload with the same Resend `Idempotency-Key`.

`convex/outboundActions.ts` wraps `convex/lib/outbound_worker.ts` (Node runtime), while `convex/lib/outbound.ts` coordinates leases, backoff, and safety cutoffs:

```ts
export const MAX_OUTBOUND_ATTEMPTS = 5;
export const MAX_MANUAL_RETRIES = 10;
export const OUTBOUND_LOCK_LEASE_MS = 120 * 1000;
export const OUTBOUND_BASE_DELAY_MS = 15 * 1000;
export const OUTBOUND_MAX_DELAY_MS = 5 * 60 * 1000;
export const OUTBOUND_MIN_RETRY_AFTER_MS = 5 * 1000;
export const OUTBOUND_IDEMPOTENCY_WINDOW_MS = 23 * 60 * 60 * 1000;

// In convex/lib/outbound_worker.ts:
const controller = new AbortController();
const timer = setTimeout(() => controller.abort(), timeoutMs);
try {
  response = await fetchFn(RESEND_SEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyHeader,
    },
    body: JSON.stringify(bodyPayload),
    signal: controller.signal,
  });
  rawText = await response.text();
} finally {
  clearTimeout(timer);
}
```

Notice five production-grade retry defenses working together here:

1. **Equal-jitter backoff:** `computeOutboundRetryDelayMs()` applies 50%–100% equal jitter on top of `15s * 2^(attempt - 1)` capped at `300s` (honoring `Retry-After` clamped to `[5s, 5m]`). Across `MAX_OUTBOUND_ATTEMPTS = 5`, failures 1 through 4 schedule 4 automatic retries with pre-jitter ceilings of `15s`, `30s`, `60s`, and `120s` before attempt 5 transitions the row to `"failed"`.
2. **Body reads inside the abort budget:** `await response.text()` stays inside the 15-second `AbortController` timer so a stalled response stream cannot wedge a worker past the 120-second `OUTBOUND_LOCK_LEASE_MS`.
3. **23-hour uncertain-delivery cutoff:** Any timeout, network error, expired lease, or 5xx/408/409 response marks `deliveryUncertain: true`. If `firstAttemptAt` crosses `OUTBOUND_IDEMPOTENCY_WINDOW_MS` (23 hours—leaving a 1-hour safety margin inside Resend's 24-hour idempotency TTL), the queue refuses blind retries so an uncertain email is never double-sent after Resend forgets the key.
4. **TOCTOU re-verification on every attempt:** Before each retry attempt fires, Convex re-verifies live mailbox RBAC, non-alias status, `isDomainSendReady(domain)`, and workspace `suppressions`, wiping `bcc` and bodies upon completion or cancellation.
5. **Safe optional-number index scans:** A 2-minute V8 safety-net cron (`internal.outbound.dispatchDueOutboundBatch` in `convex/crons.ts`) sweeps due retries and expired locks using positive lower bounds on `by_status_next_attempt` and `by_status_lock_expires`—sidestepping Convex's well-known trap where `undefined` sorts before positive numbers.

## Chapter 5: Zero-public-URL attachments, zero-filter indexes, and bounded cleanup

Email attachments are one of the highest-risk surfaces in any webmail product: calling `ctx.storage.getUrl()` in Convex hands out unauthenticated CDN URLs that live beyond permission revocations, while naive MIME checks allow active browser payloads to execute on your origin.

### Auth-scoped attachment streaming and anti-hijacking checks

Across the entire Hustlemail repository, `ctx.storage.getUrl` appears zero times. Instead, `convex/http.ts` exposes two Clerk-authenticated endpoints: `GET /attachments/download` (validating Clerk JWT, strict numeric index `0..49`, and mailbox RBAC via `authorizeMessageAttachmentDownload`) and `GET /attachments/pending` (authorizing pending outbound uploads for `POST /api/send` while extending the claim expiry by `CLAIM_PENDING_EXTEND_MS = 30m`). Every download response carries `buildHardenedAttachmentDownloadHeaders()` from `convex/lib/attachments.ts`: forced `Content-Disposition: attachment` with ASCII fallback, RFC 5987 encoding, and Unicode BiDi/control-character stripping; `X-Content-Type-Options: nosniff`; `Content-Security-Policy: default-src 'none'; sandbox`; `Cache-Control: private, no-store`; `Referrer-Policy: no-referrer`; and `X-Frame-Options: DENY`.

Upload and hydration paths enforce strict size and content boundaries: at most 10 outbound attachments (and 10 stored inbound attachments), `5 MB` per single file (clamped by `Math.min(5 MB, domain.config.maxAttachmentSize)`), and `10 MB` total per message. `validateAttachmentPolicy()` blocks executable, script, HTML, and SVG extensions while `hasDisallowedActiveContentSignature()` inspects leading magic bytes. To defeat storage-ID hijacking and cross-tenant delete oracles, `registerPendingAttachmentHandler()` checks `storedAttachments.by_storage_id` AND confirms `metadata._creationTime` falls within the 1-hour `UPLOAD_REGISTRATION_WINDOW_MS` before ever calling `ctx.storage.delete`.

### Eighteen message indexes, O(1) counters, and single-budget cascade cleanup

Convex queries remain fast and predictable on email-scale data only when table scans and `.collect()` calls are banned outright. In `convex/schema.ts`, the `messages` table defines **18 database indexes** (17 zero-filter composite indexes such as `by_mailbox_inbox`, `by_mailbox_unread_inbox`, `by_mailbox_sent`, `by_mailbox_starred`, `by_mailbox_spam`, and `by_mailbox_provider_message_id`, plus 1 single-field `by_provider_message_id` index) alongside 1 full-text search index (`search_messages`). Custom-label folders join through `messageLabels` (`by_mailbox_label_received`) for O(limit) reads, sidebar badges read single `mailboxCounters` and `userDraftCounters` rows, and weekly analytics query at most 7 UTC daily rollup documents from `domainDailyStats` and `mailboxDailyStats`.

Deleting a domain with thousands of messages inside one Convex mutation would exceed Convex's read and write limits. `convex/lib/cleanup.ts:purgeDomainDataBatch` breaks deletion into a single-budget-per-invocation scheduled cascade: **Stage 0 drains `domainDkimKeys` first** so encrypted private key material wipes immediately, followed by `messages` capped at `15` rows per invocation (staying safely under Convex's 16 MiB BytesRead ceiling) and refcounted attachment blob deletion (`deleteStorageBlobIfUnreferenced`). In `convex/crons.ts`, **6 total cron jobs** keep storage bounded: the 2-minute outbound retry sweeper, the 10-minute DNS verification batch, and 4 staggered hourly retention jobs at minutes `:15` (pending attachments older than 2 hours), `:30` (stale drafts older than 30 days and terminal `outboundQueue` rows), `:45` (delivery events), and `:50` (activity logs).

## Chapter 6: Public SEO routes, unlimited-mailbox estimator, and static OG cards

SaaS email platforms often kneecap organic search discovery by wrapping the entire Next.js app in authentication middleware—triggering Clerk development handshakes, `Set-Cookie` headers, or accidental `noindex` directives on landing and comparison pages. Hustlemail enforces a clean separation between public acquisition routes and authenticated webmail surfaces.

### Clerk proxy isolation and canonical acquisition hubs

In `apps/web/proxy.ts` (Next.js 16's middleware replacement), `clerkMiddleware` runs exclusively on matched private app, auth, and API paths while leaving public routes untouched:

```ts
export const isPrivateRoute = createRouteMatcher([
  "/mail(.*)",
  "/dashboard(.*)",
]);

export default clerkMiddleware(
  async (auth, request) => {
    if (isPrivateRoute(request)) {
      await auth.protect();
    }
  },
  { signInUrl: "/sign-in", signUpUrl: "/sign-up" }
);

export const config = {
  matcher: [
    "/mail/:path*",
    "/dashboard/:path*",
    "/sign-in/:path*",
    "/sign-up/:path*",
    "/(api|trpc)(.*)",
  ],
};
```

Because `/`, `/pricing`, `/compare/*`, `/use-cases/*`, `/demo`, `/privacy`, and `/terms` sit strictly outside that matcher, crawlers and answer engines receive clean static HTML without auth redirects—a contract pinned directly in `apps/web/proxy.test.js`.

`apps/web/lib/acquisition-pages.ts` defines canonical slug allowlists feeding both dynamic route generation and `apps/web/app/sitemap.ts`: three comparison pages (`flat-rate-vs-per-seat-email`, `config-as-code-vs-admin-console-email`, `byo-keys-vs-managed-pro`) and three use-case hubs (`founder-and-indie-team-mailboxes`, `developer-email-infrastructure-as-code`, `agency-multi-domain-email-ops`). Lookups run through `Map.get()` so prototype-chain keys (`__proto__`, `constructor`, `toString`) cleanly return `undefined`. Structured data builders in `apps/web/lib/json-ld.ts` (`serializeJsonLd`, `buildSoftwareApplicationJsonLd`, `buildCollectionPageJsonLd`, `buildWebPageJsonLd`) emit schema markup without raw script injection risks.

### Pure integer-cent mailbox estimator and build-time static OG cards

The interactive flat-rate versus per-seat estimator lives in `apps/web/lib/mailbox-estimator.ts`, intentionally free of React, Clerk, and Convex imports so both SSR components and unit tests execute identical pure logic. It imports settled tier definitions from `apps/web/lib/pricing-tiers.ts`, bounds inputs strictly (`1..20` domains, `1..100` mailboxes), models `HostingMode` (`"managed" | "byo"`), classifies outcomes into explicit `ComparisonState` values (`"no_rate" | "saves" | "matches" | "higher_than_rate"`), ships three presets (`solo-founder`, `growing-team`, `agency-multi-domain`), and performs integer-cent arithmetic with `normalizeZero` protection to eliminate IEEE-754 floating-point drift and `-0` display bugs.

Social preview cards for `/pricing`, `/compare`, `/use-cases`, and `/demo` render through `apps/web/lib/og-card.tsx` as `force-static` Satori `1200x630` PNGs. The renderer uses zero `fetch()` calls, zero external font URLs, and zero remote image elements—making builds deterministic and offline-safe—and explicitly sets lowercase `cache-control: public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800` (`OG_IMAGE_CACHE_CONTROL`) so unhashed PNG routes never inherit `@vercel/og`'s 1-year `immutable` header.

> **Technical SEO and crawl isolation notes:** For auditing middleware boundaries, pre-JavaScript vs rendered HTML, dynamic sitemaps, JSON-LD structured data, and answer-engine discovery like the public acquisition hubs above, I keep the full checklist in my [Technical SEO Field Guide](https://hustle-revenue-path.michaelh-rley.chatgpt.site/field-guide).

## Chapter 7: Config-as-code monorepo, verification suites, and honest scope

Hustlemail organizes its web application, Convex backend, and developer tooling inside a Turborepo monorepo (`apps/web`, `convex/`, `packages/config`, `packages/cli`). `@hustlemail/config` (`packages/config/src/index.ts`) provides Zod schemas (`BoxSchema`, `parseMailConfig`, `generateExampleConfig`) for declaring domains and mailbox topologies in version-controlled `mail.config.ts` files, while `@hustlemail/cli` (`packages/cli/src/index.ts`) wraps Commander and Clack prompts for local scaffolding and DNS diagnostics.

### Six automated test suites guarding invariants

Six focused Bun test suites lock down the invariants documented across this guide:

- `tests/convex.test.js`: verifies DKIM keygen and AES-256-GCM encryption/rollover, CAS-fenced DNS verification, Resend domain sync guards, Svix verification, inbound routing, ReDoS-free rules, delivery/suppression state transitions, drafts, outbound retries, attachments, and staged cleanup.
- `apps/web/mail.test.js`: covers `/api/send` check order, custom-domain vs fallback sender gating, queued retry endpoints, draft autosave reconciliation, HTML sanitization, and bulk triage helpers.
- `apps/web/domains.test.js`: tests `isDomainResendVerified` / `isEffectiveResendVerified`, Resend sync API error mapping, and the 10-step self-only test-email endpoint.
- `apps/web/proxy.test.js`: guards public indexability by ensuring marketing, `/compare/*`, `/use-cases/*`, `/pricing`, and `/demo` stay outside Clerk middleware.
- `apps/web/acquisition.test.js`: validates canonical slug allowlists, prototype-safe `Map.get` lookups, integer-cent mailbox estimator bounds, JSON-LD serialization, and static OG cache headers.
- `apps/web/billing.test.js`: verifies entitlement gates, test-mode live-relay guards, and redirect path sanitization.

### Honest scope notes and sibling architecture comparisons

Good production documentation draws an explicit line between hardened surfaces and unfinished work:

- **CLI MVP stubs:** Inside `packages/cli/src/index.ts`, `setup`, `deploy`, `status`, `dns`, and `test` provide real local config scaffolding and DNS/TCP checks (with `setup` still printing legacy SES DNS instructions), whereas `logs`, `users list`, and `users add` remain MVP stubs returning simulated output.
- **Billing cutover runbook:** Production webmail, domain verification, and entitlement plumbing run live, while activating self-serve live Clerk Production billing has an explicit operator runbook (`docs/billing-cutover.md`) rather than running live self-serve checkout yet.
- **No native IMAP/SMTP sync:** Hustlemail currently operates as an HTTP webmail and Resend-backed API platform; native IMAP and SMTP client sync remains outside the current architecture.

To compare this Next.js 16, Convex, Clerk, and Resend email stack against sibling multi-tenant patterns in the same ecosystem, read the [Mission Control OS production engineering guide](https://www.michaelchurley.com/blog/mission-control-os-production-guide) (TanStack Start, Clerk Organizations, Rust crawl agents, and zero-SDK Stripe webhooks), the [My.HustleLaunch production engineering guide](https://www.michaelchurley.com/blog/my-hustlelaunch-com-production-guide) (Convex Workpool leases and signed WordPress delivery), and the [GetAt.Me production engineering guide](https://www.michaelchurley.com/blog/getat-me-production-guide) (Svix webhooks and Convex egress bounds). For how this site serves `/llms.txt`, `.md` twins, and MCP tools, read [How this site is built for AI search and agents](https://www.michaelchurley.com/aeo).

## Production readiness checklist

Run these twelve checks before shipping a multi-domain Next.js, Convex, Clerk, and Resend email platform:

1. Isolate per-domain RSA-2048 DKIM private keys in an internal-only table encrypted with HKDF-SHA256, AES-256-GCM, and domain-selector AAD, zeroing derived key buffers in `finally` and stripping any legacy key fields from public projections.
2. Require live DNS TXT verification of the staged selector before promoting rotated DKIM keys, and bound scheduled DNS checks with compare-and-swap lock tokens, 5-minute leases, and stepped backoff.
3. Block reserved platform domains before calling Resend's Domains API, enforce strict timeouts and response caps, and refuse adopting pre-verified Resend domains until local DKIM/DNS ownership passes.
4. Keep custom-domain `From` addresses fail-closed until both local DNS/DKIM and Resend domain verification succeed, falling back cleanly to a verified platform sender otherwise.
5. Bridge Next.js Clerk entitlements into Convex mutations with short-lived, domain-separated Web Crypto HMAC tokens and store rate-limit quotas outside user and domain tables so deletion cannot reset caps.
6. Restrict diagnostic test-email endpoints to the signed-in user's own primary verified account email fetched server-side from Clerk, and route sends through the unmodified queued send path.
7. Verify Svix Resend webhooks in V8 with constant-time multi-`v1` comparison, fail closed when the webhook secret is absent, and resolve active recipient targets before calling Resend Receiving so sibling apps incur zero API calls.
8. Process multi-mailbox inbound writes sequentially to prevent OCC contention on daily rollups, evaluate inbox rules strictly with bounded substring matching against normalized addresses, and keep BCC delivery state non-PII while auto-suppressing only single-recipient hard bounces and complaints.
9. Omit BCC from persisted drafts and local backups, guard draft saves with optimistic `revision` checks plus an outbound `composeKey` resurrection guard, and sanitize restored HTML before mounting the editor.
10. Freeze outbound queue payloads under O(1) idempotency keys, keep `response.text()` inside the `AbortController` timeout, use equal-jitter backoff with a 23-hour cutoff on uncertain deliveries, and re-verify RBAC and suppressions on every attempt.
11. Eliminate `ctx.storage.getUrl` everywhere, stream attachments strictly through Clerk-authenticated HTTP actions with sandboxed headers and active-content sniffing, back message views with zero-filter indexes, and purge `domainDkimKeys` first in staged cascade deletes.
12. Exclude public marketing, `/compare/*`, `/use-cases/*`, `/pricing`, and `/demo` routes from Clerk middleware, validate dynamic slugs with `Map.get`, use pure integer-cent math in estimators, and override immutable cache headers on unhashed static OG PNG routes.

## Reference links

- **Live deployment:** The multi-domain webmail workspace, DNS wizard, and estimator run at [Hustlemail](https://mail.hustlelaunch.com).
- **Technical SEO and AEO reference:** My separate [Technical SEO Field Guide](https://hustle-revenue-path.michaelh-rley.chatgpt.site/field-guide) documents middleware crawl hygiene, rendered HTML verification, structured data, and answer-engine discovery.
- **Agent-ready site architecture:** Notes on how this site serves `/llms.txt`, `.md` twins, and MCP tools live at [How this site is built for AI search and agents](https://www.michaelchurley.com/aeo).

Which multi-domain email boundary has caused the trickiest production bug in your stack—coordinating DKIM and provider verification gates, keeping BCC and webhook isolation watertight across shared accounts, or preventing duplicate sends when provider timeouts blur idempotency windows?
