import { z } from "zod";
import type { DailyMetric, DailyReport } from "./types";

// Add sources only after checking anonymous public access and reviewing their content.
const publicRepositories = new Set([
  "hurleyus/getat.me",
  "hurleyus/michaelchurley.com",
  "hurleyus/omadesign",
  "hurleyus/www.yourzaxbys.com",
  "hustle-launch/hustlemail",
  "hustle-launch/mission-control-os",
  "maralcbr/omarchy-mx-mac",
  "michaelmonetized/editbay",
  "michaelmonetized/flea-omadesign",
  "michaelmonetized/hustlemail",
  "michaelmonetized/math-skills",
  "michaelmonetized/naarchy",
  "michaelmonetized/nfglyph",
  "michaelmonetized/omacut",
  "michaelmonetized/omadesign",
  "michaelmonetized/omatainer",
  "michaelmonetized/omnux-gpu",
  "michaelmonetized/resend-listening-daemon",
  "michaelmonetized/slopops",
  "michaelmonetized/yab",
  "omacom/omacut",
]);

export function isPublicSource(href: string): boolean {
  try {
    const url = new URL(href);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      url.search ||
      url.hash ||
      url.href !== href ||
      /[%\\]/.test(href)
    )
      return false;
    if (url.hostname === "github.com") {
      const [, owner, repo, ...rest] = url.pathname.split("/");
      if (!publicRepositories.has(`${owner}/${repo}`.toLowerCase())) return false;
      const resource = rest.join("/");
      return (
        resource === "" ||
        /^(?:pull|issues)\/\d+$/.test(resource) ||
        /^commit\/[a-f\d]{7,40}$/i.test(resource) ||
        /^releases\/tag\/[\w.-]+$/.test(resource)
      );
    }
    if (url.hostname === "x.com") {
      return /^\/michaelh_rley\/status\/\d+$/i.test(url.pathname);
    }
    if (url.hostname === "www.michaelchurley.com") {
      return /^\/(?:blog\/[\w-]+|portfolio\/naarchy|nightly(?:\/report\/\d{4}-\d{2}-\d{2})?)$/.test(
        url.pathname,
      );
    }
    return (
      href === "https://omadesign.app/" || href === "https://alternativeto.net/software/omadesign/"
    );
  } catch {
    return false;
  }
}

