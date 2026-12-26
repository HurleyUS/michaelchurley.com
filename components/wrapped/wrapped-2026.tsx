"use client";

import {
  AnimatePresence,
  MotionConfig,
  motion,
  type PanInfo,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import type { CSSProperties, RefObject } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArcadePixelField } from "@/components/arcade/arcade-pixel-field";
import { ChiptuneToggle } from "@/components/arcade/chiptune-toggle";
import {
  ARCADE_SPRING,
  ArcadeConfettiBurst,
  ArcadeCounter,
  ArcadeMagnetic,
  ArcadeScrollMarquee,
  ArcadeTiltCard,
  InteractivePixelWordmark,
  TACTILE_SPRING,
} from "@/components/wrapped/wrapped-motion";
import { StatRevealCard } from "@/components/wrapped/wrapped-stat-card";
import {
  WRAPPED_2026,
  WRAPPED_STORAGE_KEY,
  type WrappedFamilyMilestone,
  type WrappedPhoto,
} from "@/lib/wrapped-2026-data";

type WrappedMode = "takeover" | "standalone";
type StagePhase = "before" | "active" | "after";
type BuildFilter = "all" | "Rust" | "TypeScript" | "other";
type BuildSort = "commits" | "order";

const LIGHTBOX_FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const MARQUEE_ITEMS = [
  "CANTON, NC",
  "MUSIC DRIVE",
  "VENICE BEACH",
  "7,517 LOCAL COMMITS",
  "9,758 GITHUB CONTRIBS",
  "74-DAY STREAK",
  "45+ RELEASES",
  "4 MACHINES",
  "14 FAMILY MILESTONES",
  "20 FAMILY PHOTOS",
  "553 X POSTS",
] as const;

const PEAK_MONTH_COMMITS = Math.max(...WRAPPED_2026.timeline.map((m) => m.localCommits), 1);

function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

