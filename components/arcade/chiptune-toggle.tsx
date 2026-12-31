"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MELODY_HZ = [
  523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46, 587.33, 493.88,
  523.25, 659.25, 783.99, 659.25,
];

/**
 * Optional zero-asset Web Audio API 8-bit chiptune square-wave synth toggle.
 * Starts muted by default; plays a soft retro arpeggio only when the user clicks ON,
 * and suspends cleanly while the browser tab is hidden.
 */
export function ChiptuneToggle({ className = "" }: { className?: string }) {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const playNote = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx || ctx.state === "closed" || document.hidden) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const freq = MELODY_HZ[stepRef.current % MELODY_HZ.length] ?? 523.25;
    stepRef.current += 1;

    osc.type = "square";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }, []);

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setPlaying(false);
  }, []);

  const toggle = useCallback(() => {
    if (playing || ctxRef.current !== null) {
      stop();
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;
      stepRef.current = 0;

      playNote();
      timerRef.current = window.setInterval(playNote, 210);
      setPlaying(true);
    } catch {
      stop();
    }
  }, [playing, playNote, stop]);

  // Pause audio & timer when tab goes hidden; resume cleanly on return
  useEffect(() => {
    if (!playing) return;
    const onVisibility = () => {
      const ctx = ctxRef.current;
      if (!ctx || ctx.state === "closed") return;
      if (document.hidden) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        ctx.suspend().catch(() => {});
      } else {
        ctx.resume().catch(() => {});
        if (timerRef.current === null) {
          playNote();
          timerRef.current = window.setInterval(playNote, 210);
        }
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playing, playNote]);

  useEffect(() => () => stop(), [stop]);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label="8-bit chiptune SFX"
      className={`inline-flex min-h-[36px] items-center gap-2 border-2 border-[var(--arcade-border)] bg-[#131024]/92 px-3 py-1.5 font-pixel text-[11px] uppercase tracking-wider text-[#f5efe6] shadow-[3px_3px_0_var(--arcade-shadow)] transition-transform active:translate-x-0.5 active:translate-y-0.5 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#ffb000] hover:text-[#ffb000] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb000] ${className}`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-2 w-2 ${playing ? "bg-[#38f285] motion-safe:animate-pulse" : "bg-[#8f84b3]"}`}
      />
      <span>{playing ? "SFX ON" : "SFX OFF"}</span>
      {playing && (
        <span
          aria-hidden="true"
          className="inline-flex h-3 items-end gap-0.5 ml-0.5 motion-reduce:hidden"
        >
          <span className="arcade-eq-bar w-1 bg-[#38f285]" style={{ animationDelay: "0ms" }} />
          <span className="arcade-eq-bar w-1 bg-[#00e5ff]" style={{ animationDelay: "120ms" }} />
          <span className="arcade-eq-bar w-1 bg-[#ffb000]" style={{ animationDelay: "240ms" }} />
          <span className="arcade-eq-bar w-1 bg-[#ff2e88]" style={{ animationDelay: "80ms" }} />
        </span>
      )}
    </button>
  );
}
