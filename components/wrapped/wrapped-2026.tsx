"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  WRAPPED_2026,
  WRAPPED_STORAGE_KEY,
  type WrappedLabelValue,
  type WrappedMonthDatum,
  type WrappedPhoto,
  type WrappedProjectCategory,
} from "@/lib/wrapped-2026-data";

const NUM_FMT = new Intl.NumberFormat("en-US");
function fmt(n: number): string {
  return NUM_FMT.format(n);
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const BTN_FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white hover:[filter:none]";

const LINK_FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const CHAPTERS = [
  { id: "wrapped-intro", label: "Intro" },
  { id: "wrapped-output", label: "Output" },
  { id: "wrapped-projects", label: "Projects" },
  { id: "wrapped-languages", label: "Languages" },
  { id: "wrapped-rhythm", label: "Rhythm" },
  { id: "wrapped-fleet", label: "AI Fleet" },
  { id: "wrapped-persona", label: "Persona" },
  { id: "wrapped-social", label: "Social" },
  { id: "wrapped-photos", label: "Photos" },
  { id: "wrapped-finale", label: "Share" },
] as const;

const PROJECT_CATEGORIES: readonly ("All" | WrappedProjectCategory)[] = [
  "All",
  "Hemiuno",
  "Games & Browser",
  "Hustle Launch",
  "Sites & Tools",
  "Client Portfolio",
  "Linux & Omarchy",
];

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function AnimatedNumber({
  value,
  suffix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState<number>(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const prefersReduced =
      reducedMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    const el = ref.current;
    if (!el || hasAnimated.current) return;

    let rafId: number | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || hasAnimated.current) return;
        hasAnimated.current = true;
        observer.disconnect();
        const duration = 900;
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.max(0, Math.min(1, (now - start) / duration));
          const eased = 1 - (1 - t) ** 3;
          setDisplay(Math.round(value * eased));
          if (t < 1) {
            rafId = requestAnimationFrame(tick);
          } else {
            rafId = null;
          }
        };
        rafId = requestAnimationFrame(tick);
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [value, reducedMotion]);

  return (
    <span ref={ref} className={className}>
      {fmt(display)}
      {suffix}
    </span>
  );
}

