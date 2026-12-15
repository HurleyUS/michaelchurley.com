import { afterEach, describe, expect, test } from "bun:test";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { GET as getMarkdownRoute } from "../../app/md/[[...path]]/route";
import * as NightlyLayoutModule from "../../app/nightly/layout";
import NightlyDashboardPage, {
  dynamic as dashboardDynamic,
  metadata as dashboardMetadata,
} from "../../app/nightly/page";
import NightlyReportPage, {
  generateMetadata as generateReportMetadata,
  generateStaticParams as generateReportStaticParams,
  dynamic as reportDynamic,
  dynamicParams as reportDynamicParams,
} from "../../app/nightly/report/[date]/page";
import { GET as getRobotsTxt } from "../../app/robots.txt/route";
import sitemap from "../../app/sitemap";
import archive from "../../data/nightly/audience-archive.json";
import { llmsTxt } from "../../lib/llms";
import { assertAudienceArchive } from "../../lib/nightly/archive";
import { audienceChartData } from "../../lib/nightly/audience";
import {
  getLatestReport,
  getMetrics,
  getNightlyDashboardData,
  getReport,
  listReportDates,
} from "../../lib/nightly/data";
import {
  isPublicSource,
  isValidCalendarDate,
  parsePublicMetric,
  parsePublicMetrics,
  parsePublicReport,
  recoverPublicReport,
  safeParsePublicMetric,
} from "../../lib/nightly/publication";
import { validateNightlyArchive } from "../../lib/nightly/validate";
import { fullSiteMarkdown, pageMarkdown } from "../../lib/page-markdown";
import { SITE_URL } from "../../lib/site-profile";

// Synthetic examples only. Never make a regression fixture out of removed report copy.
const publicCard = {
  title: "Example public release",
  kind: "shipped",
  summary: "Released a public project update.",
  links: [{ label: "Source", href: "https://github.com/michaelmonetized/omadesign" }],
};
function fixture() {
  return {
    date: "2026-10-01",
    meta: { tldr: "Public release." },
    shipped: [structuredClone(publicCard)],
    landed: [],
  };
}
const rejectedCopy = [
  "Example planning meeting with Synthetic Person",
  "Example inbox evidence",
  "Example open loops",
  "Example billing account status",
  "Example private email correspondence",
  "Example support ticket",
  "Example credential rotation",
  "synthetic.person@example.test",
  "Private appointment at 1:1",
  "Private reference https://mail.example.test/message/123",
  "Private local reference /Users/example/private.txt",
  "Stripe checkout webhook update",
  "Synced stripe_customer_id for account",
  "Looked up stripeId in logs",
  `Synthetic key ${["sk", "live", "12345678abcd"].join("_")}`,
  `Synthetic secret ${["whsec", "12345678abcd"].join("_")}`,
  "Charge unit_amount 500",
  "Charge amount_cents 500",
  "Link buy.stripe.com/example",
  "€50 synthetic fee",
  "Paid £100 for hosting",
  "¥2000 synthetic charge",
  "$42 synthetic spend",
  "500 USD synthetic total",
  "Monthly MRR update",
  "Annual ARR update",
  "Outstanding debts review",
  "Settlements processed",
  "Payroll schedule updated",
  "Updated monthly salaries",
  "Bank accounts reconciled",
  "Wire transfers initiated",
  "Collections agency notice",
  "Quarterly taxes filed",
  "PayPal payout queued",
  "QuickBooks export ran",
  "Google Calendar sync failed",
  "Exported calendar events",
  "Link calendar.google.com/event",
  "Booking on cal.com/synthetic",
  "Joined zoom.us/j/123456",
  "Joined meet.google.com/abc-defg",
  "Attached invite.ics file",
  "Standalone .ics file",
  "Calendly slot booked",
  "Confirmed attendees list",
  "Sent RSVP confirmation",
  "Job hunting tracker",
  "Message from recruiter",
  "Follow-up list for Monday",
  "Action items for review",
  "5550100199@vtext.com",
  "tel:+1-555-010-0199",
  "Call 555-010-0199 tomorrow",
  "Private host 192.168.1.42",
  "Private host 10.0.0.5",
  "Private host 172.16.0.10",
  "Tailscale host 100.64.0.1",
  "Local dev server localhost:3000",
  "Tailscale node box.ts.net",
];

const allowedEngineeringCopy = [
  "Reduced tech debt and technical debt across the parser.",
  "Simplified calendar validation for seasonal themes.",
  "Published Codex 29k token-budget audit.",
  "Added asset collections and auto white balance.",
  "Fixed striped background rendering and syntax highlighting.",
  "Bumped runtime version to 10.2.3.",
  "Merged follow-up commits addressing review feedback.",
];

