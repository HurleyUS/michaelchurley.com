"use client";

import { useEffect, useRef } from "react";

type Variant = "hero" | "wrapped";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface RippleRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
}

interface ShootingComet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Star {
  gx: number;
  gy: number;
  phase: number;
  speed: number;
  colorIdx: number;
}

interface PixelCloud {
  x: number;
  y: number;
  widthCells: number;
  speed: number;
  alpha: number;
}

interface Firefly {
  x: number;
  y: number;
  phase: number;
  vy: number;
  drift: number;
  color: string;
}

interface TrailCell {
  gx: number;
  gy: number;
  alpha: number;
  color: string;
}

const PALETTE_HERO = ["#ffb000", "#ff6b2b", "#ff2e88", "#00e5ff", "#38f285"];
const PALETTE_WRAPPED = ["#ffb000", "#ff2e88", "#00e5ff", "#38f285", "#a855f7"];

const MOUNTAIN_BANDS = [
  { seed: 1.2, base: 0.72, amp: 46, fill: "#1a1535", crest: "#62569e", shift: 10 },
  { seed: 3.7, base: 0.81, amp: 38, fill: "#141028", crest: "#ff2e88", shift: 18 },
  { seed: 5.4, base: 0.89, amp: 28, fill: "#0e0c1d", crest: "#ffb000", shift: 26 },
] as const;

const MAX_SPARKS = 96;
const MAX_RIPPLES = 12;

/**
 * Interactive 8-bit Blue Ridge Arcade pixel sky + stepped mountain horizon canvas.
 * Reacts to pointer position (phosphor cell ripple + smooth ridge parallax) and clicks
 * (pixel burst sparks). Delta-time normalized, ResizeObserver-backed, pauses off-screen
 * and when occluded inside an [inert] subtree, and respects runtime prefers-reduced-motion changes.
 */
