import type { Metadata } from "next";
import Link from "next/link";
import { ContainerBoxedCenter } from "@/components/layout/containers";
import { JsonLd } from "@/components/seo/json-ld";
import { AEO_FAQ, AEO_GROUPS, AEO_INTRO } from "@/lib/aeo";
import { breadcrumbSchema, faqSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "How this site is built for AI search and agents",
  description:
    "Every machine-readable surface on michaelchurley.com (llms.txt, Markdown routes, JSON-LD, JSON endpoints, MCP, WebMCP) with live links and why each exists.",
  alternates: { canonical: "/aeo" },
};

export default function AeoPage() {
  return (
    <section className="flex flex-col py-12 sm:py-16 bg-[var(--arcade-bg)] arcade-pixel-grid">
      <JsonLd data={breadcrumbSchema([["AEO", "/aeo"]])} />
      <JsonLd data={faqSchema(AEO_FAQ)} />
      <ContainerBoxedCenter
        propsInner={{
          className:
            "flex flex-col items-stretch justify-start gap-8 grow w-full max-w-[56rem] mx-auto text-sm",
        }}
      >
        <div className="space-y-3">
          <h1 className="font-pixel text-2xl sm:text-3xl font-bold text-foreground">
            How this site is built for AI search and agents
          </h1>
          <p className="text-muted-foreground leading-relaxed">{AEO_INTRO}</p>
        </div>
        {AEO_GROUPS.map((group) => (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`${group.id}-heading`}
            className="arcade-card p-6 flex flex-col gap-4"
          >
            <h2
              id={`${group.id}-heading`}
              className="font-pixel text-lg font-bold text-[var(--arcade-amber)]"
            >
              {group.title}
            </h2>
            <dl className="flex flex-col gap-4">
              {group.surfaces.map((surface) => (
                <div
                  key={surface.name}
                  className="flex flex-col gap-1 border-l-2 border-[var(--arcade-border)] pl-3"
                >
                  <dt className="font-pixel text-xs font-bold">
                    <Link href={surface.href} className="underline">
                      {surface.name}
                    </Link>
                  </dt>
                  <dd className="text-foreground">{surface.what}</dd>
                  <dd className="text-xs text-muted-foreground">
                    <strong>Why:</strong> {surface.why}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="arcade-card p-6 flex flex-col gap-4"
        >
          <h2 id="faq-heading" className="font-pixel text-lg font-bold text-[var(--arcade-amber)]">
            FAQ
          </h2>
          {AEO_FAQ.map((item) => (
            <div key={item.question} className="space-y-1">
              <h3 className="font-pixel text-sm font-bold text-foreground">{item.question}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{item.answer}</p>
            </div>
          ))}
        </section>
      </ContainerBoxedCenter>
    </section>
  );
}
