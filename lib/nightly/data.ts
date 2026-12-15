import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import {
  type CardKind,
  isValidCalendarDate,
  type MetricRejectionReason,
  type ReportNormalizationCode,
  type ReportRejectionReason,
  recoverPublicReport,
  safeParsePublicMetric,
} from "./publication";
import type { DailyMetric, DailyReport } from "./types";

export type NightlyDataOptions = {
  dataRoot?: string;
  onWarning?: (message: string) => void;
};

export type NormalizedReportRecord = {
  date: string;
  normalizations: ReportNormalizationCode[];
  normalizedKindCount: number;
  normalizedKindTargets: CardKind[];
};

export type SkippedReportRecord = {
  date: string;
  reason: ReportRejectionReason;
};

export type SkippedMetricRecord = {
  index: number;
  reason: MetricRejectionReason;
};

export type LoadedReportFile =
  | { status: "missing" }
  | {
      status: "ok";
      report: DailyReport;
      normalized: boolean;
      normalizations: ReportNormalizationCode[];
      normalizedKindCount: number;
      normalizedKindTargets: CardKind[];
    }
  | {
      status: "skipped";
      date: string;
      reason: ReportRejectionReason;
    };

export type LoadedNightlyReports = {
  unreadable: boolean;
  totalFiles: number;
  reports: DailyReport[];
  dates: string[];
  normalized: NormalizedReportRecord[];
  skipped: SkippedReportRecord[];
};

export type LoadedNightlyMetrics = {
  unreadable: boolean;
  metrics: DailyMetric[];
  skipped: SkippedMetricRecord[];
  duplicateDates: string[];
  orphanDates: string[];
};

const REPORT_FILE_RE = /^(\d{4}-\d{2}-\d{2})\.json$/;
const loggedWarnings = new Set<string>();

export function resolveDataRoot(dataRoot?: string): string {
  return dataRoot || process.env.NIGHTLY_DATA_ROOT || path.join(process.cwd(), "data", "nightly");
}

function emitWarning(root: string, message: string, onWarning?: (message: string) => void): void {
  if (onWarning) {
    onWarning(message);
    return;
  }
  const key = `${root}\0${message}`;
  if (loggedWarnings.has(key)) return;
  loggedWarnings.add(key);
  console.warn(message);
}

function formatNormalizationSummary(
  normalizations: ReportNormalizationCode[],
  normalizedKindCount: number,
  normalizedKindTargets: CardKind[],
): string {
  const parts: string[] = [];
  const strippedKeys: string[] = [];
  if (normalizations.includes("stripped_empty_inbox")) strippedKeys.push("inbox");
  if (normalizations.includes("stripped_empty_loops")) strippedKeys.push("loops");
  if (strippedKeys.length > 0) {
    parts.push(`stripped empty excluded keys (${strippedKeys.join(", ")})`);
  }
  if (normalizations.includes("normalized_card_kind")) {
    const targets = normalizedKindTargets.join(", ");
    parts.push(`mapped ${normalizedKindCount} card kind(s) to ${targets}`);
  }
  return parts.join("; ");
}

