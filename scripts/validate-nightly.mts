import { validateNightlyArchive } from "../lib/nightly/validate";

const strict = process.argv.includes("--strict");

try {
  const result = await validateNightlyArchive({ strict });

  for (const warning of result.warnings) {
    console.warn(warning);
  }

  for (const violation of result.privacyViolations) {
    const target = violation.scope === "report" ? violation.date : `metric #${violation.index}`;
    console.error(`[nightly] privacy violation (${target}): ${violation.reason}`);
  }

  for (const error of result.errors) {
    console.error(`[nightly] validation error: ${error}`);
  }

  if (!result.ok) {
    console.error(
      "Nightly publication validation failed; review the local source against the contract",
    );
    process.exitCode = 1;
  } else {
    const details: string[] = [];
    if (result.normalizedReports.length > 0) {
      details.push(`${result.normalizedReports.length} normalized`);
    }
    if (result.skippedReports.length > 0) {
      details.push(`${result.skippedReports.length} skipped reports`);
    }
    if (result.skippedMetrics.length > 0) {
      details.push(`${result.skippedMetrics.length} skipped metrics`);
    }
    if (result.duplicateMetricDates.length > 0) {
      details.push(`${result.duplicateMetricDates.length} duplicate metrics`);
    }
    if (result.orphanMetricDates.length > 0) {
      details.push(`${result.orphanMetricDates.length} orphan metrics`);
    }
    if (result.metricMismatches.length > 0) {
      details.push(`${result.metricMismatches.length} metric mismatches`);
    }
    const suffix = details.length > 0 ? ` (${details.join(", ")})` : "";
    console.log(
      `Nightly publication validation passed: ${result.validReports} reports, ${result.validMetrics} metric points${suffix}`,
    );
  }
} catch {
  // Never print raw exception text: it may embed local paths or private source data.
  console.error(
    "Nightly publication validation failed; review the local source against the contract",
  );
  process.exitCode = 1;
}
