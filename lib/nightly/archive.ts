import archive from "../../data/nightly/audience-archive.json";
import type { AudienceMetrics, DailyMetric, DailyReport } from "./types";

export type AudienceArchiveEntry = {
  date: string;
  xPostsMeasured?: number;
  audience: AudienceMetrics;
  engagement?: Record<string, number>;
};

export type AudienceArchive = {
  sourceCommit: string;
  entries: AudienceArchiveEntry[];
};

export function isValidAudienceArchive(value: unknown): value is AudienceArchive {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  if (typeof record.sourceCommit !== "string" || record.sourceCommit.length === 0) return false;
  if (!Array.isArray(record.entries)) return false;
  return record.entries.every(
    (entry) =>
      typeof entry === "object" &&
      entry !== null &&
      !Array.isArray(entry) &&
      typeof (entry as Record<string, unknown>).date === "string" &&
      typeof (entry as Record<string, unknown>).audience === "object" &&
      (entry as Record<string, unknown>).audience !== null &&
      !Array.isArray((entry as Record<string, unknown>).audience),
  );
}

/** Preserve approved numeric snapshots independently of editable report prose. */
export function assertAudienceArchive(
  metrics: DailyMetric[],
  reports: (DailyReport | null)[],
  expectedArchive: AudienceArchive = archive as AudienceArchive,
) {
  for (const expected of expectedArchive.entries) {
    const metric = metrics.find((item) => item.date === expected.date);
    const report = reports.find((item) => item?.date === expected.date);
    if (
      !metric ||
      !report ||
      JSON.stringify(metric.audience) !== JSON.stringify(expected.audience) ||
      report.meta.xPostsMeasured !== expected.xPostsMeasured
    ) {
      throw new Error("Archived audience values must be preserved");
    }
    const card = report.landed.find((item) => item.archivedFrom === expectedArchive.sourceCommit);
    const hasAudience = Object.keys(expected.audience).length > 0;
    if (!hasAudience) {
      if (card || metric.archivedFrom) throw new Error("Missing audience values must stay missing");
      continue;
    }
    const engagement = expected.engagement ?? { impressions: expected.audience.xImpressions };
    if (
      metric.archivedFrom !== expectedArchive.sourceCommit ||
      JSON.stringify(card?.metrics) !== JSON.stringify(engagement)
    ) {
      throw new Error("Archived engagement values and provenance must be preserved");
    }
  }
}
