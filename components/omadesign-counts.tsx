type Chip = {
  key: string;
  label: string;
  value: number | null;
  display: string | null;
  href: string;
  title: string;
  color?: string;
};

const COLORS: Record<string, { bg: string; ink: string }> = {
  downloads: { bg: "#0369a1", ink: "#ffffff" },
  users: { bg: "#166534", ink: "#ffffff" },
  upvotes: { bg: "#ff2e88", ink: "#0a0914" },
  stars: { bg: "#ffb000", ink: "#0a0914" },
};

export default async function OmadesignCounts() {
  let chips: Chip[] = [];
  try {
    const response = await fetch("https://omadesign.app/api/stats", { next: { revalidate: 3600 } });
    if (response.ok) {
      const body = (await response.json()) as { chips?: Chip[] };
      chips = body.chips?.filter((chip) => chip.display && chip.value !== null) ?? [];
    }
  } catch {
    chips = [];
  }
  if (!chips.length) return null;
  return (
    <nav
      aria-label="omadesign counts"
      className="flex flex-wrap items-center justify-center gap-2 w-full"
    >
      {chips.map((chip) => {
        const theme = COLORS[chip.key] ?? { bg: "#0369a1", ink: "#ffffff" };
        return (
          <a
            key={chip.key}
            href={chip.href}
            title={chip.title}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-6 overflow-hidden border-2 border-[var(--arcade-border)] font-mono text-[11px] leading-5 no-underline shadow-[2px_2px_0_var(--arcade-shadow)] hover:no-underline"
          >
            <span className="bg-[#1b1730] px-2 text-[#f5efe6]">{chip.label}</span>
            <span
              className="px-2 font-bold"
              style={{ backgroundColor: theme.bg, color: theme.ink }}
            >
              {chip.display}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
