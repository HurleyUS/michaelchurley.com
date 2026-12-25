import type { Metadata } from "next";
import { ContainerBoxedCenter } from "@/components/layout/containers";
import Gallery from "@/components/portfolio/gallery";
import { JsonLd } from "@/components/seo/json-ld";
import { listPieces } from "@/lib/portfolio/pieces";
import { breadcrumbSchema, portfolioSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Sites, interfaces, and marks by Michael C. Hurley.",
  alternates: { canonical: "/portfolio" },
};

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind } = await searchParams;
  const pieces = listPieces();

  return (
    <section className="flex flex-col bg-[var(--arcade-bg)] arcade-pixel-grid py-12 sm:py-16">
      <JsonLd data={portfolioSchema(pieces)} />
      <JsonLd data={breadcrumbSchema([["Portfolio", "/portfolio"]])} />
      <ContainerBoxedCenter
        propsInner={{
          className: "flex w-full grow flex-col items-stretch justify-start gap-8",
        }}
      >
        <div className="text-center space-y-2">
          <h1 className="font-pixel text-2xl sm:text-4xl font-bold text-foreground">Portfolio</h1>
          <p className="text-sm text-muted-foreground">Sites, interfaces, and marks</p>
        </div>
        <Gallery pieces={pieces} kind={kind} />
      </ContainerBoxedCenter>
    </section>
  );
}
