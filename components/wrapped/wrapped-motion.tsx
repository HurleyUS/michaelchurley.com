"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useAnimate,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import type { ReactNode, PointerEvent as ReactPointerEvent, RefObject } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PixelWordmark } from "@/components/arcade/pixel-wordmark";
import { useFinePointer, useSafeReducedMotion } from "@/components/wrapped/wrapped-media";
import { ArcadeSprite, type ArcadeSpriteKind } from "@/components/wrapped/wrapped-sprites";

export { useFinePointer, useSafeReducedMotion };

export const ARCADE_SPRING = {
  type: "spring" as const,
  stiffness: 300,
  damping: 26,
  mass: 0.85,
};

export const TACTILE_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 26,
};

export const SLAM_SPRING = {
  type: "spring" as const,
  stiffness: 520,
  damping: 18,
  mass: 0.72,
};

const CONFETTI_COLORS = ["#ffb000", "#ff2e88", "#00e5ff", "#38f285", "#a855f7", "#ffd34e"];

const CONFETTI_PARTICLES = Array.from({ length: 36 }, (_, i) => {
  const angle = -Math.PI * 0.92 + (i / 35) * Math.PI * 0.84 + ((i % 3) - 1) * 0.08;
  const speed = 135 + ((i * 59) % 230);
  return {
    id: i,
    tx: Math.cos(angle) * speed,
    ty: Math.sin(angle) * speed - 54,
    rot: ((i * 73) % 360) - 180,
    size: i % 4 === 0 ? 10 : i % 2 === 0 ? 8 : 6,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length] ?? "#ffb000",
    delay: (i % 8) * 0.02,
  };
});

const WORDMARK_SPARKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 12;
  const dist = 64 + (i % 3) * 28;
  return {
    id: i,
    tx: Math.cos(angle) * dist * 1.9,
    ty: Math.sin(angle) * dist * 0.85,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length] ?? "#ffb000",
    size: i % 2 === 0 ? 7 : 5,
  };
});

const PIXEL_DISSOLVE_TILES = Array.from({ length: 12 }, (_, i) => i);
const WARP_BANDS = Array.from({ length: 6 }, (_, i) => i);

const PARALLAX_GLYPHS_FAR = [
  { id: "f1", left: "4%", top: "6%", glyph: "+", color: "#62569e" },
  { id: "f2", left: "92%", top: "14%", glyph: "▪", color: "#ffb000" },
  { id: "f3", left: "8%", top: "28%", glyph: "◆", color: "#00e5ff" },
  { id: "f4", left: "89%", top: "39%", glyph: "+", color: "#ff2e88" },
  { id: "f5", left: "6%", top: "54%", glyph: "▪", color: "#38f285" },
  { id: "f6", left: "94%", top: "68%", glyph: "◆", color: "#a855f7" },
  { id: "f7", left: "7%", top: "82%", glyph: "+", color: "#ffb000" },
  { id: "f8", left: "91%", top: "93%", glyph: "▪", color: "#00e5ff" },
] as const;

const PARALLAX_GLYPHS_NEAR = [
  { id: "n1", left: "86%", top: "9%", glyph: "✦", color: "#ffb000" },
  { id: "n2", left: "3%", top: "22%", glyph: "✦", color: "#ff2e88" },
  { id: "n3", left: "95%", top: "48%", glyph: "✦", color: "#00e5ff" },
  { id: "n4", left: "4%", top: "66%", glyph: "✦", color: "#38f285" },
  { id: "n5", left: "88%", top: "84%", glyph: "✦", color: "#ffb000" },
] as const;

/**
 * Spring-damped 3D tilt + phosphor spotlight + arcade lock-on corners card.
 * Caches bounds on pointer enter; disables tilt on touch and reduced motion.
 */
