import type { Metadata } from "next";
import Link from "next/link";
import { ContainerBoxedCenter } from "@/components/layout/containers";
import { Button } from "@/components/ui/button";
import { bigThree, plans, stackFeatures, testimonials, trustStats } from "@/lib/vizible";

export const metadata: Metadata = {
  title: "Vizible Agency Partnership | Digital Marketing for Local Businesses",
  description:
    "Michael C. Hurley has partnered with Vizible Agency to bring local businesses a Personal CMO, real-time Business Dashboard, and an All-in-One CRM.",
  alternates: { canonical: "/vizible" },
  openGraph: {
    title: "Vizible Agency Partnership | Michael C. Hurley",
    description:
      "Get a Personal CMO, real-time marketing dashboard, and CRM built for local businesses.",
    url: "https://www.michaelchurley.com/vizible",
    type: "website",
  },
};

export default function ViziblePage() {
  return (
    <>
      {/* ── HERO ── */}
      <section className="arcade-pixel-grid border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-bg)]">
        <ContainerBoxedCenter
          propsInner={{
            className: "grid gap-lg lg:grid-cols-2 lg:items-center w-full py-12 sm:py-16",
          }}
        >
          {/* Left — copy */}
          <div className="flex flex-col items-start gap-md order-2 lg:order-1">
            <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-[var(--arcade-ink)]">
              A Quiet Revolution in Local Marketing
            </h1>

            {/* Mobile video — between title and description */}
            <div className="w-full aspect-[16/9] overflow-hidden lg:hidden border-2 border-[var(--arcade-border)] bg-black shadow-[6px_6px_0_var(--arcade-shadow)]">
              <iframe
                src="https://www.youtube.com/embed/ofZP85rwgek"
                title="Vizible CMO — Your Personal Chief Marketing Officer"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>

            <p className="text-xs sm:text-sm text-[var(--arcade-muted)] leading-relaxed">
              I partnered with Vizible because they solve the three problems every local business
              owner has — no strategy, no visibility, and no time. You get a Personal CMO, a
              real-time dashboard, and a CRM that actually fits your business. No contracts.
            </p>

            <div className="flex flex-wrap items-center gap-sm">
              <Button asChild>
                <Link href="#pricing">See Plans</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="#features">Explore Features</Link>
              </Button>
            </div>
          </div>

          {/* Right — video (desktop) */}
          <div className="hidden lg:block order-1 lg:order-2">
            <div className="w-full aspect-[16/9] overflow-hidden border-2 border-[var(--arcade-border)] bg-black shadow-[6px_6px_0_var(--arcade-shadow)]">
              <iframe
                src="https://www.youtube.com/embed/ofZP85rwgek"
                title="Vizible CMO — Your Personal Chief Marketing Officer"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* ── TRUST BAR ── */}
      <section className="border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)]">
        <ContainerBoxedCenter propsInner={{ className: "py-lg w-full" }}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-md w-full">
            {trustStats.map((s) => (
              <div
                key={s.label}
                className="arcade-card bg-[var(--arcade-bg)] p-4 flex flex-col items-center text-center gap-1"
              >
                <span className="font-pixel text-sm font-bold text-[var(--arcade-amber)]">
                  {s.label}
                </span>
                <span className="text-xs text-[var(--arcade-muted)]">{s.sub}</span>
              </div>
            ))}
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* ── THE BIG THREE ── */}
      <section
        id="features"
        className="arcade-pixel-grid border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-bg)] py-12 sm:py-16"
      >
        <ContainerBoxedCenter
          propsInner={{ className: "flex flex-col items-center gap-lg w-full" }}
        >
          <div className="flex flex-col items-center text-center gap-sm max-w-[42rem]">
            <h2 className="font-pixel font-bold text-xl sm:text-2xl text-[var(--arcade-ink)]">
              Three Things That Convinced Me
            </h2>
            <p className="text-xs sm:text-sm text-[var(--arcade-muted)] leading-relaxed">
              I&apos;ve built marketing tools. I&apos;ve managed campaigns. These are the three
              features that made Vizible different from everything else.
            </p>
          </div>

          <div className="grid gap-md md:grid-cols-3 w-full">
            {bigThree.map((card) => (
              <div
                key={card.num}
                className="arcade-card arcade-card-interactive flex flex-col gap-sm p-lg h-full"
              >
                <span className="font-pixel text-xs font-bold text-[var(--arcade-amber)] tracking-[0.2em]">
                  {card.num}
                </span>
                <h3 className="font-pixel text-base font-bold text-[var(--arcade-ink)]">
                  {card.title}
                </h3>
                <p className="text-xs text-[var(--arcade-muted)] leading-relaxed">{card.desc}</p>
                <ul className="text-xs text-[var(--arcade-ink)] space-y-1.5 mt-auto pt-sm">
                  {card.checks.map((c) => (
                    <li key={c} className="flex gap-2">
                      <span className="text-[var(--arcade-green)] font-bold shrink-0">
                        &#10003;
                      </span>
                      {c}
                    </li>
                  ))}
                </ul>
                <blockquote className="border-l-4 border-[var(--arcade-amber)] pl-sm mt-sm">
                  <p className="text-xs italic text-[var(--arcade-muted)]">
                    &ldquo;{card.quote}&rdquo;
                  </p>
                </blockquote>
              </div>
            ))}
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* ── FULL MARKETING STACK ── */}
      <section className="border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] py-12 sm:py-16">
        <ContainerBoxedCenter
          propsInner={{ className: "flex flex-col items-center gap-lg w-full" }}
        >
          <div className="flex flex-col items-center text-center gap-sm max-w-[42rem]">
            <h2 className="font-pixel font-bold text-xl sm:text-2xl text-[var(--arcade-ink)]">
              Everything Else, Handled
            </h2>
            <p className="text-xs sm:text-sm text-[var(--arcade-muted)] leading-relaxed">
              Beyond the big three, Vizible covers every channel your local business needs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-sm w-full">
            {stackFeatures.map((f) => (
              <div
                key={f.name}
                className="arcade-card arcade-card-interactive bg-[var(--arcade-bg)] flex flex-col gap-xs p-md h-full"
              >
                <h3 className="font-pixel text-xs font-bold text-[var(--arcade-ink)]">{f.name}</h3>
                <p className="text-xs text-[var(--arcade-muted)] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="arcade-pixel-grid border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-bg)] py-12 sm:py-16">
        <ContainerBoxedCenter
          propsInner={{ className: "flex flex-col items-center gap-lg w-full" }}
        >
          <div className="flex flex-col items-center text-center gap-sm max-w-[42rem]">
            <h2 className="font-pixel font-bold text-xl sm:text-2xl text-[var(--arcade-ink)]">
              What Business Owners Say
            </h2>
          </div>

          <div className="grid gap-md md:grid-cols-2 w-full">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="arcade-card arcade-card-interactive flex flex-col gap-sm p-lg h-full"
              >
                <p className="text-xs sm:text-sm italic text-[var(--arcade-ink)] leading-relaxed grow">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="pt-sm border-t-2 border-[var(--arcade-border)]">
                  <p className="font-pixel text-xs font-bold text-[var(--arcade-amber)]">
                    {t.name}
                  </p>
                  <p className="text-xs text-[var(--arcade-muted)]">
                    {t.title}
                    {t.location && ` \u00B7 ${t.location}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* ── PRICING ── */}
      <section
        id="pricing"
        className="border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] py-12 sm:py-16"
      >
        <ContainerBoxedCenter
          propsInner={{ className: "flex flex-col items-center gap-lg w-full" }}
        >
          <div className="flex flex-col items-center text-center gap-sm max-w-[42rem]">
            <h2 className="font-pixel font-bold text-xl sm:text-2xl text-[var(--arcade-ink)]">
              Plans &amp; Pricing
            </h2>
            <p className="text-xs sm:text-sm text-[var(--arcade-muted)] leading-relaxed">
              Every plan includes Vizible&apos;s award-winning platform. No contracts — they earn
              your business every month.
            </p>
          </div>

          <div className="grid gap-md sm:grid-cols-2 lg:grid-cols-4 w-full pt-2">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`arcade-card bg-[var(--arcade-bg)] flex flex-col gap-sm p-lg h-full relative ${
                  plan.highlighted ? "border-[var(--arcade-amber)]" : ""
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 border-2 border-[var(--arcade-border)] bg-[var(--arcade-amber)] px-2.5 py-0.5 font-pixel text-[10px] font-bold uppercase tracking-wider text-[var(--arcade-amber-ink)] whitespace-nowrap shadow-[2px_2px_0_var(--arcade-shadow)]">
                    Most Popular
                  </span>
                )}
                <div>
                  <h3 className="font-pixel text-sm font-bold text-[var(--arcade-ink)]">
                    {plan.name}
                  </h3>
                  <p className="text-xs text-[var(--arcade-muted)]">{plan.tagline}</p>
                </div>
                <p className="flex items-baseline gap-1">
                  <span className="font-pixel text-lg font-bold text-[var(--arcade-amber)]">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-xs text-[var(--arcade-muted)]">{plan.period}</span>
                  )}
                </p>
                <ul className="text-xs text-[var(--arcade-ink)] space-y-1.5 pt-xs">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span className="text-[var(--arcade-green)] font-bold shrink-0">
                        &#10003;
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-sm">
                  <Button asChild variant={plan.highlighted ? "default" : "outline"}>
                    <Link href="mailto:michael@hurleyus.com?subject=Vizible%20Inquiry">
                      Get Started
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ContainerBoxedCenter>
      </section>

      {/* ── CTA ── */}
      <section className="arcade-pixel-grid bg-[var(--arcade-bg)] py-12 sm:py-16">
        <ContainerBoxedCenter
          propsInner={{
            className: "flex flex-col items-center text-center gap-md w-full max-w-[42rem] mx-auto",
          }}
        >
          <div className="arcade-card p-6 sm:p-8 flex flex-col items-center gap-md w-full">
            <h2 className="font-pixel font-bold text-xl sm:text-2xl text-[var(--arcade-ink)]">
              Ready to Stop Guessing?
            </h2>
            <p className="text-xs sm:text-sm text-[var(--arcade-muted)] leading-relaxed">
              Most marketing platforms give you a login and say good luck. Vizible gives you a
              person, a platform, and a plan.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-sm">
              <Button asChild>
                <Link href="mailto:michael@hurleyus.com?subject=Vizible%20Partnership%20Inquiry">
                  Get Started with Vizible
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="tel:+18285931935">Call or Text Me</Link>
              </Button>
            </div>
            <p className="text-xs text-[var(--arcade-muted)]">
              Or email michael@hurleyus.com directly
            </p>
          </div>
        </ContainerBoxedCenter>
      </section>
    </>
  );
}
