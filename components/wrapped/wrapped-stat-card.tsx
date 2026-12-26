"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import type { CSSProperties, RefObject } from "react";
import { memo, useRef, useState } from "react";
import {
  ARCADE_SPRING,
  ArcadeCounter,
  ArcadeMeterBar,
  ArcadeStampBadge,
  ArcadeTiltCard,
  TACTILE_SPRING,
  useFinePointer,
  useSafeReducedMotion,
} from "@/components/wrapped/wrapped-motion";
import { ArcadeSprite, type ArcadeSpriteKind } from "@/components/wrapped/wrapped-sprites";
import { WRAPPED_2026, type WrappedStatReveal } from "@/lib/wrapped-2026-data";

function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

function spriteForReveal(kind: WrappedStatReveal["kind"]): ArcadeSpriteKind {
  switch (kind) {
    case "fleet":
      return "cartridge";
    case "languages":
      return "bolt";
    case "social":
      return "spark";
    case "releases":
      return "rocket";
    case "streak":
      return "flame";
    default:
      return "trophy";
  }
}

function FleetInteractiveWidget({ active }: { active: boolean }) {
  const reduced = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const [selectedMachine, setSelectedMachine] = useState<string>(
    WRAPPED_2026.machines[0]?.name ?? "m1pro16",
  );
  const current =
    WRAPPED_2026.machines.find((m) => m.name === selectedMachine) ?? WRAPPED_2026.machines[0];
  const maxCommits = Math.max(...WRAPPED_2026.machines.map((m) => m.totalCommits), 1);

  return (
    <div className="space-y-3 pt-2">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {WRAPPED_2026.machines.map((m, idx) => {
          const isSelected = m.name === selectedMachine;
          const pct = Math.max(12, Math.round((m.totalCommits / maxCommits) * 100));
          return (
            <motion.button
              key={m.name}
              type="button"
              onClick={() => setSelectedMachine(m.name)}
              aria-pressed={isSelected}
              whileHover={finePointer && !reduced ? { y: -4, scale: 1.03 } : undefined}
              whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
              transition={TACTILE_SPRING}
              className={`relative border-2 p-2.5 text-left flex flex-col gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb000] ${
                isSelected
                  ? "border-[#ffb000] bg-[#1a1436] shadow-[3px_3px_0_#ffb000]"
                  : "border-[#4d4282] bg-[#0c0a17] hover:border-[#00e5ff]"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-pixel text-[11px] font-bold text-[#ffb000] truncate">
                  {m.name}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 ${
                    isSelected ? "bg-[#38f285] motion-safe:animate-pulse" : "bg-[#4d4282]"
                  }`}
                />
              </div>
              <span className="text-[10px] text-[#b8aed0]">{m.os}</span>
              <span className="font-mono text-xs font-bold text-[#f5efe6]">
                <ArcadeCounter target={m.totalCommits} active={active} /> commits
              </span>
              <ArcadeMeterBar
                pct={pct}
                active={active}
                color={isSelected ? "#ffb000" : "#00e5ff"}
                shimmer={isSelected}
                delay={idx * 0.05}
                className="mt-1 h-1.5 w-full"
              />
            </motion.button>
          );
        })}
      </div>

      {current && (
        <div aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={current.name}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -4 }}
              transition={reduced ? { duration: 0 } : { duration: 0.16, ease: "easeOut" }}
              className="flex flex-wrap items-center justify-between gap-2 border-2 border-[#342c57] bg-[#0a0914] px-3 py-2 text-[11px]"
            >
              <span className="font-pixel text-[#00e5ff]">
                {"NODE // "}
                {current.name} ({current.os})
              </span>
              <span className="font-mono text-[#cfc7df]">
                {current.activeRepos} active repos · {formatNumber(current.uniqueAdded)} unique
                commits merged
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function LanguagesInteractiveWidget({ active }: { active: boolean }) {
  const reduced = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const [metric, setMetric] = useState<"commits" | "repos">("commits");
  const [selectedLang, setSelectedLang] = useState<string>(
    WRAPPED_2026.languages[0]?.name ?? "TypeScript",
  );

  const maxVal =
    metric === "commits"
      ? Math.max(...WRAPPED_2026.languages.map((l) => l.commits), 1)
      : Math.max(...WRAPPED_2026.languages.map((l) => l.repos), 1);

  const focused =
    WRAPPED_2026.languages.find((l) => l.name === selectedLang) ?? WRAPPED_2026.languages[0];

  return (
    <div className="space-y-3 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-pixel text-[10px] uppercase tracking-wider text-[#b8aed0]">
          Tap any bar to inspect · switch view:
        </span>
        <div
          role="group"
          aria-label="Language metric view"
          className="inline-flex border-2 border-[#4d4282] bg-[#0a0914] p-0.5"
        >
          {(["commits", "repos"] as const).map((mode) => {
            const isActive = metric === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={isActive}
                onClick={() => setMetric(mode)}
                className={`relative min-h-[30px] px-2.5 py-1 font-pixel text-[10px] uppercase tracking-wider transition-colors ${
                  isActive ? "text-[#0a0914]" : "text-[#b8aed0] hover:text-[#f5efe6]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="wrapped-lang-metric"
                    transition={reduced ? { duration: 0 } : TACTILE_SPRING}
                    className="absolute inset-0 bg-[#00e5ff]"
                  />
                )}
                <span className="relative z-10">{mode}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        {WRAPPED_2026.languages.map((lang, idx) => {
          const raw = metric === "commits" ? lang.commits : lang.repos;
          const pct = Math.max(6, Math.round((raw / maxVal) * 100));
          const isSelected = lang.name === selectedLang;
          return (
            <motion.button
              key={lang.name}
              type="button"
              onMouseEnter={() => setSelectedLang(lang.name)}
              onFocus={() => setSelectedLang(lang.name)}
              onClick={() => setSelectedLang(lang.name)}
              aria-pressed={isSelected}
              whileHover={finePointer && !reduced ? { x: 4 } : undefined}
              whileTap={reduced ? undefined : { scale: 0.99 }}
              transition={TACTILE_SPRING}
              className={`block w-full text-left border px-2.5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00e5ff] ${
                isSelected
                  ? "border-[#00e5ff] bg-[#14102b]"
                  : "border-transparent bg-transparent hover:border-[#4d4282]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs mb-1">
                <span className="font-pixel text-[11px] text-[#f5efe6]">{lang.name}</span>
                <span className="font-mono text-[11px] text-[#cfc7df]">
                  {formatNumber(lang.commits)} ({lang.repos} repos)
                </span>
              </div>
              <div className="h-3 w-full border border-[#4d4282] bg-[#0a0914] p-0.5 overflow-hidden">
                <ArcadeMeterBar
                  pct={pct}
                  active={active}
                  color={lang.accent}
                  shimmer={isSelected}
                  delay={idx * 0.03}
                  trackClassName="bg-transparent"
                  className="h-full w-full"
                />
              </div>
            </motion.button>
          );
        })}
      </div>

      {focused && (
        <div aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={focused.name}
              initial={reduced ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -4 }}
              transition={reduced ? { duration: 0 } : { duration: 0.14, ease: "easeOut" }}
              className="border-2 border-[#342c57] bg-[#0a0914] px-3 py-2 text-xs text-[#dfd8ee]"
            >
              <span className="font-pixel text-[10px] mr-2" style={{ color: focused.accent }}>
                {focused.name.toUpperCase()}:
              </span>
              <span>{focused.note}</span>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function ReleasesInteractiveWidget({ active }: { active: boolean }) {
  const reduced = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const [showAgent, setShowAgent] = useState(false);

  const topSix = WRAPPED_2026.topRepos.slice(0, 6);
  const maxRepo = showAgent
    ? Math.max(...topSix.map((r) => r.human + r.agent), 1)
    : Math.max(...topSix.map((r) => r.human), 1);
  const shown = active || reduced;

  return (
    <div className="space-y-4 pt-2">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {WRAPPED_2026.releasesBreakdown.map((rel) => (
          <motion.div
            key={rel.name}
            whileHover={finePointer && !reduced ? { y: -4, scale: 1.02 } : undefined}
            transition={TACTILE_SPRING}
            className="border-2 border-[#4d4282] bg-[#0c0a17] p-2.5 flex flex-col gap-1 transition-colors hover:border-[#ff2e88]"
          >
            <span className="font-pixel text-sm font-bold text-[#ff2e88]">{rel.count}</span>
            <span className="font-mono text-[11px] font-bold text-[#f5efe6] truncate">
              {rel.name}
            </span>
            <span className="text-[10px] text-[#b8aed0] leading-snug">{rel.note}</span>
          </motion.div>
        ))}
      </div>

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-pixel text-[10px] uppercase tracking-wider text-[#b8aed0]">
            Top repos by local commits
          </p>
          <div
            role="group"
            aria-label="Commit authorship view"
            className="inline-flex border-2 border-[#4d4282] bg-[#0a0914] p-0.5"
          >
            {(
              [
                { id: false, label: "Human" },
                { id: true, label: "Human + Agent" },
              ] as const
            ).map((opt) => {
              const isActive = showAgent === opt.id;
              return (
                <button
                  key={opt.label}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setShowAgent(opt.id)}
                  className={`relative min-h-[30px] px-2.5 py-1 font-pixel text-[10px] uppercase tracking-wider transition-colors ${
                    isActive ? "text-[#0a0914]" : "text-[#b8aed0] hover:text-[#f5efe6]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="wrapped-repo-split"
                      transition={reduced ? { duration: 0 } : TACTILE_SPRING}
                      className="absolute inset-0 bg-[#ff2e88]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {topSix.map((repo) => {
            const combined = repo.human + repo.agent;
            const rawTotal = showAgent ? combined / maxRepo : repo.human / maxRepo;
            const totalRatio = Math.max(0.08, Math.min(1, rawTotal));
            const humanShare = showAgent && combined > 0 ? repo.human / combined : 1;
            const humanRatio = totalRatio * humanShare;
            const hasAgentBar = showAgent && repo.agent > 0;

            return (
              <motion.div
                key={repo.name}
                whileHover={finePointer && !reduced ? { y: -2 } : undefined}
                transition={TACTILE_SPRING}
                className="border border-[#4d4282] bg-[#0c0a17] px-3 py-2 space-y-1.5 transition-colors hover:border-[#ff2e88]"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#f5efe6] truncate">{repo.name}</span>
                  <span className="font-pixel text-[10px] text-[#ff2e88] shrink-0">
                    {formatNumber(repo.human)}
                    {hasAgentBar ? (
                      <span className="text-[#00e5ff]"> +{formatNumber(repo.agent)}</span>
                    ) : null}{" "}
                    commits
                  </span>
                </div>
                {/* Layered GPU scaleX stacked bar: cyan fully hidden when Human-only (zero bleed) */}
                <div className="relative h-2.5 w-full bg-[#1a1533] overflow-hidden">
                  <motion.div
                    className="absolute inset-0 bg-[#00e5ff]"
                    initial={false}
                    animate={{
                      scaleX: shown && hasAgentBar ? totalRatio : 0,
                      opacity: hasAgentBar ? 1 : 0,
                    }}
                    transition={reduced ? { duration: 0 } : ARCADE_SPRING}
                    style={{ transformOrigin: "0% 50%" }}
                  />
                  <motion.div
                    className="absolute inset-0 bg-[#ff2e88]"
                    initial={false}
                    animate={{ scaleX: shown ? humanRatio : 0.04 }}
                    transition={reduced ? { duration: 0 } : ARCADE_SPRING}
                    style={{ transformOrigin: "0% 50%" }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function RhythmInteractiveWidget({
  active,
  onJumpToMonth,
}: {
  active: boolean;
  onJumpToMonth?: (monthId: string) => void;
}) {
  const reduced = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const [view, setView] = useState<"local" | "github" | "weekday">("local");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const series =
    view === "local"
      ? WRAPPED_2026.rhythm.localMonths
      : view === "github"
        ? WRAPPED_2026.rhythm.ghMonths
        : WRAPPED_2026.rhythm.localWeekdays;

  const maxVal = Math.max(...series.map((d) => d.count), 1);
  const peakIdx = series.reduce(
    (best, cur, idx) => (cur.count > (series[best]?.count ?? 0) ? idx : best),
    0,
  );
  const activeIdx = selectedIdx ?? peakIdx;
  const activeItem = series[activeIdx];
  const activeMonthId = `month-${String(activeIdx + 1).padStart(2, "0")}`;
  const unitLabel = view === "github" ? "contribs" : "commits";
  const accent = view === "local" ? "#ffb000" : view === "github" ? "#00e5ff" : "#38f285";
  const shown = active || reduced;

  return (
    <div className="space-y-3 pt-2">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          {
            val: WRAPPED_2026.headline.githubContributions,
            label: "GitHub contribs",
            color: "#ffb000",
          },
          {
            val: WRAPPED_2026.headline.blogPosts2026,
            label: "2026 blog posts",
            color: "#00e5ff",
          },
          {
            val: WRAPPED_2026.headline.nightlyReports,
            label: "Nightly logs",
            color: "#38f285",
          },
          {
            val: WRAPPED_2026.headline.vercelProjects,
            label: "Vercel projects",
            color: "#ff2e88",
          },
        ].map((tile) => (
          <motion.div
            key={tile.label}
            whileHover={finePointer && !reduced ? { y: -3 } : undefined}
            transition={TACTILE_SPRING}
            className="border-2 border-[#4d4282] bg-[#0c0a17] p-2.5 transition-colors hover:border-[#ffb000]"
          >
            <div className="font-pixel text-sm font-bold" style={{ color: tile.color }}>
              <ArcadeCounter target={tile.val} active={active} />
            </div>
            <div className="text-[10px] text-[#b8aed0]">{tile.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Interactive 8-bit Rhythm Bar Chart (100% GPU scaleY bars, in-place morph across Local/GitHub) */}
      <div className="border-2 border-[#4d4282] bg-[#0c0a17] p-2.5 sm:p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5" aria-live="polite">
            <div className="font-pixel text-[10px] uppercase tracking-wider text-[#b8aed0]">
              2026 Rhythm Visualizer
            </div>
            {activeItem && (
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold text-[#f5efe6]">
                <span>
                  <span style={{ color: accent }}>{activeItem.label}</span>:{" "}
                  {formatNumber(activeItem.count)} {unitLabel}
                </span>
                {view !== "weekday" && onJumpToMonth && (
                  <button
                    type="button"
                    onClick={() => onJumpToMonth(activeMonthId)}
                    aria-label={`Warp to ${activeItem.label}`}
                    className="min-h-[32px] border border-[#4d4282] bg-[#151226] px-2.5 py-1 font-pixel text-[10px] uppercase text-[#ffb000] hover:border-[#ffb000] focus-visible:outline-2 focus-visible:outline-[#ffb000]"
                  >
                    Warp →
                  </button>
                )}
              </div>
            )}
          </div>

          <div
            role="group"
            aria-label="Rhythm data source"
            className="inline-flex border-2 border-[#342c57] bg-[#080711] p-0.5"
          >
            {(
              [
                { id: "local", label: "Local" },
                { id: "github", label: "GitHub" },
                { id: "weekday", label: "Weekday" },
              ] as const
            ).map((tab) => {
              const isActive = view === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setView(tab.id);
                    setSelectedIdx(null);
                  }}
                  className={`relative min-h-[30px] px-2 py-1 font-pixel text-[10px] uppercase tracking-wider transition-colors ${
                    isActive ? "text-[#0a0914]" : "text-[#b8aed0] hover:text-[#f5efe6]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="wrapped-rhythm-tab"
                      transition={reduced ? { duration: 0 } : TACTILE_SPRING}
                      className="absolute inset-0 bg-[#ffb000]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="grid items-end gap-1 sm:gap-1.5 h-28 pt-2"
          style={{ gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))` }}
        >
          {series.map((bar, idx) => {
            const ratio = Math.max(0.08, Math.min(1, bar.count / maxVal));
            const isHighlighted = idx === activeIdx;
            const monthId = `month-${String(idx + 1).padStart(2, "0")}`;
            const canWarp = view !== "weekday" && Boolean(onJumpToMonth);
            const cleanLabel = bar.label.replace("*", "");

            return (
              <button
                key={cleanLabel}
                type="button"
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setSelectedIdx(idx);
                }}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible")) setSelectedIdx(idx);
                }}
                onClick={() => {
                  const alreadySelected = selectedIdx === idx;
                  setSelectedIdx(idx);
                  if (canWarp && onJumpToMonth && (finePointer || alreadySelected)) {
                    onJumpToMonth(monthId);
                  }
                }}
                aria-label={`${bar.label}: ${formatNumber(bar.count)} ${unitLabel}${
                  canWarp ? " — activate to warp to month" : ""
                }`}
                className="group flex h-full flex-col items-center justify-end gap-1 focus-visible:outline-2 focus-visible:outline-[#ffb000]"
              >
                <div className="relative flex w-full flex-1 items-end">
                  <motion.div
                    initial={false}
                    animate={{ scaleY: shown ? ratio : 0.06 }}
                    transition={reduced ? { duration: 0 } : ARCADE_SPRING}
                    style={{
                      transformOrigin: "50% 100%",
                      backgroundColor: isHighlighted ? accent : "#4d4282",
                      boxShadow: isHighlighted ? `0 0 12px ${accent}66` : "none",
                    }}
                    className="h-full w-full"
                  />
                </div>
                <span
                  className={`font-pixel text-[9px] uppercase transition-colors ${
                    isHighlighted ? "text-[#f5efe6]" : "text-[#8f84b3]"
                  }`}
                >
                  <span className="sm:hidden">{cleanLabel.slice(0, 1)}</span>
                  <span className="hidden sm:inline">{bar.label.slice(0, 3)}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#2d2652] pt-2 text-[10px] text-[#b8aed0]">
          <span>
            Peak day:{" "}
            <strong className="text-[#f5efe6]">{WRAPPED_2026.rhythm.peakWeekdayLabel}</strong> (
            {formatNumber(WRAPPED_2026.rhythm.peakWeekdayCount)})
          </span>
          <span>
            Peak hour:{" "}
            <strong className="text-[#f5efe6]">{WRAPPED_2026.rhythm.peakHourLabel}</strong> (
            {formatNumber(WRAPPED_2026.rhythm.peakHourCount)})
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Woven-in Interactive Wrapped Stat Reveal Boss Card inside the chronological timeline.
 * Tracks its own viewport entry via useInView so counters, stamps, and meters always
 * animate when the card actually enters view (even inside tall photo-heavy months).
 */
export const StatRevealCard = memo(function StatRevealCard({
  reveal,
  staggerIndex,
  scrollContainerRef,
  onJumpToMonth,
}: {
  reveal: WrappedStatReveal;
  staggerIndex: number;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  onJumpToMonth?: (monthId: string) => void;
}) {
  const reduced = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(cardRef, {
    root: scrollContainerRef,
    once: true,
    amount: 0.16,
  });
  const active = inView || reduced;

  return (
    <div
      ref={cardRef}
      className="wrapped-stagger"
      style={{ "--stagger-i": staggerIndex } as CSSProperties}
    >
      <ArcadeTiltCard
        maxTilt={4}
        spotlightColor={`${reveal.accent}33`}
        showCorners
        cornerColor={reveal.accent}
        className="border-2 border-[#62569e] bg-[#141028]/95 p-3.5 sm:p-7 shadow-[6px_6px_0_#241d47]"
      >
        <div
          className="flex flex-col gap-4 border-l-4 pl-3 sm:pl-4"
          style={{ borderLeftColor: reveal.accent }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <ArcadeSprite kind={spriteForReveal(reveal.kind)} size={24} accent={reveal.accent} />
              <div
                className="min-w-0 font-arcade text-lg sm:text-2xl md:text-3xl leading-tight tracking-tight break-words"
                style={{ color: reveal.accent }}
              >
                {typeof reveal.numericValue === "number" ? (
                  <ArcadeCounter
                    target={reveal.numericValue}
                    active={active}
                    suffix={reveal.suffix ?? ""}
                  />
                ) : (
                  reveal.value
                )}
              </div>
            </div>
            <ArcadeStampBadge active={active} accent={reveal.accent} tiltDeg={-2}>
              HIGH SCORE
            </ArcadeStampBadge>
          </div>

          <h3 className="font-pixel text-sm sm:text-base font-bold text-[#f5efe6]">
            {reveal.label}
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-[#cfc7df]">{reveal.detail}</p>

          {reveal.kind === "fleet" && <FleetInteractiveWidget active={active} />}
          {reveal.kind === "languages" && <LanguagesInteractiveWidget active={active} />}

          {reveal.kind === "social" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {WRAPPED_2026.social.highlights.map((post) => (
                <motion.a
                  key={post.id}
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={finePointer && !reduced ? { y: -5, scale: 1.02 } : undefined}
                  whileTap={reduced ? undefined : { scale: 0.98 }}
                  transition={TACTILE_SPRING}
                  className="border-2 border-[#4d4282] bg-[#0c0a17] p-3.5 text-left no-underline hover:border-[#38f285] hover:no-underline transition-colors flex flex-col justify-between gap-2"
                >
                  <p className="text-xs leading-relaxed text-[#f5efe6]">
                    &ldquo;{post.text}&rdquo;
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-1 font-pixel text-[10px] text-[#38f285]">
                    <span>{post.date}</span>
                    <span>
                      {formatNumber(post.impressions)} views · {post.likes} likes
                      {post.bookmarks > 0 ? ` · ${post.bookmarks} bm` : ""}
                    </span>
                  </div>
                </motion.a>
              ))}
            </div>
          )}

          {reveal.kind === "releases" && <ReleasesInteractiveWidget active={active} />}
          {reveal.kind === "streak" && (
            <RhythmInteractiveWidget active={active} onJumpToMonth={onJumpToMonth} />
          )}
        </div>
      </ArcadeTiltCard>
    </div>
  );
});