export function ArcadePixelField({
  variant = "hero",
  className = "",
}: {
  variant?: Variant;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    const colors = variant === "wrapped" ? PALETTE_WRAPPED : PALETTE_HERO;
    const cell = variant === "wrapped" ? 14 : 12;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let inView = true;
    let lastTime = 0;
    let simTime = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let targetNormX = 0;
    let targetNormY = 0;
    let normX = 0;
    let normY = 0;

    const trail = new Map<number, TrailCell>();
    const sparks: Spark[] = [];
    const ripples: RippleRing[] = [];
    const comets: ShootingComet[] = [];
    let cometCooldown = variant === "wrapped" ? 32 : 70;
    let ambientBurstCooldown = variant === "wrapped" ? 105 : 190;
    let stars: Star[] = [];
    let clouds: PixelCloud[] = [];
    let fireflies: Firefly[] = [];
    let ridgeHeights = new Int16Array(0);

    const isOccluded = () => canvas.closest("[inert]") !== null;

    const buildStars = () => {
      const cols = Math.max(12, Math.floor(width / cell));
      const rows = Math.max(8, Math.floor((height * 0.72) / cell));
      const count = Math.min(84, Math.max(28, Math.floor((cols * rows) / 48)));
      stars = Array.from({ length: count }, (_, i) => ({
        gx: (i * 37 + 11) % cols,
        gy: (i * 19 + 5) % rows,
        phase: (i * 1.37) % (Math.PI * 2),
        speed: 0.02 + (i % 5) * 0.008,
        colorIdx: i % colors.length,
      }));

      const cloudCount = variant === "wrapped" ? 5 : 3;
      clouds = Array.from({ length: cloudCount }, (_, i) => ({
        x: ((i + 0.35) / cloudCount) * width,
        y: height * (0.14 + (i % 3) * 0.14),
        widthCells: 5 + (i % 3) * 2,
        speed: 0.18 + (i % 3) * 0.11,
        alpha: 0.16 + (i % 2) * 0.06,
      }));

      const fireflyCount = variant === "wrapped" ? 18 : 10;
      fireflies = Array.from({ length: fireflyCount }, (_, i) => ({
        x: (i * 73 + 29) % Math.max(1, width),
        y: height * (0.58 + ((i * 17) % 34) / 100),
        phase: i * 0.9,
        vy: 0.22 + (i % 4) * 0.09,
        drift: 0.4 + (i % 3) * 0.22,
        color: i % 3 === 0 ? "#38f285" : i % 3 === 1 ? "#ffb000" : "#00e5ff",
      }));

      ridgeHeights = new Int16Array(Math.ceil(width / cell) + 2);
    };

    const ridgeY = (x: number, seed: number, baseRatio: number, amp: number) => {
      const n =
        Math.sin(x * 0.0045 + seed) * 0.5 +
        Math.sin(x * 0.011 + seed * 2.1) * 0.3 +
        Math.cos(x * 0.023 + seed * 0.7) * 0.2;
      return height * baseRatio + n * amp;
    };

    const drawFrame = (t: number, dtScale: number) => {
      ctx.clearRect(0, 0, width, height);
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);

      if (!reducedMotion && dtScale > 0) {
        const ease = Math.min(1, 0.09 * dtScale);
        normX += (targetNormX - normX) * ease;
        normY += (targetNormY - normY) * ease;
      }

      const ambientDriftX = reducedMotion ? 0 : Math.sin(t * 0.008) * 14;
      const topCloudH = Math.max(4, Math.round(cell * 0.6));
      const botCloudH = Math.max(6, Math.round(cell * 0.85));

      // Drifting 8-bit stepped pixel clouds (integer-snapped, non-overlapping tiers)
      for (const cloud of clouds) {
        if (!reducedMotion && dtScale > 0) {
          cloud.x += cloud.speed * dtScale;
          if (cloud.x > width + cloud.widthCells * cell) {
            cloud.x = -cloud.widthCells * cell * 1.4;
          }
        }
        const cx = Math.round((cloud.x + normX * 6) / 4) * 4;
        const cy = Math.round((cloud.y + normY * 3) / 4) * 4;
        const w = cloud.widthCells * cell;
        ctx.fillStyle = "#2b215a";
        ctx.globalAlpha = cloud.alpha;
        ctx.fillRect(cx + cell, cy - topCloudH, w - cell * 2, topCloudH);
        ctx.fillRect(cx, cy, w, botCloudH);
        ctx.fillStyle = "#62569e";
        ctx.globalAlpha = cloud.alpha * 0.8;
        ctx.fillRect(cx + cell, cy - topCloudH, w - cell * 2, 2);
      }

      // Twinkling pixel stars with occasional bright cross-glint on peak pulse
      for (const s of stars) {
        const wave = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
        const pulse = 0.24 + 0.65 * wave;
        const px = Math.round(s.gx * cell + normX * 10);
        const py = Math.round(s.gy * cell + normY * 6);
        const starColor = colors[s.colorIdx] ?? "#ffb000";
        ctx.fillStyle = starColor;
        ctx.globalAlpha = pulse * 0.62;
        ctx.fillRect(px, py, cell - 2, cell - 2);
        if (!reducedMotion && wave > 0.92) {
          ctx.fillStyle = "#fff4cc";
          ctx.globalAlpha = (wave - 0.92) * 8;
          ctx.fillRect(px + 2, py + 2, Math.max(2, cell - 6), Math.max(2, cell - 6));
        }
      }

      // Pointer phosphor cell trail (numeric key Map, zero string allocations)
      if (
        !reducedMotion &&
        pointerX >= 0 &&
        pointerY >= 0 &&
        pointerX <= width &&
        pointerY <= height
      ) {
        const gx = Math.floor(pointerX / cell);
        const gy = Math.floor(pointerY / cell);
        for (let dx = -1; dx <= 1; dx += 1) {
          for (let dy = -1; dy <= 1; dy += 1) {
            if (Math.abs(dx) + Math.abs(dy) > 1) continue;
            const cx = gx + dx;
            const cy = gy + dy;
            if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) continue;
            const key = cy * 4096 + cx;
            const nextAlpha = dx === 0 && dy === 0 ? 0.55 : 0.24;
            const prev = trail.get(key);
            if (!prev || prev.alpha < nextAlpha) {
              const color =
                colors[(Math.abs(cx + cy) + (dx === 0 && dy === 0 ? 0 : 2)) % colors.length] ??
                "#ffb000";
              trail.set(key, { gx: cx, gy: cy, alpha: nextAlpha, color });
            }
          }
        }
      }

      for (const [key, item] of trail) {
        ctx.fillStyle = item.color;
        ctx.globalAlpha = item.alpha;
        ctx.fillRect(item.gx * cell, item.gy * cell, cell - 2, cell - 2);
        item.alpha -= 0.025 * dtScale;
        if (item.alpha <= 0.01) {
          trail.delete(key);
        }
      }

      // Shooting 8-bit pixel comets across the Blue Ridge sky
      if (!reducedMotion && dtScale > 0) {
        cometCooldown -= dtScale;
        const maxComets = variant === "wrapped" ? 3 : 2;
        if (cometCooldown <= 0 && comets.length < maxComets) {
          cometCooldown =
            variant === "wrapped"
              ? 60 + Math.floor(Math.random() * 75)
              : 120 + Math.floor(Math.random() * 120);
          const dir = Math.random() > 0.25 ? 1 : -1;
          comets.push({
            x: dir > 0 ? Math.random() * width * 0.65 : width * 0.35 + Math.random() * width * 0.65,
            y: Math.random() * height * 0.32,
            vx: dir * (4.4 + Math.random() * 2.6),
            vy: 1.4 + Math.random() * 1.2,
            life: 0,
            maxLife: 40 + Math.floor(Math.random() * 20),
            color: colors[Math.floor(Math.random() * colors.length)] ?? "#00e5ff",
          });
        }

        // Ambient mini pixel star-bursts framed in the outer sky margins
        ambientBurstCooldown -= dtScale;
        if (ambientBurstCooldown <= 0 && sparks.length <= MAX_SPARKS - 8) {
          ambientBurstCooldown =
            variant === "wrapped"
              ? 120 + Math.floor(Math.random() * 90)
              : 220 + Math.floor(Math.random() * 140);
          const leftSide = Math.random() < 0.5;
          const bx = leftSide
            ? width * (0.08 + Math.random() * 0.16)
            : width * (0.76 + Math.random() * 0.16);
          const by = height * (0.14 + Math.random() * 0.3);
          const burstColor = colors[Math.floor(Math.random() * colors.length)] ?? "#ffb000";
          if (ripples.length < MAX_RIPPLES) {
            ripples.push({
              x: bx,
              y: by,
              radius: 4,
              maxRadius: 36,
              color: burstColor,
            });
          }
          for (let i = 0; i < 8; i += 1) {
            const angle = (Math.PI * 2 * i) / 8;
            const spd = 1.4 + Math.random() * 1.5;
            sparks.push({
              x: bx,
              y: by,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd - 0.6,
              life: 0,
              maxLife: 22 + Math.floor(Math.random() * 10),
              color: i % 2 === 0 ? burstColor : "#fff4cc",
            });
          }
        }
      }

      for (let i = comets.length - 1; i >= 0; i -= 1) {
        const cm = comets[i];
        if (!cm) continue;
        cm.x += cm.vx * dtScale;
        cm.y += cm.vy * dtScale;
        cm.life += dtScale;
        const lifeRatio = Math.max(0, 1 - cm.life / cm.maxLife);
        for (let seg = 0; seg < 5; seg += 1) {
          const sx = Math.round((cm.x - cm.vx * seg * 1.4) / 4) * 4;
          const sy = Math.round((cm.y - cm.vy * seg * 1.4) / 4) * 4;
          ctx.fillStyle = seg === 0 ? "#fff4cc" : cm.color;
          ctx.globalAlpha = lifeRatio * (1 - seg * 0.18) * 0.9;
          ctx.fillRect(sx, sy, seg === 0 ? 6 : 4, seg === 0 ? 6 : 4);
        }
        if (cm.life >= cm.maxLife) {
          comets.splice(i, 1);
        }
      }

      // Expanding stepped pixel shockwave rings
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        if (!rp) continue;
        rp.radius += 2.8 * dtScale;
        const a = Math.max(0, 1 - rp.radius / rp.maxRadius);
        const rSnap = Math.round(rp.radius / 4) * 4;
        ctx.strokeStyle = rp.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = a * 0.65;
        ctx.strokeRect(
          Math.round((rp.x - rSnap) / 4) * 4,
          Math.round((rp.y - rSnap) / 4) * 4,
          rSnap * 2,
          rSnap * 2,
        );
        if (rp.radius >= rp.maxRadius) {
          ripples.splice(i, 1);
        }
      }

      // Click & ambient pixel sparks (delta-time normalized)
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const sp = sparks[i];
        if (!sp) continue;
        sp.x += sp.vx * dtScale;
        sp.y += sp.vy * dtScale;
        sp.vy += 0.14 * dtScale;
        sp.life += dtScale;
        const a = Math.max(0, 1 - sp.life / sp.maxLife);
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = a * 0.85;
        ctx.fillRect(Math.round(sp.x / 4) * 4, Math.round(sp.y / 4) * 4, 6, 6);
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
        }
      }

      // Stepped 8-bit Blue Ridge mountain silhouettes (batched fillStyle/globalAlpha switches)
      const pulseCol = reducedMotion ? -100 : ((t * 0.26) % (cols + 18)) - 9;
      const crestH = Math.max(2, Math.floor(cell / 3));

      for (const band of MOUNTAIN_BANDS) {
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = band.fill;
        for (let gx = 0; gx <= cols; gx += 1) {
          const x = gx * cell;
          const rawY =
            ridgeY(
              x + normX * band.shift + ambientDriftX * (band.shift / 26),
              band.seed,
              band.base,
              band.amp,
            ) +
            normY * (band.shift * 0.28);
          const snappedY = Math.floor(rawY / cell) * cell;
          ridgeHeights[gx] = snappedY;
          ctx.fillRect(x, snappedY, cell, height - snappedY);
        }

        ctx.globalAlpha = 0.4;
        ctx.fillStyle = band.crest;
        for (let gx = 0; gx <= cols; gx += 1) {
          const dist = Math.abs(gx - pulseCol);
          if (!reducedMotion && dist < 5) continue;
          const snappedY = ridgeHeights[gx] ?? height;
          ctx.fillRect(gx * cell, snappedY, cell - 2, crestH);
        }

        if (!reducedMotion) {
          const startCol = Math.max(0, Math.floor(pulseCol - 5));
          const endCol = Math.min(cols, Math.ceil(pulseCol + 5));
          for (let gx = startCol; gx <= endCol; gx += 1) {
            const dist = Math.abs(gx - pulseCol);
            if (dist >= 5) continue;
            const energyBoost = (1 - dist / 5) * 0.52;
            const snappedY = ridgeHeights[gx] ?? height;
            ctx.globalAlpha = Math.min(0.95, 0.4 + energyBoost);
            ctx.fillStyle = energyBoost > 0.25 ? "#fff4cc" : band.crest;
            ctx.fillRect(gx * cell, snappedY, cell - 2, crestH);
          }
        }
      }

      // Rising Blue Ridge pixel fireflies drifting upward over the ridges
      for (const ff of fireflies) {
        if (!reducedMotion && dtScale > 0) {
          ff.y -= ff.vy * dtScale;
          ff.x += Math.sin(t * 0.03 + ff.phase) * ff.drift * dtScale;
          if (ff.y < height * 0.34) {
            ff.y = height * 0.92;
            ff.x = Math.random() * width;
          }
        }
        const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.08 + ff.phase));
        const fx = Math.round(ff.x / 4) * 4;
        const fy = Math.round(ff.y / 4) * 4;
        ctx.fillStyle = ff.color;
        ctx.globalAlpha = glow * 0.78;
        ctx.fillRect(fx, fy, 4, 4);
      }

      // Subtle bottom checkerboard dither accent
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = "#ffb000";
      for (let gx = 0; gx < cols; gx += 1) {
        if ((gx + rows) % 2 === 0) {
          ctx.fillRect(gx * cell, (rows - 1) * cell, cell - 2, cell - 2);
        }
      }

      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(320, Math.floor(rect.width));
      const nextH = Math.max(220, Math.floor(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextW === width && nextH === height && nextDpr === dpr) return;
      width = nextW;
      height = nextH;
      dpr = nextDpr;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
      drawFrame(reducedMotion ? 0 : simTime, 0);
    };

    let lastClientX = -9999;
    let lastClientY = -9999;

    const clearPointer = () => {
      pointerX = -9999;
      pointerY = -9999;
      lastClientX = -9999;
      lastClientY = -9999;
      targetNormX = 0;
      targetNormY = 0;
    };

    const syncPointerFromClient = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        pointerX = -9999;
        pointerY = -9999;
        targetNormX = 0;
        targetNormY = 0;
        return;
      }
      pointerX = x;
      pointerY = y;
      targetNormX = Math.max(-1, Math.min(1, (x / Math.max(1, rect.width) - 0.5) * 2));
      targetNormY = Math.max(-1, Math.min(1, (y / Math.max(1, rect.height) - 0.5) * 2));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion || !inView || isOccluded()) return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      syncPointerFromClient(lastClientX, lastClientY);
    };

    const onScrollSync = () => {
      if (reducedMotion || !inView || lastClientX < -9000) return;
      syncPointerFromClient(lastClientX, lastClientY);
    };

    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        clearPointer();
      }
    };

    const onClick = (e: MouseEvent) => {
      if (reducedMotion || !inView || isOccluded()) return;
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      if (cx < 0 || cy < 0 || cx > rect.width || cy > rect.height) return;
      if (ripples.length >= MAX_RIPPLES) {
        ripples.shift();
      }
      ripples.push({
        x: cx,
        y: cy,
        radius: 6,
        maxRadius: 68,
        color: colors[Math.floor(Math.random() * colors.length)] ?? "#ffb000",
      });
      const spawnCount = Math.min(14, MAX_SPARKS - sparks.length);
      for (let i = 0; i < spawnCount; i += 1) {
        const angle = (Math.PI * 2 * i) / Math.max(1, spawnCount) + Math.random() * 0.35;
        const spd = 1.8 + Math.random() * 2.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 1.6,
          life: 0,
          maxLife: 26 + Math.floor(Math.random() * 14),
          color: colors[i % colors.length] ?? "#ffb000",
        });
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (reducedMotion || rafId || !inView) return;
      lastTime = performance.now();
      const loop = (now: number) => {
        if (reducedMotion || !inView) {
          rafId = 0;
          return;
        }
        if (!document.hidden && !isOccluded()) {
          const dtMs = Math.min(34, Math.max(4, now - lastTime));
          const dtScale = dtMs / 16.667;
          simTime += dtScale;
          drawFrame(simTime, dtScale);
        }
        lastTime = now;
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        stopLoop();
        clearPointer();
        trail.clear();
        sparks.length = 0;
        ripples.length = 0;
        comets.length = 0;
        normX = 0;
        normY = 0;
        drawFrame(0, 0);
      } else {
        startLoop();
      }
    };

    resize();

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        inView = Boolean(latest?.isIntersecting);
        if (inView && !reducedMotion) {
          startLoop();
        } else if (!inView) {
          stopLoop();
          clearPointer();
        }
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    if (!reducedMotion) {
      startLoop();
    }

    motionQuery.addEventListener("change", onMotionChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScrollSync, { passive: true, capture: true });
    window.addEventListener("pointerup", onPointerEnd, { passive: true });
    window.addEventListener("pointercancel", onPointerEnd, { passive: true });
    document.documentElement.addEventListener("pointerleave", clearPointer, { passive: true });
    window.addEventListener("blur", clearPointer, { passive: true });
    window.addEventListener("click", onClick, { passive: true });

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScrollSync, true);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      document.documentElement.removeEventListener("pointerleave", clearPointer);
      window.removeEventListener("blur", clearPointer);
      window.removeEventListener("click", onClick);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none block ${className}`}
    />
  );
}