describe("public-only nightly contract", () => {
  test("accepts a source-linked public accomplishment, ordinary times, and safe engineering prose", () => {
    expect(parsePublicReport(fixture()).shipped).toHaveLength(1);
    const report = fixture();
    Object.assign(report.shipped[0], { when: "Oct 1 · 11:16 AM EDT", metrics: { stars: 3 } });
    expect(parsePublicReport(report).shipped).toHaveLength(1);
    for (const copy of allowedEngineeringCopy) {
      const candidate = fixture();
      candidate.shipped[0].summary = copy;
      expect(parsePublicReport(candidate).shipped[0].summary).toBe(copy);
    }
  });

  test("rejects private sections even if empty, plus hidden metadata and card fields", () => {
    for (const field of ["inbox", "loops", "notes"]) {
      expect(() => parsePublicReport({ ...fixture(), [field]: [] })).toThrow(
        "Nightly publication contract rejected data",
      );
    }
    const report = fixture();
    Object.assign(report.meta, { inboxSignalItems: 1 });
    expect(() => parsePublicReport(report)).toThrow();
    const nested = fixture();
    Object.assign(nested.shipped[0], { privateEvidence: "PRIVATE_FIXTURE_VALUE" });
    expect(() => parsePublicReport(nested)).toThrow();
  });

  test("rejects private copy anywhere in a rendered card or summary without echoing it", () => {
    for (const copy of rejectedCopy) {
      for (const field of ["title", "summary", "quote", "when"]) {
        const report = fixture();
        Object.assign(report.shipped[0], { [field]: copy });
        expect(() => parsePublicReport(report)).toThrow(
          "Nightly publication contract rejected data",
        );
      }
      for (const section of ["shipped", "landed"]) {
        const report = fixture();
        Object.assign(report, { [section]: [{ ...publicCard, bullets: [copy] }] });
        expect(() => parsePublicReport(report)).toThrow();
      }
      expect(() => parsePublicReport({ ...fixture(), meta: { tldr: copy } })).toThrow();
      const linked = fixture();
      linked.shipped[0].links[0].label = copy;
      expect(() => parsePublicReport(linked)).toThrow();
    }
  });

  test("requires reviewed public sources and rejects private URL and redirect forms", () => {
    for (const href of [
      "https://mail.google.com/mail/u/0/#inbox/synthetic",
      "mailto:synthetic.person@example.test",
      "https://calendar.example.test/private",
      "https://github.com/example/private-project/pull/1",
      "https://github.com/michaelmonetized/omadesign/settings",
      "https://github.com/michaelmonetized/omadesign?redirect=private",
      "https://github.com/michaelmonetized/%6fmadesign",
      "https://github.com/michaelmonetized/private/../omadesign",
      "https://github.com.evil.example/michaelmonetized/omadesign",
      "https://example@github.com/michaelmonetized/omadesign",
      "file:///tmp/example-private.txt",
    ])
      expect(isPublicSource(href)).toBe(false);
    expect(() =>
      parsePublicReport({ ...fixture(), shipped: [{ ...publicCard, links: [] }] }),
    ).toThrow();
  });

  test("rejects private chart fields and unsupported audience totals", () => {
    const point = {
      date: "2026-10-01",
      productivity: 1,
      audience: {},
      source: "public-project-cards",
    };
    expect(parsePublicMetrics([point])).toHaveLength(1);
    for (const field of ["notes", "revenueUsd", "inboxCount", "accountBalance"]) {
      expect(() => parsePublicMetrics([{ ...point, [field]: "PRIVATE_FIXTURE_VALUE" }])).toThrow();
    }
    expect(() => parsePublicMetrics([{ ...point, audience: { xImpressions: 10 } }])).toThrow();
    expect(() => parsePublicReport({ ...fixture(), date: "2026-02-30" })).toThrow();
  });
});

test("preserves archived audience numbers and missing days independently of prose", async () => {
  const metrics = await getMetrics();
  const reports = await Promise.all(archive.entries.map((entry) => getReport(entry.date)));
  expect(archive.sourceCommit).toBe("6ad43ac3a54a5bfc4ec805a041648315d1979907");
  expect(archive.entries).toHaveLength(42);
  expect(archive.entries.filter((entry) => Object.keys(entry.audience).length > 0)).toHaveLength(
    33,
  );
  expect(archive.entries.filter((entry) => entry.engagement)).toHaveLength(18);
  expect(() => assertAudienceArchive(metrics, reports)).not.toThrow();
  const archivedDates = new Set(archive.entries.map((entry) => entry.date));
  const chart = audienceChartData(metrics).filter((point) => archivedDates.has(point.date));
  expect(chart.filter((point) => point.reach !== null)).toHaveLength(33);
  expect(chart.filter((point) => point.reach === null)).toHaveLength(9);
  expect(chart.find((point) => point.date === "2026-09-18")?.reach).toBe(10687);
  expect(chart.find((point) => point.date === "2026-10-13")?.reach).toBe(85);
  const blanked = structuredClone(metrics);
  blanked[0].audience = {};
  expect(() => assertAudienceArchive(blanked, reports)).toThrow(
    "Archived audience values must be preserved",
  );
  const fabricated = structuredClone(metrics);
  fabricated.find((point) => point.date === "2026-09-04")!.audience = { xImpressions: 0 };
  expect(() => assertAudienceArchive(fabricated, reports)).toThrow();
  const stripped = structuredClone(reports);
  stripped[0]!.landed = [];
  expect(() => assertAudienceArchive(metrics, stripped)).toThrow();
});

test("archived numeric provenance does not permit private copy or unsourced project cards", () => {
  const archived = {
    ...publicCard,
    kind: "audience",
    links: [],
    metrics: { impressions: 0 },
    archivedFrom: archive.sourceCommit,
  };
  expect(
    parsePublicReport({ ...fixture(), landed: [archived] }).landed[0].metrics?.impressions,
  ).toBe(0);
  expect(() =>
    parsePublicReport({ ...fixture(), landed: [{ ...archived, summary: rejectedCopy[0] }] }),
  ).toThrow();
  expect(() =>
    parsePublicReport({ ...fixture(), shipped: [{ ...archived, kind: "shipped" }] }),
  ).toThrow();
  expect(() =>
    parsePublicReport({ ...fixture(), landed: [{ ...archived, archivedFrom: "unknown" }] }),
  ).toThrow();
});

