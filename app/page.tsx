export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PiCalendarPlusLight } from "react-icons/pi";
import { ArcadePixelField } from "@/components/arcade/arcade-pixel-field";
import { PixelWordmark } from "@/components/arcade/pixel-wordmark";
import BookingForm from "@/components/booking/booking-form";
import BookingModal from "@/components/booking/booking-modal";
import HeroABTest from "@/components/hero/hero-ab-test";
import { ContainerBoxedCenter } from "@/components/layout/containers";
import ProductHuntNaarchyBanner from "@/components/product-hunt-naarchy-banner";
import ProductHuntOmadesignEmbed from "@/components/product-hunt-omadesign-embed";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { HomeWrappedTakeover } from "@/components/wrapped/home-wrapped-takeover";
import { formatWorkDates, RESUME } from "@/lib/resume";
import { PROFILE } from "@/lib/site-profile";
import { profilePageSchema } from "@/lib/structured-data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <HomeWrappedTakeover />
      <JsonLd data={profilePageSchema()} />

      {/* 8-Bit Blue Ridge Arcade Hero (explicitly dark-scoped so light mode keeps crisp contrast) */}
      <section className="dark relative overflow-hidden border-b-2 border-[var(--arcade-border)] bg-[#0b0916] text-[#f5efe6] [--foreground:#f5efe6]">
        <ArcadePixelField variant="hero" className="absolute inset-0 h-full w-full opacity-90" />
        <div
          aria-hidden="true"
          className="arcade-scanlines pointer-events-none absolute inset-0 z-[1]"
        />
        <ContainerBoxedCenter
          props={{ className: "relative z-10 py-14 sm:py-20" }}
          propsInner={{
            className: "flex w-full grow flex-col items-stretch justify-center gap-8",
          }}
        >
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-[1.35fr_0.85fr]">
            <div className="flex flex-col items-start gap-4 text-left">
              <PixelWordmark text="HURLEY" className="w-[240px] sm:w-[320px] max-w-full" />
              <h1 className="font-pixel text-xl sm:text-2xl font-bold tracking-tight text-[#f5efe6]">
                {PROFILE.name}
              </h1>
              <p className="text-sm sm:text-base font-semibold text-[#ffb000] max-w-[40rem]">
                {RESUME.headline}
              </p>
              <p className="text-xs sm:text-sm text-[#cfc7df]">
                {RESUME.location} ·{" "}
                <Link
                  href={PROFILE.telephoneHref}
                  className="text-[#00e5ff] underline hover:text-[#ffb000]"
                >
                  {PROFILE.telephoneDisplay}
                </Link>{" "}
                ·{" "}
                <Link
                  href={`mailto:${PROFILE.email}`}
                  className="text-[#00e5ff] underline hover:text-[#ffb000]"
                >
                  {PROFILE.email}
                </Link>
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
                <Button
                  asChild
                  variant="outline"
                  className="border-[var(--arcade-border)] bg-[var(--arcade-surface)] text-[#f5efe6] hover:border-[#ffb000] hover:text-[#ffb000]"
                >
                  <Link href={`mailto:${PROFILE.email}`}>Email Me</Link>
                </Button>
                <div className="relative coin-bounce">
                  <Button asChild variant="secondary" className="relative z-10 font-bold">
                    <Link href="tel:+18285931935">Call or Text Me</Link>
                  </Button>
                  <Image
                    src="/icon.gif"
                    width={32}
                    height={32}
                    alt=""
                    className="block absolute left-1/2 top-1/2 coin z-0"
                  />
                </div>
                <BookingModal iconOnly />
              </div>
            </div>

            <div className="flex flex-col items-center lg:items-end justify-center">
              <div className="border-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)]/92 p-5 shadow-[6px_6px_0_var(--arcade-shadow)] w-full max-w-[300px] flex flex-col items-center justify-center gap-3">
                <HeroABTest />
                <div className="flex w-full items-center justify-between border-t-2 border-[#342c57] pt-3 font-pixel text-[10px] uppercase tracking-wider text-[#c2b8db]">
                  <span>CANTON, NC</span>
                  <span className="text-[#38f285]">● ONLINE</span>
                </div>
              </div>
            </div>
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* 2026 Wrapped Replay Cartridge Banner */}
      <section
        aria-labelledby="wrapped-replay-heading"
        className="dark border-b-2 border-[var(--arcade-border)] bg-gradient-to-r from-[#170f2e] via-[#26112d] to-[#0f2229] text-[#f5efe6]"
      >
        <ContainerBoxedCenter
          propsInner={{
            className:
              "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-6 w-full",
          }}
        >
          <div className="space-y-1.5">
            <h2
              id="wrapped-replay-heading"
              className="font-pixel text-base sm:text-lg font-bold tracking-tight text-[#ffb000]"
            >
              Michael C. Hurley 2026 Wrapped
            </h2>
            <p className="text-xs sm:text-sm text-[#dfd8ee] max-w-[44rem]">
              Jan to Dec 2026 in 8-bit timeline form: family milestones from Canton to Venice Beach,
              20 family photos, 7,517 local commits, 45+ releases, and 553 X posts.
            </p>
          </div>
          <Button asChild size="lg" className="shrink-0">
            <Link href="/wrapped/2026">Replay 2026 Wrapped ▶</Link>
          </Button>
        </ContainerBoxedCenter>
      </section>

      <ProductHuntNaarchyBanner />
      <ProductHuntOmadesignEmbed />

      {/* Bio Dossier */}
      <section
        id="who-is-michael-c-hurley"
        aria-labelledby="who-heading"
        className="flex flex-col border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] py-14"
      >
        <ContainerBoxedCenter
          propsInner={{
            className:
              "flex flex-col items-stretch justify-center gap-4 grow w-full max-w-[56rem] mx-auto",
          }}
        >
          <div className="arcade-card p-6 sm:p-8 bg-[var(--arcade-bg)]">
            <h2
              id="who-heading"
              className="font-pixel text-xl font-bold text-[var(--arcade-amber)] mb-4"
            >
              Who is Michael C. Hurley?
            </h2>
            <p className="text-sm leading-relaxed text-foreground">{RESUME.summary}</p>
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* Core Skills Inventory */}
      <section
        id="skills"
        aria-labelledby="skills-heading"
        className="flex flex-col border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-bg)] arcade-pixel-grid py-14"
      >
        <ContainerBoxedCenter
          propsInner={{
            className: "flex flex-col items-stretch justify-center gap-6 grow w-full",
          }}
        >
          <h2
            id="skills-heading"
            className="font-pixel text-xl font-bold sm:text-center text-foreground"
          >
            Core Skills
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-left w-full">
            {RESUME.skills.map((skill, idx) => {
              const barColors = [
                "bg-[var(--arcade-amber)]",
                "bg-[var(--arcade-cyan)]",
                "bg-[var(--arcade-magenta)]",
                "bg-[var(--arcade-green)]",
                "bg-[var(--Mauve)]",
                "bg-[var(--Peach)]",
              ];
              return (
                <div
                  key={skill.name}
                  className="arcade-card arcade-card-interactive p-5 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b-2 border-[var(--arcade-border)] pb-2">
                    <h3 className="font-pixel text-sm font-bold text-foreground">{skill.name}</h3>
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 ${barColors[idx % barColors.length]}`}
                    />
                  </div>
                  <ul className="space-y-1.5 text-xs text-muted-foreground">
                    {skill.keywords.map((keyword) => (
                      <li key={keyword} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-[var(--arcade-amber)] font-bold">
                          ▸
                        </span>
                        <span className="text-foreground">{keyword}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* Experience Quest Log */}
      <section
        id="experience"
        aria-labelledby="experience-heading"
        className="flex flex-col border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] py-14"
      >
        <ContainerBoxedCenter
          propsInner={{
            className: "flex flex-col items-stretch justify-center gap-6 grow w-full",
          }}
        >
          <h2
            id="experience-heading"
            className="font-pixel text-xl font-bold sm:text-center text-foreground"
          >
            Experience
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-left w-full">
            {RESUME.work
              .filter((work) => !work.earlier)
              .map((work) => (
                <article
                  key={work.name}
                  className="arcade-card p-5 bg-[var(--arcade-bg)] flex flex-col gap-3"
                >
                  <h3 className="font-pixel text-sm font-bold text-foreground">
                    {work.position},{" "}
                    {work.url ? (
                      <Link href={work.url} className="text-[var(--arcade-amber)]">
                        {work.name}
                      </Link>
                    ) : (
                      work.name
                    )}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    <strong className="text-foreground">{formatWorkDates(work)}</strong>
                    {[work.location, work.description, work.note]
                      .filter(Boolean)
                      .map((item) => ` · ${item}`)}
                  </p>
                  <ul className="space-y-1.5 text-xs text-foreground">
                    {work.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-[var(--arcade-cyan)]">
                          +
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
          </div>

          <div className="arcade-card p-5 bg-[var(--arcade-bg)] w-full mt-2">
            <h3
              id="earlier-roles"
              className="font-pixel text-sm font-bold text-[var(--arcade-amber)] mb-3"
            >
              Earlier SEO and Marketing Roles
            </h3>
            <ul className="space-y-2 text-xs text-left text-foreground">
              {RESUME.work
                .filter((work) => work.earlier)
                .map((work) => (
                  <li key={work.name} className="leading-relaxed">
                    <strong>
                      {work.position}, {work.name}
                    </strong>
                    {work.location ? `, ${work.location}` : ""} ({formatWorkDates(work)}):{" "}
                    <span className="text-muted-foreground">{work.highlights.join(" ")}</span>
                  </li>
                ))}
            </ul>
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* Education */}
      <section
        id="education"
        aria-labelledby="education-heading"
        className="flex flex-col border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-bg)] py-14"
      >
        <ContainerBoxedCenter
          propsInner={{
            className: "flex flex-col items-stretch justify-center gap-6 grow w-full",
          }}
        >
          <h2
            id="education-heading"
            className="font-pixel text-xl font-bold sm:text-center text-foreground"
          >
            Education
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs w-full">
            {RESUME.education.map((edu) => (
              <div
                key={edu.institution}
                className="arcade-card arcade-card-interactive p-5 flex flex-col gap-1.5"
              >
                <h3 className="font-pixel text-sm font-bold text-foreground">{edu.institution}</h3>
                <p className="text-xs text-muted-foreground">
                  <strong className="text-[var(--arcade-amber)]">{edu.studyType}</strong> {edu.area}
                  , {edu.startDate} – {edu.endDate}
                </p>
              </div>
            ))}
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* Booking Cabinet */}
      <section
        id="book"
        aria-labelledby="book-heading"
        className="flex flex-col border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] py-14"
      >
        <ContainerBoxedCenter
          props={{
            className:
              "flex flex-col items-stretch lg:items-center justify-center gap-6 p-4 w-full max-w-[820px] mx-auto",
          }}
          propsInner={{
            className:
              "flex flex-col items-stretch lg:items-center justify-center gap-6 grow w-full",
          }}
        >
          <div className="flex flex-col items-center justify-start text-xs sm:text-center gap-3 grow w-full">
            <div className="flex items-center justify-center w-14 h-14 border-2 border-[var(--arcade-amber)] bg-[var(--arcade-bg)] shadow-[4px_4px_0_var(--arcade-shadow)]">
              <PiCalendarPlusLight className="w-7 h-7 text-[var(--arcade-amber)]" />
            </div>
            <h2 id="book-heading" className="font-pixel text-xl font-bold text-foreground">
              Book a 30-Minute Call
            </h2>
            <p className="text-muted-foreground max-w-[34rem] leading-relaxed">
              Pick a slot for technical SEO, AEO/GEO, web architecture, or local-first software
              work. No sales deck, just the problem and how to ship past it.
            </p>
          </div>
          <div className="arcade-card w-full bg-[var(--arcade-bg)] p-6 sm:p-8">
            <BookingForm />
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* Final CTA */}
      <section
        aria-labelledby="cta-heading"
        className="flex flex-col bg-[var(--arcade-bg)] arcade-pixel-grid py-14"
      >
        <ContainerBoxedCenter
          propsInner={{
            className: "flex flex-col items-center justify-center gap-5 grow w-full text-center",
          }}
        >
          <h2 id="cta-heading" className="font-pixel text-xl font-bold text-foreground">
            Work with Michael C. Hurley
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-[36rem] leading-relaxed">
            Need search architecture that answer engines actually cite, or production software that
            ships without agency drag? Book directly or text 828-593-1935.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4 pt-2">
            <Button asChild size="lg" className="gap-2">
              <Link href="/book">
                <PiCalendarPlusLight className="w-5 h-5" />
                Book a Meeting
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="tel:+18285931935">Call or Text Me</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="#book">Send a Message</Link>
            </Button>
          </div>
        </ContainerBoxedCenter>
      </section>
    </>
  );
}