export function ArcadeTiltCard({
  children,
  className = "",
  maxTilt = 6,
  spotlightColor = "rgba(255, 176, 0, 0.18)",
  showCorners = false,
  cornerColor = "#ffb000",
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  spotlightColor?: string;
  showCorners?: boolean;
  cornerColor?: string;
  interactive?: boolean;
}) {
  const reduced = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const ref = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const hoveredRef = useRef(false);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const scaleMv = useMotionValue(1);
  const yMv = useMotionValue(0);
  const springRx = useSpring(rx, { stiffness: 300, damping: 22 });
  const springRy = useSpring(ry, { stiffness: 300, damping: 22 });
  const springScale = useSpring(scaleMv, TACTILE_SPRING);
  const springY = useSpring(yMv, TACTILE_SPRING);

  const onPointerEnter = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse" || !ref.current) return;
      hoveredRef.current = true;
      rectRef.current = ref.current.getBoundingClientRect();
      if (!reduced) {
        yMv.set(-4);
        scaleMv.set(1.006);
      }
    },
    [reduced, scaleMv, yMv],
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse") return;
      const el = ref.current;
      if (!el) return;
      const rect = rectRef.current ?? el.getBoundingClientRect();
      rectRef.current = rect;
      const px = (e.clientX - rect.left) / Math.max(1, rect.width);
      const py = (e.clientY - rect.top) / Math.max(1, rect.height);
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      el.style.setProperty("--spot-color", spotlightColor);
      if (reduced) return;
      ry.set((px - 0.5) * maxTilt * 2);
      rx.set((0.5 - py) * maxTilt * 2);
    },
    [maxTilt, reduced, rx, ry, spotlightColor],
  );

  const onPointerDown = useCallback(() => {
    if (interactive && !reduced) {
      scaleMv.set(0.982);
    }
  }, [interactive, reduced, scaleMv]);

  const onPointerRelease = useCallback(() => {
    scaleMv.set(hoveredRef.current && finePointer && !reduced ? 1.006 : 1);
  }, [finePointer, reduced, scaleMv]);

  const onPointerLeave = useCallback(() => {
    hoveredRef.current = false;
    rectRef.current = null;
    rx.set(0);
    ry.set(0);
    yMv.set(0);
    scaleMv.set(1);
  }, [rx, ry, scaleMv, yMv]);

  return (
    <motion.div
      ref={ref}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerRelease}
      onPointerCancel={onPointerRelease}
      onPointerLeave={onPointerLeave}
      style={
        reduced
          ? undefined
          : finePointer
            ? {
                rotateX: springRx,
                rotateY: springRy,
                y: springY,
                scale: springScale,
                transformPerspective: 920,
              }
            : interactive
              ? { scale: springScale }
              : undefined
      }
      className={`arcade-tilt-card group/tilt ${className}`}
    >
      {showCorners && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 left-1.5 z-10 h-2.5 w-2.5 border-t-2 border-l-2 opacity-0 transition-[opacity,translate] duration-200 group-hover/tilt:opacity-100 group-hover/tilt:translate-x-0.5 group-hover/tilt:translate-y-0.5 motion-reduce:hidden"
            style={{ borderColor: cornerColor }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 right-1.5 z-10 h-2.5 w-2.5 border-t-2 border-r-2 opacity-0 transition-[opacity,translate] duration-200 group-hover/tilt:opacity-100 group-hover/tilt:-translate-x-0.5 group-hover/tilt:translate-y-0.5 motion-reduce:hidden"
            style={{ borderColor: cornerColor }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 left-1.5 z-10 h-2.5 w-2.5 border-b-2 border-l-2 opacity-0 transition-[opacity,translate] duration-200 group-hover/tilt:opacity-100 group-hover/tilt:translate-x-0.5 group-hover/tilt:-translate-y-0.5 motion-reduce:hidden"
            style={{ borderColor: cornerColor }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 right-1.5 z-10 h-2.5 w-2.5 border-b-2 border-r-2 opacity-0 transition-[opacity,translate] duration-200 group-hover/tilt:opacity-100 group-hover/tilt:-translate-x-0.5 group-hover/tilt:-translate-y-0.5 motion-reduce:hidden"
            style={{ borderColor: cornerColor }}
          />
        </>
      )}
      {children}
    </motion.div>
  );
}

