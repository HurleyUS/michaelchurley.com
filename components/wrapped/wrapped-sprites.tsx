"use client";

import { motion } from "motion/react";
import { memo } from "react";
import { useFinePointer, useSafeReducedMotion } from "@/components/wrapped/wrapped-media";

export type ArcadeSpriteKind =
  | "spark"
  | "heart"
  | "rocket"
  | "mountain"
  | "trophy"
  | "bolt"
  | "wave"
  | "cartridge"
  | "flame"
  | "coin";

type SpriteDef = {
  grid: readonly string[];
  palette: Record<string, string>;
  motionClass: string;
  accentKey?: string;
};

const SPRITES: Record<ArcadeSpriteKind, SpriteDef> = {
  spark: {
    grid: ["...1...", "...1...", "..121..", "1123211", "..121..", "...1...", "...1..."],
    palette: { "1": "#ffb000", "2": "#ffe499", "3": "#ffffff" },
    motionClass: "arcade-sprite-spark",
    accentKey: "1",
  },
  heart: {
    grid: [".11.11.", "1211111", "1221111", "1111111", ".11111.", "..111..", "...1..."],
    palette: { "1": "#ff2e88", "2": "#ff9bc6" },
    motionClass: "arcade-sprite-bob",
    accentKey: "1",
  },
  rocket: {
    grid: ["...1...", "..121..", "..131..", ".11211.", "1112111", "1.454.1", "..5.5.."],
    palette: {
      "1": "#f5efe6",
      "2": "#00e5ff",
      "3": "#ff2e88",
      "4": "#ffb000",
      "5": "#ff7b29",
    },
    motionClass: "arcade-sprite-float",
  },
  mountain: {
    grid: [".....4.", "....444", "..1....", ".121...", "12221.3", "1111333", "3333333"],
    palette: {
      "1": "#62569e",
      "2": "#a5b4fc",
      "3": "#38f285",
      "4": "#ffb000",
    },
    motionClass: "arcade-sprite-float",
  },
  trophy: {
    grid: ["1111111", "1211121", "1112111", ".11111.", "..111..", "...1...", ".33333."],
    palette: { "1": "#ffb000", "2": "#fff4cc", "3": "#ff7b29" },
    motionClass: "arcade-sprite-bob",
  },
  bolt: {
    grid: ["...111.", "..121..", ".121...", "122111.", "..121..", ".121...", "11....."],
    palette: { "1": "#00e5ff", "2": "#ffffff" },
    motionClass: "arcade-sprite-spark",
    accentKey: "1",
  },
  wave: {
    grid: [".......", "..111..", ".12211.", "121..11", "1111111", "3333333", "......."],
    palette: { "1": "#00e5ff", "2": "#ffffff", "3": "#56c2ff" },
    motionClass: "arcade-sprite-float",
  },
  cartridge: {
    grid: ["1111111", "1222221", "1233321", "1234321", "1111111", "1.1.1.1", "1111111"],
    palette: {
      "1": "#62569e",
      "2": "#1a1535",
      "3": "#ffb000",
      "4": "#38f285",
    },
    motionClass: "arcade-sprite-bob",
  },
  flame: {
    grid: ["...1...", "..121..", ".12321.", ".12321.", "1233321", ".12221.", "..111.."],
    palette: { "1": "#ff2e88", "2": "#ff7b29", "3": "#fff4cc" },
    motionClass: "arcade-sprite-spark",
  },
  coin: {
    grid: ["..111..", ".12221.", "1213121", "1213121", "1213121", ".12221.", "..111.."],
    palette: { "1": "#ffb000", "2": "#ffd34e", "3": "#fff4cc" },
    motionClass: "arcade-sprite-coin",
  },
};

const MONTH_SPRITES: readonly ArcadeSpriteKind[] = [
  "spark", // Jan
  "heart", // Feb
  "bolt", // Mar
  "rocket", // Apr
  "mountain", // May
  "wave", // Jun
  "flame", // Jul
  "coin", // Aug
  "cartridge", // Sep
  "bolt", // Oct
  "trophy", // Nov
  "spark", // Dec
];

