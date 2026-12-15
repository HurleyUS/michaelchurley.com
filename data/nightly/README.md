# Nightly public publication contract

Everything here is public source data. HTML, React payloads, Markdown, and the
combined AI-readable site export use it. `/nightly` remains indexable.

## Files

- `reports/YYYY-MM-DD.json`: `{ date, label?, timezone?, meta, shipped[], landed[] }`
- `meta`: only `tldr?`, `windowEt?`, `windowUtc?`, and recorded `xPostsMeasured?`.
- Project cards: `title`, `kind`, `summary`, and at least one reviewed public
  `links[]` source; optional `bullets`, `quote`, `metrics`, and `when`.
- `metrics.json`: `{ date, productivity, audience, source?, links? }`.
  `public-project-cards` productivity counts retained in-window project cards,
  excluding `outside` cards. It is an activity index, not a deployment count.
  Audience values require reviewed public source links or approved archived provenance; omit unsupported measurements.
  Filler must use `seed-placeholder`.

Report date D summarizes D at 05:00 through D+1 at 05:00 America/New_York
(exclusive). Use the label `5am–5am ET` and the work-day date.

- `audience-archive.json` preserves the approved numeric snapshots from commit
  `6ad43ac3a54a5bfc4ec805a041648315d1979907`: 33 daily impression values,
  18 engagement records, and 42 recorded post counts. These are historical
  snapshots, not newly verified provider measurements. Do not restore source
  prose, private evidence, or old operational notes with the numbers.
- `archivedFrom` identifies that approved source commit on metric points and
  numeric audience cards. It never substitutes for sources on project cards.
- Missing audience values remain missing; zero is a measurement only when
  explicitly recorded. Audience charts retain gaps for unmeasured days.
- Local archive validation and regression tests prevent existing numeric snapshots
  from being cleared, altered, or replaced by invented values during a cleanup.

## Content review

Publish completed public project work and clearly labeled public PR activity or
announcements supported by sources accessible without signing in. Review every
field, including summaries, quotes, bullets, link labels, metrics, and metadata.
A public repository link does not make private operational context publishable.

Never include `inbox`, `loops`, or `notes` sections (even when empty) — the
publication contract rejects unknown top-level keys and non-public sections.
Lists of private follow-up items must never appear in the public report; send
them privately instead.

Strictly exclude financial data (money figures, revenue, MRR/ARR, invoices,
Stripe, billing, payments, debts, collections, settlements, payroll, or bank
details), calendar entries, personal meetings or appointments, email links,
personal or private engagements, client work, job-search activity, credentials
and security administration, private support conversations, private network
addresses, and private operational status. Do not move excluded copy to another
card, notes, metadata, test fixture, commit message, or public log. When public
evidence is missing, omit the item; do not substitute inferred achievements or
chart totals.

`lib/nightly/publication.ts` strictly validates the public contract (`parsePublicReport`
and `parsePublicMetrics`), rejecting unknown fields, excluded sections, common
private-content patterns, and links outside reviewed public source paths.
At build and render time, `lib/nightly/data.ts` fails soft per report and per
metric entry so one malformed file cannot break the whole site build:
- Harmless legacy drift (empty `inbox: []` / `loops: []` keys or unambiguous
  public-work `kind` aliases such as `landed` → `shipped`) is normalized on a
  clone before strict schema validation, with a sanitized warning log.
- Unrecoverable or tainted reports (private copy, non-empty `inbox`/`loops`/`notes`,
  unreviewed links, unknown/private `kind` values, invalid JSON, or date
  mismatches) are skipped per report with a closed-set sanitized warning log
  (never echoing raw values, paths, or Zod issues), excluded from `/nightly`,
  `/sitemap.xml`, `/llms-full.txt`, and `generateStaticParams`, and return HTTP 404.

These runtime checks are necessary defense in depth but cannot replace human
review of meaning or current source access. Adding a source requires checking
anonymous access and reviewing its content.

## Local preparation and validation

1. Re-check current main and use an isolated worktree to preserve concurrent work.
2. Review all changed report fields against their public sources.
3. Run `bun run validate:nightly -- --strict`, `bun test __tests__/lib/nightly-publication.test.tsx`,
   `bun tsc`, and `bun lint --fix`. Default `bun run validate:nightly` fails soft
   on normalized or non-privacy per-report schema drift (exiting `0` with
   warnings) while failing closed (exiting `1`) on active privacy/source
   violations, unparseable JSON, stray entries, or archived-snapshot tampering.
   Use `--strict` when authoring or publishing a new daily report to fail on any
   normalization, skip, duplicate date, orphan metric, or activity mismatch.
   Note: `scripts/lint.mts` parses tracked `*.json` files before running
   `validate:nightly`, so syntactically invalid JSON still fails `bun lint` even
   though `next build` skips corrupt reports per file.
4. Check dashboard, every dated HTML and Markdown report, and combined site export.
   Feeds currently contain blog posts only; re-check any new consumer.
5. Commit a sanitized category summary and publish without waiting for approval.

Web production builds use Blacksmith through the GitHub organization and deploy
archived Vercel prebuilt output. Local checks do not deploy. Replacing current
reports does not remove old Git history, immutable deployments, or third-party
search/cache copies; do not rewrite history as part of a report correction.