/** Tactile magnetic hover pull + weighty press feedback for 8-bit arcade CTA buttons. */
export function ArcadeMagnetic({
  children,
  className = "",
  strength = 0.24,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const reduced = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const ref = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const hoveredRef = useRef(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scaleMv = useMotionValue(1);
  const sx = useSpring(x, { stiffness: 360, damping: 20 });
  const sy = useSpring(y, { stiffness: 360, damping: 20 });
  const springScale = useSpring(scaleMv, TACTILE_SPRING);

  const onPointerEnter = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse" || !ref.current) return;
      hoveredRef.current = true;
      rectRef.current = ref.current.getBoundingClientRect();
      if (!reduced) scaleMv.set(1.04);
    },
    [reduced, scaleMv],
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (reduced || e.pointerType !== "mouse" || !ref.current) return;
      const rect = rectRef.current ?? ref.current.getBoundingClientRect();
      rectRef.current = rect;
      x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
      y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
    },
    [reduced, strength, x, y],
  );

  const onPointerDown = useCallback(() => {
    if (!reduced) scaleMv.set(0.95);
  }, [reduced, scaleMv]);

  const onPointerRelease = useCallback(() => {
    scaleMv.set(hoveredRef.current && finePointer && !reduced ? 1.04 : 1);
  }, [finePointer, reduced, scaleMv]);

  const onPointerLeave = useCallback(() => {
    hoveredRef.current = false;
    rectRef.current = null;
    x.set(0);
    y.set(0);
    scaleMv.set(1);
  }, [scaleMv, x, y]);

  return (
    <motion.div
      ref={ref}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerRelease}
      onPointerCancel={onPointerRelease}
      onPointerLeave={onPointerLeave}
      style={
        reduced
          ? undefined
          : finePointer
            ? { x: sx, y: sy, scale: springScale }
            : { scale: springScale }
      }
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Ref-driven 60fps arcade counter (zero React re-renders during counting).
 * Outputs exact final formatted number during SSR; StrictMode-safe replay on mount.
 */
export function ArcadeCounter({
  target,
  active,
  suffix = "",
  skipIfLateMs,
}: {
  target: number;
  active: boolean;
  suffix?: string;
  skipIfLateMs?: number;
}) {
  const reduced = useSafeReducedMotion();
  const numRef = useRef<HTMLSpanElement | null>(null);
  const playedRef = useRef(false);
  const completedRef = useRef(false);
  const [popped, setPopped] = useState(false);

  useEffect(() => {
    const formatted = `${target.toLocaleString("en-US")}${suffix}`;
    if (!active || playedRef.current) return;
    if (
      reduced ||
      (typeof skipIfLateMs === "number" &&
        typeof performance !== "undefined" &&
        performance.now() > skipIfLateMs)
    ) {
      playedRef.current = true;
      completedRef.current = true;
      if (numRef.current) numRef.current.textContent = formatted;
      return;
    }

    playedRef.current = true;
    completedRef.current = false;
    const controls = animate(0, target, {
      duration: 1.0,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        if (numRef.current) {
          numRef.current.textContent = `${Math.round(latest).toLocaleString("en-US")}${suffix}`;
        }
      },
      onComplete: () => {
        completedRef.current = true;
        if (numRef.current) numRef.current.textContent = formatted;
        setPopped(true);
      },
    });

    return () => {
      controls.stop();
      if (!completedRef.current) {
        playedRef.current = false;
      }
      if (numRef.current) numRef.current.textContent = formatted;
    };
  }, [active, reduced, suffix, target]);

  return (
    <motion.span
      ref={numRef}
      animate={popped && !reduced ? { scale: [1, 1.1, 1] } : undefined}
      transition={{ duration: 0.26, ease: "easeOut" }}
      className="inline-block tabular-nums"
    >
      {target.toLocaleString("en-US")}
      {suffix}
    </motion.span>
  );
}

