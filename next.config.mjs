/** @type {import('next').NextConfig} */
const GUIDE_TRACE = ["./content/guides/**"];
const NIGHTLY_TRACE = ["./data/nightly/metrics.json", "./data/nightly/reports/*.json"];
const GUIDE_AND_NIGHTLY_TRACE = [...GUIDE_TRACE, ...NIGHTLY_TRACE];

const nextConfig = {
  typescript: {
    ignoreBuildErrors: process.env.NEXT_SKIP_BUILD_TYPECHECK === "1",
  },
  outputFileTracingIncludes: {
    "/blog": GUIDE_TRACE,
    "/blog/[slug]": GUIDE_TRACE,
    "/blog.json": GUIDE_TRACE,
    "/feed.xml": GUIDE_TRACE,
    "/feed.json": GUIDE_TRACE,
    "/llms.txt": GUIDE_TRACE,
    "/llms-full.txt": GUIDE_AND_NIGHTLY_TRACE,
    "/md/[[...path]]": GUIDE_AND_NIGHTLY_TRACE,
    "/mcp": GUIDE_AND_NIGHTLY_TRACE,
    "/sitemap.xml": GUIDE_AND_NIGHTLY_TRACE,
    "/nightly": NIGHTLY_TRACE,
    "/nightly/report/[date]": NIGHTLY_TRACE,
  },
  async redirects() {
    return [
      {
        source: "/home/michael/Projects/prompt-budget-audit-20261004/REPORT.md",
        destination: "/blog/codex-29k-token-budget/REPORT.txt",
        permanent: true,
      },
      {
        source: "/wrapped",
        destination: "/wrapped/2026",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
