import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ReportCardView } from "@/components/nightly/ReportCard";
import { JsonLd } from "@/components/seo/json-ld";
import { getReport, listReportDates } from "@/lib/nightly/data";
import { formatDateLabel } from "@/lib/nightly/format";
import type { DailyReport } from "@/lib/nightly/types";
import { PROFILE, SITE_URL } from "@/lib/site-profile";
import { breadcrumbSchema, nightlyReportSchema } from "@/lib/structured-data";

export const dynamic = "force-static";
export const dynamicParams = false;

const loadReport = cache((date: string) => getReport(date));

function buildReportDescription(report: DailyReport): string {
  const raw = report.meta.tldr
    ? `Daily stand-up report for ${formatDateLabel(report.date)} — ${report.meta.tldr}`
    : `Michael Hurley’s public daily stand-up report for ${formatDateLabel(report.date)} — shipped releases and public project updates.`;
  const normalized = raw.replace(/\s+/g, " ").trim();
  if (normalized.length <= 160) return normalized;
  return `${normalized.slice(0, 157).trimEnd()}…`;
}

export async function generateStaticParams() {
  const dates = await listReportDates();
  return dates.map((date) => ({ date }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}): Promise<Metadata> {
  const { date } = await params;
  const report = await loadReport(date);
  if (!report) notFound();

  const title = `Nightly Stand Up · ${date}`;
  const fullTitle = `${title} | ${PROFILE.name}`;
  const description = buildReportDescription(report);
  const canonical = `${SITE_URL}/nightly/report/${date}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      locale: "en_US",
      siteName: PROFILE.name,
      url: canonical,
      title: fullTitle,
      description,
      publishedTime: `${date}T00:00:00.000Z`,
      authors: [PROFILE.name],
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@michaelh_rley",
      creator: "@michaelh_rley",
      title: fullTitle,
      description,
      images: ["/og-image.png"],
    },
  };
}

export default async function NightlyReportPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const report = await loadReport(date);
  if (!report) notFound();
  const description = buildReportDescription(report);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          ["Nightly", "/nightly"],
          [date, `/nightly/report/${date}`],
        ])}
      />
      <JsonLd data={nightlyReportSchema(report, description)} />
      <nav className="ny-nav" aria-label="Report sections">
        <Link href="/nightly" className="brand">
          Nightly · {date}
        </Link>
        <a className="jump" href="#shipped">
          Project activity
        </a>
        <a className="jump" href="#landed">
          How it landed
        </a>
        <Link className="jump" href="/nightly">
          ← Dashboard
        </Link>
      </nav>
      <div className="ny-wrap">
        <header className="ny-hero">
          <h1>{`Daily Stand Up Report · ${date}`}</h1>
          <p className="ny-subtitle">
            Michael Hurley · {formatDateLabel(date)}
            {report.meta.tldr ? ` — ${report.meta.tldr}` : ""}
          </p>
          <div className="ny-meta-grid">
            <div className="ny-metric">
              <div className="n">24h</div>
              <div className="l">Window</div>
            </div>
            {report.meta.xPostsMeasured !== undefined ? (
              <div className="ny-metric">
                <div className="n">{report.meta.xPostsMeasured}</div>
                <div className="l">X posts recorded in archive</div>
              </div>
            ) : null}
          </div>
          {report.meta.windowEt ? (
            <p className="ny-note" style={{ marginTop: 16 }}>
              <strong style={{ color: "var(--ny-text)" }}>ET range:</strong> {report.meta.windowEt}
              {report.meta.windowUtc ? (
                <>
                  <br />
                  <strong style={{ color: "var(--ny-text)" }}>UTC:</strong> {report.meta.windowUtc}
                </>
              ) : null}
            </p>
          ) : null}
        </header>

        <section id="shipped">
          <h2>
            <span className="num">01</span> Project activity
          </h2>
          <p className="ny-lede">
            Public releases, pull requests, and project updates from the window.
          </p>
          <div className="ny-cards">
            {report.shipped.length === 0 ? (
              <p className="ny-empty">No public project activity recorded.</p>
            ) : null}
            {report.shipped.map((c) => (
              <ReportCardView key={c.title} card={c} />
            ))}
          </div>
        </section>

        <section id="landed">
          <h2>
            <span className="num">02</span> How it landed
          </h2>
          <p className="ny-lede">Public project announcements and distribution.</p>
          <div className="ny-grid-2">
            {report.landed.length === 0 ? (
              <p className="ny-empty">No public project announcements recorded.</p>
            ) : null}
            {report.landed.map((c) => (
              <ReportCardView key={c.title} card={c} />
            ))}
          </div>
        </section>

        <footer className="ny-footer">
          <p>
            <Link href="/nightly">← Back to Nightly dashboard</Link>
          </p>
          <p style={{ marginTop: 6 }}>{date}</p>
        </footer>
      </div>
    </>
  );
}