/**
 * Crisp 7x7 8-bit bitmap SVG sprite with CSS idle animation on the inner SVG
 * and spring hover hop on the outer wrapper so transforms compose cleanly.
 * Freezes cleanly under prefers-reduced-motion via CSS and JS without hydration drift.
 */
export const ArcadeSprite = memo(function ArcadeSprite({
  kind,
  size = 20,
  accent,
  className = "",
  interactive = false,
}: {
  kind: ArcadeSpriteKind;
  size?: number;
  accent?: string;
  className?: string;
  interactive?: boolean;
}) {
  const reduced = useSafeReducedMotion();
  const finePointer = useFinePointer();
  const def = SPRITES[kind];
  const rows = def.grid.length;
  const cols = def.grid[0]?.length ?? 7;

  const rects: Array<{ x: number; y: number; fill: string }> = [];
  for (let y = 0; y < rows; y += 1) {
    const line = def.grid[y] ?? "";
    for (let x = 0; x < line.length; x += 1) {
      const ch = line[x];
      if (!ch || ch === ".") continue;
      const baseFill = def.palette[ch];
      if (!baseFill) continue;
      rects.push({
        x,
        y,
        fill: def.accentKey === ch && accent ? accent : baseFill,
      });
    }
  }

  return (
    <motion.span
      aria-hidden="true"
      whileHover={interactive && finePointer && !reduced ? { y: -6, scale: 1.22 } : undefined}
      transition={{ type: "spring", stiffness: 460, damping: 20 }}
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox={`0 0 ${cols} ${rows}`}
        width={size}
        height={size}
        shapeRendering="crispEdges"
        className={`block h-full w-full overflow-visible ${def.motionClass}`}
      >
        {rects.map((r) => (
          <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={1} height={1} fill={r.fill} />
        ))}
      </svg>
    </motion.span>
  );
});

/** Thematic animated 8-bit sprite badge for each month (1-12) in the 2026 timeline. */
export const MonthSpriteBadge = memo(function MonthSpriteBadge({
  monthNumber,
  accent,
  active,
}: {
  monthNumber: number;
  accent: string;
  active: boolean;
}) {
  const reduced = useSafeReducedMotion();
  const kind = MONTH_SPRITES[(monthNumber - 1) % MONTH_SPRITES.length] ?? "spark";

  return (
    <motion.span
      aria-hidden="true"
      animate={
        reduced
          ? { scale: 1, y: 0 }
          : active
            ? { scale: [1, 1.24, 1], y: [0, -3, 0] }
            : { scale: 0.94, y: 0 }
      }
      transition={reduced ? { duration: 0 } : { duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
      className="inline-flex items-center justify-center border border-[#342c57] bg-[#0c0a17] p-1 shadow-[2px_2px_0_#241d47]"
      style={active ? { borderColor: accent, boxShadow: `0 0 10px ${accent}55` } : undefined}
    >
      <ArcadeSprite kind={kind} size={16} accent={accent} />
    </motion.span>
  );
});

/**
 * Downward-facing 8-bit arcade starship playhead that rides the JAN->DEC timeline spine
 * with flickering pixel thrusters.
 */
export const SpineShipRunner = memo(function SpineShipRunner() {
  return (
    <span aria-hidden="true" className="relative flex flex-col items-center">
      {/* Flickering thruster pixels above the downward ship */}
      <span className="arcade-thruster mb-0.5 flex flex-col items-center gap-[1px]">
        <span className="block h-1 w-1 bg-[#ff2e88]" />
        <span className="block h-1.5 w-2 bg-[#ffb000]" />
      </span>
      <svg
        viewBox="0 0 7 7"
        width={18}
        height={18}
        shapeRendering="crispEdges"
        className="block drop-shadow-[0_0_8px_rgba(255,176,0,0.85)]"
      >
        <rect x={1} y={0} width={5} height={1} fill="#ffb000" />
        <rect x={0} y={1} width={7} height={2} fill="#f5efe6" />
        <rect x={2} y={1} width={3} height={2} fill="#00e5ff" />
        <rect x={1} y={3} width={5} height={1} fill="#f5efe6" />
        <rect x={2} y={4} width={3} height={1} fill="#ffb000" />
        <rect x={3} y={5} width={1} height={2} fill="#fff4cc" />
      </svg>
    </span>
  );
});