function VerticalBarChart({
  items,
  peakColor,
  barColor,
  ariaLabel,
  compact = false,
}: {
  items: readonly (WrappedMonthDatum | WrappedLabelValue)[];
  peakColor: string;
  barColor: string;
  ariaLabel: string;
  compact?: boolean;
}) {
  const maxVal = Math.max(...items.map((i) => i.count), 1);
  const peakIndex = items.reduce((best, item, idx) => {
    const isPartial = "partial" in item && Boolean(item.partial);
    if (isPartial) return best;
    return item.count > (items[best]?.count ?? -1) ? idx : best;
  }, 0);

  const minWidthClass = compact
    ? "min-w-[580px]"
    : items.length >= 10
      ? "min-w-[380px]"
      : "min-w-0";

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
      className={`overflow-x-auto pb-1 -mx-1 px-1 rounded-xl ${LINK_FOCUS}`}
    >
      <div
        className={`flex items-stretch ${compact ? "gap-1 h-40 sm:h-44" : "gap-1.5 sm:gap-2.5 h-48 sm:h-56"} pt-2 ${minWidthClass}`}
      >
        {items.map((item, idx) => {
          const pct = item.count === 0 ? 3 : Math.max(5, Math.round((item.count / maxVal) * 100));
          const isPeak = idx === peakIndex && item.count > 0;
          const isPartial = "partial" in item && Boolean(item.partial);
          const showValue = !compact || isPeak || idx === 16 || idx % 4 === 0;
          return (
            <div
              key={item.label}
              className="flex-1 min-w-0 flex flex-col items-center h-full group"
              title={`${item.label}: ${fmt(item.count)}`}
            >
              <span className="font-mono text-[9px] sm:text-[10px] text-white/75 mb-1 tabular-nums whitespace-nowrap h-3.5 leading-none">
                {showValue && item.count > 0 ? fmt(item.count) : ""}
              </span>
              <div className="flex-1 w-full flex items-end">
                <div
                  className="w-full rounded-t-md transition-all duration-300 motion-reduce:transition-none"
                  style={{
                    height: `${pct}%`,
                    background: isPartial
                      ? "repeating-linear-gradient(45deg, rgba(251,191,36,0.9), rgba(251,191,36,0.9) 4px, rgba(251,191,36,0.35) 4px, rgba(251,191,36,0.35) 8px)"
                      : isPeak
                        ? peakColor
                        : barColor,
                    boxShadow: isPeak ? "0 0 22px rgba(255,255,255,0.28)" : undefined,
                  }}
                />
              </div>
              <span
                className={`font-mono ${compact ? "text-[9px] sm:text-[10px]" : "text-[10px] sm:text-[11px]"} text-white/80 mt-1.5 whitespace-nowrap`}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export type Wrapped2026Props = {
  mode: "standalone" | "takeover";
  onFinishTakeover?: () => void;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
};

export function Wrapped2026({ mode, onFinishTakeover, scrollContainerRef }: Wrapped2026Props) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [rhythmSource, setRhythmSource] = useState<"local" | "gh">("local");
  const [selectedCategory, setSelectedCategory] = useState<"All" | WrappedProjectCategory>("All");
  const [lightboxPhoto, setLightboxPhoto] = useState<WrappedPhoto | null>(null);
  const [copiedState, setCopiedState] = useState<"idle" | "caption" | "link">("idle");
  const [endReached, setEndReached] = useState(false);
  const [headerOffset, setHeaderOffset] = useState(mode === "standalone" ? 132 : 0);
  const [hudHeight, setHudHeight] = useState(84);

  const hudRef = useRef<HTMLDivElement | null>(null);
  const endSentinelRef = useRef<HTMLDivElement | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const lightboxDialogRef = useRef<HTMLDivElement | null>(null);
  const lightboxCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const lightboxTriggerRef = useRef<HTMLButtonElement | null>(null);
  const lightboxOpenRef = useRef(false);
  const reducedMotion = usePrefersReducedMotion();

  const lightboxOpen = lightboxPhoto !== null;
  lightboxOpenRef.current = lightboxOpen;

  const lightboxIndex = useMemo(
    () => (lightboxPhoto ? WRAPPED_2026.photos.findIndex((p) => p.id === lightboxPhoto.id) : -1),
    [lightboxPhoto],
  );

  // Mark Wrapped completed when visiting standalone /wrapped/2026 so clicking back to "/" doesn't loop into the takeover
  useEffect(() => {
    if (mode !== "standalone") return;
    try {
      window.localStorage.setItem(WRAPPED_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  }, [mode]);

  // Dynamically measure global <Header /> bottom & HUD height in standalone mode so sticky HUD never hides under <Header />
  useEffect(() => {
    const hudEl = hudRef.current;
    const headerEl = mode === "standalone" ? document.querySelector("header") : null;

    const measure = () => {
      if (mode === "standalone") {
        if (headerEl) {
          const rect = headerEl.getBoundingClientRect();
          const offset = Math.max(72, Math.ceil(rect.bottom));
          setHeaderOffset(offset);
        }
      } else {
        setHeaderOffset(0);
      }
      if (hudEl) {
        setHudHeight(Math.ceil(hudEl.getBoundingClientRect().height));
      }
    };

    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ro && headerEl) ro.observe(headerEl);
    if (ro && hudEl) ro.observe(hudEl);
    window.addEventListener("resize", measure, { passive: true });

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [mode]);

  const closeLightbox = useCallback(() => {
    setLightboxPhoto(null);
    window.requestAnimationFrame(() => {
      lightboxTriggerRef.current?.focus();
    });
  }, []);

  const stepLightbox = useCallback((delta: number) => {
    setLightboxPhoto((current) => {
      if (!current || WRAPPED_2026.photos.length === 0) return current;
      const idx = WRAPPED_2026.photos.findIndex((p) => p.id === current.id);
      if (idx < 0) return current;
      const nextIdx = (idx + delta + WRAPPED_2026.photos.length) % WRAPPED_2026.photos.length;
      return WRAPPED_2026.photos[nextIdx] ?? current;
    });
  }, []);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return WRAPPED_2026.projects;
    return WRAPPED_2026.projects.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const maxRepoTotal = useMemo(
    () => Math.max(...WRAPPED_2026.topRepos.map((r) => r.human + r.agent), 1),
    [],
  );

  const maxLangCommits = useMemo(
    () => Math.max(...WRAPPED_2026.languages.map((l) => l.commits), 1),
    [],
  );

  // Track active story card as user scrolls (viewport band works for tall chapters too)
  useEffect(() => {
    const rootEl = mode === "takeover" ? (scrollContainerRef?.current ?? null) : null;
    const sections = CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = CHAPTERS.findIndex((c) => c.id === entry.target.id);
            if (idx >= 0) setActiveChapter(idx);
          }
        }
      },
      { root: rootEl, rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, [mode, scrollContainerRef]);

  // End-of-scroll sentinel for takeover mode -> smoothly returns to the normal home page
  useEffect(() => {
    if (mode !== "takeover" || !onFinishTakeover) return;
    const sentinel = endSentinelRef.current;
    if (!sentinel) return;
    const rootEl = scrollContainerRef?.current ?? null;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible && !lightboxOpenRef.current) {
          setEndReached(true);
          if (finishTimerRef.current === null) {
            finishTimerRef.current = window.setTimeout(() => {
              finishTimerRef.current = null;
              if (!lightboxOpenRef.current) {
                onFinishTakeover();
              }
            }, 1200);
          }
        } else {
          setEndReached(false);
          if (finishTimerRef.current !== null) {
            window.clearTimeout(finishTimerRef.current);
            finishTimerRef.current = null;
          }
        }
      },
      { root: rootEl, threshold: 0.75 },
    );

    observer.observe(sentinel);
    return () => {
      observer.disconnect();
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
        finishTimerRef.current = null;
      }
    };
  }, [mode, onFinishTakeover, scrollContainerRef]);

  // Escape key closes lightbox or skips takeover; ArrowLeft/ArrowRight navigates lightbox
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxPhoto) {
          closeLightbox();
        } else if (mode === "takeover" && onFinishTakeover) {
          onFinishTakeover();
        }
      } else if (lightboxPhoto && e.key === "ArrowLeft") {
        e.preventDefault();
        stepLightbox(-1);
      } else if (lightboxPhoto && e.key === "ArrowRight") {
        e.preventDefault();
        stepLightbox(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxPhoto, mode, onFinishTakeover, closeLightbox, stepLightbox]);

  // Lightbox open lifecycle: focus Close once on open (not on Prev/Next step), inert background, lock scroll, trap Tab
  useEffect(() => {
    if (!lightboxOpen) return;

    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
      setEndReached(false);
    }

    lightboxCloseBtnRef.current?.focus();

    const scroller = scrollContainerRef?.current ?? null;
    const lockOwnPage = mode === "standalone" || !scroller;
    const prevHtmlOverflow = lockOwnPage ? document.documentElement.style.overflow : null;
    const prevBodyOverflow = lockOwnPage ? document.body.style.overflow : null;
    const prevScrollerOverflow = scroller ? scroller.style.overflow : null;

    if (lockOwnPage) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    }
    if (scroller) scroller.style.overflow = "hidden";

    const dialog = lightboxDialogRef.current;
    const inertRecords: Array<{
      el: HTMLElement;
      hadInert: boolean;
      prevAriaHidden: string | null;
    }> = [];
    const inertTargets = lockOwnPage
      ? Array.from(document.body.children).filter(
          (child): child is HTMLElement =>
            child instanceof HTMLElement && child !== dialog && !child.contains(dialog),
        )
      : scroller && scroller !== dialog && !scroller.contains(dialog)
        ? [scroller]
        : [];
    for (const target of inertTargets) {
      inertRecords.push({
        el: target,
        hadInert: target.hasAttribute("inert"),
        prevAriaHidden: target.getAttribute("aria-hidden"),
      });
      target.setAttribute("inert", "");
      target.setAttribute("aria-hidden", "true");
    }

    const onTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const activeDialog = lightboxDialogRef.current;
      if (!activeDialog) return;
      const focusables = Array.from(activeDialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (!activeDialog.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onTab);
    return () => {
      document.removeEventListener("keydown", onTab);
      if (lockOwnPage && prevHtmlOverflow !== null && prevBodyOverflow !== null) {
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      }
      if (scroller && prevScrollerOverflow !== null) {
        scroller.style.overflow = prevScrollerOverflow;
      }
      for (const rec of inertRecords) {
        if (!rec.hadInert) rec.el.removeAttribute("inert");
        if (rec.prevAriaHidden === null) rec.el.removeAttribute("aria-hidden");
        else rec.el.setAttribute("aria-hidden", rec.prevAriaHidden);
      }
    };
  }, [lightboxOpen, mode, scrollContainerRef]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const scrollToChapter = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    },
    [reducedMotion],
  );

  const shareCaption = `Michael C. Hurley 2026 Wrapped — The Fleet Builder: ${fmt(WRAPPED_2026.headline.humanCommits)} local commits (+${fmt(WRAPPED_2026.headline.agentCommits)} AI agent commits), ${fmt(WRAPPED_2026.headline.githubContributions)} GitHub contributions, ${WRAPPED_2026.headline.releasesLabel} releases, ${WRAPPED_2026.headline.blogPosts2026} 2026 blog posts, ${WRAPPED_2026.headline.nightlyReports} nightlies, and ${WRAPPED_2026.social.postsTotal} X posts (${fmt(WRAPPED_2026.social.impressions)} impressions). https://www.michaelchurley.com/wrapped/2026`;

  const copyText = useCallback(async (text: string, which: "caption" | "link") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedState(which);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopiedState("idle");
      }, 2400);
    } catch {
      setCopiedState("idle");
    }
  }, []);

  const months =
    rhythmSource === "local" ? WRAPPED_2026.rhythm.localMonths : WRAPPED_2026.rhythm.ghMonths;
  const weekdays =
    rhythmSource === "local" ? WRAPPED_2026.rhythm.localWeekdays : WRAPPED_2026.rhythm.ghWeekdays;

  const sectionScrollOffset = headerOffset + hudHeight + 12;
  const HeroTitleTag = mode === "standalone" ? "h1" : "h2";

  return (
    <div
      className="relative w-full text-white bg-[#07080d] selection:bg-[#ff4d2e] selection:text-white"
      data-wrapped-experience="2026"
    >
      {/* Sticky Spotify-Wrapped Progress HUD */}
      <div
        ref={hudRef}
        className="sticky z-40 w-full bg-[#07080d]/92 backdrop-blur-md border-b border-white/10"
        style={{ top: `${headerOffset}px` }}
      >
        <div className="max-w-[72rem] mx-auto px-4 sm:px-6 pt-2 pb-2.5 flex flex-col gap-1">
          {/* Segmented story bar (26px+ hit target per WCAG 2.5.8) */}
          <nav aria-label="2026 Wrapped chapters" className="flex items-center gap-1.5 w-full">
            {CHAPTERS.map((chapter, idx) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => scrollToChapter(chapter.id)}
                title={`Jump to ${chapter.label}`}
                aria-label={`Jump to chapter ${idx + 1}: ${chapter.label}`}
                aria-current={idx === activeChapter ? "step" : undefined}
                className={`flex-1 py-2.5 cursor-pointer group ${BTN_FOCUS}`}
              >
                <span className="block h-1.5 w-full rounded-full bg-white/40 overflow-hidden group-hover:bg-white/60 transition-colors motion-reduce:transition-none">
                  <span
                    className="block h-full rounded-full transition-all duration-300 motion-reduce:transition-none"
                    style={{
                      width: idx <= activeChapter ? "100%" : "0%",
                      background:
                        idx === activeChapter
                          ? "linear-gradient(90deg, #ff4d2e, #facc15, #22d3ee)"
                          : "rgba(255,255,255,0.75)",
                    }}
                  />
                </span>
              </button>
            ))}
          </nav>

          {/* Brand & Skip / Exit row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#1ed760] shadow-[0_0_12px_#1ed760] shrink-0" />
              <span className="font-mono text-[11px] sm:text-xs tracking-[0.14em] uppercase text-white/90 truncate">
                Michael C. Hurley · 2026 Wrapped
              </span>
              <span className="hidden md:inline whitespace-nowrap shrink-0 font-mono text-[11px] text-white/60">
                · {CHAPTERS[activeChapter]?.label} ({activeChapter + 1}/{CHAPTERS.length})
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {mode === "takeover" && onFinishTakeover ? (
                <button
                  type="button"
                  onClick={onFinishTakeover}
                  data-testid="wrapped-skip-button"
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-[#07080d] hover:bg-white/90 transition-colors cursor-pointer ${BTN_FOCUS}`}
                >
                  Skip to site →
                </button>
              ) : (
                <Link
                  href="/?skipWrapped=1"
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold no-underline hover:no-underline bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-colors ${LINK_FOCUS}`}
                >
                  ← michaelchurley.com
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          CHAPTER 1: HERO STORY CARD (Electric Coral -> Deep Void)
      ============================================================ */}
      <section
        id="wrapped-intro"
        aria-labelledby="wrapped-intro-heading"
        className="relative min-h-[88dvh] flex items-center py-16 sm:py-24 px-4 sm:px-6 overflow-hidden"
        style={{
          scrollMarginTop: `${sectionScrollOffset}px`,
          background:
            "radial-gradient(circle at 18% 18%, rgba(255,77,46,0.42), transparent 44%), radial-gradient(circle at 86% 22%, rgba(168,85,247,0.38), transparent 45%), radial-gradient(circle at 52% 95%, rgba(30,215,96,0.22), transparent 48%), linear-gradient(165deg, #0b0714 0%, #16091f 52%, #1d0c09 100%)",
        }}
      >
        <div className="max-w-[72rem] mx-auto w-full grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 min-w-0 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 font-mono text-xs tracking-[0.14em] uppercase text-[#fde047]">
              <span>2026 Wrapped</span>
              <span>·</span>
              <span>{WRAPPED_2026.meta.windowLabel}</span>
            </div>

            <HeroTitleTag
              id="wrapped-intro-heading"
              className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-[-0.04em] leading-[0.98]"
            >
              Michael C. Hurley
              <span className="block bg-gradient-to-r from-[#ff7a59] via-[#fde047] to-[#34d399] bg-clip-text text-transparent mt-2">
                2026 Wrapped.
              </span>
            </HeroTitleTag>

            <p className="text-base sm:text-xl text-white/80 max-w-[42rem] leading-relaxed">
              Native Rust creative suites. A Linux DAW and clip launcher. A dual-engine browser. A
              3D boss game. Daily stand-ups, {WRAPPED_2026.headline.blogPosts2026} blog posts in
              2026, {WRAPPED_2026.social.postsTotal} posts on X, and a whole lot of mountain sunsets
              in between.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <span className="px-3 py-1.5 rounded-full bg-black/40 border border-white/15 font-mono text-xs text-white/85">
                <strong className="text-white">{WRAPPED_2026.headline.activeRepos}</strong> active
                local repos
              </span>
              <span className="px-3 py-1.5 rounded-full bg-black/40 border border-white/15 font-mono text-xs text-white/85">
                <strong className="text-white">{WRAPPED_2026.headline.vercelProjects}</strong>{" "}
                Vercel projects
              </span>
              <span className="px-3 py-1.5 rounded-full bg-black/40 border border-white/15 font-mono text-xs text-white/85">
                <strong className="text-white">{WRAPPED_2026.headline.t3Threads}</strong> T3 Code
                threads
              </span>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => scrollToChapter("wrapped-output")}
                className={`px-6 py-3 rounded-full font-bold text-sm bg-[#1ed760] text-[#07110a] hover:bg-[#3be477] transition-colors cursor-pointer ${BTN_FOCUS}`}
              >
                Start scrolling ↓
              </button>
              <span className="font-mono text-xs text-white/60">
                {mode === "takeover"
                  ? "Scroll through all 10 cards to enter michaelchurley.com"
                  : "10 sourced chapters · Jan 1 – Dec 25, 2026"}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-black/45 border border-white/15 backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#ff9973]">
                  Human commits · 4-machine fleet
                </p>
                <div className="text-5xl sm:text-6xl font-black tracking-[-0.04em] leading-none mt-2 bg-gradient-to-br from-white via-[#ffd6a5] to-[#ff6b35] bg-clip-text text-transparent">
                  <AnimatedNumber value={WRAPPED_2026.headline.humanCommits} />
                </div>
                <p className="text-sm text-white/75 mt-2">
                  Deduplicated across <strong className="text-white">m1pro16</strong>,{" "}
                  <strong className="text-white">m1Pro13</strong>,{" "}
                  <strong className="text-white">hpeliteclient</strong> &amp;{" "}
                  <strong className="text-white">intelpro</strong> (+{" "}
                  <strong className="text-[#fde047]">
                    {fmt(WRAPPED_2026.headline.agentCommits)}
                  </strong>{" "}
                  T3 checkpoints on m1pro16)
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4 min-w-0">
                  <div className="text-[1.5rem] sm:text-[1.85rem] leading-none font-black tabular-nums">
                    <AnimatedNumber value={WRAPPED_2026.headline.githubContributions} />
                  </div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-white/65 mt-1.5">
                    GitHub Contribs
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4 min-w-0">
                  <div className="text-[1.5rem] sm:text-[1.85rem] leading-none font-black tabular-nums text-[#34d399]">
                    {WRAPPED_2026.headline.releasesLabel}
                  </div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-white/65 mt-1.5">
                    2026 Releases
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4 min-w-0">
                  <div className="text-[1.5rem] sm:text-[1.85rem] leading-none font-black tabular-nums text-[#38bdf8]">
                    <AnimatedNumber value={WRAPPED_2026.headline.blogPosts2026} />
                  </div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-white/65 mt-1.5">
                    2026 Blog Posts
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4 min-w-0">
                  <div className="text-[1.5rem] sm:text-[1.85rem] leading-none font-black tabular-nums text-[#f472b6]">
                    <AnimatedNumber value={WRAPPED_2026.social.postsTotal} />
                  </div>
                  <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-white/65 mt-1.5 break-words">
                    X Posts
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          CHAPTER 2: THE SHIPPING ENGINE (Acid Lime / Emerald Night)
      ============================================================ */}
      <section
        id="wrapped-output"
        aria-labelledby="wrapped-output-heading"
        className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-white/10"
        style={{
          scrollMarginTop: `${sectionScrollOffset}px`,
          background:
            "radial-gradient(circle at 82% 20%, rgba(30,215,96,0.3), transparent 44%), radial-gradient(circle at 12% 88%, rgba(250,204,21,0.22), transparent 42%), linear-gradient(180deg, #051610 0%, #071e16 100%)",
        }}
      >
        <div className="max-w-[72rem] mx-auto space-y-10">
          <div className="max-w-[48rem] space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#4ade80]">
              Chapter 02 · The Output Engine
            </p>
            <h2
              id="wrapped-output-heading"
              className="text-3xl sm:text-5xl font-black tracking-[-0.03em] leading-[1.03]"
            >
              74 straight days without missing a push.
            </h2>
            <p className="text-base sm:text-lg text-white/75">
              Every number below comes straight from SHA-deduplicated git history across all four
              workstations (m1pro16, m1Pro13, hpeliteclient, and intelpro) and the GitHub GraphQL
              contribution calendar.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-3xl bg-black/40 border border-[#4ade80]/30 p-6 flex flex-col justify-between gap-4">
              <div className="text-[2.25rem] sm:text-[2.75rem] leading-none font-black text-[#4ade80] tabular-nums">
                <AnimatedNumber value={WRAPPED_2026.headline.longestStreakDays} suffix="d" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Longest Local Streak</h3>
                <p className="text-sm text-white/70 mt-1">
                  Unbroken daily commits ending {WRAPPED_2026.headline.longestStreakEnded}.
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-black/40 border border-[#fde047]/30 p-6 flex flex-col justify-between gap-4">
              <div className="text-[2.25rem] sm:text-[2.75rem] leading-none font-black text-[#fde047] tabular-nums">
                <AnimatedNumber value={WRAPPED_2026.headline.busiestDayLocal} />
              </div>
              <div>
                <h3 className="text-lg font-bold">Single Busiest Day</h3>
                <p className="text-sm text-white/70 mt-1">
                  {WRAPPED_2026.headline.busiestDayLabel}:{" "}
                  {fmt(WRAPPED_2026.headline.busiestDayLocal)} branch/tag commits &amp;{" "}
                  {WRAPPED_2026.headline.busiestDayGithub} GitHub contributions.
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-black/40 border border-[#38bdf8]/30 p-6 flex flex-col justify-between gap-4">
              <div className="text-[2.25rem] sm:text-[2.75rem] leading-none font-black text-[#38bdf8] tabular-nums">
                <AnimatedNumber value={WRAPPED_2026.headline.activeDaysGithub} />
              </div>
              <div>
                <h3 className="text-lg font-bold">Active GitHub Days</h3>
                <p className="text-sm text-white/70 mt-1">
                  {WRAPPED_2026.headline.activeDaysLocal} active local days across all 4 machines.
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-black/40 border border-[#fb923c]/30 p-6 flex flex-col justify-between gap-4">
              <div className="text-[2.25rem] sm:text-[2.75rem] leading-none font-black text-[#fb923c] tabular-nums">
                <AnimatedNumber value={WRAPPED_2026.headline.githubPrs} />
              </div>
              <div>
                <h3 className="text-lg font-bold">Pull Requests Shipped</h3>
                <p className="text-sm text-white/70 mt-1">
                  Plus {fmt(WRAPPED_2026.headline.githubIssues)} issues and{" "}
                  {WRAPPED_2026.headline.githubReposCreated} new repositories created.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-black/35 border border-white/10 p-6 sm:p-8 space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#4ade80]">
              4-Machine Fleet Breakdown (SHA-Deduplicated Union: {WRAPPED_2026.headline.activeRepos}{" "}
              Repos)
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WRAPPED_2026.machines.map((m) => (
                <div
                  key={m.name}
                  className="rounded-2xl bg-white/5 border border-white/10 p-4 min-w-0 space-y-1.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 min-w-0">
                    <span className="font-mono font-bold text-sm text-white break-words">
                      {m.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#4ade80] shrink-0">{m.os}</span>
                  </div>
                  <div className="text-[1.6rem] sm:text-[1.85rem] leading-none font-black tabular-nums">
                    {fmt(m.totalCommits)}
                  </div>
                  <p className="font-mono text-[11px] text-white/65">
                    {m.activeRepos} active repos · +{fmt(m.uniqueAdded)} unique
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-black/35 border border-white/10 p-6 sm:p-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#4ade80] mb-4">
              45+ Tagged GitHub Releases in 2026
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WRAPPED_2026.releasesBreakdown.map((rel) => (
                <div
                  key={rel.name}
                  className="rounded-2xl bg-white/5 border border-white/10 p-4 min-w-0 space-y-1.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 min-w-0">
                    <span className="font-bold text-[1rem] leading-snug min-w-0 [overflow-wrap:anywhere]">
                      {rel.name}
                    </span>
                    <span className="font-mono text-[1.35rem] leading-none font-black text-[#fde047] shrink-0">
                      {rel.count}
                    </span>
                  </div>
                  <p className="text-xs text-white/70 leading-relaxed">{rel.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          CHAPTER 3: TOP PROJECTS & ATLAS (Ultraviolet / Neon Magenta)
      ============================================================ */}
      <section
        id="wrapped-projects"
        aria-labelledby="wrapped-projects-heading"
        className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-white/10"
        style={{
          scrollMarginTop: `${sectionScrollOffset}px`,
          background:
            "radial-gradient(circle at 15% 15%, rgba(168,85,247,0.36), transparent 42%), radial-gradient(circle at 88% 82%, rgba(236,72,153,0.28), transparent 44%), linear-gradient(180deg, #120826 0%, #1b0c2e 100%)",
        }}
      >
        <div className="max-w-[72rem] mx-auto space-y-10">
          <div className="max-w-[48rem] space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#e879f9]">
              Chapter 03 · Top Projects
            </p>
            <h2
              id="wrapped-projects-heading"
              className="text-3xl sm:text-5xl font-black tracking-[-0.03em] leading-[1.03]"
            >
              Omadesign and Omatainer led the board.
            </h2>
            <p className="text-base sm:text-lg text-white/75">
              Top 12 local repositories split between Michael-authored commits and AI agent commits
              (Cursor Agent / T3 Code) inside owned repos.
            </p>
          </div>

          {/* Stacked Repo Chart */}
          <div className="rounded-3xl bg-black/40 border border-white/15 p-5 sm:p-7 space-y-3">
            {WRAPPED_2026.topRepos.map((repo) => {
              const humanPct = (repo.human / maxRepoTotal) * 100;
              const agentPct = (repo.agent / maxRepoTotal) * 100;
              return (
                <div key={repo.name} className="grid grid-cols-12 items-center gap-2 sm:gap-4">
                  <div className="col-span-5 sm:col-span-3 font-mono text-xs sm:text-sm text-white truncate">
                    {repo.name}
                  </div>
                  <div className="col-span-4 sm:col-span-7 h-6 rounded-lg bg-white/5 overflow-hidden flex">
                    <div
                      className="h-full bg-gradient-to-r from-[#ff5c38] to-[#fb923c]"
                      style={{ width: `${humanPct.toFixed(2)}%` }}
                      title={`Michael: ${repo.human}`}
                    />
                    <div
                      className="h-full bg-gradient-to-r from-[#a855f7] to-[#38bdf8]"
                      style={{ width: `${agentPct.toFixed(2)}%` }}
                      title={`AI Agents: ${repo.agent}`}
                    />
                  </div>
                  <div className="col-span-3 sm:col-span-2 text-right font-mono text-xs tabular-nums text-white/80">
                    <strong className="text-white">{fmt(repo.human)}</strong>
                    {repo.agent > 0 ? ` +${fmt(repo.agent)}` : ""}
                  </div>
                </div>
              );
            })}
            <div className="flex flex-wrap gap-5 pt-3 border-t border-white/10 font-mono text-xs text-white/70">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-[#ff5c38]" /> Michael C. Hurley commits
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-[#a855f7]" /> AI agent commits in owned repos
              </span>
            </div>
          </div>

          {/* Filterable 2026 Project Atlas */}
          <div className="space-y-4">
            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-2"
            >
              {PROJECT_CATEGORIES.map((cat) => {
                const count =
                  cat === "All"
                    ? WRAPPED_2026.projects.length
                    : WRAPPED_2026.projects.filter((p) => p.category === cat).length;
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full font-mono text-xs transition-colors cursor-pointer ${BTN_FOCUS} ${
                      active
                        ? "bg-white text-[#120826] font-bold"
                        : "bg-white/10 text-white/80 hover:bg-white/20"
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl bg-black/40 border border-white/12 p-5 min-w-0 flex flex-col justify-between gap-4 hover:border-white/30 transition-colors"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                      <h3 className="text-[1.05rem] sm:text-[1.15rem] font-extrabold leading-snug min-w-0 [overflow-wrap:anywhere]">
                        {project.name}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] uppercase tracking-wider bg-white/10 text-[#f0abfc] shrink-0">
                        {project.status}
                      </span>
                    </div>
                    <p className="text-sm text-white/75 leading-relaxed">{project.note}</p>
                  </div>

                  <div className="space-y-2.5 min-w-0">
                    <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-white/85">
                      <span className="px-2 py-0.5 rounded bg-white/10">
                        {fmt(project.commits)} commits
                        {project.agentCommits > 0 ? ` +${fmt(project.agentCommits)} ag` : ""}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/10">{project.lang}</span>
                      {project.releases && (
                        <span className="px-2 py-0.5 rounded bg-[#fde047]/20 text-[#fde047]">
                          {project.releases}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 font-mono text-[11px] text-white/60 min-w-0">
                      <span className="shrink-0">{project.dates}</span>
                      {project.url ? (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`text-[#7dd3fc] hover:underline truncate min-w-0 ${LINK_FOCUS}`}
                        >
                          {project.url.replace(/^https?:\/\/(www\.)?/, "")} ↗
                        </a>
                      ) : (
                        <span className="shrink-0">local / private</span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          CHAPTER 4: TOP LANGUAGES (Cyber Cyan / Deep Indigo)
      ============================================================ */}
      <section
        id="wrapped-languages"
        aria-labelledby="wrapped-languages-heading"
        className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-white/10"
        style={{
          scrollMarginTop: `${sectionScrollOffset}px`,
          background:
            "radial-gradient(circle at 80% 18%, rgba(56,189,248,0.32), transparent 44%), radial-gradient(circle at 18% 85%, rgba(99,102,241,0.3), transparent 45%), linear-gradient(180deg, #061428 0%, #091d38 100%)",
        }}
      >
        <div className="max-w-[72rem] mx-auto space-y-10">
          <div className="max-w-[48rem] space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#38bdf8]">
              Chapter 04 · Top Languages
            </p>
            <h2
              id="wrapped-languages-heading"
              className="text-3xl sm:text-5xl font-black tracking-[-0.03em] leading-[1.03]"
            >
              TypeScript ran 127 repos. Rust drove 3,044 commits in 6.
            </h2>
            <p className="text-base sm:text-lg text-white/75">
              Across all four machines, TypeScript carried 127 web and SaaS repositories while just
              six native Rust desktop apps generated over 40% of total commit volume.
            </p>
          </div>

          <div className="space-y-4">
            {WRAPPED_2026.languages.map((lang, idx) => {
              const widthPct = Math.max(8, Math.round((lang.commits / maxLangCommits) * 100));
              return (
                <div
                  key={lang.name}
                  className="rounded-3xl bg-black/40 border border-white/12 p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-sm text-white/50">0{idx + 1}</span>
                      <h3 className="text-2xl sm:text-3xl font-black">{lang.name}</h3>
                    </div>
                    <div className="font-mono text-sm text-white/85 tabular-nums">
                      <strong className="text-xl text-white">{fmt(lang.commits)}</strong> commits ·{" "}
                      {lang.repos} {lang.repos === 1 ? "repo" : "repos"}
                    </div>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${widthPct}%`, backgroundColor: lang.accent }}
                    />
                  </div>
                  <p className="text-sm text-white/70">{lang.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          CHAPTER 5: CODING RHYTHM (Solar Amber / Burnt Orange)
      ============================================================ */}
      <section
        id="wrapped-rhythm"
        aria-labelledby="wrapped-rhythm-heading"
        className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-white/10"
        style={{
          scrollMarginTop: `${sectionScrollOffset}px`,
          background:
            "radial-gradient(circle at 20% 20%, rgba(251,146,60,0.34), transparent 44%), radial-gradient(circle at 86% 80%, rgba(234,179,8,0.24), transparent 44%), linear-gradient(180deg, #1f0e06 0%, #2a1208 100%)",
        }}
      >
        <div className="max-w-[72rem] mx-auto space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[42rem] space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#fde047]">
                Chapter 05 · Your Rhythm
              </p>
              <h2
                id="wrapped-rhythm-heading"
                className="text-3xl sm:text-5xl font-black tracking-[-0.03em] leading-[1.03]"
              >
                Peak hour: {WRAPPED_2026.rhythm.peakHourLabel}. Peak day:{" "}
                {WRAPPED_2026.rhythm.peakWeekdayLabel}.
              </h2>
              <p className="text-base text-white/75">
                September and October drove 3,442 deduplicated local commits across all four
                machines (45.8% of the year). Dec* runs through Dec 25.
              </p>
            </div>

            <div
              role="group"
              aria-label="Rhythm data source"
              className="inline-flex flex-wrap items-center gap-1 rounded-full bg-black/50 border border-white/15 p-1"
            >
              <button
                type="button"
                aria-pressed={rhythmSource === "local"}
                onClick={() => setRhythmSource("local")}
                className={`px-3 sm:px-4 py-1.5 rounded-full font-mono text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${BTN_FOCUS} ${
                  rhythmSource === "local"
                    ? "bg-[#ff5c38] text-[#07080d]"
                    : "text-white/75 hover:text-white"
                }`}
              >
                4-Machine ({fmt(WRAPPED_2026.headline.humanCommits)})
              </button>
              <button
                type="button"
                aria-pressed={rhythmSource === "gh"}
                onClick={() => setRhythmSource("gh")}
                className={`px-3 sm:px-4 py-1.5 rounded-full font-mono text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${BTN_FOCUS} ${
                  rhythmSource === "gh"
                    ? "bg-[#ff5c38] text-[#07080d]"
                    : "text-white/75 hover:text-white"
                }`}
              >
                GitHub ({fmt(WRAPPED_2026.headline.githubContributions)})
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 min-w-0 rounded-3xl bg-black/45 border border-white/12 p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-white/90">
                  By Month (2026)
                </h3>
                <span className="font-mono text-xs text-[#fde047]">
                  {rhythmSource === "local" ? "Peak: Oct (2,355)" : "Peak: Feb (2,579)"}
                </span>
              </div>
              <VerticalBarChart
                items={months}
                ariaLabel={`Commits by month in 2026 (${rhythmSource === "local" ? "4-machine local" : "GitHub"})`}
                peakColor="linear-gradient(180deg, #fde047, #ff5c38)"
                barColor="linear-gradient(180deg, #fb923c, rgba(251,146,60,0.3))"
              />
            </div>

            <div className="lg:col-span-5 min-w-0 rounded-3xl bg-black/45 border border-white/12 p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-white/90">
                  By Weekday
                </h3>
                <span className="font-mono text-xs text-[#fde047]">
                  {rhythmSource === "local" ? "Peak: Thu (2,138)" : "Peak: Thu (2,251)"}
                </span>
              </div>
              <VerticalBarChart
                items={weekdays}
                ariaLabel={`Commits by weekday (${rhythmSource === "local" ? "4-machine local" : "GitHub"})`}
                peakColor="linear-gradient(180deg, #fde047, #ff5c38)"
                barColor="linear-gradient(180deg, #38bdf8, rgba(56,189,248,0.28))"
              />
            </div>

            <div className="lg:col-span-12 min-w-0 rounded-3xl bg-black/45 border border-white/12 p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-white/90">
                  By Hour of Day (America/New_York · Local Commits)
                </h3>
                <span className="font-mono text-xs text-[#fde047]">
                  Peak: {WRAPPED_2026.rhythm.peakHourLabel} ({WRAPPED_2026.rhythm.peakHourCount}) ·
                  Runner-up: {WRAPPED_2026.rhythm.runnerUpHourLabel} (
                  {WRAPPED_2026.rhythm.runnerUpHourCount})
                </span>
              </div>
              <VerticalBarChart
                items={WRAPPED_2026.rhythm.localHours}
                ariaLabel="Local commits by hour of day in Eastern Time"
                peakColor="linear-gradient(180deg, #fde047, #ff5c38)"
                barColor="linear-gradient(180deg, #f97316, rgba(249,115,22,0.28))"
                compact
              />
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          CHAPTER 6: AI FLEET & PUBLISHING ENGINE (Hot Pink / Midnight)
      ============================================================ */}
      <section
        id="wrapped-fleet"
        aria-labelledby="wrapped-fleet-heading"
        className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-white/10"
        style={{
          scrollMarginTop: `${sectionScrollOffset}px`,
          background:
            "radial-gradient(circle at 82% 20%, rgba(244,63,94,0.32), transparent 44%), radial-gradient(circle at 18% 82%, rgba(139,92,246,0.34), transparent 44%), linear-gradient(180deg, #1a0717 0%, #120822 100%)",
        }}
      >
        <div className="max-w-[72rem] mx-auto space-y-10">
          <div className="max-w-[48rem] space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#fb7185]">
              Chapter 06 · AI Orchestration &amp; Publishing
            </p>
            <h2
              id="wrapped-fleet-heading"
              className="text-3xl sm:text-5xl font-black tracking-[-0.03em] leading-[1.03]"
            >
              {WRAPPED_2026.headline.t3Threads} T3 Code threads.{" "}
              {WRAPPED_2026.headline.blogPosts2026} 2026 blog posts.{" "}
              {WRAPPED_2026.headline.nightlyReports} nightlies.
            </h2>
            <p className="text-base sm:text-lg text-white/75">
              2026 was the year the build loop went multi-agent — pairing human direction with
              delegated reviewers, local lint and gitleaks gates, and daily public shipping logs.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="rounded-3xl bg-black/45 border border-white/15 p-6 space-y-2">
              <p className="font-mono text-xs uppercase tracking-wider text-[#fb7185]">T3 Code</p>
              <div className="text-[2.25rem] sm:text-[2.75rem] leading-none font-black tabular-nums">
                <AnimatedNumber value={WRAPPED_2026.headline.t3Threads} />
              </div>
              <p className="text-sm text-white/75">
                Threads across{" "}
                <strong className="text-white">{WRAPPED_2026.headline.t3Projects}</strong>{" "}
                registered projects, including{" "}
                <strong className="text-white">{WRAPPED_2026.headline.t3Delegated}</strong>{" "}
                delegated judge &amp; subagent runs.
              </p>
            </div>

            <div className="rounded-3xl bg-black/45 border border-white/15 p-6 space-y-2">
              <p className="font-mono text-xs uppercase tracking-wider text-[#c084fc]">
                Publishing Engine
              </p>
              <div className="text-[2.25rem] sm:text-[2.75rem] leading-none font-black tabular-nums">
                <AnimatedNumber value={WRAPPED_2026.headline.blogPosts2026} />
              </div>
              <p className="text-sm text-white/75">
                Blog posts dated 2026 on michaelchurley.com (
                {WRAPPED_2026.headline.publishedBlogPosts} total published, including the 144-part
                Omadesign 0.5.8 series), plus{" "}
                <strong className="text-white">{WRAPPED_2026.headline.nightlyReports}</strong>{" "}
                nightly stand-up reports ({WRAPPED_2026.headline.nightlyRange}).
              </p>
            </div>

            <div className="rounded-3xl bg-black/45 border border-white/15 p-6 space-y-2">
              <p className="font-mono text-xs uppercase tracking-wider text-[#38bdf8]">
                Deployment Fleet
              </p>
              <div className="text-[2.25rem] sm:text-[2.75rem] leading-none font-black tabular-nums">
                <AnimatedNumber value={WRAPPED_2026.headline.vercelProjects} />
              </div>
              <p className="text-sm text-white/75">
                Non-excluded Vercel projects alongside{" "}
                <strong className="text-white">{fmt(WRAPPED_2026.headline.agentCommits)}</strong> T3
                agent commits in owned repositories.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          CHAPTER 7: YOUR CODING PERSONALITY (Mint / Electric Cobalt)
      ============================================================ */}
      <section
        id="wrapped-persona"
        aria-labelledby="wrapped-persona-heading"
        className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-white/10"
        style={{
          scrollMarginTop: `${sectionScrollOffset}px`,
          background:
            "radial-gradient(circle at 22% 25%, rgba(52,211,153,0.32), transparent 44%), radial-gradient(circle at 80% 78%, rgba(59,130,246,0.34), transparent 46%), linear-gradient(160deg, #061b26 0%, #0a1433 100%)",
        }}
      >
        <div className="max-w-[72rem] mx-auto grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#0f2c3f]/90 via-[#161a42]/90 to-[#1e1035]/90 border border-white/20 p-8 sm:p-10 shadow-2xl space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#34d399]">
              Chapter 07 · Your Coding Personality
            </p>
            <h2
              id="wrapped-persona-heading"
              className="text-4xl sm:text-6xl font-black tracking-[-0.04em] leading-[0.98]"
            >
              {WRAPPED_2026.personality.archetype}
            </h2>
            <p className="text-lg font-semibold text-[#a7f3d0]">
              {WRAPPED_2026.personality.subtitle}
            </p>
            <p className="text-base text-white/80 leading-relaxed">
              {WRAPPED_2026.personality.description}
            </p>
          </div>

          <div className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
            {WRAPPED_2026.personality.traits.map((trait) => (
              <div
                key={trait.title}
                className="rounded-3xl bg-black/40 border border-white/15 p-6 space-y-2"
              >
                <span className="font-mono text-xs font-bold text-[#38bdf8]">{trait.icon}</span>
                <h3 className="text-lg font-extrabold">{trait.title}</h3>
                <p className="text-sm text-white/75 leading-relaxed">{trait.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          CHAPTER 8: SOCIAL ACTIVITY (@MichaelH_rley on X)
      ============================================================ */}
      <section
        id="wrapped-social"
        aria-labelledby="wrapped-social-heading"
        className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-white/10"
        style={{
          scrollMarginTop: `${sectionScrollOffset}px`,
          background:
            "radial-gradient(circle at 75% 18%, rgba(56,189,248,0.34), transparent 42%), radial-gradient(circle at 18% 85%, rgba(14,165,233,0.22), transparent 44%), linear-gradient(180deg, #050a14 0%, #091324 100%)",
        }}
      >
        <div className="max-w-[72rem] mx-auto space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[48rem] min-w-0 space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#38bdf8]">
                Chapter 08 · Social Activity on X
              </p>
              <h2
                id="wrapped-social-heading"
                className="text-3xl sm:text-5xl font-black tracking-[-0.03em] leading-[1.03] [overflow-wrap:anywhere]"
              >
                553 posts. 155,675 impressions on{" "}
                <a
                  href={WRAPPED_2026.social.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-[#38bdf8] hover:underline ${LINK_FOCUS}`}
                >
                  {WRAPPED_2026.social.handle}
                </a>
                .
              </h2>
              <p className="text-base text-white/75">
                {WRAPPED_2026.social.activeDays} active posting days from{" "}
                {WRAPPED_2026.social.firstPost} through {WRAPPED_2026.social.lastPost}:{" "}
                {WRAPPED_2026.social.original} originals, {WRAPPED_2026.social.replies} replies,{" "}
                {WRAPPED_2026.social.quotes} quotes, and {WRAPPED_2026.social.reposts} reposts.
              </p>
            </div>
            <div className="font-mono text-xs text-white/60">
              Snapshot: {WRAPPED_2026.social.followersSnapshot} followers ·{" "}
              {WRAPPED_2026.social.followingSnapshot} following
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <div className="rounded-2xl bg-black/45 border border-white/12 p-4 sm:p-5 min-w-0">
              <div className="text-[1.35rem] md:text-[1.65rem] lg:text-[2rem] leading-none font-black text-[#38bdf8] tabular-nums">
                <AnimatedNumber value={WRAPPED_2026.social.impressions} />
              </div>
              <div className="font-mono text-xs uppercase tracking-wider text-white/65 mt-1.5">
                Impressions
              </div>
            </div>
            <div className="rounded-2xl bg-black/45 border border-white/12 p-4 sm:p-5 min-w-0">
              <div className="text-[1.35rem] md:text-[1.65rem] lg:text-[2rem] leading-none font-black text-[#f472b6] tabular-nums">
                <AnimatedNumber value={WRAPPED_2026.social.likes} />
              </div>
              <div className="font-mono text-xs uppercase tracking-wider text-white/65 mt-1.5">
                Likes
              </div>
            </div>
            <div className="rounded-2xl bg-black/45 border border-white/12 p-4 sm:p-5 min-w-0">
              <div className="text-[1.35rem] md:text-[1.65rem] lg:text-[2rem] leading-none font-black text-[#fde047] tabular-nums">
                <AnimatedNumber value={WRAPPED_2026.social.repliesReceived} />
              </div>
              <div className="font-mono text-xs uppercase tracking-wider text-white/65 mt-1.5">
                Replies
              </div>
            </div>
            <div className="rounded-2xl bg-black/45 border border-white/12 p-4 sm:p-5 min-w-0">
              <div className="text-[1.35rem] md:text-[1.65rem] lg:text-[2rem] leading-none font-black text-[#34d399] tabular-nums">
                <AnimatedNumber value={WRAPPED_2026.social.bookmarks} />
              </div>
              <div className="font-mono text-xs uppercase tracking-wider text-white/65 mt-1.5">
                Bookmarks
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-black/45 border border-white/12 p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-white/90">
                X Posts by Month (2026)
              </h3>
              <span className="font-mono text-xs text-[#38bdf8]">
                Peak: September (190 posts during Omadesign launch wave)
              </span>
            </div>
            <VerticalBarChart
              items={WRAPPED_2026.social.byMonth}
              ariaLabel="X posts by month in 2026"
              peakColor="linear-gradient(180deg, #38bdf8, #818cf8)"
              barColor="linear-gradient(180deg, rgba(56,189,248,0.85), rgba(56,189,248,0.22))"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {WRAPPED_2026.social.highlights.map((post) => (
              <a
                key={post.id}
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`group no-underline hover:no-underline rounded-2xl bg-black/45 border border-white/12 p-5 flex flex-col justify-between gap-4 hover:border-[#38bdf8]/60 transition-colors ${LINK_FOCUS}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-white/60">
                    <span>
                      {WRAPPED_2026.social.handle} · {post.date}
                    </span>
                    <span className="uppercase px-2 py-0.5 rounded bg-white/10 text-[#7dd3fc]">
                      {post.type}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed group-hover:text-white">
                    {post.text}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/10 font-mono text-xs text-white/70">
                  <span>{fmt(post.impressions)} views</span>
                  <span>{post.likes} likes</span>
                  <span>{post.replies} replies</span>
                  {post.bookmarks > 0 && <span>{post.bookmarks} saves</span>}
                  <span className="ml-auto text-[#38bdf8] group-hover:underline">View on X ↗</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          CHAPTER 9: 2026 PHOTO MONTAGE (SFW-Vetted, EXIF-Stripped)
      ============================================================ */}
      <section
        id="wrapped-photos"
        aria-labelledby="wrapped-photos-heading"
        className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-white/10"
        style={{
          scrollMarginTop: `${sectionScrollOffset}px`,
          background:
            "radial-gradient(circle at 20% 20%, rgba(251,146,60,0.26), transparent 42%), radial-gradient(circle at 82% 76%, rgba(244,114,182,0.22), transparent 44%), linear-gradient(180deg, #150c12 0%, #0d0a10 100%)",
        }}
      >
        <div className="max-w-[72rem] mx-auto space-y-8">
          <div className="max-w-[48rem] space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#fda4af]">
              Chapter 09 · Off the Keyboard
            </p>
            <h2
              id="wrapped-photos-heading"
              className="text-3xl sm:text-5xl font-black tracking-[-0.03em] leading-[1.03]"
            >
              2026 in frames.
            </h2>
            <p className="text-base text-white/75">
              Desks, clip launchers, Friday night mountain sunsets, Halloween, ribs off the pit,
              December ocean air, and holiday lights.
            </p>
          </div>

          {WRAPPED_2026.photos.length === 0 ? (
            <div className="rounded-3xl bg-white/5 border border-white/15 p-10 text-center space-y-2">
              <p className="text-lg font-bold">2026 Photo Montage</p>
              <p className="text-sm text-white/70 max-w-[28rem] mx-auto">
                No curated 2026 photos are published right now. Check back after the next photo
                sync.
              </p>
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
              {WRAPPED_2026.photos.map((photo) => (
                <figure
                  key={photo.id}
                  className="break-inside-avoid rounded-2xl overflow-hidden bg-black/50 border border-white/12 group"
                >
                  <button
                    type="button"
                    onClick={(event) => {
                      lightboxTriggerRef.current = event.currentTarget;
                      setLightboxPhoto(photo);
                    }}
                    className={`block w-full text-left cursor-pointer ${BTN_FOCUS}`}
                    aria-label={`View full photo: ${photo.caption}`}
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
                        className="w-full h-auto object-cover group-hover:scale-[1.02] motion-reduce:group-hover:scale-100 transition-transform duration-300 motion-reduce:transition-none"
                      />
                    </picture>
                  </button>
                  <figcaption className="px-4 py-3 flex items-center justify-between gap-2 text-xs text-white/80">
                    <span className="leading-snug">{photo.caption}</span>
                    <span className="font-mono text-[10px] text-white/55 shrink-0">
                      {photo.month}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          <p className="font-mono text-[11px] text-white/50">{WRAPPED_2026.photoSourceNote}</p>
        </div>
      </section>

      {/* ============================================================
          CHAPTER 10: SHAREABLE END CARD & HANDOFF TO HOME PAGE
      ============================================================ */}
      <section
        id="wrapped-finale"
        aria-labelledby="wrapped-finale-heading"
        className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-white/10"
        style={{
          scrollMarginTop: `${sectionScrollOffset}px`,
          background:
            "radial-gradient(circle at 20% 25%, rgba(255,77,46,0.34), transparent 44%), radial-gradient(circle at 80% 30%, rgba(168,85,247,0.34), transparent 46%), radial-gradient(circle at 50% 90%, rgba(30,215,96,0.24), transparent 48%), linear-gradient(180deg, #0b0714 0%, #07080d 100%)",
        }}
      >
        <div className="max-w-[56rem] mx-auto space-y-8">
          <div className="rounded-[2rem] bg-gradient-to-br from-[#16192d] via-[#221036] to-[#2b120c] border border-white/20 p-6 sm:p-10 shadow-2xl space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#fde047]">
                Michael C. Hurley · 2026 Wrapped
              </span>
              <span className="font-mono text-xs text-white/60">
                michaelchurley.com/wrapped/2026
              </span>
            </div>

            <div className="space-y-2">
              <h2
                id="wrapped-finale-heading"
                className="text-4xl sm:text-6xl font-black tracking-[-0.04em] leading-none"
              >
                {WRAPPED_2026.personality.archetype}
              </h2>
              <p className="text-base text-white/80 max-w-[42rem]">
                {WRAPPED_2026.headline.activeRepos} active repositories across 4 workstations,{" "}
                {WRAPPED_2026.headline.releasesLabel} releases, {WRAPPED_2026.headline.t3Threads} T3
                Code threads, and {WRAPPED_2026.social.postsTotal} posts on X — all shipped across
                2026 from Western North Carolina.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-black/40 border border-white/10 p-4 min-w-0">
                <div className="text-[1.35rem] sm:text-[1.75rem] leading-none font-black tabular-nums">
                  {fmt(WRAPPED_2026.headline.humanCommits)}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/65 mt-1.5">
                  Local Commits
                </div>
              </div>
              <div className="rounded-2xl bg-black/40 border border-white/10 p-4 min-w-0">
                <div className="text-[1.35rem] sm:text-[1.75rem] leading-none font-black tabular-nums text-[#4ade80]">
                  {fmt(WRAPPED_2026.headline.githubContributions)}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/65 mt-1.5">
                  GitHub Contribs
                </div>
              </div>
              <div className="rounded-2xl bg-black/40 border border-white/10 p-4 min-w-0">
                <div className="text-[1.35rem] sm:text-[1.75rem] leading-none font-black tabular-nums text-[#fde047]">
                  {WRAPPED_2026.headline.longestStreakDays}d
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/65 mt-1.5">
                  Longest Streak
                </div>
              </div>
              <div className="rounded-2xl bg-black/40 border border-white/10 p-4 min-w-0">
                <div className="text-[1.35rem] sm:text-[1.75rem] leading-none font-black tabular-nums text-[#38bdf8]">
                  {WRAPPED_2026.headline.blogPosts2026}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/65 mt-1.5">
                  2026 Blog Posts
                </div>
              </div>
              <div className="rounded-2xl bg-black/40 border border-white/10 p-4 min-w-0">
                <div className="text-[1.35rem] sm:text-[1.75rem] leading-none font-black tabular-nums text-[#f472b6]">
                  {fmt(WRAPPED_2026.social.impressions)}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/65 mt-1.5">
                  X Impressions
                </div>
              </div>
              <div className="rounded-2xl bg-black/40 border border-white/10 p-4 min-w-0">
                <div className="text-[1.35rem] sm:text-[1.75rem] leading-none font-black tabular-nums text-[#fb923c]">
                  {WRAPPED_2026.headline.nightlyReports}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-white/65 mt-1.5">
                  Nightly Reports
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => copyText(shareCaption, "caption")}
                className={`px-5 py-2.5 rounded-full font-bold text-sm bg-[#ff5c38] text-[#07080d] hover:bg-[#ff7252] transition-colors cursor-pointer ${BTN_FOCUS}`}
              >
                {copiedState === "caption" ? "Copied recap!" : "Copy Recap"}
              </button>
              <button
                type="button"
                onClick={() => copyText("https://www.michaelchurley.com/wrapped/2026", "link")}
                className={`px-5 py-2.5 rounded-full font-bold text-sm bg-white/12 border border-white/20 text-white hover:bg-white/20 transition-colors cursor-pointer ${BTN_FOCUS}`}
              >
                {copiedState === "link" ? "Link copied!" : "Copy Link"}
              </button>
              <a
                href={`https://x.com/intent/tweet?text=${encodeURIComponent(shareCaption)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`px-5 py-2.5 rounded-full font-bold text-sm no-underline hover:no-underline bg-white/12 border border-white/20 text-white hover:bg-white/20 transition-colors ${LINK_FOCUS}`}
              >
                Share on X ↗
              </a>
              <span role="status" aria-live="polite" className="sr-only">
                {copiedState === "caption"
                  ? "2026 Wrapped recap copied to clipboard."
                  : copiedState === "link"
                    ? "2026 Wrapped link copied to clipboard."
                    : ""}
              </span>
            </div>
          </div>

          {/* Takeover handoff / standalone CTA */}
          <div className="text-center space-y-4">
            {mode === "takeover" && onFinishTakeover ? (
              <>
                <button
                  type="button"
                  onClick={onFinishTakeover}
                  data-testid="wrapped-enter-site-button"
                  className={`px-8 py-4 rounded-full font-black text-base bg-[#1ed760] text-[#07110a] hover:bg-[#3be477] transition-colors cursor-pointer shadow-lg ${BTN_FOCUS}`}
                >
                  Continue to michaelchurley.com →
                </button>
                <p className="font-mono text-xs text-white/60">
                  {endReached
                    ? "End of 2026 Wrapped reached — returning to michaelchurley.com..."
                    : "Keep scrolling past the footer runway to enter the full site automatically."}
                </p>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/?skipWrapped=1"
                  className={`px-7 py-3.5 rounded-full font-black text-sm no-underline hover:no-underline bg-[#1ed760] text-[#07110a] hover:bg-[#3be477] transition-colors ${LINK_FOCUS}`}
                >
                  Visit michaelchurley.com →
                </Link>
                <Link
                  href="/blog"
                  className={`px-6 py-3.5 rounded-full font-bold text-sm no-underline hover:no-underline bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-colors ${LINK_FOCUS}`}
                >
                  Read the Blog
                </Link>
                <Link
                  href="/book"
                  className={`px-6 py-3.5 rounded-full font-bold text-sm no-underline hover:no-underline bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-colors ${LINK_FOCUS}`}
                >
                  Book a 30-Min Call
                </Link>
              </div>
            )}
          </div>

          {/* Sources & methodology footnote */}
          <p className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 font-mono text-[11px] leading-relaxed text-white/60">
            <strong className="text-white/85">Sources:</strong> {WRAPPED_2026.sourcesSummary}
          </p>

          {/* Dedicated scroll runway below Chapter 10 so users can interact with Share Card freely before auto-handoff */}
          {mode === "takeover" && (
            <div className="pt-28 pb-10 min-h-[42vh] flex flex-col justify-end items-center">
              <div
                ref={endSentinelRef}
                aria-hidden="true"
                className="h-20 w-full flex items-end justify-center pb-2"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/65">
                  {endReached ? "Entering michaelchurley.com…" : "Scroll down to enter site ↓"}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Accessible Photo Lightbox (portaled to document.body with background inert) */}
      {lightboxPhoto &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={lightboxDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="wrapped-lightbox-caption"
            className="fixed inset-0 z-[120] overflow-y-auto overscroll-contain bg-black/90 backdrop-blur-md flex items-start sm:items-center justify-center p-4 sm:p-8"
            onClick={closeLightbox}
          >
            <div
              className="m-auto max-w-[56rem] w-full space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs text-white/75">
                  {lightboxIndex >= 0
                    ? `Photo ${lightboxIndex + 1} of ${WRAPPED_2026.photos.length} · `
                    : ""}
                  {lightboxPhoto.month}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous photo"
                    className={`px-3 py-1.5 rounded-full bg-white/15 text-xs font-bold text-white hover:bg-white/25 cursor-pointer ${BTN_FOCUS}`}
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next photo"
                    className={`px-3 py-1.5 rounded-full bg-white/15 text-xs font-bold text-white hover:bg-white/25 cursor-pointer ${BTN_FOCUS}`}
                  >
                    Next →
                  </button>
                  <button
                    ref={lightboxCloseBtnRef}
                    type="button"
                    onClick={closeLightbox}
                    className={`px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-bold text-white hover:bg-white/25 cursor-pointer ${BTN_FOCUS}`}
                  >
                    Close (Esc)
                  </button>
                </div>
              </div>
              <picture>
                <source srcSet={lightboxPhoto.avif} type="image/avif" />
                <img
                  src={lightboxPhoto.webp}
                  alt=""
                  width={lightboxPhoto.width}
                  height={lightboxPhoto.height}
                  className="w-full max-h-[calc(100dvh-9rem)] object-contain rounded-2xl bg-black"
                />
              </picture>
              <p
                id="wrapped-lightbox-caption"
                aria-live="polite"
                className="text-sm text-white/90 text-center"
              >
                {lightboxPhoto.caption}
              </p>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