test("every archived date renders only public data in HTML, metadata, and Markdown", async () => {
  const reportsDir = path.join(process.cwd(), "data", "nightly", "reports");
  const reportEntries = await readdir(reportsDir);
  expect(reportEntries.every((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name))).toBe(true);

  const dates = await listReportDates();
  const metrics = await getMetrics();
  expect(dates.length).toBeGreaterThan(0);
  expect(metrics).toHaveLength(dates.length);
  for (const requiredDate of [
    "2026-12-06",
    "2026-12-07",
    "2026-12-08",
    "2026-12-09",
    "2026-12-10",
    "2026-12-11",
    "2026-12-12",
  ]) {
    expect(dates).toContain(requiredDate);
  }

  const forbidden =
    /Inbox(?: as a result| signal)?|Open loops|mail\.google\.com|mailto:|tel:|PRIVATE_FIXTURE_VALUE|[$£€¥]\s*\d|\b(?:stripe|revenue|invoic(?:e|es|ing)|mrr|arr|wrr|usd|payroll|calendly|gcal|google calendar)\b|calendar\.google\.com|vtext\.com|(?<![\d.])192\.168\.\d{1,3}\.\d{1,3}(?![\d.])/i;

  for (const date of dates) {
    const report = await getReport(date);
    expect(report).not.toBeNull();
    if (!report) throw new Error("Missing public report");
    const html = renderToStaticMarkup(
      await NightlyReportPage({ params: Promise.resolve({ date }) }),
    );
    const markdown = await pageMarkdown(["nightly", "report", date]);
    const meta = await generateReportMetadata({ params: Promise.resolve({ date }) });
    expect(html).not.toMatch(forbidden);
    expect(markdown).not.toMatch(forbidden);
    expect(JSON.stringify(meta)).not.toMatch(forbidden);
    expect(html).toContain(`Daily Stand Up Report · ${date}`);
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/nightly/report/${date}`);
    expect(meta.robots).toBeUndefined();
    expect(typeof meta.description).toBe("string");
    expect((meta.description ?? "").length).toBeGreaterThan(10);
    expect((meta.description ?? "").length).toBeLessThanOrEqual(160);
    expect(
      report.landed
        .filter((card) => card.archivedFrom)
        .every(() => html.includes("Archived snapshot") && markdown!.includes("not remeasured")),
    ).toBe(true);
    expect(report.shipped.every((card) => markdown!.includes(card.title))).toBe(true);
    expect(
      report.shipped.flatMap((card) => card.links).every((link) => isPublicSource(link.href)),
    ).toBe(true);
    const point = metrics.find((item) => item.date === date);
    expect(point!.productivity).toBe(
      report.shipped.filter((card) => card.kind !== "outside").length,
    );
  }

  const dashboard = renderToStaticMarkup(await NightlyDashboardPage());
  expect(dashboard).not.toMatch(forbidden);
  expect(dashboard).toContain(dates[0]);
  expect(dashboard).toContain(dates.at(-1) ?? "");
  const nightlyMd = await pageMarkdown(["nightly"]);
  expect(nightlyMd).not.toBeNull();
  expect(nightlyMd).not.toMatch(forbidden);
  expect(JSON.stringify(dashboardMetadata)).not.toMatch(forbidden);

  const fullMd = await fullSiteMarkdown();
  const nightlyMarker = "# Nightly · Daily Stand Up";
  const start = fullMd.indexOf(nightlyMarker);
  expect(start).toBeGreaterThan(-1);
  const end = fullMd.indexOf("\n---\n\n", start);
  const nightlyFullSlice = end === -1 ? fullMd.slice(start) : fullMd.slice(start, end);
  expect(nightlyFullSlice).not.toMatch(forbidden);
});

describe("nightly SEO, indexability, metadata, and 404 contracts", () => {
  test("robots.txt allows /nightly while preserving private disallows and CCBot block", async () => {
    const robots = await getRobotsTxt().text();
    expect(robots).not.toMatch(/Disallow:\s*\/nightly\b/i);
    expect(robots).toContain("Disallow: /api/");
    expect(robots).toContain("Disallow: /manage/");
    expect(robots).toContain("User-agent: CCBot\nDisallow: /");
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });

  test("sitemap includes /nightly and every dated report with valid lastModified and no duplicates", async () => {
    const [entries, dates] = await Promise.all([sitemap(), listReportDates()]);
    const urls = entries.map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);

    const indexEntry = entries.find((entry) => entry.url === `${SITE_URL}/nightly`);
    expect(indexEntry).toBeDefined();
    expect(indexEntry?.lastModified).toBeInstanceOf(Date);
    if (!indexEntry || !(indexEntry.lastModified instanceof Date)) {
      throw new Error("Expected Date lastModified for /nightly");
    }
    expect(Number.isFinite(indexEntry.lastModified.getTime())).toBe(true);

    for (const date of dates) {
      const entry = entries.find((item) => item.url === `${SITE_URL}/nightly/report/${date}`);
      expect(entry).toBeDefined();
      expect(entry?.lastModified).toEqual(new Date(`${date}T00:00:00Z`));
    }
  });

  test("layout omits canonical override, pages keep full OG/Twitter and inherit root googleBot", async () => {
    expect("metadata" in NightlyLayoutModule).toBe(false);
    expect(dashboardDynamic).toBe("force-static");
    expect(dashboardMetadata.alternates?.canonical).toBe(`${SITE_URL}/nightly`);
    expect(dashboardMetadata.robots).toBeUndefined();
    expect(dashboardMetadata.openGraph?.url).toBe(`${SITE_URL}/nightly`);
    expect(dashboardMetadata.openGraph?.siteName).toBe("Michael C. Hurley");
    expect(dashboardMetadata.twitter?.title).toContain("Nightly");

    expect(reportDynamic).toBe("force-static");
    expect(reportDynamicParams).toBe(false);
    const staticParams = await generateReportStaticParams();
    const dates = await listReportDates();
    expect(staticParams.map((p) => p.date)).toEqual(dates);

    for (const date of ["2026-12-07", "2026-12-08"]) {
      const meta = await generateReportMetadata({ params: Promise.resolve({ date }) });
      expect(meta.alternates?.canonical).toBe(`${SITE_URL}/nightly/report/${date}`);
      expect(meta.openGraph?.url).toBe(`${SITE_URL}/nightly/report/${date}`);
      expect(meta.twitter?.title).toContain(date);
    }
  });

  test("missing report dates reject with 404 in metadata and Markdown routes", async () => {
    for (const badDate of ["2099-01-01", "not-a-date"]) {
      await expect(
        generateReportMetadata({ params: Promise.resolve({ date: badDate }) }),
      ).rejects.toThrow(/NEXT_(?:NOT_FOUND|HTTP_ERROR_FALLBACK;404)/);
      const mdRes = await getMarkdownRoute(
        new Request(`${SITE_URL}/nightly/report/${badDate}.md`),
        {
          params: Promise.resolve({ path: ["nightly", "report", badDate] }),
        },
      );
      expect(mdRes.status).toBe(404);
    }

    const okMdRes = await getMarkdownRoute(
      new Request(`${SITE_URL}/nightly/report/2026-12-07.md`),
      {
        params: Promise.resolve({ path: ["nightly", "report", "2026-12-07"] }),
      },
    );
    expect(okMdRes.status).toBe(200);
    expect(await okMdRes.text()).toContain("Daily Stand Up Report · 2026-12-07");
  });

  test("agents.md, index.md, and llms.txt stay aligned on /nightly discoverability", async () => {
    const agentsMd = await pageMarkdown(["agents"]);
    const indexMd = await pageMarkdown(["index"]);
    expect(agentsMd).not.toContain("and `/nightly`");
    expect(indexMd).toContain(`${SITE_URL}/nightly`);
    expect(llmsTxt()).toContain(`${SITE_URL}/nightly`);
  });
});

function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object") {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) {
      deepFreeze(child);
    }
  }
  return value;
}

describe("nightly fail-soft recovery, Dec 7 failure shape, and archive resilience", () => {
  const tempDirs: string[] = [];
  const originalDataRoot = process.env.NIGHTLY_DATA_ROOT;

  async function createTempArchive(options: {
    reports?: Record<string, unknown>;
    rawReports?: Record<string, string>;
    metrics?: unknown;
    rawMetrics?: string;
    audienceArchive?: unknown;
    omitAudienceArchive?: boolean;
  }): Promise<string> {
    const root = await mkdtemp(path.join(os.tmpdir(), "nightly-guard-"));
    tempDirs.push(root);
    const reportsDir = path.join(root, "reports");
    await mkdir(reportsDir, { recursive: true });

    for (const [name, payload] of Object.entries(options.reports ?? {})) {
      await writeFile(path.join(reportsDir, name), JSON.stringify(payload, null, 2));
    }
    for (const [name, raw] of Object.entries(options.rawReports ?? {})) {
      await writeFile(path.join(reportsDir, name), raw);
    }

    if (options.rawMetrics !== undefined) {
      await writeFile(path.join(root, "metrics.json"), options.rawMetrics);
    } else if (options.metrics !== undefined) {
      await writeFile(path.join(root, "metrics.json"), JSON.stringify(options.metrics, null, 2));
    } else {
      await writeFile(path.join(root, "metrics.json"), "[]");
    }

    if (!options.omitAudienceArchive) {
      const archivePayload = options.audienceArchive ?? {
        sourceCommit: archive.sourceCommit,
        entries: [],
      };
      await writeFile(
        path.join(root, "audience-archive.json"),
        JSON.stringify(archivePayload, null, 2),
      );
    }
    return root;
  }

  afterEach(async () => {
    if (originalDataRoot === undefined) {
      delete process.env.NIGHTLY_DATA_ROOT;
    } else {
      process.env.NIGHTLY_DATA_ROOT = originalDataRoot;
    }
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) await rm(dir, { recursive: true, force: true });
    }
  });

  test("normalizes exact Dec 7 failure shape (kind: landed + empty inbox/loops) without mutating input", () => {
    const dec7Shape = deepFreeze({
      date: "2026-12-06",
      label: "5am–5am ET",
      timezone: "America/New_York",
      meta: {
        windowEt: "Dec 6, 2026 · 5:00 AM EST → Dec 7, 2026 · 5:00 AM EST",
        windowUtc: "2026-12-06T10:00:00Z → 2026-12-07T10:00:00Z",
        tldr: "Published public engineering guides and cleaned up tests.",
      },
      shipped: [structuredClone(publicCard)],
      landed: [
        {
          title: "michaelchurley.com · new engineering guides",
          kind: "landed",
          summary: "Published engineering guides and moved tests to bun test.",
          when: "Dec 6 · 4:31 PM EST",
          links: [
            {
              label: "Public source",
              href: "https://github.com/HurleyUS/michaelchurley.com/commit/0fac5d1",
            },
          ],
        },
      ],
      inbox: [],
      loops: [],
    });

    // Strict parser still rejects the Dec 7 failure shape directly.
    expect(() => parsePublicReport(dec7Shape)).toThrow(
      "Nightly publication contract rejected data",
    );

    // Recovery normalizes it cleanly without mutating the frozen input.
    const recovered = recoverPublicReport(dec7Shape);
    expect(recovered.ok).toBe(true);
    if (!recovered.ok) throw new Error("Expected Dec 7 shape to recover");
    expect(recovered.normalized).toBe(true);
    expect(recovered.normalizations).toEqual([
      "stripped_empty_inbox",
      "stripped_empty_loops",
      "normalized_card_kind",
    ]);
    expect(recovered.normalizedKindCount).toBe(1);
    expect(recovered.normalizedKindTargets).toEqual(["shipped"]);
    expect(recovered.report.landed[0]?.kind).toBe("shipped");
    expect("inbox" in recovered.report).toBe(false);
    expect("loops" in recovered.report).toBe(false);
    expect(dec7Shape.landed[0]?.kind).toBe("landed");
  });

  test("normalizes only curated unambiguous public-work kind aliases and rejects unknown or private-intent kinds", () => {
    const allowedAliases: [string, "shipped" | "outside" | "audience" | "measured"][] = [
      ["Shipped", "shipped"],
      ["OUTSIDE", "outside"],
      ["Audience", "audience"],
      ["Measured", "measured"],
      ["landed", "shipped"],
      ["ship", "shipped"],
      ["release", "shipped"],
      ["releases", "shipped"],
      ["pr", "shipped"],
      ["commit", "shipped"],
    ];

    for (const [rawKind, expectedKind] of allowedAliases) {
      const candidate = fixture();
      candidate.shipped[0].kind = rawKind;
      const result = recoverPublicReport(candidate);
      expect(result.ok).toBe(true);
      if (!result.ok) throw new Error(`Expected alias ${rawKind} to recover`);
      expect(result.normalized).toBe(true);
      expect(result.report.shipped[0]?.kind).toBe(expectedKind);
    }

    for (const privateKind of [
      "inbox",
      "email",
      "meeting",
      "billing",
      "internal",
      "private",
      "personal",
      "client",
      "calendar",
      "ops",
      "admin",
      "notes",
      "loops",
      "secret",
      "draft",
    ]) {
      const candidate = fixture();
      candidate.shipped[0].kind = privateKind;
      const result = recoverPublicReport(candidate);
      expect(result).toEqual({ ok: false, reason: "privacy_violation" });
    }

    for (const unknownKind of [
      "foobar",
      "update",
      "milestone",
      "constructor",
      "toString",
      "__proto__",
    ]) {
      const candidate = fixture();
      candidate.shipped[0].kind = unknownKind;
      const result = recoverPublicReport(candidate);
      expect(result).toEqual({ ok: false, reason: "contract_violation" });
    }
  });

  test("guards malformed shapes, prototype pollution, non-empty excluded sections, and privacy precedence", () => {
    for (const badRoot of [null, [], "text", 42, true]) {
      expect(recoverPublicReport(badRoot)).toEqual({ ok: false, reason: "invalid_structure" });
    }
    expect(
      recoverPublicReport({ date: "2026-10-01", meta: null, shipped: [], landed: [] }),
    ).toEqual({ ok: false, reason: "invalid_structure" });
    expect(
      recoverPublicReport({ date: "2026-10-01", meta: {}, shipped: "bad", landed: [] }),
    ).toEqual({ ok: false, reason: "invalid_structure" });
    expect(recoverPublicReport({ ...fixture(), shipped: [null] })).toEqual({
      ok: false,
      reason: "contract_violation",
    });

    // Privacy precedence: broken structure with private copy or non-empty inbox never downgrades to invalid_structure.
    expect(
      recoverPublicReport({ date: "2026-10-01", meta: null, shipped: "bad", note: "$500 spend" }),
    ).toEqual({ ok: false, reason: "privacy_violation" });
    expect(
      recoverPublicReport({ date: "2026-10-01", meta: null, inbox: [{ title: "item" }] }),
    ).toEqual({ ok: false, reason: "excluded_section_nonempty" });

    // Non-empty or non-array inbox/loops/notes are rejected; empty notes is never stripped.
    for (const badExcluded of [
      { inbox: [{ title: "item" }] },
      { loops: ["follow up"] },
      { inbox: null },
      { loops: {} },
      { inbox: "none" },
      { notes: ["item"] },
      { INBOX: [] },
    ]) {
      expect(recoverPublicReport({ ...fixture(), ...badExcluded })).toEqual({
        ok: false,
        reason: "excluded_section_nonempty",
      });
    }
    expect(recoverPublicReport({ ...fixture(), notes: [] })).toEqual({
      ok: false,
      reason: "contract_violation",
    });
    expect(recoverPublicReport({ ...fixture(), meta: { tldr: "Public.", inbox: [] } })).toEqual({
      ok: false,
      reason: "excluded_section_nonempty",
    });

    // Prototype-polluting JSON key is preserved as own property and rejected by strict schema.
    const protoPayload: unknown = JSON.parse(
      '{"date":"2026-10-01","meta":{},"shipped":[],"landed":[],"__proto__":{"polluted":true}}',
    );
    expect(recoverPublicReport(protoPayload)).toEqual({ ok: false, reason: "contract_violation" });
    expect((Object.prototype as Record<string, unknown>).polluted).toBeUndefined();

    // Normalization never publishes a report that also contains private copy or bad URLs.
    const taintedDec7 = {
      ...fixture(),
      inbox: [],
      loops: [],
      landed: [{ ...publicCard, kind: "landed", summary: "Stripe checkout $42" }],
    };
    expect(recoverPublicReport(taintedDec7)).toEqual({ ok: false, reason: "privacy_violation" });

    const badLink = {
      ...fixture(),
      shipped: [
        {
          ...publicCard,
          links: [{ label: "Bad", href: "https://mail.google.com/mail/u/0/#inbox/1" }],
        },
      ],
    };
    expect(recoverPublicReport(badLink)).toEqual({ ok: false, reason: "unreviewed_source" });

    // Recursive object-key privacy scanner catches numeric/non-string financial/private metric fields.
    const baseMetric = {
      date: "2026-10-01",
      productivity: 1,
      audience: {},
      source: "public-project-cards",
    };
    expect(parsePublicMetric(baseMetric).date).toBe("2026-10-01");
    for (const privateField of [
      { mrr: 10000 },
      { payroll: 5000 },
      { bankBalance: 12000 },
      { meetings: 3 },
      { revenueUsd: 0 },
      { inboxCount: 1 },
      { accountBalance: 100 },
    ]) {
      expect(safeParsePublicMetric({ ...baseMetric, ...privateField })).toEqual({
        ok: false,
        reason: "privacy_violation",
      });
    }
    expect(
      safeParsePublicMetric({
        ...baseMetric,
        links: [{ label: "Bad", href: "https://github.com/example/private/pull/1" }],
      }),
    ).toEqual({ ok: false, reason: "unreviewed_source" });

    // Shared object references (DAG, non-cyclic) recover identically to parsePublicReport.
    const sharedLink = {
      label: "Source",
      href: "https://github.com/michaelmonetized/omadesign",
    };
    const dagReport = {
      date: "2026-10-01",
      meta: { tldr: "Shared link reference." },
      shipped: [{ ...publicCard, links: [sharedLink] }],
      landed: [{ ...publicCard, title: "Announcement", links: [sharedLink] }],
    };
    const dagRecovered = recoverPublicReport(dagReport);
    expect(dagRecovered.ok).toBe(true);

    expect(isValidCalendarDate("2026-12-06")).toBe(true);
    expect(isValidCalendarDate("2026-02-30")).toBe(false);
    expect(isValidCalendarDate("2026-13-45")).toBe(false);
  });

  test("fails soft per report across data loaders, Next.js pages, metadata, sitemap, Markdown, and llms-full", async () => {
    const warnings: string[] = [];
    const validDec5 = {
      date: "2026-12-05",
      label: "5am–5am ET",
      timezone: "America/New_York",
      meta: { tldr: "Clean Saturday release." },
      shipped: [structuredClone(publicCard)],
      landed: [],
    };
    const dec7Malformed = {
      date: "2026-12-06",
      label: "5am–5am ET",
      timezone: "America/New_York",
      meta: { tldr: "Dec 7 failure shape recovered cleanly." },
      shipped: [structuredClone(publicCard)],
      landed: [{ ...publicCard, title: "Landed guide", kind: "landed" }],
      inbox: [],
      loops: [],
    };
    const unrecoverableKind = {
      date: "2026-12-07",
      meta: { tldr: "Unknown kind report." },
      shipped: [{ ...publicCard, kind: "foobar" }],
      landed: [],
    };
    const dateMismatchWithNormalization = {
      date: "2026-12-01",
      meta: { tldr: "Wrong inner date." },
      shipped: [structuredClone(publicCard)],
      landed: [],
      inbox: [],
    };

    const tmpRoot = await createTempArchive({
      reports: {
        "2026-12-05.json": validDec5,
        "2026-12-06.json": dec7Malformed,
        "2026-12-07.json": unrecoverableKind,
        "2026-12-09.json": dateMismatchWithNormalization,
        "2026-02-30.json": { ...validDec5, date: "2026-02-30" },
        "2026-13-45.json": { ...validDec5, date: "2026-13-45" },
      },
      rawReports: {
        "2026-12-08.json": '{ "date": "2026-12-08", broken',
      },
      metrics: [
        { date: "2026-12-04", productivity: 2, audience: {}, source: "public-project-cards" },
        { date: "2026-12-05", productivity: 1, audience: {}, source: "public-project-cards" },
        { date: "2026-12-05", productivity: 99, audience: {}, source: "public-project-cards" },
        { date: "2026-12-06", productivity: 1, audience: {}, source: "public-project-cards" },
        { date: "2026-12-07", productivity: 1, audience: {}, source: "public-project-cards" },
        { date: "2026-12-08", productivity: "bad", audience: {} },
      ],
    });

    const opts = { dataRoot: tmpRoot, onWarning: (msg: string) => warnings.push(msg) };
    const dates = await listReportDates(opts);
    expect(dates).toEqual(["2026-12-06", "2026-12-05"]);

    // Date-mismatch report with inbox: [] logs ONLY skipped/date_mismatch, never normalized.
    expect(warnings.some((w) => w.includes("2026-12-09: date_mismatch"))).toBe(true);
    expect(warnings.some((w) => w.includes("normalized report 2026-12-09"))).toBe(false);

    // getReport returns normalized Dec 7 shape and null (never throws) for skipped/invalid dates.
    const dec6 = await getReport("2026-12-06", opts);
    expect(dec6?.landed[0]?.kind).toBe("shipped");
    for (const badDate of [
      "2026-12-07",
      "2026-12-08",
      "2026-12-09",
      "2026-02-30",
      "2026-13-45",
      "2026-12-99",
    ]) {
      expect(await getReport(badDate, opts)).toBeNull();
    }

    // getLatestReport skips newest broken files (12-09, 12-08, 12-07) and returns normalized 12-06.
    const latest = await getLatestReport(opts);
    expect(latest?.date).toBe("2026-12-06");

    // getMetrics keeps first valid 12-05 (productivity 1, not duplicate 99) + 12-06, drops orphans/malformed.
    const metrics = await getMetrics(opts);
    expect(metrics.map((m) => [m.date, m.productivity])).toEqual([
      ["2026-12-05", 1],
      ["2026-12-06", 1],
    ]);

    // End-to-end Next.js build/route surfaces via NIGHTLY_DATA_ROOT.
    process.env.NIGHTLY_DATA_ROOT = tmpRoot;
    const staticParams = await generateReportStaticParams();
    expect(staticParams.map((p) => p.date)).toEqual(["2026-12-06", "2026-12-05"]);

    const dashboardHtml = renderToStaticMarkup(await NightlyDashboardPage());
    expect(dashboardHtml).toContain("2026-12-06");
    expect(dashboardHtml).toContain("2026-12-05");
    expect(dashboardHtml).not.toContain("2026-12-07");
    expect(dashboardHtml).not.toContain("2026-12-08");
    expect(dashboardHtml).not.toContain("2026-13-45");

    const dec6Html = renderToStaticMarkup(
      await NightlyReportPage({ params: Promise.resolve({ date: "2026-12-06" }) }),
    );
    expect(dec6Html).toContain("Daily Stand Up Report · 2026-12-06");
    expect(dec6Html).toContain("Landed guide");

    for (const skippedDate of ["2026-12-07", "2026-12-08", "2026-13-45"]) {
      await expect(
        generateReportMetadata({ params: Promise.resolve({ date: skippedDate }) }),
      ).rejects.toThrow(/NEXT_(?:NOT_FOUND|HTTP_ERROR_FALLBACK;404)/);
      expect(await pageMarkdown(["nightly", "report", skippedDate])).toBeNull();
    }

    const entries = await sitemap();
    const nightlyUrls = entries.filter((e) => e.url.includes("/nightly")).map((e) => e.url);
    expect(nightlyUrls).toEqual([
      `${SITE_URL}/nightly`,
      `${SITE_URL}/nightly/report/2026-12-06`,
      `${SITE_URL}/nightly/report/2026-12-05`,
    ]);

    const nightlyMd = await pageMarkdown(["nightly"]);
    expect(nightlyMd).toContain("2026-12-06");
    expect(nightlyMd).not.toContain("2026-12-07");
    const dec6Md = await pageMarkdown(["nightly", "report", "2026-12-06"]);
    expect(dec6Md).toContain("Landed guide (shipped)");
    const fullMd = await fullSiteMarkdown();
    expect(fullMd).toContain("# Nightly · Daily Stand Up");

    // Corrupt metrics.json falls back cleanly to [] and dashboard renders without crashing.
    const corruptMetricsRoot = await createTempArchive({
      reports: { "2026-12-06.json": { ...validDec5, date: "2026-12-06" } },
      rawMetrics: "{ broken",
    });
    process.env.NIGHTLY_DATA_ROOT = corruptMetricsRoot;
    const dashData = await getNightlyDashboardData({
      dataRoot: corruptMetricsRoot,
      onWarning: () => {},
    });
    expect(dashData.metrics).toEqual([]);
    expect(dashData.dates).toEqual(["2026-12-06"]);
    const fallbackDashHtml = renderToStaticMarkup(await NightlyDashboardPage());
    expect(fallbackDashHtml).toContain("No data yet.");
    const fallbackMd = await pageMarkdown(["nightly"]);
    expect(fallbackMd).toContain("Latest productivity: n/a");
  });

  test("never leaks private text, raw tokens, or local paths in warnings or validation output", async () => {
    const tmpRoot = await createTempArchive({
      reports: {
        "2026-12-10.json": {
          ...fixture(),
          date: "2026-12-10",
          meta: { tldr: "Clean report." },
        },
        "2026-12-11.json": {
          ...fixture(),
          date: "2026-12-11",
          meta: { tldr: "PRIVATE_FIXTURE_VALUE $999 revenue" },
        },
        "2026-12-12.json": {
          ...fixture(),
          date: "2026-12-12",
          inbox: ["PRIVATE_FIXTURE_VALUE"],
          loops: ["PRIVATE_FIXTURE_VALUE"],
        },
        "2026-12-13.json": {
          ...fixture(),
          date: "2026-12-13",
          shipped: [{ ...publicCard, kind: "PRIVATE_FIXTURE_VALUE" }],
        },
        "2026-12-14.json": {
          ...fixture(),
          date: "2026-12-01",
          meta: { tldr: "Safe summary with clean date mismatch." },
        },
      },
      rawReports: {
        "2026-12-15.json": '{ "secret": "PRIVATE_FIXTURE_VALUE" broken',
      },
      metrics: [
        { date: "2026-12-10", productivity: 1, audience: {}, source: "public-project-cards" },
        {
          date: "2026-12-11",
          productivity: 1,
          audience: {},
          notes: "PRIVATE_FIXTURE_VALUE",
        },
      ],
    });

    const warnings: string[] = [];
    const validation = await validateNightlyArchive({
      dataRoot: tmpRoot,
      onWarning: (msg) => warnings.push(msg),
    });

    expect(validation.ok).toBe(false);
    expect(warnings.length).toBeGreaterThanOrEqual(5);
    const serialized = JSON.stringify({ warnings, validation });
    expect(serialized).not.toContain("PRIVATE_FIXTURE_VALUE");
    expect(serialized).not.toContain("$999");
    expect(serialized).not.toContain("2026-12-01");
    expect(serialized).not.toContain(tmpRoot);

    // Default console.warn sink deduplicates per (dataRoot, message) while custom onWarning always fires.
    const dedupRoot = await createTempArchive({
      reports: {
        "2026-12-10.json": {
          ...fixture(),
          date: "2026-12-10",
          shipped: [{ ...publicCard, kind: "foobar" }],
        },
      },
    });
    const capturedConsole: string[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => {
      capturedConsole.push(args.map(String).join(" "));
    };
    try {
      await getReport("2026-12-10", { dataRoot: dedupRoot });
      await getReport("2026-12-10", { dataRoot: dedupRoot });
      expect(capturedConsole).toHaveLength(1);
    } finally {
      console.warn = origWarn;
    }
    const callbackCalls: string[] = [];
    await getReport("2026-12-10", { dataRoot: dedupRoot, onWarning: (m) => callbackCalls.push(m) });
    await getReport("2026-12-10", { dataRoot: dedupRoot, onWarning: (m) => callbackCalls.push(m) });
    expect(callbackCalls).toHaveLength(2);
  });

  test("validateNightlyArchive fails soft on structural drift, fails closed on privacy/corrupt/archive errors, and honors --strict", async () => {
    const cleanDec5 = {
      date: "2026-12-05",
      meta: { tldr: "Clean." },
      shipped: [structuredClone(publicCard)],
      landed: [],
    };
    const dec7Shape = {
      date: "2026-12-06",
      meta: { tldr: "Dec 7 shape." },
      shipped: [structuredClone(publicCard)],
      landed: [{ ...publicCard, kind: "landed" }],
      inbox: [],
      loops: [],
    };

    // 1. Dec 7 shape + non-private unknown kind + duplicate/orphan/mismatched metrics: fail-soft ok, strict fails.
    const softRoot = await createTempArchive({
      reports: {
        "2026-12-05.json": cleanDec5,
        "2026-12-06.json": dec7Shape,
        "2026-12-07.json": {
          ...cleanDec5,
          date: "2026-12-07",
          shipped: [{ ...publicCard, kind: "foobar" }],
        },
      },
      metrics: [
        { date: "2026-12-04", productivity: 0, audience: {}, source: "public-project-cards" },
        { date: "2026-12-05", productivity: 5, audience: {}, source: "public-project-cards" },
        { date: "2026-12-05", productivity: 1, audience: {}, source: "public-project-cards" },
        { date: "2026-12-06", productivity: 1, audience: {}, source: "public-project-cards" },
        { date: "2026-12-07", productivity: 1, audience: {}, source: "public-project-cards" },
      ],
    });
    const softRes = await validateNightlyArchive({ dataRoot: softRoot });
    expect(softRes.ok).toBe(true);
    expect(softRes.validReports).toBe(2);
    expect(softRes.normalizedReports).toHaveLength(1);
    expect(softRes.skippedReports).toEqual([{ date: "2026-12-07", reason: "contract_violation" }]);
    expect(softRes.duplicateMetricDates).toEqual(["2026-12-05"]);
    expect(softRes.orphanMetricDates).toEqual(["2026-12-04", "2026-12-07"]);
    expect(softRes.metricMismatches).toEqual([
      { date: "2026-12-05", reason: "productivity_mismatch" },
    ]);

    const strictRes = await validateNightlyArchive({ dataRoot: softRoot, strict: true });
    expect(strictRes.ok).toBe(false);

    // 2. Active privacy violations & unparseable JSON fail closed in default validateNightlyArchive (while data.ts stays fail-soft).
    const privacyRoot = await createTempArchive({
      reports: {
        "2026-12-05.json": cleanDec5,
        "2026-12-06.json": { ...cleanDec5, date: "2026-12-06", inbox: [{ title: "private" }] },
      },
      metrics: [
        { date: "2026-12-05", productivity: 1, audience: {}, source: "public-project-cards" },
        { date: "2026-12-06", productivity: 1, audience: {}, mrr: 10000 },
      ],
    });
    const privacyVal = await validateNightlyArchive({ dataRoot: privacyRoot });
    expect(privacyVal.ok).toBe(false);
    expect(privacyVal.privacyViolations).toEqual([
      { scope: "report", date: "2026-12-06", reason: "excluded_section_nonempty" },
      { scope: "metric", index: 1, reason: "privacy_violation" },
    ]);
    expect(await listReportDates({ dataRoot: privacyRoot, onWarning: () => {} })).toEqual([
      "2026-12-05",
    ]);

    const corruptJsonRoot = await createTempArchive({
      reports: { "2026-12-05.json": cleanDec5 },
      rawReports: { "2026-12-06.json": "{ invalid" },
      metrics: [
        { date: "2026-12-05", productivity: 1, audience: {}, source: "public-project-cards" },
      ],
    });
    const corruptJsonVal = await validateNightlyArchive({ dataRoot: corruptJsonRoot });
    expect(corruptJsonVal.ok).toBe(false);
    expect(corruptJsonVal.errors).toContain("invalid_report_json");

    // 3. Archive-wide hard failures: stray file, stray YYYY-MM-DD.json directory, corrupt metrics, missing archive, zero valid reports.
    const strayDirRoot = await createTempArchive({
      reports: { "2026-12-05.json": cleanDec5 },
      metrics: [
        { date: "2026-12-05", productivity: 1, audience: {}, source: "public-project-cards" },
      ],
    });
    await mkdir(path.join(strayDirRoot, "reports", "2026-12-06.json"));
    const strayDirVal = await validateNightlyArchive({ dataRoot: strayDirRoot });
    expect(strayDirVal.ok).toBe(false);
    expect(strayDirVal.errors).toContain("stray_report_entries");

    const strayFileRoot = await createTempArchive({
      reports: { "2026-12-05.json": cleanDec5 },
      rawReports: { "notes.txt": "stray" },
      metrics: [
        { date: "2026-12-05", productivity: 1, audience: {}, source: "public-project-cards" },
      ],
    });
    const strayFileVal = await validateNightlyArchive({ dataRoot: strayFileRoot });
    expect(strayFileVal.ok).toBe(false);
    expect(strayFileVal.errors).toContain("stray_report_entries");

    // Impossible calendar-date filenames fail closed in validateNightlyArchive (prevents hiding unredacted payloads).
    const invalidCalendarRoot = await createTempArchive({
      reports: {
        "2026-12-05.json": cleanDec5,
        "2026-02-30.json": { ...cleanDec5, date: "2026-02-30", inbox: [{ title: "private" }] },
      },
      metrics: [
        { date: "2026-12-05", productivity: 1, audience: {}, source: "public-project-cards" },
      ],
    });
    const invalidCalendarVal = await validateNightlyArchive({ dataRoot: invalidCalendarRoot });
    expect(invalidCalendarVal.ok).toBe(false);
    expect(invalidCalendarVal.errors).toContain("stray_report_entries");
    expect(await listReportDates({ dataRoot: invalidCalendarRoot, onWarning: () => {} })).toEqual([
      "2026-12-05",
    ]);

    const zeroValidRoot = await createTempArchive({
      reports: {
        "2026-12-05.json": { ...cleanDec5, shipped: [{ ...publicCard, kind: "foobar" }] },
      },
      metrics: [],
    });
    const zeroValidVal = await validateNightlyArchive({ dataRoot: zeroValidRoot });
    expect(zeroValidVal.ok).toBe(false);
    expect(zeroValidVal.errors).toContain("no_valid_reports");

    const missingArchiveRoot = await createTempArchive({
      reports: { "2026-12-05.json": cleanDec5 },
      metrics: [
        { date: "2026-12-05", productivity: 1, audience: {}, source: "public-project-cards" },
      ],
      omitAudienceArchive: true,
    });
    const missingArchiveVal = await validateNightlyArchive({ dataRoot: missingArchiveRoot });
    expect(missingArchiveVal.ok).toBe(false);
    expect(missingArchiveVal.errors).toContain("audience_archive_invalid");

    const badMetricsRoot = await createTempArchive({
      reports: { "2026-12-05.json": cleanDec5 },
      rawMetrics: '{"not":"an-array"}',
    });
    const badMetricsVal = await validateNightlyArchive({ dataRoot: badMetricsRoot });
    expect(badMetricsVal.ok).toBe(false);
    expect(badMetricsVal.errors).toContain("metrics_unreadable");
  });

  test("cloned real 42-entry archive survives Dec 7 drift + duplicate archived metric, and rejects historical tampering", async () => {
    const clonedRoot = await mkdtemp(path.join(os.tmpdir(), "nightly-real-clone-"));
    tempDirs.push(clonedRoot);
    await cp(path.join(process.cwd(), "data", "nightly"), clonedRoot, { recursive: true });

    const cleanStrict = await validateNightlyArchive({ dataRoot: clonedRoot, strict: true });
    expect(cleanStrict.ok).toBe(true);
    expect(cleanStrict.validReports).toBeGreaterThanOrEqual(103);

    // Add a new Dec 7 shape report + matching metric + duplicate archived date at end of metrics.json.
    await writeFile(
      path.join(clonedRoot, "reports", "2026-12-25.json"),
      JSON.stringify(
        {
          date: "2026-12-25",
          label: "5am–5am ET",
          timezone: "America/New_York",
          meta: { tldr: "Synthetic Dec 7 drift test on cloned archive." },
          shipped: [structuredClone(publicCard)],
          landed: [{ ...publicCard, title: "Announcement", kind: "landed" }],
          inbox: [],
          loops: [],
        },
        null,
        2,
      ),
    );
    const clonedMetrics = JSON.parse(
      await readFile(path.join(clonedRoot, "metrics.json"), "utf8"),
    ) as Record<string, unknown>[];
    clonedMetrics.push(
      { date: "2026-12-25", productivity: 1, audience: {}, source: "public-project-cards" },
      { date: "2026-09-18", productivity: 0, audience: {}, source: "public-project-cards" },
    );
    await writeFile(path.join(clonedRoot, "metrics.json"), JSON.stringify(clonedMetrics, null, 2));

    // Keep-first-valid preserves the archived 2026-09-18 snapshot so default fail-soft passes; --strict fails.
    const withDrift = await validateNightlyArchive({ dataRoot: clonedRoot });
    expect(withDrift.ok).toBe(true);
    expect(withDrift.normalizedReports.map((r) => r.date)).toEqual(["2026-12-25"]);
    expect(withDrift.duplicateMetricDates).toEqual(["2026-09-18"]);
    const withDriftStrict = await validateNightlyArchive({ dataRoot: clonedRoot, strict: true });
    expect(withDriftStrict.ok).toBe(false);

    // Tampering with an archived historical snapshot fails hard even in default mode.
    const tampered = clonedMetrics.map((entry) =>
      entry.date === "2026-09-18" ? { ...entry, audience: {} } : entry,
    );
    await writeFile(path.join(clonedRoot, "metrics.json"), JSON.stringify(tampered, null, 2));
    const tamperedRes = await validateNightlyArchive({ dataRoot: clonedRoot });
    expect(tamperedRes.ok).toBe(false);
    expect(tamperedRes.errors).toContain("audience_archive_mismatch");
  });
});
