import { describe, expect, test } from "bun:test";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { GET as getMarkdownRoute } from "../../app/md/[[...path]]/route";
import * as NightlyLayoutModule from "../../app/nightly/layout";
import NightlyDashboardPage, {
  dynamic as dashboardDynamic,
  metadata as dashboardMetadata,
} from "../../app/nightly/page";
import NightlyReportPage, {
  dynamic as reportDynamic,
  dynamicParams as reportDynamicParams,
  generateMetadata as generateReportMetadata,
  generateStaticParams as generateReportStaticParams,
} from "../../app/nightly/report/[date]/page";
import { GET as getRobotsTxt } from "../../app/robots.txt/route";
import sitemap from "../../app/sitemap";
import archive from "../../data/nightly/audience-archive.json";
import { llmsTxt } from "../../lib/llms";
import { assertAudienceArchive } from "../../lib/nightly/archive";
import { audienceChartData } from "../../lib/nightly/audience";
import { getMetrics, getReport, listReportDates } from "../../lib/nightly/data";
import {
  isPublicSource,
  parsePublicMetrics,
  parsePublicReport,
} from "../../lib/nightly/publication";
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
