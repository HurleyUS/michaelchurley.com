/** @type {import('next').NextConfig} */
const GUIDE_TRACE = ["./content/guides/**"];

const nextConfig = {
  outputFileTracingIncludes: {
    "/blog": GUIDE_TRACE,
    "/blog/[slug]": GUIDE_TRACE,
    "/blog.json": GUIDE_TRACE,
    "/feed.xml": GUIDE_TRACE,
    "/feed.json": GUIDE_TRACE,
    "/llms.txt": GUIDE_TRACE,
    "/llms-full.txt": GUIDE_TRACE,
    "/md/[[...path]]": GUIDE_TRACE,
    "/mcp": GUIDE_TRACE,
    "/sitemap.xml": GUIDE_TRACE,
  },
  async redirects() {
    return [
      {
        source: "/home/michael/Projects/prompt-budget-audit-20261004/REPORT.md",
        destination: "/blog/codex-29k-token-budget/REPORT.txt",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
