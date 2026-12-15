import { z } from "zod";
import type { DailyMetric, DailyReport } from "./types";

export type CardKind = "shipped" | "outside" | "audience" | "measured";

export type ReportNormalizationCode =
  | "stripped_empty_inbox"
  | "stripped_empty_loops"
  | "normalized_card_kind";

export type ReportRejectionReason =
  | "unreadable_file"
  | "invalid_json"
  | "invalid_structure"
  | "date_mismatch"
  | "excluded_section_nonempty"
  | "privacy_violation"
  | "unreviewed_source"
  | "contract_violation";

export type MetricRejectionReason =
  | "invalid_structure"
  | "excluded_section_nonempty"
  | "privacy_violation"
  | "unreviewed_source"
  | "contract_violation";

export type RecoverReportResult =
  | {
      ok: true;
      report: DailyReport;
      normalized: boolean;
      normalizations: ReportNormalizationCode[];
      normalizedKindCount: number;
      normalizedKindTargets: CardKind[];
    }
  | {
      ok: false;
      reason: Exclude<ReportRejectionReason, "unreadable_file" | "invalid_json" | "date_mismatch">;
    };

export type ParseMetricResult =
  | { ok: true; metric: DailyMetric }
  | { ok: false; reason: MetricRejectionReason };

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

export function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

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

const privateKeyExtra =
  /\b(?:bank\s+balance|net\s+worth|cash\s+balance|private\s+evidence|personal\s+notes?|client\s+work)\b/i;

const PRIVATE_INTENT_KINDS = new Set([
  "private",
  "internal",
  "client",
  "personal",
  "financial",
  "finance",
  "money",
  "confidential",
  "calendar",
  "ops",
  "admin",
  "notes",
  "inbox",
  "loops",
  "loop",
  "secret",
  "draft",
]);

// Prototype-safe allowlist of canonical kinds (case-folded) and strictly minimal public-work synonyms.
const KIND_NORMALIZATION_MAP = new Map<string, CardKind>([
  ["shipped", "shipped"],
  ["outside", "outside"],
  ["audience", "audience"],
  ["measured", "measured"],
  ["landed", "shipped"],
  ["ship", "shipped"],
  ["release", "shipped"],
  ["releases", "shipped"],
  ["pr", "shipped"],
  ["commit", "shipped"],
]);

const text = z.string().refine((value) => !privateCopy.test(value), "Private or unreviewed copy");
const date = z.string().refine(isValidCalendarDate);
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

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeKeyForPrivacyCheck(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim();
}

function cloneJsonSafe(value: unknown, seen = new WeakSet<object>()): unknown {
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return undefined;
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      return value.map((item) => cloneJsonSafe(item, seen));
    }
    const cloned: Record<string, unknown> = {};
    for (const key of Object.keys(value)) {
      Object.defineProperty(cloned, key, {
        value: cloneJsonSafe((value as Record<string, unknown>)[key], seen),
        writable: true,
        enumerable: true,
        configurable: true,
      });
    }
    return cloned;
  } finally {
    seen.delete(value);
  }
}

type PrivacyFinding = "excluded_section_nonempty" | "privacy_violation" | "unreviewed_source";

const PRIVACY_PRIORITY: Record<PrivacyFinding, number> = {
  excluded_section_nonempty: 3,
  privacy_violation: 2,
  unreviewed_source: 1,
};

function mergeFinding(
  current: PrivacyFinding | null,
  next: PrivacyFinding | null,
): PrivacyFinding | null {
  if (!next) return current;
  if (!current) return next;
  return PRIVACY_PRIORITY[next] > PRIVACY_PRIORITY[current] ? next : current;
}

function scanPrivacyViolation(
  value: unknown,
  options: { allowEmptyTopLevelExcluded?: ReadonlySet<string> } = {},
): PrivacyFinding | null {
  let finding: PrivacyFinding | null = null;
  const seen = new WeakSet<object>();

  function visit(node: unknown, depth: number, parentKey: string | null) {
    if (node === null || node === undefined) return;
    if (typeof node === "string") {
      if (parentKey === "href") {
        if (!isPublicSource(node)) {
          finding = mergeFinding(finding, "unreviewed_source");
        }
        return;
      }
      if (parentKey === "kind") {
        const lowerKind = node.trim().toLowerCase();
        if (PRIVATE_INTENT_KINDS.has(lowerKind) || privateCopy.test(node)) {
          finding = mergeFinding(finding, "privacy_violation");
        }
        return;
      }
      if (privateCopy.test(node)) {
        finding = mergeFinding(finding, "privacy_violation");
      }
      return;
    }
    if (typeof node !== "object") return;
    if (seen.has(node)) return;
    seen.add(node);
    try {
      if (Array.isArray(node)) {
        for (const item of node) {
          visit(item, depth + 1, parentKey);
        }
        return;
      }

      const record = node as Record<string, unknown>;
      for (const key of Object.keys(record)) {
        const child = record[key];
        const lowerKey = key.toLowerCase();
        if (lowerKey === "inbox" || lowerKey === "loops" || lowerKey === "notes") {
          const isEmptyArray = Array.isArray(child) && child.length === 0;
          if (depth === 0 && options.allowEmptyTopLevelExcluded?.has(key) && isEmptyArray) {
            continue;
          }
          if (depth === 0 && lowerKey === "notes" && isEmptyArray) {
            continue;
          }
          finding = mergeFinding(finding, "excluded_section_nonempty");
          visit(child, depth + 1, key);
          continue;
        }

        const normalizedKey = normalizeKeyForPrivacyCheck(key);
        if (privateCopy.test(normalizedKey) || privateKeyExtra.test(normalizedKey)) {
          finding = mergeFinding(finding, "privacy_violation");
        }
        visit(child, depth + 1, key);
      }
    } finally {
      seen.delete(node);
    }
  }

  visit(value, 0, null);
  return finding;
}

