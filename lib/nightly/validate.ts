import type { Dirent } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { type AudienceArchive, assertAudienceArchive, isValidAudienceArchive } from "./archive";
import {
  loadNightlyMetrics,
  loadNightlyReports,
  type NormalizedReportRecord,
  resolveDataRoot,
  type SkippedMetricRecord,
  type SkippedReportRecord,
} from "./data";
import {
  isPrivacyRejectionReason,
  isValidCalendarDate,
  type MetricRejectionReason,
  type ReportRejectionReason,
} from "./publication";

export type MetricMismatchRecord = {
  date: string;
  reason: "missing_metric" | "productivity_mismatch";
};

export type PrivacyViolationRecord =
  | {
      scope: "report";
      date: string;
      reason: ReportRejectionReason;
    }
  | {
      scope: "metric";
      index: number;
      reason: MetricRejectionReason;
    };

export type ValidationHardErrorCode =
  | "reports_dir_unavailable"
  | "stray_report_entries"
  | "unreadable_report_file"
  | "invalid_report_json"
  | "no_valid_reports"
  | "metrics_unreadable"
  | "audience_archive_invalid"
  | "audience_archive_mismatch";

export type NightlyValidationOptions = {
  dataRoot?: string;
  strict?: boolean;
  onWarning?: (message: string) => void;
};

export type NightlyValidationResult = {
  ok: boolean;
  strict: boolean;
  validReports: number;
  validMetrics: number;
  normalizedReports: NormalizedReportRecord[];
  skippedReports: SkippedReportRecord[];
  skippedMetrics: SkippedMetricRecord[];
  duplicateMetricDates: string[];
  orphanMetricDates: string[];
  metricMismatches: MetricMismatchRecord[];
  privacyViolations: PrivacyViolationRecord[];
  warnings: string[];
  errors: ValidationHardErrorCode[];
};

const REPORT_FILE_RE = /^\d{4}-\d{2}-\d{2}\.json$/;

async function loadExpectedAudienceArchive(root: string): Promise<AudienceArchive | null> {
  try {
    const raw = await readFile(path.join(root, "audience-archive.json"), "utf8");
    const parsed: unknown = JSON.parse(raw);
    return isValidAudienceArchive(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function validateNightlyArchive(
  options: NightlyValidationOptions = {},
): Promise<NightlyValidationResult> {
  const root = resolveDataRoot(options.dataRoot);
  const strict = Boolean(options.strict);
  const warnings: string[] = [];
  const errors: ValidationHardErrorCode[] = [];
  const privacyViolations: PrivacyViolationRecord[] = [];
  const metricMismatches: MetricMismatchRecord[] = [];

  const recordWarning = (message: string) => {
    warnings.push(message);
    options.onWarning?.(message);
  };

  const reportsDir = path.join(root, "reports");
  let reportEntries: Dirent[];
  try {
    reportEntries = await readdir(reportsDir, { withFileTypes: true });
  } catch {
    errors.push("reports_dir_unavailable");
    return {
      ok: false,
      strict,
      validReports: 0,
      validMetrics: 0,
      normalizedReports: [],
      skippedReports: [],
      skippedMetrics: [],
      duplicateMetricDates: [],
      orphanMetricDates: [],
      metricMismatches,
      privacyViolations,
      warnings,
      errors,
    };
  }

  const strayEntries = reportEntries.filter(
    (entry) =>
      !entry.isFile() ||
      !REPORT_FILE_RE.test(entry.name) ||
      !isValidCalendarDate(entry.name.slice(0, 10)),
  );
  if (strayEntries.length > 0) {
    errors.push("stray_report_entries");
  }

  const loadedReports = await loadNightlyReports({
    dataRoot: root,
    onWarning: recordWarning,
  });

  if (loadedReports.unreadable) {
    errors.push("reports_dir_unavailable");
  }

  for (const skipped of loadedReports.skipped) {
    if (skipped.reason === "unreadable_file") {
      if (!errors.includes("unreadable_report_file")) {
        errors.push("unreadable_report_file");
      }
    } else if (skipped.reason === "invalid_json") {
      if (!errors.includes("invalid_report_json")) {
        errors.push("invalid_report_json");
      }
    } else if (isPrivacyRejectionReason(skipped.reason)) {
      privacyViolations.push({
        scope: "report",
        date: skipped.date,
        reason: skipped.reason,
      });
    }
  }

  if (loadedReports.totalFiles > 0 && loadedReports.reports.length === 0) {
    errors.push("no_valid_reports");
  }

  const validDates = new Set(loadedReports.dates);
  const loadedMetrics = await loadNightlyMetrics({
    dataRoot: root,
    validDates,
    onWarning: recordWarning,
  });

  if (loadedMetrics.unreadable) {
    errors.push("metrics_unreadable");
  }

  for (const skippedMetric of loadedMetrics.skipped) {
    if (isPrivacyRejectionReason(skippedMetric.reason)) {
      privacyViolations.push({
        scope: "metric",
        index: skippedMetric.index,
        reason: skippedMetric.reason,
      });
    }
  }

  const expectedArchive = await loadExpectedAudienceArchive(root);
  if (!expectedArchive) {
    errors.push("audience_archive_invalid");
  } else if (!loadedMetrics.unreadable && loadedReports.reports.length > 0) {
    try {
      assertAudienceArchive(loadedMetrics.metrics, loadedReports.reports, expectedArchive);
    } catch {
      errors.push("audience_archive_mismatch");
    }
  } else if (expectedArchive.entries.length > 0) {
    errors.push("audience_archive_mismatch");
  }

  if (!loadedMetrics.unreadable) {
    const metricsByDate = new Map(loadedMetrics.metrics.map((item) => [item.date, item]));
    for (const report of loadedReports.reports) {
      const metric = metricsByDate.get(report.date);
      if (!metric) {
        metricMismatches.push({ date: report.date, reason: "missing_metric" });
        recordWarning(`[nightly] metric mismatch for ${report.date}: missing_metric`);
        continue;
      }
      const activity = report.shipped.filter((card) => card.kind !== "outside").length;
      if (metric.source === "public-project-cards" && metric.productivity !== activity) {
        metricMismatches.push({ date: report.date, reason: "productivity_mismatch" });
        recordWarning(`[nightly] metric mismatch for ${report.date}: productivity_mismatch`);
      }
    }
  }

  const hasHardFailure = errors.length > 0 || privacyViolations.length > 0;
  const hasSoftIssue =
    loadedReports.normalized.length > 0 ||
    loadedReports.skipped.length > 0 ||
    loadedMetrics.skipped.length > 0 ||
    loadedMetrics.duplicateDates.length > 0 ||
    loadedMetrics.orphanDates.length > 0 ||
    metricMismatches.length > 0;

  return {
    ok: !hasHardFailure && (!strict || !hasSoftIssue),
    strict,
    validReports: loadedReports.reports.length,
    validMetrics: loadedMetrics.metrics.length,
    normalizedReports: loadedReports.normalized,
    skippedReports: loadedReports.skipped,
    skippedMetrics: loadedMetrics.skipped,
    duplicateMetricDates: loadedMetrics.duplicateDates,
    orphanMetricDates: loadedMetrics.orphanDates,
    metricMismatches,
    privacyViolations,
    warnings,
    errors,
  };
}
