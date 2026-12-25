import Image from "next/image";

/** Naarchy Product Hunt launch (post_id=1270450). */
const LAUNCH_URL = "https://www.producthunt.com/products/naarchy?launch=naarchy";

const CAPTURED = { upvotes: 64, at: "2026-10-10 08:27 ET" };

const SHIELDS = [
  {
    key: "upvotes",
    label: "upvotes",
    display: String(CAPTURED.upvotes),
    bg: "#ff2e88",
    ink: "#0a0914",
    title: `Product Hunt upvotes (captured ${CAPTURED.at})`,
  },
  {
    key: "launched",
    label: "launched",
    display: "Oct 10, 2026",
    bg: "#0369a1",
    ink: "#ffffff",
    title: "Live on Product Hunt since 7:01 AM ET, October 10, 2026",
  },
];

export default function ProductHuntNaarchyBanner({
  className = "",
  siteLink = true,
}: {
  className?: string;
  siteLink?: boolean;
}) {
  return (
    <section
      className={`flex flex-col border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] py-8 ${className}`}
      aria-label="Naarchy on Product Hunt"
    >
      <div className="mx-auto flex w-full max-w-[1170px] flex-col items-center justify-center gap-5 px-4">
        <div className="flex w-full flex-col items-center justify-center gap-6 sm:flex-row">
          <div className="flex shrink-0 flex-col items-center gap-1.5 text-center sm:items-start sm:text-left">
            <Image
              src="/naarchy/logo.svg"
              alt="Naarchy"
              width={56}
              height={56}
              className="h-auto w-14 border-2 border-[var(--arcade-border)] bg-[#0a0914] p-1.5 shadow-[3px_3px_0_var(--arcade-shadow)]"
            />
            <p className="font-pixel text-sm font-bold text-foreground">
              Naarchy is live on Product Hunt
            </p>
            {siteLink && (
              <a
                href="/portfolio/naarchy"
                className="text-xs text-muted-foreground hover:text-[var(--arcade-amber)]"
              >
                michaelchurley.com/portfolio/naarchy
              </a>
            )}
          </div>

          <div className="flex flex-col items-center gap-2.5 text-center sm:items-start sm:text-left">
            <p className="text-sm text-foreground">
              A little island for everything on your Linux desktop.
            </p>
            <a
              href={LAUNCH_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="arcade-btn border-[#ff2e88] bg-[#ff2e88] px-4 py-2 text-xs font-bold text-[#0a0914] hover:text-[#0a0914]"
            >
              Upvote Naarchy on Product Hunt <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <nav
          aria-label="Naarchy counts"
          className="flex w-full flex-wrap items-center justify-center gap-2"
        >
          {SHIELDS.map((chip) => (
            <a
              key={chip.key}
              href={LAUNCH_URL}
              title={chip.title}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-6 overflow-hidden border-2 border-[var(--arcade-border)] font-mono text-[11px] leading-5 no-underline shadow-[2px_2px_0_var(--arcade-shadow)] hover:no-underline"
            >
              <span className="bg-[#1b1730] px-2 text-[#f5efe6]">{chip.label}</span>
              <span
                className="px-2 font-bold"
                style={{ backgroundColor: chip.bg, color: chip.ink }}
              >
                {chip.display}
              </span>
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
