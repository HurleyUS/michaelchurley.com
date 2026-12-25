"use client";

import Link from "next/link";
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode, RefObject } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArcadePixelField } from "@/components/arcade/arcade-pixel-field";
import { ChiptuneToggle } from "@/components/arcade/chiptune-toggle";
import { PixelWordmark } from "@/components/arcade/pixel-wordmark";
import {
  WRAPPED_2026,
  WRAPPED_STORAGE_KEY,
  type WrappedFamilyMilestone,
  type WrappedPhoto,
  type WrappedStatReveal,
} from "@/lib/wrapped-2026-data";

type WrappedMode = "takeover" | "standalone";
type StagePhase = "before" | "active" | "after";

const LIGHTBOX_FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}

/** Interactive 3D tilt + phosphor spotlight wrapper (disabled under reduced-motion or coarse pointer). */
function ArcadeTiltCard({
  children,
  className = "",
  maxTilt = 5,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse") return;
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / Math.max(1, rect.width);
      const py = (e.clientY - rect.top) / Math.max(1, rect.height);
      const ry = (px - 0.5) * maxTilt * 2;
      const rx = (0.5 - py) * maxTilt * 2;
      el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    },
    [maxTilt],
  );

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }, []);

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`arcade-tilt-card ${className}`}
    >
      {children}
    </div>
  );
}

/** Animated arcade counter that ticks up cleanly once its stage enters the viewport. */
function ArcadeCounter({
  target,
  active,
  suffix = "",
}: {
  target: number;
  active: boolean;
  suffix?: string;
}) {
  const [val, setVal] = useState(target);
  const playedRef = useRef(false);

  useEffect(() => {
    if (!active || playedRef.current) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playedRef.current = true;
      setVal(target);
      return;
    }

    const duration = 760;
    const start = performance.now();
    let raf = 0;
    let finished = false;

    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - (1 - t) ** 3;
      setVal(Math.round(target * eased));
      if (t < 1) {
        raf = window.requestAnimationFrame(step);
      } else {
        finished = true;
        playedRef.current = true;
        setVal(target);
      }
    };

    setVal(0);
    raf = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(raf);
      if (!finished) {
        setVal(target);
      }
    };
  }, [active, target]);

  return (
    <span>
      {formatNumber(val)}
      {suffix}
    </span>
  );
}