// Defense in depth; source review remains mandatory for prose that rules cannot classify.
const privateCopy = new RegExp(
  [
    String.raw`\b(?:inbox|open[ -]loops?|e-?mails?|appointments?|meetings?|1:1|invoic(?:e|es|ing)|billing|billed|payments?|payouts?|past[ -]due|revenue|unpaid|overdue|delinquent|refunds?|chargebacks?|reimbursements?|retainers?|receivables?|payables?|payroll|salar(?:y|ies)|bank accounts?|wire transfers?|(?:checking|savings) accounts?|(?:credit|debit) cards?|routing numbers?|collections? agenc(?:y|ies)|settlements?|tax(?:es|able)?|1099|venmo|zelle|paypal|quickbooks|xero|gusto|plaid|usd|mrr|arr|wrr|unit_amount|amount_?cents|credentials?|secrets?|allowlists?|support (?:tickets?|cases?)|account (?:balance|access|status)|token (?:rotation|temp)|scheduled run|team scope|gcal|(?:google|apple|icloud|outlook|my|personal)\s+calendar|calendar\s+(?:events?|invites?|entries|entry|blocks?|slots?|items?|sync|availability|hold|schedule)|i?cal(?:endar)?\s+invites?|calendly|savvycal|webex|facetime|attendees?|rsvp|meeting invites?|job\s+(?:hunt(?:ing)?|search|applications?|interviews?|offers?)|recruiters?|follow[ -]up (?:list|items?|tasks?|calls?|with)|needs follow[ -]up|action items?)\b`,
    String.raw`(?<!\btech(?:nical)?\s)\bdebts?\b`,
    String.raw`\bstripe(?:[_-][a-z0-9_]+|(?:id|customer|account|key|secret|webhook|session|price|invoice|payment)\b)?\b`,
    String.raw`\b(?:(?:sk|pk|rk|cs)_(?:live|test)_[a-z0-9]{8,}|whsec_[a-z0-9]{8,})\b`,
    String.raw`[$£€¥]\s*\d`,
    String.raw`\b\d[\d,.]*\s*(?:usd|eur|gbp|cad|aud|dollars?|cents?)\b`,
    String.raw`\b(?:calendar\.google\.com|cal\.com|zoom\.us|meet\.google\.com|teams\.microsoft\.com|vtext\.com|vzwpix\.com|tmomail\.net|txt\.att\.net)\b`,
    String.raw`\.ics\b`,
    String.raw`\.ts\.net\b`,
    String.raw`(?<![\d.])(?:192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}|127\.0\.0\.1)(?![\d.])`,
    String.raw`\blocalhost:\d+\b`,
    String.raw`(?<!\d)(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]\d{3}[-.\s]\d{4}(?!\d)`,
    String.raw`[\w.+-]+@[\w.-]+\.[a-z]{2,}`,
    String.raw`https?:\/\/`,
    String.raw`\b(?:mailto|tel):`,
    String.raw`\/home\/`,
    String.raw`\/Users\/`,
  ].join("|"),
  "i",
);
const text = z.string().refine((value) => !privateCopy.test(value), "Private or unreviewed copy");
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  });
const count = z.number().finite().nonnegative();
const archivedFrom = z.literal("6ad43ac3a54a5bfc4ec805a041648315d1979907").optional();
const link = z.strictObject({ label: text, href: z.string().refine(isPublicSource) });
const card = z
  .strictObject({
    title: text,
    kind: z.enum(["shipped", "outside", "audience", "measured"]),
    summary: text,
    bullets: z.array(text).optional(),
    quote: text.optional(),
    metrics: z
      .partialRecord(
        z.enum(["impressions", "likes", "replies", "reposts", "downloads", "stars", "upvotes"]),
        count,
      )
      .optional(),
    when: text.optional(),
    links: z.array(link),
    archivedFrom,
  })
  .refine(
    (value) =>
      value.links.length > 0 ||
      (value.kind === "audience" &&
        Boolean(value.archivedFrom) &&
        Boolean(value.metrics) &&
        Object.keys(value.metrics!).length > 0),
  );
const report = z.strictObject({
  date,
  label: z.literal("5am–5am ET").optional(),
  timezone: z.literal("America/New_York").optional(),
  meta: z.strictObject({
    tldr: text.optional(),
    windowEt: text.optional(),
    windowUtc: text.optional(),
    xPostsMeasured: count.optional(),
  }),
  shipped: z.array(card),
  landed: z.array(card),
});
const metric = z
  .strictObject({
    date,
    productivity: count.nullable(),
    audience: z.strictObject({
      xFollowers: count.optional(),
      xImpressions: count.optional(),
      linkedInFollowers: count.optional(),
      totalReach: count.optional(),
    }),
    source: z.enum(["public-project-cards", "seed-placeholder"]).optional(),
    links: z.array(link).min(1).optional(),
    archivedFrom,
  })
  .refine(
    (value) =>
      Object.keys(value.audience).length === 0 ||
      Boolean(value.links?.length) ||
      Boolean(value.archivedFrom),
  );

function parsePublic<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  // Never log the rejected value or Zod issues: they may contain private data.
  if (!result.success) throw new Error("Nightly publication contract rejected data");
  return result.data;
}

export function parsePublicReport(value: unknown): DailyReport {
  return parsePublic(report, value);
}

export function parsePublicMetrics(value: unknown): DailyMetric[] {
  return parsePublic(z.array(metric), value);
}