export async function loadPublicReportFile(
  filePath: string,
  expectedDate: string,
  options: NightlyDataOptions = {},
): Promise<LoadedReportFile> {
  const root = resolveDataRoot(options.dataRoot);
  if (!isValidCalendarDate(expectedDate)) {
    const safeLabel = /^\d{4}-\d{2}-\d{2}$/.test(expectedDate) ? expectedDate : "invalid_date";
    emitWarning(
      root,
      `[nightly] skipped malformed report ${safeLabel}: contract_violation`,
      options.onWarning,
    );
    return { status: "skipped", date: safeLabel, reason: "contract_violation" };
  }

  let raw: string;
  try {
    raw = await readFile(filePath, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { status: "missing" };
    }
    emitWarning(
      root,
      `[nightly] skipped malformed report ${expectedDate}: unreadable_file`,
      options.onWarning,
    );
    return { status: "skipped", date: expectedDate, reason: "unreadable_file" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Never log SyntaxError.message: it may include raw JSON tokens containing private copy.
    emitWarning(
      root,
      `[nightly] skipped malformed report ${expectedDate}: invalid_json`,
      options.onWarning,
    );
    return { status: "skipped", date: expectedDate, reason: "invalid_json" };
  }

  const recovered = recoverPublicReport(parsed);
  if (!recovered.ok) {
    emitWarning(
      root,
      `[nightly] skipped malformed report ${expectedDate}: ${recovered.reason}`,
      options.onWarning,
    );
    return { status: "skipped", date: expectedDate, reason: recovered.reason };
  }

  if (recovered.report.date !== expectedDate) {
    emitWarning(
      root,
      `[nightly] skipped malformed report ${expectedDate}: date_mismatch`,
      options.onWarning,
    );
    return { status: "skipped", date: expectedDate, reason: "date_mismatch" };
  }

  if (recovered.normalized) {
    const summary = formatNormalizationSummary(
      recovered.normalizations,
      recovered.normalizedKindCount,
      recovered.normalizedKindTargets,
    );
    emitWarning(root, `[nightly] normalized report ${expectedDate}: ${summary}`, options.onWarning);
  }

  return {
    status: "ok",
    report: recovered.report,
    normalized: recovered.normalized,
    normalizations: recovered.normalizations,
    normalizedKindCount: recovered.normalizedKindCount,
    normalizedKindTargets: recovered.normalizedKindTargets,
  };
}

export async function loadNightlyReports(
  options: NightlyDataOptions = {},
): Promise<LoadedNightlyReports> {
  const root = resolveDataRoot(options.dataRoot);
  const dir = path.join(root, "reports");

  let entries: string[];
  try {
    const dirents = await readdir(dir, { withFileTypes: true });
    entries = dirents.filter((entry) => entry.isFile()).map((entry) => entry.name);
  } catch {
    emitWarning(root, "[nightly] reports directory unavailable", options.onWarning);
    return {
      unreadable: true,
      totalFiles: 0,
      reports: [],
      dates: [],
      normalized: [],
      skipped: [],
    };
  }

  const candidateDates = entries
    .map((name) => REPORT_FILE_RE.exec(name)?.[1] ?? null)
    .filter((date): date is string => date !== null)
    .sort()
    .reverse();

  const results = await Promise.all(
    candidateDates.map((date) =>
      loadPublicReportFile(path.join(dir, `${date}.json`), date, options),
    ),
  );

  const reports: DailyReport[] = [];
  const dates: string[] = [];
  const normalized: NormalizedReportRecord[] = [];
  const skipped: SkippedReportRecord[] = [];

  for (const result of results) {
    if (result.status === "ok") {
      reports.push(result.report);
      dates.push(result.report.date);
      if (result.normalized) {
        normalized.push({
          date: result.report.date,
          normalizations: result.normalizations,
          normalizedKindCount: result.normalizedKindCount,
          normalizedKindTargets: result.normalizedKindTargets,
        });
      }
    } else if (result.status === "skipped") {
      skipped.push({ date: result.date, reason: result.reason });
    }
  }

  return {
    unreadable: false,
    totalFiles: candidateDates.length,
    reports,
    dates,
    normalized,
    skipped,
  };
}

export async function loadNightlyMetrics(
  options: NightlyDataOptions & { validDates?: ReadonlySet<string> } = {},
): Promise<LoadedNightlyMetrics> {
  const root = resolveDataRoot(options.dataRoot);
  const metricsPath = path.join(root, "metrics.json");

  let rawText: string;
  try {
    rawText = await readFile(metricsPath, "utf8");
  } catch {
    emitWarning(root, "[nightly] metrics unavailable: invalid_structure", options.onWarning);
    return { unreadable: true, metrics: [], skipped: [], duplicateDates: [], orphanDates: [] };
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(rawText);
  } catch {
    emitWarning(root, "[nightly] metrics unavailable: invalid_json", options.onWarning);
    return { unreadable: true, metrics: [], skipped: [], duplicateDates: [], orphanDates: [] };
  }

  if (!Array.isArray(rawJson)) {
    emitWarning(root, "[nightly] metrics unavailable: invalid_structure", options.onWarning);
    return { unreadable: true, metrics: [], skipped: [], duplicateDates: [], orphanDates: [] };
  }

  const validDates = options.validDates ?? new Set(await listReportDates(options));
  const seenDates = new Set<string>();
  const metrics: DailyMetric[] = [];
  const skipped: SkippedMetricRecord[] = [];
  const duplicateDates: string[] = [];
  const orphanDates: string[] = [];

  for (let index = 0; index < rawJson.length; index += 1) {
    const parsed = safeParsePublicMetric(rawJson[index]);
    if (!parsed.ok) {
      emitWarning(
        root,
        `[nightly] skipped malformed metric entry #${index}: ${parsed.reason}`,
        options.onWarning,
      );
      skipped.push({ index, reason: parsed.reason });
      continue;
    }

    const entryDate = parsed.metric.date;
    if (seenDates.has(entryDate)) {
      emitWarning(
        root,
        `[nightly] skipped duplicate metric entry ${entryDate} (#${index})`,
        options.onWarning,
      );
      duplicateDates.push(entryDate);
      continue;
    }
    seenDates.add(entryDate);

    if (!validDates.has(entryDate)) {
      emitWarning(
        root,
        `[nightly] skipped orphan metric entry ${entryDate} (#${index})`,
        options.onWarning,
      );
      orphanDates.push(entryDate);
      continue;
    }

    metrics.push(parsed.metric);
  }

  metrics.sort((a, b) => a.date.localeCompare(b.date));
  return { unreadable: false, metrics, skipped, duplicateDates, orphanDates };
}

export async function getMetrics(options: NightlyDataOptions = {}): Promise<DailyMetric[]> {
  const loaded = await loadNightlyMetrics(options);
  return loaded.metrics;
}

export async function listReportDates(options: NightlyDataOptions = {}): Promise<string[]> {
  const loaded = await loadNightlyReports(options);
  return loaded.dates;
}

export async function getReport(
  date: string,
  options: NightlyDataOptions = {},
): Promise<DailyReport | null> {
  if (!isValidCalendarDate(date)) return null;
  const root = resolveDataRoot(options.dataRoot);
  const file = path.join(root, "reports", `${date}.json`);
  const loaded = await loadPublicReportFile(file, date, options);
  return loaded.status === "ok" ? loaded.report : null;
}

export async function getLatestReport(
  options: NightlyDataOptions = {},
): Promise<DailyReport | null> {
  const root = resolveDataRoot(options.dataRoot);
  const dir = path.join(root, "reports");
  let entries: string[];
  try {
    const dirents = await readdir(dir, { withFileTypes: true });
    entries = dirents.filter((entry) => entry.isFile()).map((entry) => entry.name);
  } catch {
    emitWarning(root, "[nightly] reports directory unavailable", options.onWarning);
    return null;
  }

  const candidateDates = entries
    .map((name) => REPORT_FILE_RE.exec(name)?.[1] ?? null)
    .filter((date): date is string => date !== null)
    .sort()
    .reverse();

  for (const date of candidateDates) {
    const loaded = await loadPublicReportFile(path.join(dir, `${date}.json`), date, options);
    if (loaded.status === "ok") return loaded.report;
  }
  return null;
}

export async function getNightlyDashboardData(options: NightlyDataOptions = {}): Promise<{
  metrics: DailyMetric[];
  dates: string[];
  latest: DailyReport | null;
}> {
  const loadedReports = await loadNightlyReports(options);
  const validDates = new Set(loadedReports.dates);
  const loadedMetrics = await loadNightlyMetrics({ ...options, validDates });
  return {
    metrics: loadedMetrics.metrics,
    dates: loadedReports.dates,
    latest: loadedReports.reports[0] ?? null,
  };
}