/** Woven-in Wrapped Stat Reveal Boss Card inside the chronological timeline. */
function StatRevealCard({
  reveal,
  active,
  staggerIndex,
}: {
  reveal: WrappedStatReveal;
  active: boolean;
  staggerIndex: number;
}) {
  const maxRepo = WRAPPED_2026.topRepos[0]?.human ?? 1399;
  const maxLang = WRAPPED_2026.languages[0]?.commits ?? 4343;

  return (
    <div className="wrapped-stagger" style={{ "--stagger-i": staggerIndex } as CSSProperties}>
      <ArcadeTiltCard
        maxTilt={4}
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

          {/* Rich compact visual tied to the specific stat reveal */}
          {reveal.kind === "fleet" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              {WRAPPED_2026.machines.map((m) => (
                <div
                  key={m.name}
                  className="border-2 border-[#4d4282] bg-[#0c0a17] p-2.5 flex flex-col gap-1"
                >
                  <span className="font-pixel text-[11px] font-bold text-[#ffb000] truncate">
                    {m.name}
                  </span>
                  <span className="text-[10px] text-[#b8aed0]">{m.os}</span>
                  <span className="font-mono text-xs font-bold text-[#f5efe6]">
                    {formatNumber(m.totalCommits)} commits
                  </span>
                </div>
              ))}
            </div>
          )}

          {reveal.kind === "languages" && (
            <div className="space-y-2.5 pt-2">
              {WRAPPED_2026.languages.map((lang) => {
                const pct = Math.max(6, Math.round((lang.commits / maxLang) * 100));
                return (
                  <div key={lang.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-pixel text-[11px] text-[#f5efe6]">{lang.name}</span>
                      <span className="font-mono text-[11px] text-[#cfc7df]">
                        {formatNumber(lang.commits)} ({lang.repos} repos)
                      </span>
                    </div>
                    <div className="h-3 w-full border border-[#4d4282] bg-[#0a0914] p-0.5">
                      <div
                        className="h-full transition-all duration-700 motion-reduce:transition-none"
                        style={{
                          width: active ? `${pct}%` : "0%",
                          backgroundColor: lang.accent,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {reveal.kind === "social" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {WRAPPED_2026.social.highlights.map((post) => (
                <a
                  key={post.id}
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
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
                </a>
              ))}
            </div>
          )}

          {reveal.kind === "releases" && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {WRAPPED_2026.releasesBreakdown.map((rel) => (
                  <div
                    key={rel.name}
                    className="border-2 border-[#4d4282] bg-[#0c0a17] p-2.5 flex flex-col gap-1"
                  >
                    <span className="font-pixel text-sm font-bold text-[#ff2e88]">{rel.count}</span>
                    <span className="font-mono text-[11px] font-bold text-[#f5efe6] truncate">
                      {rel.name}
                    </span>
                    <span className="text-[10px] text-[#b8aed0] leading-snug">{rel.note}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <p className="font-pixel text-[10px] uppercase tracking-wider text-[#b8aed0]">
                  Top repos by local commits
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {WRAPPED_2026.topRepos.slice(0, 6).map((repo) => {
                    const pct = Math.max(10, Math.round((repo.human / maxRepo) * 100));
                    return (
                      <div
                        key={repo.name}
                        className="border border-[#4d4282] bg-[#0c0a17] px-3 py-2 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-[#f5efe6] truncate">
                            {repo.name}
                          </span>
                          <span className="font-pixel text-[10px] text-[#ff2e88] shrink-0">
                            {formatNumber(repo.human)} commits
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#1a1533]">
                          <div
                            className="h-full bg-[#ff2e88] transition-all duration-700 motion-reduce:transition-none"
                            style={{ width: active ? `${pct}%` : "0%" }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {reveal.kind === "streak" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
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
          )}
        </div>
      </ArcadeTiltCard>
    </div>
  );
}

/** Interactive 8-bit framed photo card with separate stagger wrapper + 3D mouse tilt + lightbox trigger. */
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
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </picture>
            <span
              className="absolute bottom-2 left-2 border border-[#0a0914] px-2 py-0.5 font-pixel text-[10px] font-bold uppercase text-[#0a0914] shadow-[2px_2px_0_#040308]"
              style={{ backgroundColor: accent }}
            >
              {photo.dateLabel}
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

export function Wrapped2026({
  mode,
  onFinishTakeover,
  scrollContainerRef,
}: {
  mode: WrappedMode;
  onFinishTakeover?: () => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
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
  const [copied, setCopied] = useState(false);

  // Refs driven directly outside React render loop (zero pointermove/scroll re-renders)
  const cursorGlowRef = useRef<HTMLDivElement | null>(null);
  const introInnerRef = useRef<HTMLDivElement | null>(null);
  const timelineWrapRef = useRef<HTMLDivElement | null>(null);
  const spineFillRef = useRef<HTMLDivElement | null>(null);
  const desktopProgressRef = useRef<HTMLDivElement | null>(null);
  const mobileProgressRef = useRef<HTMLDivElement | null>(null);
  const mobilePctRef = useRef<HTMLSpanElement | null>(null);

  // Lightbox focus management refs
  const lightboxDialogRef = useRef<HTMLDivElement | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);
  const lightboxTriggerRef = useRef<HTMLElement | null>(null);

  const photosById = useMemo(
    () => new Map<string, WrappedPhoto>(WRAPPED_2026.photos.map((p) => [p.id, p])),
    [],
  );
  const milestonesById = useMemo(
    () =>
      new Map<string, WrappedFamilyMilestone>(WRAPPED_2026.familyMilestones.map((m) => [m.id, m])),
    [],
  );

  const openLightbox = useCallback((photo: WrappedPhoto, trigger: HTMLButtonElement | null) => {
    lightboxTriggerRef.current = trigger;
    setLightboxPhoto(photo);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxPhoto(null);
    const trigger = lightboxTriggerRef.current;
    lightboxTriggerRef.current = null;
    if (trigger && trigger.isConnected) {
      window.requestAnimationFrame(() => trigger.focus());
    }
  }, []);

  const stepLightbox = useCallback((delta: number) => {
    setLightboxPhoto((current) => {
      if (!current) return null;
      const all = WRAPPED_2026.photos;
      const idx = all.findIndex((p) => p.id === current.id);
      if (idx < 0) return current;
      return all[(idx + delta + all.length) % all.length] ?? current;
    });
  }, []);

  // Scroll-driven stage choreography + timeline-local spine progress (minimal React state updates)
  useEffect(() => {
    const scroller = mode === "takeover" ? scrollContainerRef?.current : null;
    const reducedMql = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const measure = () => {
      const reduced = reducedMql.matches;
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

      // Timeline-local progress so the vertical spine aligns cleanly with JAN..DEC
      if (timelineWrapRef.current && spineFillRef.current) {
        const tRect = timelineWrapRef.current.getBoundingClientRect();
        const tTop = tRect.top - containerTop;
        const timelineSpan = Math.max(1, tRect.height - vh * 0.45);
        const timelineProgress = Math.min(1, Math.max(0.02, (vh * 0.45 - tTop) / timelineSpan));
        spineFillRef.current.style.transform = `scaleY(${timelineProgress.toFixed(4)})`;
      }

      // Coarse-pointer scroll fallback parallax on intro block when deviceorientation isn't active
      if (introInnerRef.current) {
        if (reduced) {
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
        if (reduced) {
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

  const jumpToStage = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    el.focus({ preventScroll: true });
  }, []);

  const handleCopyShareLink = useCallback(async () => {
    try {
      const url = "https://www.michaelchurley.com/wrapped/2026";
      await navigator.clipboard.writeText(url);
      setCopied(true);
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
            "radial-gradient(circle, rgba(255, 176, 0, 0.12), rgba(255, 46, 136, 0.04) 40%, transparent 70%)",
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
        {mode === "takeover" ? (
          <button
            type="button"
            onClick={handleEnterSite}
            data-testid="wrapped-skip-button"
            className="border-2 border-[#ffb000] bg-[#0a0914]/92 px-3.5 py-2 font-pixel text-[11px] font-bold uppercase tracking-wider text-[#ffb000] shadow-[3px_3px_0_#241d47] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#ffb000] hover:text-[#0a0914] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb000] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0"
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
            className="inline-flex items-center border-2 border-[#62569e] bg-[#0a0914]/92 px-3.5 py-2 font-pixel text-[11px] font-bold uppercase tracking-wider text-[#f5efe6] no-underline shadow-[3px_3px_0_#241d47] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#ffb000] hover:text-[#ffb000] hover:no-underline motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0"
          >
            ← Site
          </Link>
        )}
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
                className={`group flex min-h-[24px] items-center gap-2 px-1.5 py-0.5 font-pixel text-[10px] tracking-wider transition-colors ${
                  isActive ? "text-[#ffb000]" : "text-[#b8aed0] hover:text-[#f5efe6]"
                }`}
              >
                <span>{m.monthShort}</span>
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 transition-transform motion-reduce:transition-none"
                  style={{
                    backgroundColor: isActive ? m.accent : "#4d4282",
                    transform: isActive ? "scale(1.35)" : "scale(1)",
                  }}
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
        id="wrapped-intro"
        tabIndex={-1}
        data-phase={stagePhases["wrapped-intro"] ?? "active"}
        className="wrapped-stage relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-4 md:px-24 py-16 text-center focus:outline-none"
      >
        <ArcadePixelField variant="wrapped" className="absolute inset-0 h-full w-full opacity-95" />

        <div
          ref={introInnerRef}
          className="relative z-10 mx-auto flex w-full max-w-[56rem] flex-col items-center gap-6"
        >
          <PixelWordmark
            text="2026 WRAPPED"
            className="w-[300px] sm:w-[540px] md:w-[680px] max-w-full"
          />

          <h1 className="font-pixel text-xl sm:text-3xl font-bold tracking-tight text-[#f5efe6]">
            Michael C. Hurley — Jan to Dec 2026
          </h1>

          <p className="max-w-[42rem] text-xs sm:text-base leading-relaxed text-[#dfd8ee]">
            Twelve months out of my house on Music Drive in Canton, NC — China, Lilu, Easton, Eli,
            Blue Ridge waterfalls, Friday nights at Pisgah, our Venice Beach anniversary, four Linux
            &amp; Mac boxes humming, and {formatNumber(WRAPPED_2026.headline.humanCommits)} commits
            stitched into one 8-bit timeline.
          </p>

          {/* Compact 4-stat preview strip */}
          <div className="grid w-full max-w-[48rem] grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[
              {
                v: String(WRAPPED_2026.headline.familyMilestonesCount),
                k: "Family Milestones",
                c: "#ffb000",
              },
              {
                v: String(WRAPPED_2026.headline.peoplePhotosCount),
                k: "Family Photos",
                c: "#ff2e88",
              },
              {
                v: formatNumber(WRAPPED_2026.headline.humanCommits),
                k: "Local Commits",
                c: "#00e5ff",
              },
              {
                v: `${WRAPPED_2026.headline.longestStreakDays}d`,
                k: "Longest Streak",
                c: "#38f285",
              },
            ].map((item) => (
              <div
                key={item.k}
                className="border-2 border-[#62569e] bg-[#120f24]/90 p-3 shadow-[4px_4px_0_#241d47]"
              >
                <div className="font-arcade text-base sm:text-lg" style={{ color: item.c }}>
                  {item.v}
                </div>
                <div className="mt-1 font-pixel text-[10px] uppercase tracking-wider text-[#cfc7df]">
                  {item.k}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              type="button"
              onClick={() => jumpToStage("month-01")}
              className="arcade-btn border-[#ffb000] bg-[#ffb000] px-6 py-3 text-xs sm:text-sm font-bold text-[#0a0914] hover:text-[#0a0914]"
            >
              PRESS START — JAN TO DEC ↓
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHRONOLOGICAL JAN -> DEC 2026 TIMELINE
          ===================================================================== */}
      <div
        ref={timelineWrapRef}
        className="relative mx-auto w-full max-w-[64rem] px-4 sm:px-6 md:pr-24 py-12"
      >
        {/* Continuous vertical timeline spine + timeline-local glowing scroll fill */}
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
        </div>

        <div className="flex flex-col gap-16 sm:gap-24">
          {WRAPPED_2026.timeline.map((month) => {
            const phase = stagePhases[month.id] ?? "active";
            const isActive = phase === "active";
            const monthMilestones = month.milestoneIds
              .map((id) => milestonesById.get(id))
              .filter((m): m is WrappedFamilyMilestone => Boolean(m));
            const monthPhotos = month.photoIds
              .map((id) => photosById.get(id))
              .filter((p): p is WrappedPhoto => Boolean(p));

            return (
              <section
                key={month.id}
                id={month.id}
                tabIndex={-1}
                aria-labelledby={`${month.id}-heading`}
                data-phase={phase}
                className="wrapped-stage relative scroll-mt-10 pl-12 sm:pl-16 focus:outline-none"
              >
                {/* Glowing 8-bit pixel month node centered on the timeline spine */}
                <div
                  aria-hidden="true"
                  className="absolute left-0.5 sm:left-0.5 top-0.5 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center border-2 bg-[#0a0914] font-pixel text-[11px] sm:text-xs font-bold shadow-[3px_3px_0_#241d47]"
                  style={{
                    borderColor: month.accent,
                    color: month.accent,
                  }}
                >
                  {String(month.monthNumber).padStart(2, "0")}
                </div>

                <div className="flex flex-col gap-6">
                  {/* Month Header (zero redundant kicker pills — only factual month + commit stamp) */}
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
                            maxTilt={4}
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

                  {/* Woven-in Wrapped Stat Reveal Boss Card */}
                  {month.statReveal && (
                    <StatRevealCard
                      reveal={month.statReveal}
                      active={hasMeasured && isActive}
                      staggerIndex={monthMilestones.length + monthPhotos.length + 1}
                    />
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          COMPACT SHIPPED BUILDS & PERSONALITY CHECKPOINT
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {WRAPPED_2026.projects.map((proj, pIdx) => (
              <div
                key={proj.id}
                className="wrapped-stagger"
                style={{ "--stagger-i": (pIdx % 4) + 1 } as CSSProperties}
              >
                <div className="h-full border-2 border-[#4d4282] bg-[#0c0a17] p-4 flex flex-col justify-between gap-2 hover:border-[#00e5ff] transition-colors">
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
                  <div className="flex items-center justify-between text-[10px] text-[#b8aed0] pt-1 border-t border-[#2d2652]">
                    <span>{proj.lang}</span>
                    <span>{proj.releases ?? proj.dates}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          FINALE: 8-BIT ARCADE HIGH-SCORE CARTRIDGE + HANDOFF TO NORMAL HOME
          ===================================================================== */}
      <section
        id="wrapped-finale"
        tabIndex={-1}
        aria-labelledby="wrapped-finale-heading"
        data-phase={stagePhases["wrapped-finale"] ?? "active"}
        className="wrapped-stage mx-auto flex min-h-[80dvh] w-full max-w-[56rem] flex-col items-center justify-center px-4 md:px-24 py-16 pb-24 text-center focus:outline-none"
      >
        <ArcadeTiltCard
          maxTilt={4}
          className="w-full border-4 border-[#ffb000] bg-[#131024] p-6 sm:p-10 shadow-[10px_10px_0_#241d47] space-y-6"
        >
          <div className="font-arcade text-xl sm:text-3xl text-[#38f285]">2026 STAGE CLEAR</div>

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
                v: formatNumber(WRAPPED_2026.headline.humanCommits),
                c: "#ffb000",
              },
              {
                k: "GitHub Contribs",
                v: formatNumber(WRAPPED_2026.headline.githubContributions),
                c: "#00e5ff",
              },
              { k: "Active Repos", v: String(WRAPPED_2026.headline.activeRepos), c: "#38f285" },
              {
                k: "Family Milestones",
                v: String(WRAPPED_2026.headline.familyMilestonesCount),
                c: "#ff2e88",
              },
              {
                k: "Family Photos",
                v: String(WRAPPED_2026.headline.peoplePhotosCount),
                c: "#ffb000",
              },
              {
                k: "X Impressions",
                v: formatNumber(WRAPPED_2026.social.impressions),
                c: "#a855f7",
              },
            ].map((stat) => (
              <div key={stat.k} className="border-2 border-[#4d4282] bg-[#0a0914] p-3">
                <div
                  className="font-pixel text-base sm:text-lg font-bold"
                  style={{ color: stat.c }}
                >
                  {stat.v}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-[#b8aed0]">{stat.k}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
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

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="arcade-btn border-[#00e5ff] bg-[#0c0a17] px-5 py-3 text-xs text-[#00e5ff] hover:bg-[#00e5ff] hover:text-[#0a0914]"
            >
              {copied ? "Link Copied!" : "Copy Wrapped Link"}
            </button>

            <button
              type="button"
              onClick={() => jumpToStage("wrapped-intro")}
              className="arcade-btn border-[#62569e] bg-[#0c0a17] px-5 py-3 text-xs text-[#f5efe6] hover:border-[#ffb000] hover:text-[#ffb000]"
            >
              ↑ Replay from Jan
            </button>
          </div>

          <p className="pt-2 text-[11px] leading-relaxed text-[#b8aed0]">
            {WRAPPED_2026.sourcesSummary}
          </p>
        </ArcadeTiltCard>
      </section>

      {/* Accessible Photo Lightbox with Focus Trap, Restore, and Prev/Next Controls */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.caption}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={closeLightbox}
        >
          <div
            ref={lightboxDialogRef}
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
            <div className="max-h-[72dvh] overflow-hidden bg-[#05040a] flex items-center justify-center">
              <picture>
                <source srcSet={lightboxPhoto.avif} type="image/avif" />
                <img
                  src={lightboxPhoto.webp}
                  alt={lightboxPhoto.caption}
                  width={lightboxPhoto.width}
                  height={lightboxPhoto.height}
                  className="max-h-[72dvh] w-auto object-contain"
                />
              </picture>
            </div>
            <p className="mt-3 text-xs sm:text-sm text-[#f5efe6]">{lightboxPhoto.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
}