/**
 * Pure GPU-composited (scaleX) horizontal arcade power meter bar with optional live shimmer glider.
 * Zero layout thrashing (never animates width).
 */
export function ArcadeMeterBar({
  pct,
  active,
  color = "#ffb000",
  gradientClass,
  shimmer = true,
  className = "h-2 w-full",
  trackClassName = "bg-[#1a1533]",
  delay = 0,
}: {
  pct: number;
  active: boolean;
  color?: string;
  gradientClass?: string;
  shimmer?: boolean;
  className?: string;
  trackClassName?: string;
  delay?: number;
}) {
  const reduced = useSafeReducedMotion();
  const clamped = Math.max(0.04, Math.min(1, pct / 100));
  const shown = active || reduced;

  return (
    <div className={`relative overflow-hidden ${trackClassName} ${className}`}>
      <motion.div
        initial={false}
        animate={{ scaleX: shown ? clamped : 0.04 }}
        transition={reduced ? { duration: 0 } : { ...ARCADE_SPRING, delay }}
        style={{
          transformOrigin: "0% 50%",
          backgroundColor: gradientClass ? undefined : color,
        }}
        className={`relative h-full w-full overflow-hidden ${gradientClass ?? ""}`}
      >
        {shimmer && active && (
          <span
            aria-hidden="true"
            className="arcade-shimmer-beam pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent motion-reduce:hidden"
          />
        )}
      </motion.div>
    </div>
  );
}

/**
 * Kinetic 8-bit arcade chapter headline.
 * Preserves verbatim semantic text via sr-only for screen readers & SSR; ripples words
 * upward cleanly with a glowing underline beam and single-active blinking cursor.
 */
export function KineticArcadeHeadline({
  text,
  active,
  accent = "#ffb000",
  as = "h2",
  id,
  className = "",
  showUnderline = true,
  showCursor = false,
}: {
  text: string;
  active: boolean;
  accent?: string;
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
  showUnderline?: boolean;
  showCursor?: boolean;
}) {
  const reduced = useSafeReducedMotion();
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    if (active && !triggered) {
      setTriggered(true);
    }
  }, [active, triggered]);

  const words = text.split(" ");
  const Tag = as;

  return (
    <div className="relative">
      <Tag id={id} className={`relative ${className}`}>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {words.map((word, idx) => (
            <span key={`${word}-${idx}`}>
              <span className="inline-block overflow-hidden align-bottom py-0.5 -my-0.5">
                <motion.span
                  initial={false}
                  animate={
                    triggered && !reduced
                      ? {
                          y: [12, 0],
                          opacity: [0.6, 1],
                        }
                      : undefined
                  }
                  transition={{
                    duration: 0.36,
                    delay: Math.min(idx * 0.022, 0.22),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              </span>
              {idx < words.length - 1 ? " " : null}
            </span>
          ))}
          {showCursor && (
            <span
              className="arcade-cursor ml-1.5 inline-block h-[0.82em] w-[0.42em] align-middle motion-reduce:hidden"
              style={{ backgroundColor: accent }}
            />
          )}
        </span>
      </Tag>

      {showUnderline && (
        <div aria-hidden="true" className="mt-2 h-[2px] w-full max-w-[14rem] bg-[#2a234c]">
          <motion.div
            initial={false}
            animate={{ scaleX: triggered || reduced ? 1 : 0 }}
            transition={
              reduced ? { duration: 0 } : { duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }
            }
            style={{
              transformOrigin: "0% 50%",
              backgroundColor: accent,
              boxShadow: `0 0 10px ${accent}88`,
            }}
            className="h-full w-full"
          />
        </div>
      )}
    </div>
  );
}

/**
 * Arcade stamp slam badge ("HIGH SCORE", "STAGE CLEAR") that drops in with 2-keyframe
 * spring overshoot (Motion v15 safe) and a pixel shock ring when entering view.
 */
export function ArcadeStampBadge({
  children,
  active,
  accent = "#ffb000",
  className = "",
  tiltDeg = -2,
}: {
  children: ReactNode;
  active: boolean;
  accent?: string;
  className?: string;
  tiltDeg?: number;
}) {
  const reduced = useSafeReducedMotion();
  const [stamped, setStamped] = useState(false);

  useEffect(() => {
    if (active && !stamped) {
      setStamped(true);
    }
  }, [active, stamped]);

  return (
    <motion.span
      initial={false}
      animate={
        stamped && !reduced
          ? {
              scale: [1.55, 1],
              rotate: [tiltDeg * 3, tiltDeg],
              opacity: [0, 1],
            }
          : { scale: 1, rotate: reduced ? 0 : tiltDeg, opacity: 1 }
      }
      transition={reduced ? { duration: 0 } : SLAM_SPRING}
      className={`relative inline-flex items-center justify-center gap-1.5 border-2 px-2 py-0.5 text-center font-pixel text-[10px] font-bold uppercase tracking-widest leading-snug ${className}`}
      style={{
        borderColor: accent,
        color: accent,
        boxShadow: "2px 2px 0 #080711",
      }}
    >
      {children}
      {stamped && !reduced && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0.9, opacity: 0.9 }}
          animate={{ scale: 1.4, opacity: 0 }}
          transition={{ duration: 0.42, ease: "easeOut" }}
          className="pointer-events-none absolute -inset-1 border-2 motion-reduce:hidden"
          style={{ borderColor: accent }}
        />
      )}
    </motion.span>
  );
}