export function isPrivacyRejectionReason(
  reason: ReportRejectionReason | MetricRejectionReason,
): boolean {
  return (
    reason === "privacy_violation" ||
    reason === "excluded_section_nonempty" ||
    reason === "unreviewed_source"
  );
}

function parsePublic<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  // Never log the rejected value or Zod issues: they may contain private data.
  if (!result.success) throw new Error("Nightly publication contract rejected data");
  return result.data;
}

export function parsePublicReport(value: unknown): DailyReport {
  return parsePublic(report, value);
}

export function parsePublicMetric(value: unknown): DailyMetric {
  return parsePublic(metric, value);
}

export function parsePublicMetrics(value: unknown): DailyMetric[] {
  return parsePublic(z.array(metric), value);
}

const SAFE_EMPTY_EXCLUDED_TOP_LEVEL_KEYS = new Set(["inbox", "loops"]);

export function recoverPublicReport(value: unknown): RecoverReportResult {
  const privacyFinding = scanPrivacyViolation(value, {
    allowEmptyTopLevelExcluded: SAFE_EMPTY_EXCLUDED_TOP_LEVEL_KEYS,
  });
  if (privacyFinding) {
    return { ok: false, reason: privacyFinding };
  }

  if (!isPlainObject(value)) {
    return { ok: false, reason: "invalid_structure" };
  }

  const candidate = cloneJsonSafe(value);
  if (!isPlainObject(candidate)) {
    return { ok: false, reason: "invalid_structure" };
  }

  const normalizations: ReportNormalizationCode[] = [];
  const normalizedKindTargetSet = new Set<CardKind>();
  let normalizedKindCount = 0;

  if (
    Object.hasOwn(candidate, "inbox") &&
    Array.isArray(candidate.inbox) &&
    candidate.inbox.length === 0
  ) {
    delete candidate.inbox;
    normalizations.push("stripped_empty_inbox");
  }
  if (
    Object.hasOwn(candidate, "loops") &&
    Array.isArray(candidate.loops) &&
    candidate.loops.length === 0
  ) {
    delete candidate.loops;
    normalizations.push("stripped_empty_loops");
  }

  for (const section of ["shipped", "landed"] as const) {
    const cards = candidate[section];
    if (!Array.isArray(cards)) continue;
    for (const entry of cards) {
      if (!isPlainObject(entry) || typeof entry.kind !== "string") continue;
      const mapped = KIND_NORMALIZATION_MAP.get(entry.kind.trim().toLowerCase());
      if (mapped && mapped !== entry.kind) {
        entry.kind = mapped;
        normalizedKindCount += 1;
        normalizedKindTargetSet.add(mapped);
      }
    }
  }
  if (normalizedKindCount > 0) {
    normalizations.push("normalized_card_kind");
  }

  const parsed = report.safeParse(candidate);
  if (parsed.success) {
    return {
      ok: true,
      report: parsed.data,
      normalized: normalizations.length > 0,
      normalizations,
      normalizedKindCount,
      normalizedKindTargets: [...normalizedKindTargetSet],
    };
  }

  if (
    !isPlainObject(candidate.meta) ||
    !Array.isArray(candidate.shipped) ||
    !Array.isArray(candidate.landed)
  ) {
    return { ok: false, reason: "invalid_structure" };
  }

  return { ok: false, reason: "contract_violation" };
}

export function safeParsePublicMetric(value: unknown): ParseMetricResult {
  const privacyFinding = scanPrivacyViolation(value);
  if (privacyFinding) {
    return { ok: false, reason: privacyFinding };
  }
  if (!isPlainObject(value)) {
    return { ok: false, reason: "invalid_structure" };
  }
  const parsed = metric.safeParse(value);
  if (parsed.success) {
    return { ok: true, metric: parsed.data };
  }
  return { ok: false, reason: "contract_violation" };
}
