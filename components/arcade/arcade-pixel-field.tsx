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

const PALETTE_HERO = ["#ffb000", "#ff6b2b", "#ff2e88", "#00e5ff", "#38f285"];
const PALETTE_WRAPPED = ["#ffb000", "#ff2e88", "#00e5ff", "#38f285", "#a855f7"];

/**
 * Interactive 8-bit Blue Ridge Arcade pixel sky + stepped mountain horizon canvas.
 * Reacts to pointer position (phosphor cell ripple + smooth ridge parallax) and clicks
 * (pixel burst sparks). Delta-time normalized, ResizeObserver-backed, pauses off-screen,
 * and respects runtime prefers-reduced-motion changes.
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
    let normX = 0;
    let normY = 0;

    const trail = new Map<string, { alpha: number; color: string }>();
    const sparks: Spark[] = [];
    const ripples: RippleRing[] = [];
    const comets: ShootingComet[] = [];
    let cometCooldown = 70;
    let stars: Star[] = [];

    const buildStars = () => {
      const cols = Math.max(12, Math.floor(width / cell));
      const rows = Math.max(8, Math.floor((height * 0.72) / cell));
      const count = Math.min(72, Math.max(24, Math.floor((cols * rows) / 55)));
      stars = Array.from({ length: count }, (_, i) => ({
        gx: (i * 37 + 11) % cols,
        gy: (i * 19 + 5) % rows,
        phase: (i * 1.37) % (Math.PI * 2),
        speed: 0.015 + (i % 5) * 0.006,
        colorIdx: i % colors.length,
      }));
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

      // Twinkling pixel fireflies & stars (smooth sub-cell parallax, no midpoint jumps)
      for (const s of stars) {
        const pulse = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        const px = Math.round(s.gx * cell + normX * 8);
        const py = Math.round(s.gy * cell + normY * 5);
        ctx.fillStyle = colors[s.colorIdx] ?? "#ffb000";
        ctx.globalAlpha = pulse * 0.55;
        ctx.fillRect(px, py, cell - 2, cell - 2);
      }

      // Pointer phosphor cell trail (strictly bounded inside canvas rect)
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
            const key = `${cx},${cy}`;
            const nextAlpha = dx === 0 && dy === 0 ? 0.55 : 0.24;
            const prev = trail.get(key);
            if (!prev || prev.alpha < nextAlpha) {
              const color =
                colors[(Math.abs(cx + cy) + (dx === 0 && dy === 0 ? 0 : 2)) % colors.length] ??
                "#ffb000";
              trail.set(key, { alpha: nextAlpha, color });
            }
          }
        }
      }

      for (const [key, item] of trail) {
        const parts = key.split(",");
        const gx = Number(parts[0]);
        const gy = Number(parts[1]);
        ctx.fillStyle = item.color;
        ctx.globalAlpha = item.alpha;
        ctx.fillRect(gx * cell, gy * cell, cell - 2, cell - 2);
        item.alpha -= 0.025 * dtScale;
        if (item.alpha <= 0.01) {
          trail.delete(key);
        }
      }

      // Shooting 8-bit pixel comets across the Blue Ridge sky
      if (!reducedMotion && dtScale > 0) {
        cometCooldown -= dtScale;
        if (cometCooldown <= 0 && comets.length < 2) {
          cometCooldown = 140 + Math.floor(Math.random() * 140);
          comets.push({
            x: Math.random() * width * 0.75 + width * 0.1,
            y: Math.random() * height * 0.28,
            vx: 4.2 + Math.random() * 2.2,
            vy: 1.5 + Math.random() * 1.1,
            life: 0,
            maxLife: 38 + Math.floor(Math.random() * 18),
            color: colors[Math.floor(Math.random() * colors.length)] ?? "#00e5ff",
          });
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

      // Expanding stepped pixel shockwave rings on click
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

      // Click pixel sparks (delta-time normalized)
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

      // Stepped 8-bit Blue Ridge mountain silhouettes (3 parallax bands)
      const bands = [
        { seed: 1.2, base: 0.72, amp: 46, fill: "#1a1535", crest: "#62569e", shift: 8 },
        { seed: 3.7, base: 0.81, amp: 38, fill: "#141028", crest: "#ff2e88", shift: 14 },
        { seed: 5.4, base: 0.89, amp: 28, fill: "#0e0c1d", crest: "#ffb000", shift: 22 },
      ];

      for (const band of bands) {
        for (let gx = 0; gx <= cols; gx += 1) {
          const x = gx * cell;
          const rawY =
            ridgeY(x + normX * band.shift, band.seed, band.base, band.amp) +
            normY * (band.shift * 0.25);
          const snappedY = Math.floor(rawY / cell) * cell;
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = band.fill;
          ctx.fillRect(x, snappedY, cell, height - snappedY);
          ctx.globalAlpha = 0.38;
          ctx.fillStyle = band.crest;
          ctx.fillRect(x, snappedY, cell - 2, Math.max(2, Math.floor(cell / 3)));
        }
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
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(220, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
      if (reducedMotion) {
        drawFrame(0, 0);
      }
    };

    const clearPointer = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        clearPointer();
        return;
      }
      pointerX = x;
      pointerY = y;
      normX = Math.max(-1, Math.min(1, (x / Math.max(1, rect.width) - 0.5) * 2));
      normY = Math.max(-1, Math.min(1, (y / Math.max(1, rect.height) - 0.5) * 2));
    };

    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        clearPointer();
      }
    };

    const onClick = (e: MouseEvent) => {
      if (reducedMotion || !inView) return;
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      if (cx < 0 || cy < 0 || cx > rect.width || cy > rect.height) return;
      ripples.push({
        x: cx,
        y: cy,
        radius: 6,
        maxRadius: 68,
        color: colors[Math.floor(Math.random() * colors.length)] ?? "#ffb000",
      });
      for (let i = 0; i < 14; i += 1) {
        const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.35;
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
        if (!document.hidden) {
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
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        if (inView && !reducedMotion) {
          startLoop();
        } else if (!inView) {
          stopLoop();
        }
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    if (reducedMotion) {
      drawFrame(0, 0);
    } else {
      startLoop();
    }

    motionQuery.addEventListener("change", onMotionChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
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