/**
 * Scroll-driven chapter transition / stage-clear divider with an 8-bit pixel-dissolve curtain,
 * sweeping phosphor laser beam, sprite badge, and stamped act banner.
 */
export function ArcadeActDivider({
  stageLabel,
  title,
  accent = "#ffb000",
  sprite = "spark",
  clearTag,
  scrollContainerRef,
}: {
  stageLabel: string;
  title: string;
  accent?: string;
  sprite?: ArcadeSpriteKind;
  clearTag?: string;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reduced = useSafeReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, {
    root: scrollContainerRef,
    once: true,
    amount: 0.3,
  });

  return (
    <div ref={ref} aria-hidden="true" className="relative my-2 sm:my-4 py-3 select-none">
      {/* 8-bit pixel-dissolve wave across the divider */}
      <div className="mb-3 flex items-center gap-1.5">
        {PIXEL_DISSOLVE_TILES.map((idx) => {
          const restOpacity = idx % 2 === 0 ? 0.85 : 0.4;
          return (
            <motion.span
              key={idx}
              initial={false}
              animate={
                reduced
                  ? { scale: 1, opacity: restOpacity }
                  : inView
                    ? { scale: [0, 1.25, 1], opacity: [0, 1, restOpacity] }
                    : { scale: 0.4, opacity: 0.15 }
              }
              transition={
                reduced
                  ? { duration: 0 }
                  : {
                      duration: 0.36,
                      delay: idx * 0.024,
                      ease: [0.16, 1, 0.3, 1],
                    }
              }
              className="h-2 w-2 shrink-0"
              style={{
                backgroundColor:
                  idx % 3 === 0 ? accent : CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
              }}
            />
          );
        })}
        <div className="h-[2px] flex-1 bg-[#251f45] overflow-hidden">
          <motion.div
            initial={false}
            animate={{ scaleX: inView || reduced ? 1 : 0 }}
            transition={
              reduced ? { duration: 0 } : { duration: 0.58, delay: 0.1, ease: [0.16, 1, 0.3, 1] }
            }
            style={{
              transformOrigin: "0% 50%",
              backgroundColor: accent,
              boxShadow: `0 0 12px ${accent}88`,
            }}
            className="h-full w-full"
          />
        </div>
      </div>

      {/* Stage-clear / Next-act kinetic bar (wraps cleanly on 375px viewports) */}
      <motion.div
        initial={false}
        animate={reduced || inView ? { opacity: 1, x: 0 } : { opacity: 0.25, x: -14 }}
        transition={reduced ? { duration: 0 } : ARCADE_SPRING}
        className="flex flex-wrap items-center justify-between gap-2 border-2 border-[#342c57] bg-[#0e0b1f]/95 px-3.5 py-2 shadow-[4px_4px_0_#1e183b]"
        style={{ borderLeftWidth: 4, borderLeftColor: accent }}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
          <ArcadeSprite kind={sprite} size={18} accent={accent} />
          <span className="font-pixel text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#b8aed0]">
            {stageLabel}
          </span>
          <span className="font-pixel text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#f5efe6]">
            {title}
          </span>
        </div>
        {clearTag && (
          <ArcadeStampBadge active={inView} accent={accent} tiltDeg={-1.5}>
            {clearTag}
          </ArcadeStampBadge>
        )}
      </motion.div>
    </div>
  );
}

