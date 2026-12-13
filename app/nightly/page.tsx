import type { Metadata } from "next";
import Link from "next/link";
import { AudienceChart, ProductivityChart } from "@/components/nightly/Charts";
import { JsonLd } from "@/components/seo/json-ld";
import { getLatestReport, getMetrics, listReportDates } from "@/lib/nightly/data";
import { formatDateLabel } from "@/lib/nightly/format";
import { PROFILE, SITE_URL } from "@/lib/site-profile";
import { breadcrumbSchema, nightlyCollectionSchema } from "@/lib/structured-data";

export const dynamic = "force-static";

const NIGHTLY_TITLE = "Nightly · Daily Stand Up";
const NIGHTLY_FULL_TITLE = `${NIGHTLY_TITLE} | ${PROFILE.name}`;
const NIGHTLY_DESCRIPTION =
  "Michael Hurley’s public daily stand-up log — shipped releases, merged pull requests, and public project activity.";
const NIGHTLY_URL = `${SITE_URL}/nightly`;

export const metadata: Metadata = {
  title: NIGHTLY_TITLE,
  description: NIGHTLY_DESCRIPTION,
  alternates: { canonical: NIGHTLY_URL },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: PROFILE.name,
    url: NIGHTLY_URL,
    title: NIGHTLY_FULL_TITLE,
    description: NIGHTLY_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: NIGHTLY_FULL_TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@michaelh_rley",
    creator: "@michaelh_rley",
    title: NIGHTLY_FULL_TITLE,
    description: NIGHTLY_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

export default async function NightlyDashboardPage() {
  const [metrics, dates, latest] = await Promise.all([
    getMetrics(),
    listReportDates(),
    getLatestReport(),
  ]);
  const latestMetric = metrics[metrics.length - 1];

  return (
    <>
      <JsonLd data={breadcrumbSchema([["Nightly", "/nightly"]])} />
      <JsonLd data={nightlyCollectionSchema(dates)} />
      <nav className="ny-nav" aria-label="Nightly">
        <Link href="/nightly" className="brand">
          Nightly · Daily Stand Up
        </Link>
        <a className="jump" href="#charts">
          Charts
        </a>
        <a className="jump" href="#latest">
          Latest
        </a>
        <a className="jump" href="#archive">
          Archive
        </a>
        <Link className="jump" href="/">
          michaelchurley.com
        </Link>
      </nav>
      <div className="ny-wrap">
        <header className="ny-hero">
          <h1>Nightly</h1>
          <p className="ny-subtitle">
            Michael Hurley · public project updates and announcements, plus public activity and
            audience trends over time.
          </p>
          <div className="ny-meta-grid">
            <div className="ny-metric">
              <div className="n">{dates.length || "—"}</div>
              <div className="l">Reports</div>
            </div>
            <div className="ny-metric">
              <div className="n">
                {latestMetric?.productivity != null ? latestMetric.productivity : "—"}
              </div>
              <div className="l">Latest productivity</div>
            </div>
            <div className="ny-metric">
              <div className="n">
                {latestMetric?.audience?.xImpressions ?? latestMetric?.audience?.totalReach ?? "—"}
              </div>
              <div className="l">Latest audience signal</div>
              {latestMetric?.archivedFrom ? (
                <p className="ny-when">Archived snapshot · not remeasured</p>
              ) : null}
            </div>
          </div>
          <p className="ny-note" style={{ marginTop: 16 }}>
            Archive covers{" "}
            <strong style={{ color: "var(--ny-text)" }}>
              {dates.at(-1) ?? "—"} → {dates[0] ?? "—"}
            </strong>{" "}
            (5am–5am ET). Charts track productivity and audience.
          </p>
        </header>

        <section id="charts">
          <h2>
            <span className="num">01</span> Trends
          </h2>
          <p className="ny-lede">Productivity and audience over the archived window.</p>
          <div className="ny-charts">
            <ProductivityChart metrics={metrics} />
            <AudienceChart metrics={metrics} />
          </div>
        </section>

        <section id="latest">
          <h2>
            <span className="num">02</span> Latest report
          </h2>
          {latest ? (
            <div className="ny-card">
              <div className="ny-card-h">
                <div className="ny-card-title">
                  {formatDateLabel(latest.date)}
                  {latest.label ? ` · ${latest.label}` : ""}
                </div>
                <Link href={`/nightly/report/${latest.date}`} className="ny-pill ny-ship">
                  Open walkthrough →
                </Link>
              </div>
              <p>{latest.meta.tldr || "No TLDR yet."}</p>
              <div className="ny-meta-grid" style={{ marginTop: 14 }}>
                <div className="ny-metric">
                  <div className="n">
                    {latest.shipped.filter((card) => card.kind !== "outside").length}
                  </div>
                  <div className="l">Project activity</div>
                </div>
                <div className="ny-metric">
                  <div className="n">{latest.shipped?.length ?? 0}</div>
                  <div className="l">Project cards</div>
                </div>
              </div>
              {latest.meta.windowEt ? (
                <p className="ny-when">Window (ET): {latest.meta.windowEt}</p>
              ) : null}
            </div>
          ) : (
            <div className="ny-empty">No reports yet.</div>
          )}
        </section>

        <section id="archive">
          <h2>
            <span className="num">03</span> Past reports
          </h2>
          <p className="ny-lede">Past daily stand-ups.</p>
          {dates.length ? (
            <ul className="ny-archive">
              {dates.map((d) => (
                <li key={d}>
                  <Link href={`/nightly/report/${d}`}>
                    <span>{formatDateLabel(d)}</span>
                    <span className="d">{d}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="ny-empty">Archive empty.</div>
          )}
        </section>

        <footer className="ny-footer">
          <p>Nightly · michaelchurley.com/nightly</p>
        </footer>
      </div>
    </>
  );
}