/** Interactive 8-bit framed photo card with corner arcade lock-on reticles + 3D spring tilt + lightbox trigger. */
function PhotoFrameCard({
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

            {/* Arcade corner viewfinder lock-on reticles */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t-2 border-l-2 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:translate-y-0.5 motion-reduce:hidden"
              style={{ borderColor: accent }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 right-2 h-3 w-3 border-t-2 border-r-2 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:-translate-x-0.5 group-hover:translate-y-0.5 motion-reduce:hidden"
              style={{ borderColor: accent }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:hidden"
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
              className="pointer-events-none absolute top-2 right-2 border border-[#0a0914] bg-[#0a0914]/85 px-1.5 py-0.5 font-pixel text-[9px] uppercase text-[#ffb000] opacity-0 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:hidden"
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
}

function Wrapped2026Inner({
  mode,
  onFinishTakeover,
  scrollContainerRef,
}: {
  mode: WrappedMode;
  onFinishTakeover?: () => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reduced = useReducedMotion();

  const stageIds = useMemo(
    () => [
      "wrapped-intro",
      ...WRAPPED_2026.timeline.map((m) => m.id),
      "wrapped-builds",
      "wrapped-finale",
    ],
    [],
  );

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
  const [buildFilter, setBuildFilter] = useState<BuildFilter>("all");
  const [buildSort, setBuildSort] = useState<BuildSort>("order");
  const [confettiKey, setConfettiKey] = useState(0);
  const finaleBurstFiredRef = useRef(false);

  // Refs driven directly outside React render loop (zero pointermove/scroll re-renders)
  const cursorGlowRef = useRef<HTMLDivElement | null>(null);
  const introSectionRef = useRef<HTMLElement | null>(null);
  const introInnerRef = useRef<HTMLDivElement | null>(null);
  const timelineWrapRef = useRef<HTMLDivElement | null>(null);
  const spineFillRef = useRef<HTMLDivElement | null>(null);
  const spineCometRef = useRef<HTMLDivElement | null>(null);
  const desktopProgressRef = useRef<HTMLDivElement | null>(null);
  const mobileProgressRef = useRef<HTMLDivElement | null>(null);
  const mobilePctRef = useRef<HTMLSpanElement | null>(null);

  // Lightbox focus management refs
  const lightboxDialogRef = useRef<HTMLDivElement | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);
  const lightboxTriggerRef = useRef<HTMLElement | null>(null);

  // Motion scroll-linked intro parallax (works identically in takeover scroller and standalone window)
  const { scrollYProgress: introScrollProgress } = useScroll({
    container: mode === "takeover" ? scrollContainerRef : undefined,
    target: introSectionRef,
    offset: ["start start", "end start"],
  });
  const introParallaxY = useSpring(useTransform(introScrollProgress, [0, 1], [0, 72]), {
    stiffness: 180,
    damping: 26,
  });
  const introParallaxScale = useTransform(introScrollProgress, [0, 1], [1, 0.94]);
  const introParallaxOpacity = useTransform(introScrollProgress, [0, 0.9], [1, 0.3]);

  const photosById = useMemo(
    () => new Map<string, WrappedPhoto>(WRAPPED_2026.photos.map((p) => [p.id, p])),
    [],
  );
  const milestonesById = useMemo(
    () =>
      new Map<string, WrappedFamilyMilestone>(WRAPPED_2026.familyMilestones.map((m) => [m.id, m])),
    [],
  );

  const visibleProjects = useMemo(() => {
    const filtered = WRAPPED_2026.projects.filter((proj) => {
      if (buildFilter === "all") return true;
      if (buildFilter === "Rust") return proj.lang.includes("Rust");
      if (buildFilter === "TypeScript") return proj.lang.includes("TypeScript");
      return !proj.lang.includes("Rust") && !proj.lang.includes("TypeScript");
    });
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
    lightboxTriggerRef.current = trigger;
    setLightboxDirection(1);
    setLightboxPhoto(photo);
  }, []);

  const closeLightbox = useCallback(() => {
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
    if (activeId === "wrapped-finale" && !finaleBurstFiredRef.current && !reduced) {
      finaleBurstFiredRef.current = true;
      setConfettiKey((k) => k + 1);
    }
  }, [activeId, reduced]);

  // Scroll-driven stage choreography + timeline-local spine & comet progress
  useEffect(() => {
    const scroller = mode === "takeover" ? scrollContainerRef?.current : null;
    const reducedMql = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const measure = () => {
      const isReduced = reducedMql.matches;
      const vh = scroller ? scroller.clientHeight : window.innerHeight;
      const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
      const maxScroll = Math.max(
        1,
        (scroller ? scroller.scrollHeight : document.documentElement.scrollHeight) - vh,
      );
      const docProgress = Math.min(1, Math.max(0, scrollTop / maxScroll));
      const pct = Math.round(docProgress * 100);

      if (desktopProgressRef.current) {
        desktopProgressRef.current.style.width = `${pct}%`;
      }
      if (mobileProgressRef.current) {
        mobileProgressRef.current.style.width = `${Math.max(4, pct)}%`;
      }
      if (mobilePctRef.current) {
        mobilePctRef.current.textContent = `${pct}%`;
      }

      const containerTop = scroller ? scroller.getBoundingClientRect().top : 0;

      // Timeline-local progress so the vertical spine & comet playhead align cleanly with JAN..DEC
      if (timelineWrapRef.current && spineFillRef.current) {
        const tRect = timelineWrapRef.current.getBoundingClientRect();
        const tTop = tRect.top - containerTop;
        const timelineSpan = Math.max(1, tRect.height - vh * 0.45);
        const timelineProgress = Math.min(1, Math.max(0.02, (vh * 0.45 - tTop) / timelineSpan));
        spineFillRef.current.style.transform = `scaleY(${timelineProgress.toFixed(4)})`;
        if (spineCometRef.current) {
          spineCometRef.current.style.top = `${(timelineProgress * 100).toFixed(2)}%`;
        }
      }

      // Coarse-pointer scroll fallback parallax on intro block when deviceorientation isn't active
      if (introInnerRef.current) {
        if (isReduced) {
          introInnerRef.current.style.transform = "";
        } else if (
          !window.matchMedia("(pointer: fine)").matches &&
          introInnerRef.current.dataset.gyro !== "1"
        ) {
          const offset = Math.min(18, Math.max(-18, scrollTop * 0.04));
          introInnerRef.current.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
      }

      const nextPhases: Record<string, StagePhase> = {};
      let closestId = stageIds[0] ?? "wrapped-intro";
      let closestDist = Number.POSITIVE_INFINITY;

      for (const id of stageIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const relTop = rect.top - containerTop;
        const relBottom = rect.bottom - containerTop;
        const centerDist = Math.abs(relTop + rect.height * 0.35 - vh * 0.45);
        if (centerDist < closestDist) {
          closestDist = centerDist;
          closestId = id;
        }
        if (isReduced) {
          nextPhases[id] = "active";
        } else if (relTop > vh * 0.88) {
          nextPhases[id] = "before";
        } else if (relBottom < vh * 0.25) {
          nextPhases[id] = "after";
        } else {
          nextPhases[id] = "active";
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
      if (raf) window.cancelAnimationFrame(raf);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reducedMql.removeEventListener("change", measure);
    };
  }, [mode, scrollContainerRef, stageIds]);

  // Ref-driven cursor phosphor glow (fine pointer) + passive deviceorientation (coarse pointer)
  useEffect(() => {
    const reducedMql = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMql.matches) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    if (finePointer) {
      let glowRaf = 0;
      let latestX = -1000;
      let latestY = -1000;

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" || reducedMql.matches) return;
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

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (reducedMql.matches) return;
      if (typeof e.gamma !== "number" || typeof e.beta !== "number") return;
      const el = introInnerRef.current;
      if (!el) return;
      el.dataset.gyro = "1";
      const x = Math.max(-10, Math.min(10, e.gamma * 0.25));
      const y = Math.max(-10, Math.min(10, (e.beta - 45) * 0.18));
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    };

    window.addEventListener("deviceorientation", onOrientation, { passive: true });
    return () => window.removeEventListener("deviceorientation", onOrientation);
  }, []);

  const isLightboxOpen = lightboxPhoto !== null;

  const jumpToStage = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: isReduced ? "auto" : "smooth", block: "start" });
    el.focus({ preventScroll: true });
  }, []);

  // Keyboard stage stepping (j / k) when lightbox is closed and user isn't typing in a field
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
      const idx = stageIds.indexOf(activeId);
      if (idx < 0) return;
      if (e.key === "j") {
        const next = stageIds[Math.min(stageIds.length - 1, idx + 1)];
        if (next && next !== activeId) {
          e.preventDefault();
          jumpToStage(next);
        }
      } else if (e.key === "k") {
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

  // Lightbox keyboard navigation, Tab focus trap, and standalone body scroll lock
  useEffect(() => {
    if (!isLightboxOpen) return;

    let prevHtmlOverflow = "";
    let prevBodyOverflow = "";
    if (mode === "standalone") {
      prevHtmlOverflow = document.documentElement.style.overflow;
      prevBodyOverflow = document.body.style.overflow;
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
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
      }
    };
  }, [isLightboxOpen, mode, closeLightbox, stepLightbox]);

  const handleCopyShareLink = useCallback(async () => {
    try {
      const url = "https://www.michaelchurley.com/wrapped/2026";
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setConfettiKey((k) => k + 1);
      window.setTimeout(() => setCopied(false), 2200);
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
  const finaleActive = hasMeasured && stagePhases["wrapped-finale"] === "active";

  return (
    <div
      data-testid="wrapped-2026-experience"
      className="dark relative min-h-dvh w-full overflow-x-clip bg-[#0a0914] text-[#f5efe6] font-mono selection:bg-[#ffb000] selection:text-[#0a0914]"
    >
      {/* Interactive cursor-reactive phosphor glow (ref-driven, zero React re-renders) */}
      <div
        ref={cursorGlowRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[5] h-[840px] w-[840px] rounded-full opacity-0 transition-opacity duration-300 motion-reduce:hidden"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 176, 0, 0.14), rgba(255, 46, 136, 0.05) 40%, transparent 70%)",
          willChange: "transform",
        }}
      />

      {/* Subtle CRT scanline sheen */}
      <div
        aria-hidden="true"
        className="arcade-scanlines pointer-events-none fixed inset-0 z-[6]"
      />

      {/* Minimal Floating Skip / Exit Control ONLY — zero top bar, zero header, zero sticky HUD */}
      <div className="fixed top-4 right-4 z-[60]">
        <ArcadeMagnetic strength={0.18}>
          {mode === "takeover" ? (
            <button
              type="button"
              onClick={handleEnterSite}
              data-testid="wrapped-skip-button"
              className="border-2 border-[#ffb000] bg-[#0a0914]/92 px-3.5 py-2 font-pixel text-[11px] font-bold uppercase tracking-wider text-[#ffb000] shadow-[3px_3px_0_#241d47] transition-colors hover:bg-[#ffb000] hover:text-[#0a0914] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb000]"
            >
              Skip →
            </button>
          ) : (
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
              className="inline-flex items-center border-2 border-[#62569e] bg-[#0a0914]/92 px-3.5 py-2 font-pixel text-[11px] font-bold uppercase tracking-wider text-[#f5efe6] no-underline shadow-[3px_3px_0_#241d47] transition-colors hover:border-[#ffb000] hover:text-[#ffb000] hover:no-underline"
            >
              ← Site
            </Link>
          )}
        </ArcadeMagnetic>
      </div>

      {/* Optional 8-bit chiptune toggle (bottom-left, cleared above mobile progress strip until md) */}
      <div className="fixed bottom-12 md:bottom-4 left-4 z-[55]">
        <ChiptuneToggle />
      </div>

      {/* Desktop vertical JAN–DEC timeline rail (right edge — NOT a top bar) */}
      <nav
        aria-label="2026 Timeline months"
        className="fixed right-3 top-1/2 z-[50] hidden -translate-y-1/2 md:flex flex-col items-end gap-1"
      >
        <div className="relative flex flex-col items-end gap-0.5 border-2 border-[#4d4282] bg-[#0c0a17]/90 px-2 py-2 shadow-[4px_4px_0_#241d47] backdrop-blur-sm">
          {WRAPPED_2026.timeline.map((m) => {
            const isActive = activeId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => jumpToStage(m.id)}
                aria-current={isActive ? "location" : undefined}
                className={`group relative flex min-h-[24px] items-center gap-2 px-1.5 py-0.5 font-pixel text-[10px] tracking-wider transition-colors ${
                  isActive ? "text-[#ffb000]" : "text-[#b8aed0] hover:text-[#f5efe6]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="wrapped-rail-active"
                    transition={TACTILE_SPRING}
                    className="absolute inset-0 -z-10 border border-[#ffb000]/45 bg-[#ffb000]/10"
                  />
                )}
                <span>{m.monthShort}</span>
                <motion.span
                  aria-hidden="true"
                  animate={{
                    scale: isActive ? 1.45 : 1,
                    backgroundColor: isActive ? m.accent : "#4d4282",
                  }}
                  transition={TACTILE_SPRING}
                  className="inline-block h-2 w-2"
                  style={isActive ? { boxShadow: `0 0 8px ${m.accent}` } : undefined}
                />
              </button>
            );
          })}
          <div className="mt-1 h-1 w-full bg-[#1e1936]">
            <div
              ref={desktopProgressRef}
              className="h-full bg-[#ffb000] transition-[width] duration-150 motion-reduce:transition-none"
              style={{ width: "0%" }}
            />
          </div>
          <span className="mt-1 font-pixel text-[8px] tracking-wider text-[#8f84b3]">J / K</span>
        </div>
      </nav>

      {/* Mobile bottom minimal progress strip (zero top bar!) */}
      <div
        aria-hidden="true"
        className="fixed bottom-0 inset-x-0 z-[50] flex md:hidden items-center justify-between gap-3 border-t-2 border-[#4d4282] bg-[#0a0914]/95 px-4 py-2 backdrop-blur-sm"
      >
        <span className="font-pixel text-[10px] uppercase tracking-wider text-[#ffb000]">
          {activeMonth
            ? `${activeMonth.monthShort} 2026`
            : activeId === "wrapped-finale"
              ? "2026 CLEAR"
              : "2026 WRAPPED"}
        </span>
        <div className="h-2 flex-1 border border-[#4d4282] bg-[#151226] p-0.5">
          <div ref={mobileProgressRef} className="h-full bg-[#ffb000]" style={{ width: "4%" }} />
        </div>
        <span ref={mobilePctRef} className="font-pixel text-[10px] text-[#b8aed0]">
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
        data-phase={stagePhases["wrapped-intro"] ?? "active"}
        className="wrapped-stage relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-4 md:px-24 py-16 text-center focus:outline-none"
      >
        <ArcadePixelField variant="wrapped" className="absolute inset-0 h-full w-full opacity-95" />

        <motion.div
          ref={introInnerRef}
          style={
            reduced
              ? undefined
              : {
                  y: introParallaxY,
                  scale: introParallaxScale,
                  opacity: introParallaxOpacity,
                }
          }
          className="relative z-10 mx-auto flex w-full max-w-[56rem] flex-col items-center gap-6"
        >
          <InteractivePixelWordmark
            text="2026 WRAPPED"
            className="w-[300px] sm:w-[540px] md:w-[680px] max-w-full"
          />

          <motion.h1
            initial={reduced ? undefined : { opacity: 0, y: 18 }}
            animate={reduced ? undefined : { opacity: 1, y: 0 }}
            transition={{ ...ARCADE_SPRING, delay: 0.12 }}
            className="font-pixel text-xl sm:text-3xl font-bold tracking-tight text-[#f5efe6]"
          >
            Michael C. Hurley — Jan to Dec 2026
          </motion.h1>

          <motion.p
            initial={reduced ? undefined : { opacity: 0, y: 18 }}
            animate={reduced ? undefined : { opacity: 1, y: 0 }}
            transition={{ ...ARCADE_SPRING, delay: 0.22 }}
            className="max-w-[42rem] text-xs sm:text-base leading-relaxed text-[#dfd8ee]"
          >
            Twelve months out of my house on Music Drive in Canton, NC — China, Lilu, Easton, Eli,
            Blue Ridge waterfalls, Friday nights at Pisgah, our Venice Beach anniversary, four Linux
            &amp; Mac boxes humming, and {formatNumber(WRAPPED_2026.headline.humanCommits)} commits
            stitched into one 8-bit timeline.
          </motion.p>

          {/* Interactive 4-Stat Power-Up Tiles (click any tile to warp straight to that highlight!) */}
          <div className="grid w-full max-w-[48rem] grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              {
                v: WRAPPED_2026.headline.familyMilestonesCount,
                suffix: "",
                k: "Family Milestones",
                c: "#ffb000",
                targetId: "month-01",
              },
              {
                v: WRAPPED_2026.headline.peoplePhotosCount,
                suffix: "",
                k: "Family Photos",
                c: "#ff2e88",
                targetId: "month-05",
              },
              {
                v: WRAPPED_2026.headline.humanCommits,
                suffix: "",
                k: "Local Commits",
                c: "#00e5ff",
                targetId: "month-10",
              },
              {
                v: WRAPPED_2026.headline.longestStreakDays,
                suffix: "d",
                k: "Longest Streak",
                c: "#38f285",
                targetId: "month-11",
              },
            ].map((item, idx) => (
              <motion.button
                key={item.k}
                type="button"
                onClick={() => jumpToStage(item.targetId)}
                initial={reduced ? undefined : { opacity: 0, y: 20, scale: 0.94 }}
                animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
                whileHover={
                  reduced
                    ? undefined
                    : { y: -6, scale: 1.04, borderColor: item.c, boxShadow: `5px 5px 0 ${item.c}` }
                }
                whileTap={reduced ? undefined : { scale: 0.96 }}
                transition={{ ...TACTILE_SPRING, delay: 0.24 + idx * 0.06 }}
                className="border-2 border-[#62569e] bg-[#120f24]/90 p-3 text-center shadow-[4px_4px_0_#241d47] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb000]"
              >
                <div className="font-arcade text-base sm:text-lg" style={{ color: item.c }}>
                  <ArcadeCounter target={item.v} active={hasMeasured} suffix={item.suffix} />
                </div>
                <div className="mt-1 font-pixel text-[10px] uppercase tracking-wider text-[#cfc7df]">
                  {item.k}
                </div>
              </motion.button>
            ))}
          </div>

          <motion.div
            initial={reduced ? undefined : { opacity: 0, y: 18 }}
            animate={reduced ? undefined : { opacity: 1, y: 0 }}
            transition={{ ...ARCADE_SPRING, delay: 0.42 }}
            className="flex flex-wrap items-center justify-center gap-4 pt-4"
          >
            <ArcadeMagnetic>
              <button
                type="button"
                onClick={() => jumpToStage("month-01")}
                className="arcade-btn border-[#ffb000] bg-[#ffb000] px-6 py-3 text-xs sm:text-sm font-bold text-[#0a0914] hover:text-[#0a0914]"
              >
                PRESS START — JAN TO DEC ↓
              </button>
            </ArcadeMagnetic>
          </motion.div>

          <p className="font-pixel text-[10px] uppercase tracking-widest text-[#8f84b3]">
            Click sky for pixel sparks · Press J / K to step months
          </p>
        </motion.div>
      </section>

      {/* Scroll-linked kinetic arcade ticker bridging Intro to JAN 2026 */}
      <ArcadeScrollMarquee
        items={MARQUEE_ITEMS}
        direction="left"
        scrollContainerRef={mode === "takeover" ? scrollContainerRef : undefined}
      />

      {/* =====================================================================
          CHRONOLOGICAL JAN -> DEC 2026 TIMELINE
          ===================================================================== */}
      <div
        ref={timelineWrapRef}
        className="relative mx-auto w-full max-w-[64rem] px-4 sm:px-6 md:pr-24 py-12"
      >
        {/* Continuous vertical timeline spine + timeline-local glowing scroll fill + comet playhead */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-[2.15rem] sm:left-[2.7rem] w-1 bg-[#2b244f]"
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
            className="absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 bg-[#fff4cc] shadow-[0_0_16px_4px_#ffb000] motion-reduce:hidden"
            style={{ top: "2%" }}
          />
        </div>

        <div className="flex flex-col gap-16 sm:gap-24">
          {WRAPPED_2026.timeline.map((month) => {
            const phase = stagePhases[month.id] ?? "active";
            const isActive = phase === "active";
            const isCurrentFocus = activeId === month.id;
            const monthMilestones = month.milestoneIds
              .map((id) => milestonesById.get(id))
              .filter((m): m is WrappedFamilyMilestone => Boolean(m));
            const monthPhotos = month.photoIds
              .map((id) => photosById.get(id))
              .filter((p): p is WrappedPhoto => Boolean(p));
            const commitIntensityPct = Math.max(
              6,
              Math.round((month.localCommits / PEAK_MONTH_COMMITS) * 100),
            );

            return (
              <section
                key={month.id}
                id={month.id}
                tabIndex={-1}
                aria-labelledby={`${month.id}-heading`}
                data-phase={phase}
                className="wrapped-stage relative scroll-mt-10 pl-12 sm:pl-16 focus:outline-none"
              >
                {/* Spring-pulsing 8-bit pixel month node centered on the timeline spine */}
                <motion.div
                  aria-hidden="true"
                  animate={
                    reduced
                      ? undefined
                      : {
                          scale: isCurrentFocus ? 1.18 : 1,
                          boxShadow: isCurrentFocus
                            ? `0 0 18px ${month.accent}99, 3px 3px 0 #241d47`
                            : "3px 3px 0 #241d47",
                        }
                  }
                  transition={TACTILE_SPRING}
                  className="absolute left-0.5 sm:left-0.5 top-0.5 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center border-2 bg-[#0a0914] font-pixel text-[11px] sm:text-xs font-bold"
                  style={{
                    borderColor: month.accent,
                    color: month.accent,
                  }}
                >
                  {String(month.monthNumber).padStart(2, "0")}
                </motion.div>

                <div className="flex flex-col gap-6">
                  {/* Month Header (zero redundant kicker pills — only factual month + commit stamp + power bar) */}
                  <div
                    className="wrapped-stagger space-y-2.5"
                    style={{ "--stagger-i": 0 } as CSSProperties}
                  >
                    <div className="flex flex-wrap items-center gap-3 font-pixel text-xs uppercase tracking-widest">
                      <span style={{ color: month.accent }}>{month.monthName} 2026</span>
                      <span aria-hidden="true" className="text-[#62569e]">
                        ·
                      </span>
                      <span className="text-[#b8aed0]">
                        {formatNumber(month.localCommits)} commits
                      </span>
                      <span
                        aria-hidden="true"
                        className="inline-flex h-2 w-16 overflow-hidden border border-[#342c57] bg-[#0c0a17]"
                      >
                        <motion.span
                          initial={false}
                          animate={{
                            width: hasMeasured && isActive ? `${commitIntensityPct}%` : "0%",
                          }}
                          transition={ARCADE_SPRING}
                          className="block h-full"
                          style={{ backgroundColor: month.accent }}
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

                    <h2
                      id={`${month.id}-heading`}
                      className="font-pixel text-lg sm:text-xl font-bold leading-snug text-[#f5efe6]"
                    >
                      {month.headline}
                    </h2>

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
                            className="h-full border-2 border-[#62569e] bg-[#151226]/95 p-5 shadow-[5px_5px_0_#241d47] hover:border-[#ffb000]"
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="font-pixel text-sm sm:text-base font-bold text-[#ffb000]">
                                  {ms.title}
                                </h3>
                                <span className="shrink-0 font-pixel text-[10px] text-[#b8aed0]">
                                  {ms.dateLabel}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm leading-relaxed text-[#e8e1f5]">
                                {ms.detail}
                              </p>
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
                          onOpen={openLightbox}
                        />
                      ))}
                    </div>
                  )}

                  {/* Woven-in Interactive Wrapped Stat Reveal Boss Card */}
                  {month.statReveal && (
                    <StatRevealCard
                      reveal={month.statReveal}
                      active={hasMeasured && isActive}
                      staggerIndex={monthMilestones.length + monthPhotos.length + 1}
                      onJumpToMonth={jumpToStage}
                    />
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          INTERACTIVE SHIPPED BUILDS & PERSONALITY CARTRIDGE DECK
          ===================================================================== */}
      <section
        id="wrapped-builds"
        tabIndex={-1}
        aria-labelledby="wrapped-builds-heading"
        data-phase={stagePhases["wrapped-builds"] ?? "active"}
        className="wrapped-stage mx-auto w-full max-w-[64rem] px-4 sm:px-6 md:pr-24 py-12 focus:outline-none"
      >
        <div className="border-2 border-[#62569e] bg-[#131024] p-6 sm:p-8 shadow-[6px_6px_0_#241d47] space-y-6">
          <div className="wrapped-stagger space-y-2" style={{ "--stagger-i": 0 } as CSSProperties}>
            <h2
              id="wrapped-builds-heading"
              className="font-pixel text-xl sm:text-2xl font-bold text-[#ffb000]"
            >
              {WRAPPED_2026.personality.archetype} — 10 Things I Shipped in 2026
            </h2>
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
                  { id: "other", label: "C++ / QML" },
                ] as const
              ).map((tab) => {
                const isActive = buildFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setBuildFilter(tab.id)}
                    className={`relative border-2 px-3 py-1 font-pixel text-[10px] uppercase tracking-wider transition-colors ${
                      isActive
                        ? "border-[#ffb000] text-[#0a0914]"
                        : "border-[#4d4282] bg-[#0c0a17] text-[#cfc7df] hover:border-[#00e5ff]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="wrapped-build-filter"
                        transition={TACTILE_SPRING}
                        className="absolute inset-0 bg-[#ffb000]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="inline-flex border-2 border-[#4d4282] bg-[#0a0914] p-0.5">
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
                    className={`relative px-2.5 py-1 font-pixel text-[10px] uppercase tracking-wider transition-colors ${
                      isActive ? "text-[#0a0914]" : "text-[#b8aed0] hover:text-[#f5efe6]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="wrapped-build-sort"
                        transition={TACTILE_SPRING}
                        className="absolute inset-0 bg-[#00e5ff]"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((proj) => {
                const barPct = Math.max(8, Math.round((proj.commits / maxProjectCommits) * 100));
                return (
                  <motion.div
                    key={proj.id}
                    layout
                    initial={reduced ? undefined : { opacity: 0, scale: 0.94, y: 12 }}
                    animate={reduced ? undefined : { opacity: 1, scale: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, scale: 0.94 }}
                    transition={ARCADE_SPRING}
                    className="h-full"
                  >
                    <ArcadeTiltCard
                      maxTilt={4}
                      spotlightColor="rgba(0, 229, 255, 0.2)"
                      className="h-full border-2 border-[#4d4282] bg-[#0c0a17] p-4 flex flex-col justify-between gap-2.5 hover:border-[#00e5ff]"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-pixel text-sm font-bold text-[#f5efe6]">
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
                        <div className="h-1.5 w-full bg-[#1a1533] overflow-hidden">
                          <motion.div
                            initial={false}
                            animate={{ width: `${barPct}%` }}
                            transition={ARCADE_SPRING}
                            className="h-full bg-gradient-to-r from-[#00e5ff] to-[#ffb000]"
                          />
                        </div>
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
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          FINALE: 8-BIT ARCADE HIGH-SCORE CARTRIDGE + PIXEL CONFETTI + HANDOFF
          ===================================================================== */}
      <section
        id="wrapped-finale"
        tabIndex={-1}
        aria-labelledby="wrapped-finale-heading"
        data-phase={stagePhases["wrapped-finale"] ?? "active"}
        className="wrapped-stage relative mx-auto flex min-h-[80dvh] w-full max-w-[56rem] flex-col items-center justify-center px-4 md:px-24 py-16 pb-24 text-center focus:outline-none"
      >
        <ArcadeConfettiBurst triggerKey={confettiKey} />

        <ArcadeTiltCard
          maxTilt={4}
          spotlightColor="rgba(56, 242, 133, 0.2)"
          className="w-full border-4 border-[#ffb000] bg-[#131024] p-6 sm:p-10 shadow-[10px_10px_0_#241d47] space-y-6"
        >
          <motion.button
            type="button"
            onClick={() => setConfettiKey((k) => k + 1)}
            whileHover={reduced ? undefined : { scale: 1.05 }}
            whileTap={reduced ? undefined : { scale: 0.95 }}
            transition={TACTILE_SPRING}
            aria-label="Replay 2026 Stage Clear confetti burst"
            className="font-arcade text-xl sm:text-3xl text-[#38f285] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38f285]"
          >
            2026 STAGE CLEAR
          </motion.button>

          <h2
            id="wrapped-finale-heading"
            className="font-pixel text-2xl sm:text-3xl font-bold text-[#f5efe6]"
          >
            Michael C. Hurley · Canton, NC
          </h2>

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
                whileHover={reduced ? undefined : { y: -3, borderColor: stat.c }}
                transition={TACTILE_SPRING}
                className="border-2 border-[#4d4282] bg-[#0a0914] p-3"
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
                {copied ? "Link Copied!" : "Copy Wrapped Link"}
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

      {/* Accessible Spring-Animated Swipeable Photo Lightbox with Filmstrip Scrubber */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            key="wrapped-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxPhoto.caption}
            initial={reduced ? undefined : { opacity: 0 }}
            animate={reduced ? undefined : { opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-3 sm:p-4 backdrop-blur-sm"
            onClick={closeLightbox}
          >
            <motion.div
              ref={lightboxDialogRef}
              initial={reduced ? undefined : { opacity: 0, scale: 0.92, y: 16 }}
              animate={reduced ? undefined : { opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.94, y: 12 }}
              transition={ARCADE_SPRING}
              className="relative max-w-[56rem] w-full border-2 border-[#ffb000] bg-[#0c0a17] p-3 sm:p-4 shadow-[8px_8px_0_#241d47]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-pixel text-xs text-[#ffb000]">
                  {lightboxPhoto.dateLabel} · {lightboxPhoto.month}
                  {lightboxIndex >= 0
                    ? ` (${lightboxIndex + 1} / ${WRAPPED_2026.photos.length})`
                    : ""}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous photo"
                    className="border-2 border-[#62569e] bg-[#151226] px-2.5 py-1 font-pixel text-xs text-[#f5efe6] hover:border-[#ffb000] hover:text-[#ffb000]"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next photo"
                    className="border-2 border-[#62569e] bg-[#151226] px-2.5 py-1 font-pixel text-xs text-[#f5efe6] hover:border-[#ffb000] hover:text-[#ffb000]"
                  >
                    Next →
                  </button>
                  <button
                    ref={lightboxCloseRef}
                    type="button"
                    onClick={closeLightbox}
                    aria-label="Close photo"
                    className="border-2 border-[#62569e] bg-[#151226] px-3 py-1 font-pixel text-xs text-[#f5efe6] hover:border-[#ffb000] hover:text-[#ffb000]"
                  >
                    ESC ×
                  </button>
                </div>
              </div>

              <div className="relative max-h-[64dvh] overflow-hidden bg-[#05040a] flex items-center justify-center select-none">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={lightboxPhoto.id}
                    drag={reduced ? false : "x"}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.22}
                    onDragEnd={handleLightboxDragEnd}
                    initial={reduced ? undefined : { opacity: 0, x: lightboxDirection * 56 }}
                    animate={reduced ? undefined : { opacity: 1, x: 0 }}
                    exit={reduced ? undefined : { opacity: 0, x: -lightboxDirection * 56 }}
                    transition={ARCADE_SPRING}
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
                        className="max-h-[64dvh] w-auto object-contain"
                      />
                    </picture>
                  </motion.div>
                </AnimatePresence>
              </div>

              <p className="mt-3 text-xs sm:text-sm text-[#f5efe6]">{lightboxPhoto.caption}</p>

              {/* Interactive 20-Photo Arcade Filmstrip Scrubber */}
              <div
                className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 pt-2 border-t border-[#2d2652]"
                aria-label="Jump to photo"
              >
                {WRAPPED_2026.photos.map((thumb, idx) => {
                  const isCurrent = thumb.id === lightboxPhoto.id;
                  return (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => selectLightboxPhoto(thumb, lightboxIndex, idx)}
                      aria-label={`View photo ${idx + 1}: ${thumb.dateLabel}`}
                      aria-pressed={isCurrent}
                      className={`relative h-10 w-12 shrink-0 overflow-hidden border-2 transition-transform ${
                        isCurrent
                          ? "border-[#ffb000] scale-105"
                          : "border-[#342c57] opacity-60 hover:opacity-100 hover:border-[#00e5ff]"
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
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
