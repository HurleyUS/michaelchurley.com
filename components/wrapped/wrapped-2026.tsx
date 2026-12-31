"use client";

import {
  AnimatePresence,
  MotionConfig,
  motion,
  type PanInfo,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import type { CSSProperties, RefObject } from "react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArcadePixelField } from "@/components/arcade/arcade-pixel-field";
import { ChiptuneToggle } from "@/components/arcade/chiptune-toggle";
import {
  ARCADE_SPRING,
  ArcadeActDivider,
  ArcadeConfettiBurst,
  ArcadeCounter,
  ArcadeMagnetic,
  ArcadeMeterBar,
  ArcadeScrollMarquee,
  ArcadeStampBadge,
  ArcadeTiltCard,
  ArcadeWarpOverlay,
  InteractivePixelWordmark,
  KineticArcadeHeadline,
  TACTILE_SPRING,
  TimelineParallaxBackdrop,
  useFinePointer,
  useSafeReducedMotion,
} from "@/components/wrapped/wrapped-motion";
import {
  ArcadeSprite,
  type ArcadeSpriteKind,
  MonthSpriteBadge,
  SpineShipRunner,
} from "@/components/wrapped/wrapped-sprites";
import { StatRevealCard } from "@/components/wrapped/wrapped-stat-card";
import {
  WRAPPED_2026,
  WRAPPED_STORAGE_KEY,
  type WrappedFamilyMilestone,
  type WrappedPhoto,
  type WrappedTimelineMonth,
} from "@/lib/wrapped-2026-data";

type WrappedMode = "takeover" | "standalone";
type StagePhase = "before" | "active" | "after";
type BuildFilter = "all" | "Rust" | "TypeScript" | "other";
type BuildSort = "commits" | "order";

const LIGHTBOX_FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const MARQUEE_ITEMS_TOP = [
  "CANTON, NC",
  "MUSIC DRIVE",
  "VENICE BEACH",
  `${WRAPPED_2026.headline.humanCommits.toLocaleString("en-US")} LOCAL COMMITS`,
  `${WRAPPED_2026.headline.githubContributions.toLocaleString("en-US")} GITHUB CONTRIBS`,
  `${WRAPPED_2026.headline.longestStreakDays}-DAY STREAK`,
  `${WRAPPED_2026.headline.releasesLabel} RELEASES`,
  `${WRAPPED_2026.headline.machinesScanned} MACHINES`,
  `${WRAPPED_2026.headline.familyMilestonesCount} FAMILY MILESTONES`,
  `${WRAPPED_2026.headline.peoplePhotosCount} FAMILY PHOTOS`,
  `${WRAPPED_2026.social.postsTotal} X POSTS`,
] as const;

const MARQUEE_ITEMS_BOTTOM = [
  "OMADESIGN",
  "OMATAINER",
  "EDITBAY",
  "BESTWNC.COM",
  "RUST + TYPESCRIPT",
  "BLUE RIDGE ARCADE",
  `${WRAPPED_2026.headline.activeRepos} ACTIVE REPOS`,
  `${WRAPPED_2026.headline.vercelProjects} VERCEL PROJECTS`,
  `${WRAPPED_2026.headline.blogPosts2026} BLOG POSTS`,
  "2026 STAGE CLEAR",
] as const;

const ACT_DIVIDERS: Record<
  number,
  {
    stageLabel: string;
    title: string;
    accent: string;
    sprite: ArcadeSpriteKind;
    clearTag?: string;
  }
> = {
  1: {
    stageLabel: "STAGE 01–03",
    title: "ACT I · WINTER LAUNCH",
    accent: "#ffb000",
    sprite: "spark",
  },
  4: {
    stageLabel: "STAGE 04–06",
    title: "ACT II · SPRING SURGE",
    accent: "#00e5ff",
    sprite: "rocket",
    clearTag: "Q1 CLEAR",
  },
  7: {
    stageLabel: "STAGE 07–09",
    title: "ACT III · LAKE, PORCH & OMARCHY",
    accent: "#ff2e88",
    sprite: "flame",
    clearTag: "Q2 CLEAR",
  },
  10: {
    stageLabel: "STAGE 10–12",
    title: "ACT IV · PEAK VELOCITY & VENICE",
    accent: "#38f285",
    sprite: "bolt",
    clearTag: "Q3 CLEAR",
  },
};

const LIGHTBOX_SLIDE_VARIANTS = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 64 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: -dir * 64 }),
};

const PEAK_MONTH_COMMITS = Math.max(...WRAPPED_2026.timeline.map((m) => m.localCommits), 1);

const PHOTOS_BY_ID = new Map<string, WrappedPhoto>(WRAPPED_2026.photos.map((p) => [p.id, p]));
const MILESTONES_BY_ID = new Map<string, WrappedFamilyMilestone>(
  WRAPPED_2026.familyMilestones.map((m) => [m.id, m]),
);

const RESOLVED_TIMELINE = WRAPPED_2026.timeline.map((month) => ({
  month,
  milestones: month.milestoneIds
    .map((id) => MILESTONES_BY_ID.get(id))
    .filter((m): m is WrappedFamilyMilestone => Boolean(m)),
  photos: month.photoIds
    .map((id) => PHOTOS_BY_ID.get(id))
    .filter((p): p is WrappedPhoto => Boolean(p)),
  actDivider: ACT_DIVIDERS[month.monthNumber],
}));

function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

function matchesBuildFilter(lang: string, filter: BuildFilter): boolean {
  if (filter === "all") return true;
  if (filter === "Rust") return lang.includes("Rust");
  const isTs = lang.includes("TypeScript") || /\bTS\b/.test(lang) || lang.includes("TanStack");
  if (filter === "TypeScript") return isTs;
  return !lang.includes("Rust") && !isTs;
}

