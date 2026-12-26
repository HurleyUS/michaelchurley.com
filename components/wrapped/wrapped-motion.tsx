"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import type { ReactNode, PointerEvent as ReactPointerEvent, RefObject } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PixelWordmark } from "@/components/arcade/pixel-wordmark";

export const ARCADE_SPRING = {
  type: "spring" as const,
  stiffness: 300,
  damping: 26,
  mass: 0.85,
};

export const TACTILE_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 28,
};

const CONFETTI_COLORS = ["#ffb000", "#ff2e88", "#00e5ff", "#38f285", "#a855f7", "#ffd34e"];

const CONFETTI_PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const angle = -Math.PI * 0.88 + (i / 27) * Math.PI * 0.76 + ((i % 3) - 1) * 0.08;
  const speed = 130 + ((i * 53) % 190);
  return {
    id: i,
    tx: Math.cos(angle) * speed,
    ty: Math.sin(angle) * speed - 40,
    rot: ((i * 71) % 360) - 180,
    size: i % 3 === 0 ? 10 : 7,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length] ?? "#ffb000",
    delay: (i % 7) * 0.025,
  };
});

/**
 * Spring-damped 3D tilt + phosphor spotlight card built for the Blue Ridge 8-Bit Arcade palette.
 * Zero React state churn on pointermove; automatically disables tilt under reduced motion.
 */
export function ArcadeTiltCard({
  children,
  className = "",
  maxTilt = 6,
  spotlightColor = "rgba(255, 176, 0, 0.18)",
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  spotlightColor?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const springRx = useSpring(rx, { stiffness: 280, damping: 24 });
  const springRy = useSpring(ry, { stiffness: 280, damping: 24 });

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse") return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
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

  const onPointerLeave = useCallback(() => {
    rx.set(0);
    ry.set(0);
  }, [rx, ry]);

  return (
    <motion.div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={
        reduced
          ? undefined
          : {
              rotateX: springRx,
              rotateY: springRy,
              transformPerspective: 920,
            }
      }
      whileHover={reduced ? undefined : { y: -4 }}
      whileTap={reduced ? undefined : { scale: 0.99 }}
      transition={TACTILE_SPRING}
      className={`arcade-tilt-card ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** Tactile magnetic hover pull + crisp press feedback for 8-bit arcade CTA buttons. */
export function ArcadeMagnetic({
  children,
  className = "",
  strength = 0.22,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 360, damping: 22 });
  const sy = useSpring(y, { stiffness: 360, damping: 22 });

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (reduced || e.pointerType !== "mouse" || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
      y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
    },
    [reduced, strength, x, y],
  );

  const onPointerLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <motion.div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={reduced ? undefined : { x: sx, y: sy }}
      whileHover={reduced ? undefined : { scale: 1.03 }}
      whileTap={reduced ? undefined : { scale: 0.95 }}
      transition={TACTILE_SPRING}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** Smooth spring-eased arcade number counter; outputs exact final number during SSR. */
export function ArcadeCounter({
  target,
  active,
  suffix = "",
}: {
  target: number;
  active: boolean;
  suffix?: string;
}) {
  const reduced = useReducedMotion();
  const [val, setVal] = useState(target);
  const playedRef = useRef(false);

  useEffect(() => {
    if (!active || playedRef.current) return;
    if (reduced) {
      playedRef.current = true;
      setVal(target);
      return;
    }

    playedRef.current = true;
    const controls = animate(0, target, {
      duration: 0.95,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setVal(Math.round(latest)),
      onComplete: () => setVal(target),
    });

    return () => {
      controls.stop();
      setVal(target);
    };
  }, [active, reduced, target]);

  return (
    <span className="tabular-nums">
      {val.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

/** Scroll-linked kinetic ticker ribbon that responds directly to scroll container velocity/progress. */
export function ArcadeScrollMarquee({
  items,
  direction = "left",
  scrollContainerRef,
}: {
  items: readonly string[];
  direction?: "left" | "right";
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}) {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    container: scrollContainerRef,
    target: trackRef,
    offset: ["start end", "end start"],
  });

  const shift = useTransform(
    scrollYProgress,
    [0, 1],
    direction === "left" ? [60, -220] : [-220, 60],
  );
  const smoothShift = useSpring(shift, { stiffness: 120, damping: 24 });
  const repeated = [...items, ...items, ...items];

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className="relative w-full overflow-hidden border-y-2 border-[#342c57] bg-[#0e0b1d]/90 py-2.5 select-none"
    >
      <motion.div
        style={reduced ? undefined : { x: smoothShift }}
        className="flex w-max items-center gap-4 whitespace-nowrap"
      >
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-2.5 font-pixel text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#cfc7df]"
          >
            <span
              className="inline-block h-2 w-2"
              style={{
                backgroundColor: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
              }}
            />
            <span>{label}</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/** Interactive animated wrapper around PixelWordmark with hover/click RGB glitch bounce & ripple. */
export function InteractivePixelWordmark({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [pulseCount, setPulseCount] = useState(0);

  return (
    <motion.button
      type="button"
      onClick={() => setPulseCount((c) => c + 1)}
      aria-label={`${text} — click to pulse arcade title`}
      initial={reduced ? undefined : { opacity: 0, y: -24, scale: 0.92 }}
      animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
      whileHover={reduced ? undefined : { scale: 1.03, y: -2 }}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={ARCADE_SPRING}
      className="group relative cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb000]"
    >
      <motion.div
        key={pulseCount}
        animate={
          reduced || pulseCount === 0
            ? undefined
            : {
                x: [0, -4, 4, -2, 0],
                scale: [1, 1.045, 0.985, 1.015, 1],
              }
        }
        transition={{ duration: 0.36, ease: "easeOut" }}
        className="arcade-wordmark-glow"
      >
        <PixelWordmark text={text} className={className} />
      </motion.div>

      <AnimatePresence>
        {!reduced && pulseCount > 0 && (
          <motion.span
            key={`ring-${pulseCount}`}
            aria-hidden="true"
            initial={{ opacity: 0.85, scale: 0.9 }}
            animate={{ opacity: 0, scale: 1.18 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="pointer-events-none absolute -inset-3 border-2 border-[#ffb000]"
          />
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/** Playful 8-bit pixel confetti burst for the High-Score Finale cartridge. */
export function ArcadeConfettiBurst({ triggerKey }: { triggerKey: number }) {
  const reduced = useReducedMotion();
  if (reduced || triggerKey === 0) return null;

  return (
    <div
      key={triggerKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-1/3 z-20 flex justify-center overflow-visible"
    >
      {CONFETTI_PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.5, rotate: 0 }}
          animate={{
            x: p.tx,
            y: [0, p.ty, p.ty + 150],
            opacity: [1, 1, 0],
            scale: [0.5, 1.2, 0.8],
            rotate: p.rot,
          }}
          transition={{
            duration: 1.15,
            delay: p.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            boxShadow: `0 0 8px ${p.color}`,
          }}
          className="absolute"
        />
      ))}
    </div>
  );
}
