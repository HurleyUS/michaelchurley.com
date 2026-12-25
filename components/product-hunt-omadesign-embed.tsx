import Image from "next/image";
import OmadesignCounts from "@/components/omadesign-counts";

export default function ProductHuntOmadesignEmbed() {
  const alt = "omadesign - Native Linux studio for design, paint, photo & motion | Product Hunt";

  return (
    <section
      className="flex flex-col border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-bg)] py-8"
      aria-label="omadesign on Product Hunt"
    >
      <div className="mx-auto flex w-full max-w-[1170px] flex-col items-center justify-center gap-5 px-4">
        <div className="flex w-full flex-col items-center justify-center gap-6 sm:flex-row">
          <div className="flex shrink-0 flex-col items-center gap-1.5 text-center sm:items-start sm:text-left">
            <div className="border-2 border-[var(--arcade-border)] bg-[#0a0914] px-2.5 py-1.5 shadow-[3px_3px_0_var(--arcade-shadow)]">
              <Image
                src="/omadesign-logo.svg"
                alt="Omadesign"
                width={1872}
                height={1024}
                className="h-auto w-28"
              />
            </div>
            <p className="font-pixel text-sm font-bold text-foreground">
              omadesign on Product Hunt
            </p>
            <a
              href="https://omadesign.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground hover:text-[var(--arcade-amber)]"
            >
              omadesign.app
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://www.producthunt.com/products/omadesign/reviews?utm_source=badge-product_rating&utm_medium=badge&utm_source=badge-omadesign"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block border-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] p-1 shadow-[3px_3px_0_var(--arcade-shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://api.producthunt.com/widgets/embed-image/v1/product_rating.svg?product_id=1313169&theme=light"
                alt={alt}
                width={242}
                height={108}
                className="dark:hidden"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://api.producthunt.com/widgets/embed-image/v1/product_rating.svg?product_id=1313169&theme=dark"
                alt={alt}
                width={242}
                height={108}
                className="hidden dark:inline"
              />
            </a>

            <a
              href="https://www.producthunt.com/products/omadesign/reviews/new?utm_source=badge-product_review&utm_medium=badge&utm_source=badge-omadesign"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block border-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] p-1 shadow-[3px_3px_0_var(--arcade-shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://api.producthunt.com/widgets/embed-image/v1/product_review.svg?product_id=1313169&theme=light"
                alt={alt}
                width={250}
                height={54}
                className="dark:hidden"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://api.producthunt.com/widgets/embed-image/v1/product_review.svg?product_id=1313169&theme=dark"
                alt={alt}
                width={250}
                height={54}
                className="hidden dark:inline"
              />
            </a>

            <a
              href="https://www.producthunt.com/products/omadesign?utm_source=badge-follow&utm_medium=badge&utm_source=badge-omadesign"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block border-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] p-1 shadow-[3px_3px_0_var(--arcade-shadow)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://api.producthunt.com/widgets/embed-image/v1/follow.svg?product_id=1313169&theme=light"
                alt={alt}
                width={250}
                height={54}
                className="dark:hidden"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://api.producthunt.com/widgets/embed-image/v1/follow.svg?product_id=1313169&theme=dark"
                alt={alt}
                width={250}
                height={54}
                className="hidden dark:inline"
              />
            </a>
          </div>
        </div>
        <OmadesignCounts />
      </div>
    </section>
  );
}