/** Interactive 8-bit framed photo card with batched scroll parallax, viewfinder reticles, phosphor glint, & 3D tilt. */
const PhotoFrameCard = memo(function PhotoFrameCard({
  photo,
  accent,
  staggerIndex,
  onOpen,
}: {
  photo: WrappedPhoto;
  accent: string;
  staggerIndex: number;
  onOpen: (photo: WrappedPhoto, trigger: HTMLButtonElement | null) => void;
}) {
  return (
    <div className="wrapped-stagger" style={{ "--stagger-i": staggerIndex } as CSSProperties}>
      <ArcadeTiltCard
        maxTilt={6}
        interactive
        spotlightColor={`${accent}33`}
        className="border-2 border-[#62569e] bg-[#131024] shadow-[5px_5px_0_#241d47] hover:border-[#ffb000] overflow-hidden"
      >
        <button
          type="button"
          onClick={(e) => onOpen(photo, e.currentTarget)}
          aria-label={`Open photo from ${photo.dateLabel}: ${photo.caption}`}
          className="group flex w-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#ffb000]"
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#080711] border-b-2 border-[#4d4282]">
            {/* Batched scroll-parallax wrapper driven by shared measure() rAF pass */}
            <div
              data-photo-parallax="1"
              className="h-full w-full scale-[1.15] motion-reduce:scale-100"
            >
              <picture>
                <source srcSet={photo.avif} type="image/avif" />
                <img
                  src={photo.webp}
                  alt={photo.caption}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </picture>
            </div>

            {/* CRT phosphor hover glint sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-[opacity,translate] duration-500 group-hover:translate-x-[420%] group-hover:opacity-100 motion-reduce:hidden"
            />

            {/* Arcade corner viewfinder lock-on reticles (positioned clear of corner pills) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1.5 left-1.5 h-3 w-3 border-t-2 border-l-2 opacity-0 transition-[opacity,translate] duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:translate-y-0.5 motion-reduce:hidden"
              style={{ borderColor: accent }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1.5 right-1.5 h-3 w-3 border-b-2 border-r-2 opacity-0 transition-[opacity,translate] duration-200 group-hover:opacity-100 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:hidden"
              style={{ borderColor: accent }}
            />

            <span
              className="absolute bottom-2 left-2 border border-[#0a0914] px-2 py-0.5 font-pixel text-[10px] font-bold uppercase text-[#0a0914] shadow-[2px_2px_0_#040308]"
              style={{ backgroundColor: accent }}
            >
              {photo.dateLabel}
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 right-2 border border-[#0a0914] bg-[#0a0914]/88 px-1.5 py-0.5 font-pixel text-[9px] uppercase text-[#ffb000] opacity-0 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:hidden"
            >
              ZOOM ↗
            </span>
          </div>
          <div className="p-3">
            <p className="text-xs leading-snug text-[#f5efe6]">{photo.caption}</p>
          </div>
        </button>
      </ArcadeTiltCard>
    </div>
  );
});

/** Individual month chapter stage with batched ghost numeral parallax, pixel wipe bar, sprite badge, and kinetic typography. */
const MonthStage = memo(function MonthStage({
  month,
  phase,
  hasMeasured,
  isCurrentFocus,
  monthMilestones,
  monthPhotos,
  scrollContainerRef,
  onOpenPhoto,
  onJumpToStage,
}: {
  month: WrappedTimelineMonth;
  phase: StagePhase;
  hasMeasured: boolean;
  isCurrentFocus: boolean;
  monthMilestones: WrappedFamilyMilestone[];
  monthPhotos: WrappedPhoto[];
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  onOpenPhoto: (photo: WrappedPhoto, trigger: HTMLButtonElement | null) => void;
  onJumpToStage: (stageId: string) => void;
}) {
  const reduced = useSafeReducedMotion();
  const isActive = phase === "active";
  const liveActive = hasMeasured && isActive;
  const commitIntensityPct = Math.max(
    6,
    Math.round((month.localCommits / PEAK_MONTH_COMMITS) * 100),
  );

  return (
    <section
      id={month.id}
      tabIndex={-1}
      aria-labelledby={`${month.id}-heading`}
      data-phase={phase}
      className="wrapped-stage relative scroll-mt-10 pl-12 sm:pl-16 focus:outline-none"
    >
      {/* Batched scroll-parallax oversized ghost pixel month numeral */}
      <span
        aria-hidden="true"
        data-ghost-num="1"
        style={{ color: month.accent }}
        className="pointer-events-none absolute -top-6 right-0 sm:right-2 -z-10 select-none font-arcade text-6xl sm:text-8xl opacity-[0.07] motion-reduce:hidden"
      >
        {String(month.monthNumber).padStart(2, "0")}
      </span>

      {/* Spring-pulsing 8-bit pixel month node centered on the timeline spine + focus shockwave ring */}
      <motion.div
        aria-hidden="true"
        animate={reduced ? { scale: 1 } : { scale: isCurrentFocus ? 1.2 : 1 }}
        transition={reduced ? { duration: 0 } : TACTILE_SPRING}
        className="absolute left-0.5 sm:left-0.5 top-0.5 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center border-2 bg-[#0a0914] font-pixel text-[11px] sm:text-xs font-bold"
        style={{
          borderColor: month.accent,
          color: month.accent,
          boxShadow: isCurrentFocus
            ? `0 0 18px ${month.accent}aa, 3px 3px 0 #241d47`
            : "3px 3px 0 #241d47",
        }}
      >
        {String(month.monthNumber).padStart(2, "0")}
        <AnimatePresence>
          {isCurrentFocus && !reduced && (
            <motion.span
              key={`node-ring-${month.id}`}
              initial={{ scale: 1, opacity: 0.9 }}
              animate={{ scale: 1.9, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              className="pointer-events-none absolute -inset-1 border-2"
              style={{ borderColor: month.accent }}
            />
          )}
        </AnimatePresence>
      </motion.div>

      <div className="flex flex-col gap-6">
        {/* Top 8-bit chapter beat pixel-wipe bar */}
        <div aria-hidden="true" className="h-[2px] w-full bg-[#1e183b] overflow-hidden">
          <motion.div
            initial={false}
            animate={{ scaleX: liveActive || reduced ? 1 : 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            style={{
              transformOrigin: "0% 50%",
              backgroundColor: month.accent,
            }}
            className="h-full w-full opacity-70"
          />
        </div>

        {/* Month Header with animated sprite badge, live commit counter, GPU power meter, & kinetic headline */}
        <div className="wrapped-stagger space-y-2.5" style={{ "--stagger-i": 0 } as CSSProperties}>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 font-pixel text-xs uppercase tracking-widest">
            <MonthSpriteBadge
              monthNumber={month.monthNumber}
              accent={month.accent}
              active={isCurrentFocus}
            />
            <span style={{ color: month.accent }}>{month.monthName} 2026</span>
            <span aria-hidden="true" className="text-[#62569e]">
              ·
            </span>
            <span className="text-[#b8aed0]">
              <ArcadeCounter target={month.localCommits} active={liveActive} /> commits
            </span>
            <span
              aria-hidden="true"
              className="inline-flex h-2 w-16 overflow-hidden border border-[#342c57] bg-[#0c0a17]"
            >
              <ArcadeMeterBar
                pct={commitIntensityPct}
                active={liveActive}
                color={month.accent}
                shimmer={isCurrentFocus}
                trackClassName="bg-transparent"
                className="h-full w-full"
              />
            </span>
            {month.xPosts > 0 && (
              <>
                <span aria-hidden="true" className="text-[#62569e]">
                  ·
                </span>
                <span className="text-[#b8aed0]">{month.xPosts} X posts</span>
              </>
            )}
          </div>

          <KineticArcadeHeadline
            id={`${month.id}-heading`}
            as="h2"
            text={month.headline}
            active={liveActive}
            accent={month.accent}
            showCursor={isCurrentFocus}
            className="font-pixel text-lg sm:text-xl font-bold leading-snug text-[#f5efe6]"
          />

          <p className="max-w-[48rem] text-xs sm:text-sm leading-relaxed text-[#d9d1e8]">
            {month.story}
          </p>
        </div>

        {/* Family & Personal Milestone Cards */}
        {monthMilestones.length > 0 && (
          <div
            className={`grid gap-4 ${
              monthMilestones.length > 1 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {monthMilestones.map((ms, msIdx) => (
              <div
                key={ms.id}
                className="wrapped-stagger"
                style={{ "--stagger-i": msIdx + 1 } as CSSProperties}
              >
                <ArcadeTiltCard
                  maxTilt={5}
                  spotlightColor="rgba(255, 176, 0, 0.22)"
                  showCorners
                  cornerColor="#ffb000"
                  className="h-full border-2 border-[#62569e] bg-[#151226]/95 p-4 sm:p-5 shadow-[5px_5px_0_#241d47] hover:border-[#ffb000]"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ArcadeSprite kind="heart" size={16} />
                        <h3 className="font-pixel text-sm sm:text-base font-bold text-[#ffb000]">
                          {ms.title}
                        </h3>
                      </div>
                      <span className="shrink-0 font-pixel text-[10px] text-[#b8aed0]">
                        {ms.dateLabel}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#e8e1f5]">{ms.detail}</p>
                  </div>
                </ArcadeTiltCard>
              </div>
            ))}
          </div>
        )}

        {/* Family & Moment Photos for this Month */}
        {monthPhotos.length > 0 && (
          <div
            className={`grid gap-4 ${
              monthPhotos.length === 1
                ? "grid-cols-1 max-w-[36rem]"
                : monthPhotos.length === 2
                  ? "grid-cols-1 sm:grid-cols-2"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {monthPhotos.map((photo, pIdx) => (
              <PhotoFrameCard
                key={photo.id}
                photo={photo}
                accent={month.accent}
                staggerIndex={monthMilestones.length + pIdx + 1}
                onOpen={onOpenPhoto}
              />
            ))}
          </div>
        )}

        {/* Woven-in Interactive Wrapped Stat Reveal Boss Card (own viewport trigger) */}
        {month.statReveal && (
          <StatRevealCard
            reveal={month.statReveal}
            staggerIndex={monthMilestones.length + monthPhotos.length + 1}
            scrollContainerRef={scrollContainerRef}
            onJumpToMonth={onJumpToStage}
          />
        )}
      </div>
    </section>
  );
});

function Wrapped2026Inner({
  mode,
  onFinishTakeover,
  scrollContainerRef,
}: {
  mode: WrappedMode;
  onFinishTakeover?: () => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reduced = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const containerRef = mode === "takeover" ? scrollContainerRef : undefined;

  const stageIds = useMemo(
    () => [
      "wrapped-intro",
      ...WRAPPED_2026.timeline.map((m) => m.id),
      "wrapped-builds",
      "wrapped-finale",
    ],
    [],
  );

  const stageWarpMeta = useMemo(() => {
    const map = new Map<string, { label: string; accent: string }>([
      ["wrapped-intro", { label: "2026 INTRO", accent: "#ffb000" }],
      [
        "wrapped-builds",
        { label: `${WRAPPED_2026.projects.length} SHIPPED BUILDS`, accent: "#00e5ff" },
      ],
      ["wrapped-finale", { label: "2026 STAGE CLEAR", accent: "#38f285" }],
    ]);
    for (const m of WRAPPED_2026.timeline) {
      map.set(m.id, { label: `${m.monthShort} 2026`, accent: m.accent });
    }
    return map;
  }, []);

  const [activeId, setActiveId] = useState<string>("wrapped-intro");
  const [hasMeasured, setHasMeasured] = useState(false);
  const [stagePhases, setStagePhases] = useState<Record<string, StagePhase>>(() => {
    const initial: Record<string, StagePhase> = {};
    for (const id of stageIds) {
      initial[id] = "active";
    }
    return initial;
  });
  const [lightboxPhoto, setLightboxPhoto] = useState<WrappedPhoto | null>(null);
  const [lightboxDirection, setLightboxDirection] = useState<1 | -1>(1);
  const [copied, setCopied] = useState(false);
  const [gyroPermitted, setGyroPermitted] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const ctor = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> })
      | undefined;
    return Boolean(ctor && typeof ctor.requestPermission !== "function");
  });
  const gyroRequestedRef = useRef(false);
  const [buildFilter, setBuildFilter] = useState<BuildFilter>("all");
  const [buildSort, setBuildSort] = useState<BuildSort>("order");
  const [confettiKey, setConfettiKey] = useState(0);
  const [warpState, setWarpState] = useState<{
    id: number;
    label: string;
    accent: string;
  } | null>(null);
  const finaleBurstFiredRef = useRef(false);
  const warpTimerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const warpSeqRef = useRef(0);
  const lastPctRef = useRef(-1);
  const isLightboxDraggingRef = useRef(false);

  // Refs driven directly outside React render loop (zero pointermove/scroll re-renders)
  const cursorGlowRef = useRef<HTMLDivElement | null>(null);
  const introSectionRef = useRef<HTMLElement | null>(null);
  const introGyroRef = useRef<HTMLDivElement | null>(null);
  const timelineWrapRef = useRef<HTMLDivElement | null>(null);
  const spineTrackRef = useRef<HTMLDivElement | null>(null);
  const spineFillRef = useRef<HTMLDivElement | null>(null);
  const spineCometRef = useRef<HTMLDivElement | null>(null);
  const desktopProgressRef = useRef<HTMLDivElement | null>(null);
  const mobileProgressRef = useRef<HTMLDivElement | null>(null);
  const mobilePctRef = useRef<HTMLSpanElement | null>(null);
  const buildsSectionRef = useRef<HTMLElement | null>(null);
  const finaleSectionRef = useRef<HTMLElement | null>(null);

  // Lightbox focus management & active thumbnail auto-scroll refs
  const lightboxBackdropRef = useRef<HTMLDivElement | null>(null);
  const lightboxDialogRef = useRef<HTMLDivElement | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);
  const lightboxTriggerRef = useRef<HTMLElement | null>(null);
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);

  const buildsInView = useInView(buildsSectionRef, {
    root: containerRef,
    once: true,
    amount: 0.12,
  });
  const finaleInView = useInView(finaleSectionRef, {
    root: containerRef,
    once: true,
    amount: 0.2,
  });

  // Multi-layer scroll-linked intro parallax (layers separate in depth as you scroll down)
  const { scrollYProgress: introScrollProgress } = useScroll({
    container: containerRef,
    target: introSectionRef,
    offset: ["start start", "end start"],
  });
  const introParallaxY = useSpring(useTransform(introScrollProgress, [0, 1], [0, 80]), {
    stiffness: 180,
    damping: 26,
  });
  const introWordmarkY = useTransform(introScrollProgress, [0, 1], [0, -30]);
  const introTilesY = useTransform(introScrollProgress, [0, 1], [0, 38]);
  const introParallaxScale = useTransform(introScrollProgress, [0, 1], [1, 0.94]);
  const introParallaxOpacity = useTransform(introScrollProgress, [0, 0.92], [1, 0.28]);

  const visibleProjects = useMemo(() => {
    const filtered = WRAPPED_2026.projects.filter((proj) =>
      matchesBuildFilter(proj.lang, buildFilter),
    );
    if (buildSort === "commits") {
      return [...filtered].sort((a, b) => b.commits - a.commits);
    }
    return filtered;
  }, [buildFilter, buildSort]);

  const maxProjectCommits = useMemo(
    () => Math.max(...WRAPPED_2026.projects.map((p) => p.commits), 1),
    [],
  );

  const openLightbox = useCallback((photo: WrappedPhoto, trigger: HTMLButtonElement | null) => {
    isLightboxDraggingRef.current = false;
    lightboxTriggerRef.current = trigger;
    setLightboxDirection(1);
    setLightboxPhoto(photo);
  }, []);

  const closeLightbox = useCallback(() => {
    isLightboxDraggingRef.current = false;
    setLightboxPhoto(null);
    const trigger = lightboxTriggerRef.current;
    lightboxTriggerRef.current = null;
    if (trigger?.isConnected) {
      window.requestAnimationFrame(() => trigger.focus());
    }
  }, []);

  const stepLightbox = useCallback((delta: number) => {
    setLightboxDirection(delta >= 0 ? 1 : -1);
    setLightboxPhoto((current) => {
      if (!current) return null;
      const all = WRAPPED_2026.photos;
      const idx = all.findIndex((p) => p.id === current.id);
      if (idx < 0) return current;
      return all[(idx + delta + all.length) % all.length] ?? current;
    });
  }, []);

  const selectLightboxPhoto = useCallback(
    (photo: WrappedPhoto, currentIdx: number, nextIdx: number) => {
      setLightboxDirection(nextIdx >= currentIdx ? 1 : -1);
      setLightboxPhoto(photo);
    },
    [],
  );

  const handleLightboxDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      window.setTimeout(() => {
        isLightboxDraggingRef.current = false;
      }, 60);
      if (info.offset.x < -55 || info.velocity.x < -300) {
        stepLightbox(1);
      } else if (info.offset.x > 55 || info.velocity.x > 300) {
        stepLightbox(-1);
      }
    },
    [stepLightbox],
  );

  // Trigger celebratory pixel burst once when the user arrives at the Finale cartridge
  useEffect(() => {
    if (finaleInView && !finaleBurstFiredRef.current && !reduced) {
      finaleBurstFiredRef.current = true;
      setConfettiKey((k) => k + 1);
    }
  }, [finaleInView, reduced]);

  useEffect(() => {
    return () => {
      if (warpTimerRef.current !== null) {
        window.clearTimeout(warpTimerRef.current);
        warpTimerRef.current = null;
      }
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = null;
      }
    };
  }, []);

  // Batched DOM read -> write scroll choreography (consolidates spine, stages, ghost numerals & photo parallax)
  const measureRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const scroller = mode === "takeover" ? scrollContainerRef?.current : null;
    const reducedMql = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    // Cache stage elements + ghost numeral + photo parallax wrappers once per mount
    const stageElements: Array<{
      id: string;
      el: HTMLElement;
      ghostNum: HTMLElement | null;
      photos: HTMLElement[];
    }> = [];
    for (const id of stageIds) {
      const el = document.getElementById(id);
      if (!el) continue;
      stageElements.push({
        id,
        el,
        ghostNum: el.querySelector<HTMLElement>("[data-ghost-num]"),
        photos: Array.from(el.querySelectorAll<HTMLElement>("[data-photo-parallax]")),
      });
    }

    const measure = () => {
      const isReduced = reducedMql.matches;

      // ---- PHASE 1: ALL DOM LAYOUT READS ----
      const vh = scroller ? scroller.clientHeight : window.innerHeight;
      const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
      const maxScroll = Math.max(
        1,
        (scroller ? scroller.scrollHeight : document.documentElement.scrollHeight) - vh,
      );
      const containerTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const tRect = timelineWrapRef.current?.getBoundingClientRect() ?? null;
      const trackHeight = spineTrackRef.current?.clientHeight ?? tRect?.height ?? 0;

      const stageRects = stageElements.map((item) => ({
        item,
        rect: item.el.getBoundingClientRect(),
      }));

      // ---- PHASE 2: ALL DOM WRITES (ZERO LAYOUT INTERLEAVING) ----
      const docProgress = Math.min(1, Math.max(0, scrollTop / maxScroll));
      const pct = Math.round(docProgress * 100);

      if (desktopProgressRef.current) {
        desktopProgressRef.current.style.transform = `scaleX(${docProgress.toFixed(4)})`;
      }
      if (mobileProgressRef.current) {
        mobileProgressRef.current.style.transform = `scaleX(${Math.max(0.04, docProgress).toFixed(4)})`;
      }
      if (mobilePctRef.current && lastPctRef.current !== pct) {
        lastPctRef.current = pct;
        mobilePctRef.current.textContent = `${pct}%`;
      }

      if (tRect && spineFillRef.current) {
        const tTop = tRect.top - containerTop;
        const timelineSpan = Math.max(1, tRect.height - vh * 0.45);
        const timelineProgress = Math.min(1, Math.max(0.02, (vh * 0.45 - tTop) / timelineSpan));
        spineFillRef.current.style.transform = `scaleY(${timelineProgress.toFixed(4)})`;
        if (spineCometRef.current && trackHeight > 0) {
          const maxShipY = Math.max(0, trackHeight - 24);
          const shipY = Math.min(maxShipY, timelineProgress * trackHeight);
          spineCometRef.current.style.transform = `translate3d(-50%, ${shipY.toFixed(1)}px, 0)`;
        }
      }

      const nextPhases: Record<string, StagePhase> = {};
      let closestId = stageIds[0] ?? "wrapped-intro";
      let closestDist = Number.POSITIVE_INFINITY;

      for (const { item, rect } of stageRects) {
        const relTop = rect.top - containerTop;
        const relBottom = rect.bottom - containerTop;
        const centerDist = Math.abs(relTop + rect.height * 0.35 - vh * 0.45);
        if (centerDist < closestDist) {
          closestDist = centerDist;
          closestId = item.id;
        }
        let phase: StagePhase;
        if (isReduced) {
          phase = "active";
        } else if (relTop > vh * 0.88) {
          phase = "before";
        } else if (relBottom < vh * 0.25) {
          phase = "after";
        } else {
          phase = "active";
        }
        nextPhases[item.id] = phase;

        // Batched GPU scroll parallax for visible months (replaces 32 useScroll hooks)
        if (item.ghostNum || item.photos.length > 0) {
          if (isReduced) {
            if (item.ghostNum) item.ghostNum.style.transform = "";
            for (const p of item.photos) p.style.transform = "";
          } else if (relTop < vh && relBottom > 0) {
            const norm = Math.max(
              -1,
              Math.min(1, (relTop + rect.height * 0.5 - vh * 0.5) / Math.max(1, vh)),
            );
            if (item.ghostNum) {
              item.ghostNum.style.transform = `translate3d(0, ${(norm * 36).toFixed(1)}px, 0)`;
            }
            if (item.photos.length > 0) {
              const photoShift = `translate3d(0, ${(norm * -8).toFixed(1)}px, 0)`;
              for (const p of item.photos) {
                p.style.transform = photoShift;
              }
            }
          }
        }
      }

      setActiveId((prev) => (prev === closestId ? prev : closestId));
      setStagePhases((prev) => {
        let changed = false;
        for (const id of stageIds) {
          if (prev[id] !== nextPhases[id]) {
            changed = true;
            break;
          }
        }
        return changed ? nextPhases : prev;
      });
      setHasMeasured(true);
    };

    measureRef.current = measure;

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        measure();
      });
    };

    measure();
    const target: EventTarget = scroller ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    reducedMql.addEventListener("change", measure);

    return () => {
      measureRef.current = null;
      if (raf) window.cancelAnimationFrame(raf);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reducedMql.removeEventListener("change", measure);
    };
  }, [mode, scrollContainerRef, stageIds]);

  // Re-measure after builds filter/sort changes layout height so #wrapped-finale never stays off-phase
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      measureRef.current?.();
    });
    return () => window.cancelAnimationFrame(id);
  }, [buildFilter, buildSort]);

  const requestGyroPermission = useCallback(() => {
    if (finePointer || reduced || gyroPermitted || gyroRequestedRef.current) return;
    if (typeof window === "undefined") return;
    const ctor = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> })
      | undefined;
    if (!ctor || typeof ctor.requestPermission !== "function") return;
    gyroRequestedRef.current = true;
    ctor
      .requestPermission()
      .then((state) => {
        if (state === "granted") setGyroPermitted(true);
      })
      .catch(() => {
        // User denied or unsupported context; leave tilt disabled quietly
      });
  }, [finePointer, gyroPermitted, reduced]);

  // Ref-driven cursor phosphor glow (fine pointer) + rAF-smoothed deviceorientation on separate gyro wrapper (coarse pointer, intro only)
  useEffect(() => {
    if (reduced) {
      if (cursorGlowRef.current) cursorGlowRef.current.style.opacity = "0";
      if (introGyroRef.current) introGyroRef.current.style.transform = "";
      return;
    }

    if (finePointer) {
      let glowRaf = 0;
      let latestX = -1000;
      let latestY = -1000;

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        latestX = e.clientX;
        latestY = e.clientY;
        if (glowRaf) return;
        glowRaf = window.requestAnimationFrame(() => {
          glowRaf = 0;
          const el = cursorGlowRef.current;
          if (!el) return;
          el.style.transform = `translate3d(${latestX - 420}px, ${latestY - 420}px, 0)`;
          el.style.opacity = "1";
        });
      };

      const hideGlow = () => {
        if (glowRaf) {
          window.cancelAnimationFrame(glowRaf);
          glowRaf = 0;
        }
        if (cursorGlowRef.current) {
          cursorGlowRef.current.style.opacity = "0";
        }
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", hideGlow, { passive: true });
      window.addEventListener("blur", hideGlow);
      return () => {
        if (glowRaf) window.cancelAnimationFrame(glowRaf);
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", hideGlow);
        window.removeEventListener("blur", hideGlow);
      };
    }

    if (!gyroPermitted || activeId !== "wrapped-intro") {
      if (introGyroRef.current) introGyroRef.current.style.transform = "";
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;
    let gyroRaf = 0;

    const tickGyro = () => {
      currX += (targetX - currX) * 0.15;
      currY += (targetY - currY) * 0.15;
      const el = introGyroRef.current;
      if (el) {
        el.style.transform = `translate3d(${currX.toFixed(2)}px, ${currY.toFixed(2)}px, 0)`;
      }
      if (Math.abs(targetX - currX) > 0.05 || Math.abs(targetY - currY) > 0.05) {
        gyroRaf = window.requestAnimationFrame(tickGyro);
      } else {
        gyroRaf = 0;
      }
    };

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma !== "number" || typeof e.beta !== "number") return;
      targetX = Math.max(-10, Math.min(10, e.gamma * 0.25));
      targetY = Math.max(-10, Math.min(10, (e.beta - 45) * 0.18));
      if (!gyroRaf) {
        gyroRaf = window.requestAnimationFrame(tickGyro);
      }
    };

    window.addEventListener("deviceorientation", onOrientation, { passive: true });
    return () => {
      if (gyroRaf) window.cancelAnimationFrame(gyroRaf);
      window.removeEventListener("deviceorientation", onOrientation);
      if (introGyroRef.current) introGyroRef.current.style.transform = "";
    };
  }, [activeId, finePointer, gyroPermitted, reduced]);

  const isLightboxOpen = lightboxPhoto !== null;

  const jumpToStage = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      setActiveId(id);
      const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!isReduced) {
        const meta = stageWarpMeta.get(id) ?? { label: "2026 WRAPPED", accent: "#ffb000" };
        warpSeqRef.current += 1;
        setWarpState({ id: warpSeqRef.current, label: meta.label, accent: meta.accent });
        if (warpTimerRef.current !== null) {
          window.clearTimeout(warpTimerRef.current);
        }
        warpTimerRef.current = window.setTimeout(() => {
          warpTimerRef.current = null;
          setWarpState(null);
        }, 420);
      }

      // Compute exact untransformed layout offset (ignores .wrapped-stage CSS translate/scale)
      const scroller = mode === "takeover" ? scrollContainerRef?.current : null;
      let layoutTop = 0;
      let node: HTMLElement | null = el;
      while (node && node !== scroller) {
        layoutTop += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      const marginTop = id === "wrapped-intro" ? 0 : 40;
      const targetTop = Math.max(0, layoutTop - marginTop);
      if (scroller) {
        scroller.scrollTo({ top: targetTop, behavior: isReduced ? "auto" : "smooth" });
      } else {
        window.scrollTo({ top: targetTop, behavior: isReduced ? "auto" : "smooth" });
      }
      el.focus({ preventScroll: true });
    },
    [mode, scrollContainerRef, stageWarpMeta],
  );

  // Case-insensitive keyboard stage stepping (J / K) when lightbox is closed
  useEffect(() => {
    if (isLightboxOpen) return;
    const onStageKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key !== "j" && key !== "k") return;
      const idx = stageIds.indexOf(activeId);
      if (idx < 0) return;
      if (key === "j") {
        const next = stageIds[Math.min(stageIds.length - 1, idx + 1)];
        if (next && next !== activeId) {
          e.preventDefault();
          jumpToStage(next);
        }
      } else {
        const prev = stageIds[Math.max(0, idx - 1)];
        if (prev && prev !== activeId) {
          e.preventDefault();
          jumpToStage(prev);
        }
      }
    };
    window.addEventListener("keydown", onStageKey);
    return () => window.removeEventListener("keydown", onStageKey);
  }, [activeId, isLightboxOpen, jumpToStage, stageIds]);

  // Keep active filmstrip thumbnail visible when stepping through photos
  useEffect(() => {
    if (!lightboxPhoto) return;
    activeThumbRef.current?.scrollIntoView({
      inline: "nearest",
      block: "nearest",
      behavior: reduced ? "auto" : "smooth",
    });
  }, [lightboxPhoto, reduced]);

  // Lightbox keyboard navigation, Tab focus trap, background inert isolation, and scroll lock (standalone + takeover)
  useEffect(() => {
    if (!isLightboxOpen) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const scroller = mode === "takeover" ? scrollContainerRef?.current : null;
    const prevScrollerOverflow = scroller ? scroller.style.overflow : "";

    if (mode === "standalone") {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else if (scroller) {
      scroller.style.overflow = "hidden";
    }

    const portalRoot = lightboxBackdropRef.current;
    const inertRecords: Array<{
      el: HTMLElement;
      hadInert: boolean;
      prevAriaHidden: string | null;
    }> = [];
    for (const child of Array.from(document.body.children)) {
      if (child instanceof HTMLElement && child !== portalRoot && !child.contains(portalRoot)) {
        inertRecords.push({
          el: child,
          hadInert: child.hasAttribute("inert"),
          prevAriaHidden: child.getAttribute("aria-hidden"),
        });
        child.setAttribute("inert", "");
        child.setAttribute("aria-hidden", "true");
      }
    }

    lightboxCloseRef.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeLightbox();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === "Tab") {
        const dialog = lightboxDialogRef.current;
        if (!dialog) return;
        const focusables = Array.from(dialog.querySelectorAll<HTMLElement>(LIGHTBOX_FOCUSABLE));
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (!dialog.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      if (mode === "standalone") {
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      } else if (scroller) {
        scroller.style.overflow = prevScrollerOverflow;
      }
      for (const rec of inertRecords) {
        if (!rec.hadInert) rec.el.removeAttribute("inert");
        if (rec.prevAriaHidden !== "true") {
          if (rec.prevAriaHidden === null) rec.el.removeAttribute("aria-hidden");
          else rec.el.setAttribute("aria-hidden", rec.prevAriaHidden);
        }
      }
    };
  }, [isLightboxOpen, mode, scrollContainerRef, closeLightbox, stepLightbox]);

  const handleCopyShareLink = useCallback(async () => {
    try {
      const url = "https://www.michaelchurley.com/wrapped/2026";
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setConfettiKey((k) => k + 1);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => {
        copiedTimerRef.current = null;
        setCopied(false);
      }, 2200);
    } catch {
      // Clipboard blocked
    }
  }, []);

  const handleEnterSite = useCallback(() => {
    try {
      window.localStorage.setItem(WRAPPED_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    if (mode === "takeover" && onFinishTakeover) {
      onFinishTakeover();
    }
  }, [mode, onFinishTakeover]);

  const activeMonth = WRAPPED_2026.timeline.find((m) => m.id === activeId);
  const lightboxIndex = lightboxPhoto
    ? WRAPPED_2026.photos.findIndex((p) => p.id === lightboxPhoto.id)
    : -1;
  const buildsActive = buildsInView || reduced;
  const finaleActive = finaleInView || reduced;

  const lightboxNode = (
    <AnimatePresence>
      {lightboxPhoto && (
        <motion.div
          ref={lightboxBackdropRef}
          key="wrapped-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.caption}
          data-wrapped-lightbox="open"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.2 }}
          className="dark fixed inset-0 z-[130] flex items-center justify-center bg-black/90 p-3 sm:p-4 font-mono backdrop-blur-sm selection:bg-[#ffb000] selection:text-[#0a0914]"
          onClick={() => {
            if (!isLightboxDraggingRef.current) {
              closeLightbox();
            }
          }}
        >
          <motion.div
            ref={lightboxDialogRef}
            initial={reduced ? false : { opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.94, y: 12 }}
            transition={reduced ? { duration: 0 } : ARCADE_SPRING}
            className="relative max-h-[94dvh] max-w-[56rem] w-full overflow-y-auto border-2 border-[#ffb000] bg-[#0c0a17] p-3 sm:p-4 shadow-[8px_8px_0_#241d47]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span aria-live="polite" className="font-pixel text-xs text-[#ffb000]">
                {lightboxPhoto.dateLabel} · {lightboxPhoto.month}
                {lightboxIndex >= 0
                  ? ` (${lightboxIndex + 1} / ${WRAPPED_2026.photos.length})`
                  : ""}
              </span>
              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  whileTap={reduced ? undefined : { scale: 0.93 }}
                  aria-label="Previous photo"
                  className="min-h-[36px] border-2 border-[#62569e] bg-[#151226] px-2.5 py-1 font-pixel text-xs text-[#f5efe6] hover:border-[#ffb000] hover:text-[#ffb000]"
                >
                  ← Prev
                </motion.button>
                <motion.button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  whileTap={reduced ? undefined : { scale: 0.93 }}
                  aria-label="Next photo"
                  className="min-h-[36px] border-2 border-[#62569e] bg-[#151226] px-2.5 py-1 font-pixel text-xs text-[#f5efe6] hover:border-[#ffb000] hover:text-[#ffb000]"
                >
                  Next →
                </motion.button>
                <motion.button
                  ref={lightboxCloseRef}
                  type="button"
                  onClick={closeLightbox}
                  whileTap={reduced ? undefined : { scale: 0.93 }}
                  aria-label="Close photo"
                  className="min-h-[36px] border-2 border-[#62569e] bg-[#151226] px-3 py-1 font-pixel text-xs text-[#f5efe6] hover:border-[#ffb000] hover:text-[#ffb000]"
                >
                  ESC ×
                </motion.button>
              </div>
            </div>

            <div className="relative max-h-[60dvh] overflow-hidden bg-[#05040a] flex items-center justify-center select-none">
              <AnimatePresence mode="wait" initial={false} custom={lightboxDirection}>
                <motion.div
                  key={lightboxPhoto.id}
                  custom={lightboxDirection}
                  variants={reduced ? undefined : LIGHTBOX_SLIDE_VARIANTS}
                  drag={reduced ? false : "x"}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  onDragStart={() => {
                    isLightboxDraggingRef.current = true;
                  }}
                  onDragEnd={handleLightboxDragEnd}
                  initial={reduced ? false : "enter"}
                  animate="center"
                  exit={reduced ? undefined : "exit"}
                  transition={reduced ? { duration: 0 } : ARCADE_SPRING}
                  className="flex w-full cursor-grab items-center justify-center active:cursor-grabbing"
                >
                  <picture>
                    <source srcSet={lightboxPhoto.avif} type="image/avif" />
                    <img
                      src={lightboxPhoto.webp}
                      alt={lightboxPhoto.caption}
                      width={lightboxPhoto.width}
                      height={lightboxPhoto.height}
                      draggable={false}
                      className="max-h-[60dvh] w-auto object-contain"
                    />
                  </picture>
                </motion.div>
              </AnimatePresence>
            </div>

            <p aria-live="polite" className="mt-3 text-xs sm:text-sm text-[#f5efe6]">
              {lightboxPhoto.caption}
            </p>

            {/* Interactive 20-Photo Arcade Filmstrip Scrubber with scroll-aware gliding ring */}
            <motion.div
              layoutScroll
              role="group"
              aria-label="Jump to photo"
              className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1.5 pt-2 border-t border-[#2d2652]"
            >
              {WRAPPED_2026.photos.map((thumb, idx) => {
                const isCurrent = thumb.id === lightboxPhoto.id;
                return (
                  <button
                    key={thumb.id}
                    ref={isCurrent ? activeThumbRef : undefined}
                    type="button"
                    onClick={() => selectLightboxPhoto(thumb, lightboxIndex, idx)}
                    aria-label={`View photo ${idx + 1}: ${thumb.dateLabel}`}
                    aria-pressed={isCurrent}
                    className={`relative h-10 w-12 shrink-0 p-[2px] transition-transform motion-reduce:transition-none motion-reduce:scale-100 ${
                      isCurrent ? "scale-105" : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    {isCurrent && (
                      <motion.span
                        layoutId="wrapped-lightbox-thumb"
                        transition={reduced ? { duration: 0 } : TACTILE_SPRING}
                        className="pointer-events-none absolute inset-0 z-10 border-2 border-[#ffb000]"
                      />
                    )}
                    <span
                      className={`block h-full w-full overflow-hidden border ${
                        isCurrent ? "border-transparent" : "border-[#342c57] hover:border-[#00e5ff]"
                      }`}
                    >
                      <picture>
                        <source srcSet={thumb.avif} type="image/avif" />
                        <img
                          src={thumb.webp}
                          alt=""
                          width={thumb.width}
                          height={thumb.height}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </picture>
                    </span>
                  </button>
                );
              })}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div
      data-testid="wrapped-2026-experience"
      className="dark relative min-h-dvh w-full overflow-x-clip bg-[#0a0914] text-[#f5efe6] font-mono selection:bg-[#ffb000] selection:text-[#0a0914]"
    >
      {/* Interactive cursor-reactive phosphor glow (mounted on fine pointers only, sits behind stage content so it never tints text) */}
      {finePointer && !reduced && (
        <div
          ref={cursorGlowRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[1] h-[840px] w-[840px] rounded-full opacity-0 transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(circle, rgba(255, 176, 0, 0.14), rgba(255, 46, 136, 0.05) 40%, transparent 70%)",
            willChange: "transform",
          }}
        />
      )}

      {/* Subtle CRT scanline sheen */}
      <div
        aria-hidden="true"
        className="arcade-scanlines pointer-events-none fixed inset-0 z-[6]"
      />

      {/* Non-blocking 8-bit pixel scan-blinds transition on stage warps */}
      <ArcadeWarpOverlay warp={warpState} />

      {/* Minimal Floating Exit Control on standalone route ONLY (takeover renders its own Skip button from frame 1) */}
      {mode === "standalone" && (
        <div className="fixed top-4 right-4 z-[60]">
          <ArcadeMagnetic strength={0.18}>
            <Link
              href="/?skipWrapped=1"
              onClick={() => {
                try {
                  window.localStorage.setItem(WRAPPED_STORAGE_KEY, "1");
                } catch {
                  // Ignore
                }
              }}
              data-testid="wrapped-home-link"
              className="inline-flex min-h-[36px] items-center border-2 border-[#62569e] bg-[#0a0914]/92 px-3.5 py-2 font-pixel text-[11px] font-bold uppercase tracking-wider text-[#f5efe6] no-underline shadow-[3px_3px_0_#241d47] transition-colors hover:border-[#ffb000] hover:text-[#ffb000] hover:no-underline"
            >
              ← Site
            </Link>
          </ArcadeMagnetic>
        </div>
      )}

      {/* Optional 8-bit chiptune toggle (bottom-left, cleared above mobile safe-area progress strip) */}
      <div className="fixed bottom-[calc(3.25rem+env(safe-area-inset-bottom))] md:bottom-4 left-4 z-[55]">
        <ChiptuneToggle />
      </div>

      {/* Desktop vertical JAN–DEC timeline rail (right edge — NOT a top bar) */}
      <nav
        aria-label="2026 Timeline months"
        className="fixed right-3 top-1/2 z-[50] hidden -translate-y-1/2 md:flex flex-col items-end gap-1"
      >
        <div className="relative flex flex-col items-end gap-0.5 border-2 border-[#4d4282] bg-[#0c0a17]/94 px-2 py-2 shadow-[4px_4px_0_#241d47]">
          {WRAPPED_2026.timeline.map((m) => {
            const isActive = activeId === m.id;
            return (
              <motion.button
                key={m.id}
                type="button"
                onClick={() => jumpToStage(m.id)}
                aria-current={isActive ? "location" : undefined}
                whileHover={finePointer && !reduced ? { x: -3 } : undefined}
                whileTap={reduced ? undefined : { scale: 0.94 }}
                transition={TACTILE_SPRING}
                className={`group relative flex min-h-[24px] items-center gap-2 px-1.5 py-0.5 font-pixel text-[10px] tracking-wider transition-colors ${
                  isActive ? "text-[#ffb000]" : "text-[#b8aed0] hover:text-[#f5efe6]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="wrapped-rail-active"
                    transition={reduced ? { duration: 0 } : TACTILE_SPRING}
                    className="absolute inset-0 -z-10 border border-[#ffb000]/45 bg-[#ffb000]/10"
                  />
                )}
                <span>{m.monthShort}</span>
                <motion.span
                  aria-hidden="true"
                  animate={reduced ? { scale: 1 } : { scale: isActive ? 1.5 : 1 }}
                  transition={reduced ? { duration: 0 } : TACTILE_SPRING}
                  className="inline-block h-2 w-2 transition-colors"
                  style={{
                    backgroundColor: isActive ? m.accent : "#4d4282",
                    boxShadow: isActive ? `0 0 8px ${m.accent}` : undefined,
                  }}
                />
              </motion.button>
            );
          })}
          <div className="mt-1 h-1 w-full bg-[#1e1936] overflow-hidden">
            <div
              ref={desktopProgressRef}
              className="h-full w-full origin-left bg-[#ffb000]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <span className="mt-1 font-pixel text-[8px] tracking-wider text-[#8f84b3]">J / K</span>
        </div>
      </nav>

      {/* Mobile bottom minimal progress strip (zero top bar, safe-area aware, jitter-free tabular-nums) */}
      <div
        aria-hidden="true"
        className="fixed bottom-0 inset-x-0 z-[50] flex md:hidden items-center justify-between gap-3 border-t-2 border-[#4d4282] bg-[#0a0914]/96 px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
      >
        <span className="shrink-0 whitespace-nowrap font-pixel text-[10px] uppercase tracking-wider text-[#ffb000]">
          {activeMonth
            ? `${activeMonth.monthShort} 2026`
            : activeId === "wrapped-finale"
              ? "2026 CLEAR"
              : "2026 WRAPPED"}
        </span>
        <div className="h-2 flex-1 border border-[#4d4282] bg-[#151226] p-0.5 overflow-hidden">
          <div
            ref={mobileProgressRef}
            className="h-full w-full origin-left bg-[#ffb000]"
            style={{ transform: "scaleX(0.04)" }}
          />
        </div>
        <span
          ref={mobilePctRef}
          className="shrink-0 min-w-[3.5ch] text-right font-pixel text-[10px] tabular-nums text-[#b8aed0]"
        >
          0%
        </span>
      </div>

      {/* =====================================================================
          STAGE 0: FULL-BLEED 8-BIT ARCADE INTRO
          ===================================================================== */}
      <section
        ref={introSectionRef}
        id="wrapped-intro"
        tabIndex={-1}
        aria-labelledby="wrapped-intro-heading"
        data-phase={stagePhases["wrapped-intro"] ?? "active"}
        onClick={requestGyroPermission}
        className="wrapped-stage relative z-[2] flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-4 md:px-24 py-16 text-center focus:outline-none"
      >
        <ArcadePixelField variant="wrapped" className="absolute inset-0 h-full w-full opacity-95" />

        <motion.div
          style={
            reduced
              ? { y: 0, scale: 1, opacity: 1 }
              : {
                  y: introParallaxY,
                  scale: introParallaxScale,
                  opacity: introParallaxOpacity,
                }
          }
          className="relative z-10 mx-auto w-full max-w-[56rem]"
        >
          {/* Separate child wrapper for coarse-pointer gyro offset so transforms never fight Motion */}
          <div ref={introGyroRef} className="flex w-full flex-col items-center gap-6">
            {/* Wordmark flanked by idle animated 8-bit sprites with depth parallax & breakpoint-safe clamping */}
            <motion.div
              style={reduced ? { y: 0 } : { y: introWordmarkY }}
              className="relative w-full min-w-0"
            >
              <div className="arcade-hero-rise flex w-full min-w-0 items-center justify-center gap-3 sm:gap-4">
                <span className="hidden sm:inline-flex shrink-0">
                  <ArcadeSprite kind="spark" size={26} interactive />
                </span>
                <InteractivePixelWordmark
                  text="2026 WRAPPED"
                  className="w-[min(300px,100%)] sm:w-[min(460px,100%)] md:w-[min(480px,100%)] lg:w-[680px] max-w-full"
                />
                <span className="hidden sm:inline-flex shrink-0">
                  <ArcadeSprite kind="rocket" size={26} interactive />
                </span>
              </div>
            </motion.div>

            <h1
              id="wrapped-intro-heading"
              className="arcade-hero-rise font-pixel text-xl sm:text-3xl font-bold tracking-tight text-[#f5efe6]"
              style={{ animationDelay: "90ms" }}
            >
              Michael C. Hurley — Jan to Dec 2026
            </h1>

            <p
              className="arcade-hero-rise max-w-[42rem] text-xs sm:text-base leading-relaxed text-[#dfd8ee]"
              style={{ animationDelay: "160ms" }}
            >
              Twelve months out of my house on Music Drive in Canton, NC — China, Lilu, Easton, Eli,
              Blue Ridge waterfalls, Friday nights at Pisgah, our Venice Beach anniversary, four
              Linux &amp; Mac boxes humming, and {formatNumber(WRAPPED_2026.headline.humanCommits)}{" "}
              commits stitched into one 8-bit timeline.
            </p>

            {/* Interactive 4-Stat Power-Up Tiles (instant 0ms hover/tap physics, CSS entrance stagger) */}
            <motion.div
              style={reduced ? { y: 0 } : { y: introTilesY }}
              className="grid w-full max-w-[48rem] grid-cols-2 sm:grid-cols-4 gap-3 pt-2"
            >
              {(
                [
                  {
                    v: WRAPPED_2026.headline.familyMilestonesCount,
                    suffix: "",
                    k: "Family Milestones",
                    c: "#ffb000",
                    targetId: "month-01",
                    sprite: "heart",
                  },
                  {
                    v: WRAPPED_2026.headline.peoplePhotosCount,
                    suffix: "",
                    k: "Family Photos",
                    c: "#ff2e88",
                    targetId: "month-05",
                    sprite: "spark",
                  },
                  {
                    v: WRAPPED_2026.headline.humanCommits,
                    suffix: "",
                    k: "Local Commits",
                    c: "#00e5ff",
                    targetId: "month-10",
                    sprite: "bolt",
                  },
                  {
                    v: WRAPPED_2026.headline.longestStreakDays,
                    suffix: "d",
                    k: "Longest Streak",
                    c: "#38f285",
                    targetId: "month-11",
                    sprite: "flame",
                  },
                ] as const
              ).map((item, idx) => (
                <div
                  key={item.k}
                  className="arcade-hero-rise"
                  style={{ animationDelay: `${210 + idx * 55}ms` }}
                >
                  <motion.button
                    type="button"
                    onClick={() => jumpToStage(item.targetId)}
                    whileHover={finePointer && !reduced ? { y: -6, scale: 1.04 } : undefined}
                    whileTap={reduced ? undefined : { scale: 0.94, y: 2 }}
                    transition={TACTILE_SPRING}
                    className="group relative h-full w-full overflow-hidden border-2 border-[#62569e] bg-[#120f24]/92 p-3 text-center shadow-[4px_4px_0_#241d47] transition-colors hover:border-[#ffb000] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb000]"
                  >
                    <span className="mb-1 flex justify-center">
                      <ArcadeSprite kind={item.sprite} size={16} accent={item.c} />
                    </span>
                    <div className="font-arcade text-base sm:text-lg" style={{ color: item.c }}>
                      <ArcadeCounter
                        target={item.v}
                        active={hasMeasured}
                        suffix={item.suffix}
                        skipIfLateMs={900}
                      />
                    </div>
                    <div className="mt-1 font-pixel text-[10px] uppercase tracking-wider text-[#cfc7df]">
                      {item.k}
                    </div>
                  </motion.button>
                </div>
              ))}
            </motion.div>

            <div
              className="arcade-hero-rise relative flex flex-wrap items-center justify-center gap-4 pt-4"
              style={{ animationDelay: "360ms" }}
            >
              <ArcadeMagnetic>
                <button
                  type="button"
                  onClick={() => jumpToStage("month-01")}
                  className="relative arcade-btn border-[#ffb000] bg-[#ffb000] px-6 py-3 text-xs sm:text-sm font-bold text-[#0a0914] hover:text-[#0a0914]"
                >
                  <span
                    aria-hidden="true"
                    className="arcade-pulse-ring pointer-events-none absolute -inset-1.5 border-2 border-[#ffb000] motion-reduce:hidden"
                  />
                  <span>PRESS START</span>
                  <span aria-hidden="true" className="arcade-caret-bounce inline-block">
                    ↓
                  </span>
                </button>
              </ArcadeMagnetic>
            </div>

            <p className="font-pixel text-[10px] uppercase tracking-widest text-[#8f84b3]">
              <span className="md:hidden">Tap sky for pixel sparks</span>
              <span className="hidden md:inline">
                Click sky for pixel sparks · Press J / K to step months
              </span>
            </p>
          </div>
        </motion.div>
      </section>

      {/* Scroll-velocity kinetic arcade ticker bridging Intro to JAN 2026 */}
      <ArcadeScrollMarquee
        items={MARQUEE_ITEMS_TOP}
        direction="left"
        scrollContainerRef={containerRef}
      />

      {/* =====================================================================
          CHRONOLOGICAL JAN -> DEC 2026 TIMELINE
          ===================================================================== */}
      <div
        ref={timelineWrapRef}
        className="relative z-[2] mx-auto w-full max-w-[64rem] px-4 sm:px-6 md:pr-24 py-12"
      >
        {/* Multi-depth GPU scroll-parallax pixel star & glyph field */}
        <TimelineParallaxBackdrop scrollContainerRef={containerRef} />

        {/* Continuous vertical timeline spine + glowing scroll fill + animated 8-bit starship playhead */}
        <div
          ref={spineTrackRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-[2.125rem] sm:left-[2.75rem] w-1 bg-[#2b244f]"
        >
          <div
            ref={spineFillRef}
            className="w-full origin-top bg-gradient-to-b from-[#00e5ff] via-[#ffb000] to-[#ff2e88]"
            style={{
              height: "100%",
              transform: "scaleY(0.02)",
            }}
          />
          <div
            ref={spineCometRef}
            className="absolute top-0 left-1/2 -mt-3 motion-reduce:hidden"
            style={{ transform: "translate3d(-50%, 16px, 0)" }}
          >
            <SpineShipRunner />
          </div>
        </div>

        <div className="flex flex-col gap-16 sm:gap-24">
          {RESOLVED_TIMELINE.map(({ month, milestones, photos, actDivider }) => {
            const phase = stagePhases[month.id] ?? "active";
            const isCurrentFocus = activeId === month.id;

            return (
              <div key={month.id} className="flex flex-col gap-10 sm:gap-14">
                {actDivider && (
                  <div className="pl-12 sm:pl-16">
                    <ArcadeActDivider
                      stageLabel={actDivider.stageLabel}
                      title={actDivider.title}
                      accent={actDivider.accent}
                      sprite={actDivider.sprite}
                      clearTag={actDivider.clearTag}
                      scrollContainerRef={containerRef}
                    />
                  </div>
                )}

                <MonthStage
                  month={month}
                  phase={phase}
                  hasMeasured={hasMeasured}
                  isCurrentFocus={isCurrentFocus}
                  monthMilestones={milestones}
                  monthPhotos={photos}
                  scrollContainerRef={containerRef}
                  onOpenPhoto={openLightbox}
                  onJumpToStage={jumpToStage}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Opposing-direction scroll-velocity ticker bridging DEC 2026 to Shipped Builds */}
      <ArcadeScrollMarquee
        items={MARQUEE_ITEMS_BOTTOM}
        direction="right"
        scrollContainerRef={containerRef}
      />

      {/* =====================================================================
          INTERACTIVE SHIPPED BUILDS & PERSONALITY CARTRIDGE DECK
          ===================================================================== */}
      <section
        ref={buildsSectionRef}
        id="wrapped-builds"
        tabIndex={-1}
        aria-labelledby="wrapped-builds-heading"
        data-phase={stagePhases["wrapped-builds"] ?? "active"}
        className="wrapped-stage relative z-[2] mx-auto w-full max-w-[64rem] px-4 sm:px-6 md:pr-24 py-12 focus:outline-none"
      >
        <div className="mb-8">
          <ArcadeActDivider
            stageLabel="BONUS STAGE"
            title="ARCADE CARTRIDGE DECK"
            accent="#00e5ff"
            sprite="cartridge"
            scrollContainerRef={containerRef}
          />
        </div>

        <div className="border-2 border-[#62569e] bg-[#131024] p-4 sm:p-8 shadow-[6px_6px_0_#241d47] space-y-6">
          <div className="wrapped-stagger space-y-2" style={{ "--stagger-i": 0 } as CSSProperties}>
            <KineticArcadeHeadline
              id="wrapped-builds-heading"
              as="h2"
              text={`${WRAPPED_2026.personality.archetype} — ${WRAPPED_2026.projects.length} Things I Shipped in 2026`}
              active={buildsActive}
              accent="#ffb000"
              showCursor={activeId === "wrapped-builds"}
              className="font-pixel text-base sm:text-2xl font-bold text-[#ffb000]"
            />
            <p className="text-xs sm:text-sm leading-relaxed text-[#d9d1e8]">
              {WRAPPED_2026.personality.description}
            </p>
          </div>

          {/* Interactive Cartridge Deck Filter & Sort Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter shipped builds by language"
            >
              {(
                [
                  { id: "all", label: `All (${WRAPPED_2026.projects.length})` },
                  { id: "Rust", label: "Rust" },
                  { id: "TypeScript", label: "TypeScript" },
                  { id: "other", label: "C++ / Qt" },
                ] as const
              ).map((tab) => {
                const isActive = buildFilter === tab.id;
                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setBuildFilter(tab.id)}
                    whileHover={finePointer && !reduced ? { y: -2 } : undefined}
                    whileTap={reduced ? undefined : { scale: 0.95 }}
                    transition={TACTILE_SPRING}
                    className={`relative min-h-[34px] border-2 px-3 py-1 font-pixel text-[10px] uppercase tracking-wider transition-colors ${
                      isActive
                        ? "border-[#ffb000] text-[#0a0914]"
                        : "border-[#4d4282] bg-[#0c0a17] text-[#cfc7df] hover:border-[#00e5ff]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="wrapped-build-filter"
                        transition={reduced ? { duration: 0 } : TACTILE_SPRING}
                        className="absolute inset-0 bg-[#ffb000]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </motion.button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Sort shipped builds"
              className="inline-flex border-2 border-[#4d4282] bg-[#0a0914] p-0.5"
            >
              {(
                [
                  { id: "order", label: "Default" },
                  { id: "commits", label: "Top Commits" },
                ] as const
              ).map((opt) => {
                const isActive = buildSort === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setBuildSort(opt.id)}
                    className={`relative min-h-[32px] px-2.5 py-1 font-pixel text-[10px] uppercase tracking-wider transition-colors ${
                      isActive ? "text-[#0a0914]" : "text-[#b8aed0] hover:text-[#f5efe6]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="wrapped-build-sort"
                        transition={reduced ? { duration: 0 } : TACTILE_SPRING}
                        className="absolute inset-0 bg-[#00e5ff]"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AnimatePresence initial={false} mode="popLayout">
              {visibleProjects.map((proj, idx) => {
                const barPct = Math.max(8, Math.round((proj.commits / maxProjectCommits) * 100));
                return (
                  <motion.div
                    key={proj.id}
                    layout="position"
                    initial={reduced ? false : { opacity: 0, scale: 0.94, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, scale: 0.94 }}
                    transition={reduced ? { duration: 0 } : ARCADE_SPRING}
                    className="h-full"
                  >
                    <ArcadeTiltCard
                      maxTilt={4}
                      spotlightColor="rgba(0, 229, 255, 0.22)"
                      showCorners
                      cornerColor="#00e5ff"
                      className="h-full border-2 border-[#4d4282] bg-[#0c0a17] p-4 flex flex-col justify-between gap-2.5 hover:border-[#00e5ff]"
                    >
                      {/* Cartridge ridge grip bar */}
                      <div
                        aria-hidden="true"
                        className="flex items-center justify-between gap-2 border-b border-[#251f45] pb-1.5"
                      >
                        <span className="flex items-center gap-1">
                          <span className="h-1 w-4 bg-[#342c57]" />
                          <span className="h-1 w-4 bg-[#342c57]" />
                          <span className="h-1 w-4 bg-[#342c57]" />
                        </span>
                        <span className="h-1.5 w-1.5 bg-[#38f285] motion-safe:animate-pulse" />
                      </div>

                      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                        <h3 className="min-w-0 break-words font-pixel text-sm font-bold text-[#f5efe6]">
                          {proj.url ? (
                            <a
                              href={proj.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#f5efe6] hover:text-[#ffb000]"
                            >
                              {proj.name} ↗
                            </a>
                          ) : (
                            proj.name
                          )}
                        </h3>
                        <span className="font-pixel text-[10px] text-[#00e5ff] shrink-0">
                          {formatNumber(proj.commits)} commits
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#cfc7df]">{proj.note}</p>
                      <div className="space-y-1.5 pt-1">
                        <ArcadeMeterBar
                          pct={barPct}
                          active={buildsActive}
                          gradientClass="bg-gradient-to-r from-[#00e5ff] to-[#ffb000]"
                          shimmer={idx < 4}
                          delay={idx * 0.03}
                          className="h-1.5 w-full"
                        />
                        <div className="flex items-center justify-between text-[10px] text-[#b8aed0] pt-1 border-t border-[#2d2652]">
                          <span>{proj.lang}</span>
                          <span>{proj.releases ?? proj.dates}</span>
                        </div>
                      </div>
                    </ArcadeTiltCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* =====================================================================
          FINALE: 8-BIT ARCADE HIGH-SCORE CARTRIDGE + PIXEL CONFETTI + HANDOFF
          ===================================================================== */}
      <section
        ref={finaleSectionRef}
        id="wrapped-finale"
        tabIndex={-1}
        aria-labelledby="wrapped-finale-heading"
        data-phase={stagePhases["wrapped-finale"] ?? "active"}
        className="wrapped-stage relative z-[2] mx-auto flex min-h-[80dvh] w-full max-w-[56rem] flex-col items-center justify-center px-4 md:px-24 py-16 pb-24 text-center focus:outline-none"
      >
        <div className="mb-8 w-full text-left">
          <ArcadeActDivider
            stageLabel="FINAL STAGE"
            title="HIGH SCORE SUMMARY"
            accent="#38f285"
            sprite="spark"
            scrollContainerRef={containerRef}
          />
        </div>

        <ArcadeConfettiBurst triggerKey={confettiKey} />

        <ArcadeTiltCard
          maxTilt={4}
          spotlightColor="rgba(56, 242, 133, 0.22)"
          showCorners
          cornerColor="#38f285"
          className="w-full border-4 border-[#ffb000] bg-[#131024] p-5 sm:p-10 shadow-[10px_10px_0_#241d47] space-y-6"
        >
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-3">
              <ArcadeSprite kind="spark" size={20} />
              <ArcadeSprite kind="trophy" size={32} interactive />
              <ArcadeSprite kind="spark" size={20} />
            </div>

            <motion.button
              type="button"
              onClick={() => setConfettiKey((k) => k + 1)}
              whileHover={finePointer && !reduced ? { scale: 1.06, y: -2 } : undefined}
              whileTap={reduced ? undefined : { scale: 0.94, y: 2 }}
              transition={TACTILE_SPRING}
              aria-label="Replay 2026 Stage Clear confetti burst"
              className="font-arcade text-xl sm:text-3xl text-[#38f285] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38f285]"
            >
              2026 STAGE CLEAR
            </motion.button>

            <ArcadeStampBadge active={finaleActive} accent="#38f285" tiltDeg={-1.5}>
              TAP FOR CONFETTI
            </ArcadeStampBadge>
          </div>

          <KineticArcadeHeadline
            id="wrapped-finale-heading"
            as="h2"
            text="Michael C. Hurley · Canton, NC"
            active={finaleActive}
            accent="#ffb000"
            showUnderline={false}
            showCursor={activeId === "wrapped-finale"}
            className="font-pixel text-lg sm:text-3xl font-bold text-[#f5efe6]"
          />

          <p className="mx-auto max-w-[38rem] text-xs sm:text-sm leading-relaxed text-[#dfd8ee]">
            Good year in the code, even better year with China, Lilu, Easton, Eli, family, and
            friends. Thanks for scrolling through 2026 with me.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-left">
            {[
              {
                k: "Local Commits",
                v: WRAPPED_2026.headline.humanCommits,
                c: "#ffb000",
              },
              {
                k: "GitHub Contribs",
                v: WRAPPED_2026.headline.githubContributions,
                c: "#00e5ff",
              },
              { k: "Active Repos", v: WRAPPED_2026.headline.activeRepos, c: "#38f285" },
              {
                k: "Family Milestones",
                v: WRAPPED_2026.headline.familyMilestonesCount,
                c: "#ff2e88",
              },
              {
                k: "Family Photos",
                v: WRAPPED_2026.headline.peoplePhotosCount,
                c: "#ffb000",
              },
              {
                k: "X Impressions",
                v: WRAPPED_2026.social.impressions,
                c: "#a855f7",
              },
            ].map((stat) => (
              <motion.div
                key={stat.k}
                whileHover={finePointer && !reduced ? { y: -4, scale: 1.03 } : undefined}
                transition={TACTILE_SPRING}
                className="border-2 border-[#4d4282] bg-[#0a0914] p-3 transition-colors hover:border-[#ffb000]"
              >
                <div
                  className="font-pixel text-base sm:text-lg font-bold"
                  style={{ color: stat.c }}
                >
                  <ArcadeCounter target={stat.v} active={finaleActive} />
                </div>
                <div className="text-[10px] uppercase tracking-wider text-[#b8aed0]">{stat.k}</div>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <ArcadeMagnetic>
              {mode === "takeover" ? (
                <button
                  type="button"
                  onClick={handleEnterSite}
                  data-testid="wrapped-enter-site-button"
                  className="arcade-btn border-[#ffb000] bg-[#ffb000] px-6 py-3 text-xs sm:text-sm font-bold text-[#0a0914] hover:text-[#0a0914]"
                >
                  Enter michaelchurley.com →
                </button>
              ) : (
                <Link
                  href="/?skipWrapped=1"
                  onClick={handleEnterSite}
                  className="arcade-btn border-[#ffb000] bg-[#ffb000] px-6 py-3 text-xs sm:text-sm font-bold text-[#0a0914] hover:text-[#0a0914]"
                >
                  Enter michaelchurley.com →
                </Link>
              )}
            </ArcadeMagnetic>

            <ArcadeMagnetic>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="arcade-btn border-[#00e5ff] bg-[#0c0a17] px-5 py-3 text-xs text-[#00e5ff] hover:bg-[#00e5ff] hover:text-[#0a0914]"
              >
                <span aria-live="polite">{copied ? "Link Copied!" : "Copy Wrapped Link"}</span>
              </button>
            </ArcadeMagnetic>

            <ArcadeMagnetic>
              <button
                type="button"
                onClick={() => jumpToStage("wrapped-intro")}
                className="arcade-btn border-[#62569e] bg-[#0c0a17] px-5 py-3 text-xs text-[#f5efe6] hover:border-[#ffb000] hover:text-[#ffb000]"
              >
                ↑ Replay from Jan
              </button>
            </ArcadeMagnetic>
          </div>

          <p className="pt-2 text-[11px] leading-relaxed text-[#b8aed0]">
            {WRAPPED_2026.sourcesSummary}
          </p>
        </ArcadeTiltCard>
      </section>

      {/* Portal accessible lightbox to document.body so it is never nested inside takeover's dialog */}
      {typeof document !== "undefined" ? createPortal(lightboxNode, document.body) : null}
    </div>
  );
}

export function Wrapped2026({
  mode,
  onFinishTakeover,
  scrollContainerRef,
}: {
  mode: WrappedMode;
  onFinishTakeover?: () => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <Wrapped2026Inner
        mode={mode}
        onFinishTakeover={onFinishTakeover}
        scrollContainerRef={scrollContainerRef}
      />
    </MotionConfig>
  );
}