/**
 * Full-viewport non-blocking 8-bit pixel scan-blinds transition played during stage warps
 * (clicking warp tiles, right-rail months, rhythm bars, PRESS START, or J/K stepping).
 */
export function ArcadeWarpOverlay({
  warp,
}: {
  warp: { id: number; label: string; accent: string } | null;
}) {
  const reduced = useSafeReducedMotion();
  if (reduced) return null;

  return (
    <AnimatePresence>
      {warp && (
        <motion.div
          key={warp.id}
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.06 } }}
          className="pointer-events-none fixed inset-0 z-[95] flex flex-col overflow-hidden"
        >
          {WARP_BANDS.map((band) => (
            <motion.div
              key={band}
              initial={{ scaleX: 0, opacity: 0.85 }}
              animate={{ scaleX: [0, 1, 0], opacity: [0.75, 0.45, 0] }}
              transition={{
                duration: 0.36,
                delay: band * 0.016,
                times: [0, 0.35, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                transformOrigin: band % 2 === 0 ? "0% 50%" : "100% 50%",
                background: `linear-gradient(90deg, #0a0914 0%, ${warp.accent}33 50%, #0a0914 100%)`,
              }}
              className="flex-1 w-full border-y border-[#ffb000]/15"
            />
          ))}

          <motion.div
            initial={{ opacity: 0, scale: 0.86, y: 8 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.86, 1.04, 1, 0.96], y: [8, 0, 0, -8] }}
            transition={{ duration: 0.4, times: [0, 0.25, 0.72, 1], ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center px-4"
          >
            <div
              className="max-w-full border-2 bg-[#0a0914]/95 px-4 py-2 text-center font-pixel text-xs sm:text-sm font-bold uppercase tracking-[0.12em] sm:tracking-[0.2em] shadow-[6px_6px_0_#241d47]"
              style={{ borderColor: warp.accent, color: warp.accent }}
            >
              WARP &gt;&gt; {warp.label}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function TimelineParallaxInner({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    container: scrollContainerRef,
    target: ref,
    offset: ["start end", "end start"],
  });

  const farY = useTransform(scrollYProgress, [0, 1], [60, -110]);
  const nearY = useTransform(scrollYProgress, [0, 1], [120, -220]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none motion-reduce:hidden"
    >
      <motion.div style={{ y: farY }} className="absolute inset-0 opacity-35">
        {PARALLAX_GLYPHS_FAR.map((g) => (
          <span
            key={g.id}
            className="absolute font-pixel text-sm"
            style={{ left: g.left, top: g.top, color: g.color }}
          >
            {g.glyph}
          </span>
        ))}
      </motion.div>

      <motion.div style={{ y: nearY }} className="absolute inset-0 opacity-45">
        {PARALLAX_GLYPHS_NEAR.map((g) => (
          <span
            key={g.id}
            className="arcade-sprite-spark absolute font-pixel text-base"
            style={{ left: g.left, top: g.top, color: g.color }}
          >
            {g.glyph}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Multi-depth GPU parallax pixel star & geometric glyph field behind the JAN->DEC timeline.
 * Guarded so useScroll only mounts on client when reduced motion is off (zero hydration mismatch or unhydrated target ref crash).
 */
export function TimelineParallaxBackdrop({
  scrollContainerRef,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reduced = useSafeReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || reduced) return null;
  return <TimelineParallaxInner scrollContainerRef={scrollContainerRef} />;
}

function MarqueeTrackContent({ items }: { items: readonly string[] }) {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <>
      {repeated.map((label, idx) => (
        <span
          key={`${label}-${idx}`}
          className="inline-flex items-center gap-2.5 font-pixel text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#cfc7df]"
        >
          <span
            className="inline-block h-2 w-2"
            style={{
              backgroundColor: CONFETTI_COLORS[(idx % items.length) % CONFETTI_COLORS.length],
            }}
          />
          <span>{label}</span>
        </span>
      ))}
    </>
  );
}

function ArcadeScrollMarqueeLive({
  items,
  direction,
  scrollContainerRef,
}: {
  items: readonly string[];
  direction: "left" | "right";
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress, scrollY } = useScroll({
    container: scrollContainerRef,
    target: trackRef,
    offset: ["start end", "end start"],
  });

  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { stiffness: 160, damping: 28 });
  const skewX = useTransform(smoothVelocity, [-1800, 0, 1800], [-7, 0, 7]);
  // Loop runs between -25% and -50% (copy 2 of 4), so ±48px shift never exposes an empty edge
  const shift = useTransform(scrollYProgress, [0, 1], direction === "left" ? [48, -48] : [-48, 48]);
  const smoothShift = useSpring(shift, { stiffness: 120, damping: 24 });

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className="relative w-full overflow-hidden border-y-2 border-[#342c57] bg-[#0e0b1d]/92 py-2.5 select-none"
    >
      <motion.div style={{ x: smoothShift, skewX }} className="w-max">
        <div
          className={`flex w-max items-center gap-4 pr-4 whitespace-nowrap ${
            direction === "left" ? "arcade-marquee-track-left" : "arcade-marquee-track-right"
          }`}
        >
          <MarqueeTrackContent items={items} />
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Continuous ambient + scroll-velocity boosted kinetic arcade ticker ribbon.
 * Skips attaching useScroll listeners entirely under prefers-reduced-motion.
 */
export function ArcadeScrollMarquee({
  items,
  direction = "left",
  scrollContainerRef,
}: {
  items: readonly string[];
  direction?: "left" | "right";
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reduced = useSafeReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || reduced) {
    return (
      <div
        aria-hidden="true"
        className="relative w-full overflow-hidden border-y-2 border-[#342c57] bg-[#0e0b1d]/92 py-2.5 select-none"
      >
        <div className="flex w-max items-center gap-4 pr-4 whitespace-nowrap">
          <MarqueeTrackContent items={items} />
        </div>
      </div>
    );
  }

  return (
    <ArcadeScrollMarqueeLive
      items={items}
      direction={direction}
      scrollContainerRef={scrollContainerRef}
    />
  );
}

/**
 * Interactive animated PixelWordmark with idle arcade float, sweeping CRT phosphor shimmer,
 * imperative click glitch (without remounting SVG), and self-unmounting pixel spark bursts.
 */
export function InteractivePixelWordmark({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const reduced = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const [scope, animateWordmark] = useAnimate();
  const [burstId, setBurstId] = useState(0);
  const [showBurst, setShowBurst] = useState(false);
  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
        burstTimerRef.current = null;
      }
    };
  }, []);

  const handlePulse = useCallback(() => {
    if (reduced) return;
    setBurstId((c) => c + 1);
    setShowBurst(true);
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    burstTimerRef.current = window.setTimeout(() => {
      burstTimerRef.current = null;
      setShowBurst(false);
    }, 640);

    if (scope.current) {
      animateWordmark(
        scope.current,
        {
          x: [0, -6, 6, -3, 2, 0],
          scale: [1, 1.05, 0.97, 1.02, 1],
        },
        { duration: 0.38, ease: "easeOut" },
      );
    }
  }, [animateWordmark, reduced, scope]);

  return (
    <motion.button
      type="button"
      onClick={handlePulse}
      aria-label={reduced ? text : `${text} — click to pulse arcade title`}
      whileHover={finePointer && !reduced ? { scale: 1.03, y: -3 } : undefined}
      whileTap={reduced ? undefined : { scale: 0.97, y: 2 }}
      transition={ARCADE_SPRING}
      className="group relative min-w-0 max-w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb000]"
    >
      <div className="arcade-sprite-float">
        <div ref={scope} className="arcade-wordmark-glow relative overflow-hidden">
          <span aria-hidden="true">
            <PixelWordmark text={text} className={className} />
          </span>
          <span
            aria-hidden="true"
            className="arcade-shimmer-beam pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-[#fff4cc]/30 to-transparent mix-blend-screen motion-reduce:hidden"
          />
        </div>
      </div>

      <AnimatePresence>
        {!reduced && showBurst && burstId > 0 && (
          <motion.span
            key={`burst-${burstId}`}
            aria-hidden="true"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
          >
            <motion.span
              initial={{ opacity: 0.9, scale: 0.92 }}
              animate={{ opacity: 0, scale: 1.22 }}
              transition={{ duration: 0.46, ease: "easeOut" }}
              className="pointer-events-none absolute -inset-3 border-2 border-[#ffb000]"
            />
            <motion.span
              initial={{ opacity: 0.75, scale: 0.96 }}
              animate={{ opacity: 0, scale: 1.32 }}
              transition={{ duration: 0.54, delay: 0.06, ease: "easeOut" }}
              className="pointer-events-none absolute -inset-3 border-2 border-[#00e5ff]"
            />
            {WORDMARK_SPARKS.map((sp) => (
              <motion.span
                key={sp.id}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ x: sp.tx, y: sp.ty, opacity: 0, scale: 0.4 }}
                transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  width: sp.size,
                  height: sp.size,
                  backgroundColor: sp.color,
                }}
                className="absolute"
              />
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/**
 * Playful 8-bit pixel confetti burst + expanding celebration shockwave for the High-Score Finale.
 * Automatically unmounts completed particle DOM nodes after the animation finishes.
 */
export function ArcadeConfettiBurst({ triggerKey }: { triggerKey: number }) {
  const reduced = useSafeReducedMotion();
  const [activeKey, setActiveKey] = useState(0);

  useEffect(() => {
    if (reduced || triggerKey === 0) {
      setActiveKey(0);
      return;
    }
    setActiveKey(triggerKey);
    const timer = window.setTimeout(() => {
      setActiveKey(0);
    }, 1480);
    return () => window.clearTimeout(timer);
  }, [reduced, triggerKey]);

  if (reduced || activeKey === 0) return null;

  return (
    <div
      key={activeKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/3 z-20 flex justify-center overflow-visible"
    >
      <motion.span
        initial={{ scale: 0.4, opacity: 0.9 }}
        animate={{ scale: 3.2, opacity: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="absolute h-20 w-20 border-2 border-[#38f285]"
      />
      {CONFETTI_PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.5, rotate: 0 }}
          animate={{
            x: p.tx,
            y: [0, p.ty, p.ty + 170],
            opacity: [1, 1, 0],
            scale: [0.5, 1.25, 0.75],
            rotate: p.rot,
          }}
          transition={{
            duration: 1.22,
            delay: p.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
          }}
          className="absolute"
        />
      ))}
    </div>
  );
}
