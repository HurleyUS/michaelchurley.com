"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { CSSProperties } from "react";
import { useState } from "react";
import {
  ARCADE_SPRING,
  ArcadeCounter,
  ArcadeTiltCard,
  TACTILE_SPRING,
} from "@/components/wrapped/wrapped-motion";
import { WRAPPED_2026, type WrappedStatReveal } from "@/lib/wrapped-2026-data";

function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

function FleetInteractiveWidget({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [selectedMachine, setSelectedMachine] = useState<string>(
    WRAPPED_2026.machines[0]?.name ?? "m1pro16",
  );
  const current =
    WRAPPED_2026.machines.find((m) => m.name === selectedMachine) ?? WRAPPED_2026.machines[0];
  const maxCommits = Math.max(...WRAPPED_2026.machines.map((m) => m.totalCommits), 1);

  return (
    <div className="space-y-3 pt-2">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {WRAPPED_2026.machines.map((m) => {
          const isSelected = m.name === selectedMachine;
          const pct = Math.max(12, Math.round((m.totalCommits / maxCommits) * 100));
          return (
            <motion.button
              key={m.name}
              type="button"
              onClick={() => setSelectedMachine(m.name)}
              aria-pressed={isSelected}
              whileHover={reduced ? undefined : { y: -3, scale: 1.02 }}
              whileTap={reduced ? undefined : { scale: 0.97 }}
              transition={TACTILE_SPRING}
              className={`relative border-2 p-2.5 text-left flex flex-col gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb000] ${
                isSelected
                  ? "border-[#ffb000] bg-[#1a1436] shadow-[3px_3px_0_#ffb000]"
                  : "border-[#4d4282] bg-[#0c0a17] hover:border-[#00e5ff]"
              }`}
            >
              <span className="font-pixel text-[11px] font-bold text-[#ffb000] truncate">
                {m.name}
              </span>
              <span className="text-[10px] text-[#b8aed0]">{m.os}</span>
              <span className="font-mono text-xs font-bold text-[#f5efe6]">
                {formatNumber(m.totalCommits)} commits
              </span>
              <div className="mt-1 h-1.5 w-full bg-[#1b1535] overflow-hidden">
                <motion.div
                  initial={reduced ? { scaleX: pct / 100 } : { scaleX: 0 }}
                  animate={{ scaleX: active ? pct / 100 : 0 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: "0% 50%" }}
                  className="h-full w-full bg-[#ffb000]"
                />
              </div>
            </motion.button>
          );
        })}
      </div>

      {current && (
        <AnimatePresence mode="wait">
          <motion.div
            key={current.name}
            initial={reduced ? undefined : { opacity: 0, y: 8 }}
            animate={reduced ? undefined : { opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={ARCADE_SPRING}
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
      )}
    </div>
  );
}

function LanguagesInteractiveWidget({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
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
        <div className="inline-flex border-2 border-[#4d4282] bg-[#0a0914] p-0.5">
          {(["commits", "repos"] as const).map((mode) => {
            const isActive = metric === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={isActive}
                onClick={() => setMetric(mode)}
                className={`relative px-2.5 py-1 font-pixel text-[10px] uppercase tracking-wider transition-colors ${
                  isActive ? "text-[#0a0914]" : "text-[#b8aed0] hover:text-[#f5efe6]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="wrapped-lang-metric"
                    transition={TACTILE_SPRING}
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
        {WRAPPED_2026.languages.map((lang) => {
          const raw = metric === "commits" ? lang.commits : lang.repos;
          const pct = Math.max(6, Math.round((raw / maxVal) * 100));
          const isSelected = lang.name === selectedLang;
          return (
            <button
              key={lang.name}
              type="button"
              onMouseEnter={() => setSelectedLang(lang.name)}
              onClick={() => setSelectedLang(lang.name)}
              aria-pressed={isSelected}
              className={`block w-full text-left border px-2.5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00e5ff] ${
                isSelected
                  ? "border-[#00e5ff] bg-[#14102b]"
                  : "border-transparent bg-transparent hover:border-[#4d4282]"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-pixel text-[11px] text-[#f5efe6]">{lang.name}</span>
                <span className="font-mono text-[11px] text-[#cfc7df]">
                  {formatNumber(lang.commits)} ({lang.repos} repos)
                </span>
              </div>
              <div className="h-3 w-full border border-[#4d4282] bg-[#0a0914] p-0.5 overflow-hidden">
                <motion.div
                  className="h-full"
                  initial={false}
                  animate={{ width: active ? `${pct}%` : "0%" }}
                  transition={ARCADE_SPRING}
                  style={{ backgroundColor: lang.accent }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {focused && (
        <AnimatePresence mode="wait">
          <motion.div
            key={focused.name}
            initial={reduced ? undefined : { opacity: 0, y: 6 }}
            animate={reduced ? undefined : { opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -4 }}
            transition={TACTILE_SPRING}
            className="border-2 border-[#342c57] bg-[#0a0914] px-3 py-2 text-xs text-[#dfd8ee]"
          >
            <span className="font-pixel text-[10px] mr-2" style={{ color: focused.accent }}>
              {focused.name.toUpperCase()}:
            </span>
            <span>{focused.note}</span>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

function ReleasesInteractiveWidget({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const [showAgent, setShowAgent] = useState(false);

  const maxRepo = showAgent
    ? Math.max(...WRAPPED_2026.topRepos.map((r) => r.human + r.agent), 1)
    : Math.max(...WRAPPED_2026.topRepos.map((r) => r.human), 1);

  return (
    <div className="space-y-4 pt-2">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {WRAPPED_2026.releasesBreakdown.map((rel) => (
          <motion.div
            key={rel.name}
            whileHover={reduced ? undefined : { y: -3, borderColor: "#ff2e88" }}
            transition={TACTILE_SPRING}
            className="border-2 border-[#4d4282] bg-[#0c0a17] p-2.5 flex flex-col gap-1"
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
          <div className="inline-flex border-2 border-[#4d4282] bg-[#0a0914] p-0.5">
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
                  className={`relative px-2.5 py-1 font-pixel text-[10px] uppercase tracking-wider transition-colors ${
                    isActive ? "text-[#0a0914]" : "text-[#b8aed0] hover:text-[#f5efe6]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="wrapped-repo-split"
                      transition={TACTILE_SPRING}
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
          {WRAPPED_2026.topRepos.slice(0, 6).map((repo) => {
            const humanPct = Math.max(8, Math.round((repo.human / maxRepo) * 100));
            const agentPct = showAgent ? Math.round((repo.agent / maxRepo) * 100) : 0;
            return (
              <div
                key={repo.name}
                className="border border-[#4d4282] bg-[#0c0a17] px-3 py-2 space-y-1.5 hover:border-[#ff2e88] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#f5efe6] truncate">{repo.name}</span>
                  <span className="font-pixel text-[10px] text-[#ff2e88] shrink-0">
                    {formatNumber(repo.human)}
                    {showAgent && repo.agent > 0 ? (
                      <span className="text-[#00e5ff]"> +{formatNumber(repo.agent)}</span>
                    ) : null}{" "}
                    commits
                  </span>
                </div>
                <div className="flex h-2.5 w-full bg-[#1a1533] overflow-hidden">
                  <motion.div
                    className="h-full bg-[#ff2e88]"
                    initial={false}
                    animate={{ width: active ? `${humanPct}%` : "0%" }}
                    transition={ARCADE_SPRING}
                  />
                  {showAgent && agentPct > 0 && (
                    <motion.div
                      className="h-full bg-[#00e5ff]"
                      initial={{ width: "0%" }}
                      animate={{ width: active ? `${agentPct}%` : "0%" }}
                      transition={ARCADE_SPRING}
                    />
                  )}
                </div>
              </div>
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
  const reduced = useReducedMotion();
  const [view, setView] = useState<"local" | "github" | "weekday">("local");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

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
  const activeIdx = hoveredIdx ?? peakIdx;
  const activeItem = series[activeIdx];

  const accent = view === "local" ? "#ffb000" : view === "github" ? "#00e5ff" : "#38f285";

  return (
    <div className="space-y-3 pt-2">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="border-2 border-[#4d4282] bg-[#0c0a17] p-2.5">
          <div className="font-pixel text-sm font-bold text-[#ffb000]">
            {formatNumber(WRAPPED_2026.headline.githubContributions)}
          </div>
          <div className="text-[10px] text-[#b8aed0]">GitHub contribs</div>
        </div>
        <div className="border-2 border-[#4d4282] bg-[#0c0a17] p-2.5">
          <div className="font-pixel text-sm font-bold text-[#00e5ff]">
            {WRAPPED_2026.headline.blogPosts2026}
          </div>
          <div className="text-[10px] text-[#b8aed0]">2026 blog posts</div>
        </div>
        <div className="border-2 border-[#4d4282] bg-[#0c0a17] p-2.5">
          <div className="font-pixel text-sm font-bold text-[#38f285]">
            {WRAPPED_2026.headline.nightlyReports}
          </div>
          <div className="text-[10px] text-[#b8aed0]">Nightly logs</div>
        </div>
        <div className="border-2 border-[#4d4282] bg-[#0c0a17] p-2.5">
          <div className="font-pixel text-sm font-bold text-[#ff2e88]">
            {WRAPPED_2026.headline.vercelProjects}
          </div>
          <div className="text-[10px] text-[#b8aed0]">Vercel projects</div>
        </div>
      </div>

      {/* Interactive 8-bit Rhythm Bar Chart */}
      <div className="border-2 border-[#4d4282] bg-[#0c0a17] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="font-pixel text-[10px] uppercase tracking-wider text-[#b8aed0]">
              2026 Rhythm Visualizer
            </div>
            {activeItem && (
              <div className="font-mono text-xs font-bold text-[#f5efe6]">
                <span style={{ color: accent }}>{activeItem.label}</span>:{" "}
                {formatNumber(activeItem.count)} {view === "github" ? "contribs" : "commits"}
                {view !== "weekday" && onJumpToMonth ? (
                  <span className="ml-2 text-[10px] font-normal text-[#b8aed0]">
                    (click bar to warp)
                  </span>
                ) : null}
              </div>
            )}
          </div>

          <div className="inline-flex border-2 border-[#342c57] bg-[#080711] p-0.5">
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
                    setHoveredIdx(null);
                  }}
                  className={`relative px-2 py-1 font-pixel text-[10px] uppercase tracking-wider transition-colors ${
                    isActive ? "text-[#0a0914]" : "text-[#b8aed0] hover:text-[#f5efe6]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="wrapped-rhythm-tab"
                      transition={TACTILE_SPRING}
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
          className="grid items-end gap-1.5 h-28 pt-2"
          style={{ gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))` }}
        >
          {series.map((bar, idx) => {
            const pct = Math.max(8, Math.round((bar.count / maxVal) * 100));
            const isHighlighted = idx === activeIdx;
            const monthId = `month-${String(idx + 1).padStart(2, "0")}`;
            return (
              <button
                key={`${view}-${bar.label}`}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onClick={() => {
                  setHoveredIdx(idx);
                  if (view !== "weekday" && onJumpToMonth) {
                    onJumpToMonth(monthId);
                  }
                }}
                aria-label={`${bar.label}: ${formatNumber(bar.count)}`}
                className="group flex h-full flex-col items-center justify-end gap-1 focus-visible:outline-2 focus-visible:outline-[#ffb000]"
              >
                <div className="flex w-full flex-1 items-end">
                  <motion.div
                    initial={false}
                    animate={{
                      height: active ? `${pct}%` : "6%",
                      scaleY: isHighlighted && !reduced ? 1.04 : 1,
                    }}
                    transition={ARCADE_SPRING}
                    style={{
                      transformOrigin: "50% 100%",
                      backgroundColor: isHighlighted ? accent : "#4d4282",
                      boxShadow: isHighlighted ? `0 0 12px ${accent}66` : "none",
                    }}
                    className="w-full"
                  />
                </div>
                <span
                  className={`font-pixel text-[9px] uppercase ${
                    isHighlighted ? "text-[#f5efe6]" : "text-[#8f84b3]"
                  }`}
                >
                  {bar.label.slice(0, 3)}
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

/** Woven-in Interactive Wrapped Stat Reveal Boss Card inside the chronological timeline. */
export function StatRevealCard({
  reveal,
  active,
  staggerIndex,
  onJumpToMonth,
}: {
  reveal: WrappedStatReveal;
  active: boolean;
  staggerIndex: number;
  onJumpToMonth?: (monthId: string) => void;
}) {
  const reduced = useReducedMotion();

  return (
    <div className="wrapped-stagger" style={{ "--stagger-i": staggerIndex } as CSSProperties}>
      <ArcadeTiltCard
        maxTilt={4}
        spotlightColor={`${reveal.accent}33`}
        className="border-2 border-[#62569e] bg-[#141028]/95 p-5 sm:p-7 shadow-[6px_6px_0_#241d47]"
      >
        <div
          className="flex flex-col gap-4 border-l-4 pl-4"
          style={{ borderLeftColor: reveal.accent }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div
              className="font-arcade text-lg sm:text-2xl md:text-3xl leading-tight tracking-tight break-words"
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
            <span className="font-pixel text-[10px] uppercase tracking-widest text-[#b8aed0]">
              HIGH SCORE
            </span>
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
                  whileHover={reduced ? undefined : { y: -4, scale: 1.015 }}
                  whileTap={reduced ? undefined : { scale: 0.985 }}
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
}
