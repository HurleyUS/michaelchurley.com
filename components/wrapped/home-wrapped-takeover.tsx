"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { WRAPPED_STORAGE_KEY } from "@/lib/wrapped-2026-data";

const BOT_UA_RE =
  /bot|crawler|spider|googlebot|google-inspectiontool|mediapartners-google|bingbot|duckduckbot|slurp|yandex|baiduspider|facebookexternalhit|twitterbot|linkedinbot|chatgpt-user|claude-user|perplexity-user|headlesschrome|lighthouse/i;

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const SHUTTER_BANDS = Array.from({ length: 8 }, (_, i) => i);

const DynamicWrapped2026 = dynamic(() => import("./wrapped-2026").then((mod) => mod.Wrapped2026), {
  ssr: false,
  loading: () => (
    <div className="min-h-dvh w-full flex items-center justify-center bg-[#0a0914] text-[#ffb000] font-pixel text-xs tracking-wider uppercase">
      LOADING 2026 WRAPPED…
    </div>
  ),
});

/**
 * Client-only full-bleed home page takeover for Michael C. Hurley 2026 Wrapped.
 * Renders nothing during SSR so crawlers, AI agents, and no-JS visitors always
 * receive the full server-rendered home page immediately, and keeps motion/react
 * strictly inside the lazily loaded Wrapped bundle via pure-CSS arcade shutters.
 */
export function HomeWrappedTakeover() {
  const [active, setActive] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [entering, setEntering] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const finishingRef = useRef(false);
  const shouldRestoreFocusRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const enterTimerRef = useRef<number | null>(null);

  const openTakeover = useCallback(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setActive(true);
    if (!reduced) {
      setEntering(true);
      if (enterTimerRef.current !== null) {
        window.clearTimeout(enterTimerRef.current);
      }
      enterTimerRef.current = window.setTimeout(() => {
        enterTimerRef.current = null;
        setEntering(false);
      }, 400);
    }
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("skipWrapped") === "1") {
        try {
          window.localStorage.setItem(WRAPPED_STORAGE_KEY, "1");
        } catch {
          // Storage may be unavailable; still clean the query param
        }
        params.delete("skipWrapped");
        const nextSearch = params.toString();
        const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
        window.history.replaceState(window.history.state, "", nextUrl);
        return;
      }
      if (params.get("wrapped") === "1") {
        openTakeover();
        return;
      }
      if (window.location.hash) {
        return;
      }
      if (navigator.webdriver || BOT_UA_RE.test(navigator.userAgent)) {
        return;
      }
      const seen = window.localStorage.getItem(WRAPPED_STORAGE_KEY);
      if (seen !== "1") {
        openTakeover();
      }
    } catch {
      // Leave normal home page accessible
    }
  }, [openTakeover]);

  const handleFinish = useCallback(() => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    shouldRestoreFocusRef.current = true;
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    setEntering(false);
    try {
      window.localStorage.setItem(WRAPPED_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.has("wrapped")) {
        params.delete("wrapped");
        const nextSearch = params.toString();
        const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
        window.history.replaceState(window.history.state, "", nextUrl);
      }
    } catch {
      // Ignore history API errors
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setActive(false);
      finishingRef.current = false;
      return;
    }
    setExiting(true);
    // 8 bands: 7 * 14ms + 260ms = 358ms -> unmount cleanly at 380ms
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      setActive(false);
      setExiting(false);
      finishingRef.current = false;
    }, 380);
  }, []);

  useEffect(() => {
    if (!active) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const overlay = scrollRef.current;
    const inertRecords: Array<{
      el: HTMLElement;
      hadInert: boolean;
      prevAriaHidden: string | null;
    }> = [];
    for (const child of Array.from(document.body.children)) {
      if (child instanceof HTMLElement && child !== overlay && !child.contains(overlay)) {
        inertRecords.push({
          el: child,
          hadInert: child.hasAttribute("inert"),
          prevAriaHidden: child.getAttribute("aria-hidden"),
        });
        child.setAttribute("inert", "");
        child.setAttribute("aria-hidden", "true");
      }
    }

    overlay?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (!overlay) return;
      const openLightbox = document.body.querySelector('[data-wrapped-lightbox="open"]');
      if (openLightbox) return;
      if (event.key === "Escape") {
        handleFinish();
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = Array.from(
        overlay.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) {
        event.preventDefault();
        overlay.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (!overlay.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
        return;
      }
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === overlay)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      for (const rec of inertRecords) {
        if (!rec.hadInert) rec.el.removeAttribute("inert");
        if (rec.prevAriaHidden === null) rec.el.removeAttribute("aria-hidden");
        else rec.el.setAttribute("aria-hidden", rec.prevAriaHidden);
      }
      if (shouldRestoreFocusRef.current) {
        shouldRestoreFocusRef.current = false;
        window.scrollTo({ top: 0, behavior: "auto" });
        const main = document.getElementById("main");
        if (main instanceof HTMLElement) {
          if (!main.hasAttribute("tabindex")) {
            main.setAttribute("tabindex", "-1");
          }
          main.focus({ preventScroll: true });
        }
      }
    };
  }, [active, handleFinish]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      if (enterTimerRef.current !== null) {
        window.clearTimeout(enterTimerRef.current);
        enterTimerRef.current = null;
      }
    };
  }, []);

  if (!active || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={scrollRef}
      role="dialog"
      aria-modal="true"
      aria-label="Michael C. Hurley 2026 Wrapped"
      tabIndex={-1}
      data-testid="home-wrapped-takeover"
      className={`fixed inset-0 z-[100] overflow-y-auto overflow-x-clip overscroll-contain bg-[#0a0914] outline-none ${
        exiting ? "pointer-events-none" : ""
      }`}
    >
      {/* Minimal floating Skip control — rendered in the takeover wrapper so touch/mobile users can skip from frame 1 even while Wrapped loads */}
      <div className="fixed top-4 right-4 z-[60]">
        <button
          type="button"
          onClick={handleFinish}
          data-testid="wrapped-skip-button"
          className="min-h-[36px] border-2 border-[#ffb000] bg-[#0a0914]/92 px-3.5 py-2 font-pixel text-[11px] font-bold uppercase tracking-wider text-[#ffb000] shadow-[3px_3px_0_#241d47] transition-colors hover:bg-[#ffb000] hover:text-[#0a0914] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb000]"
        >
          Skip →
        </button>
      </div>

      <DynamicWrapped2026
        mode="takeover"
        onFinishTakeover={handleFinish}
        scrollContainerRef={scrollRef}
      />

      {/* Pure-CSS GPU 8-bit arcade pixel-shutter curtain on takeover open and close */}
      {(entering || exiting) && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[140] flex flex-col overflow-hidden motion-reduce:hidden"
        >
          {SHUTTER_BANDS.map((band) => (
            <div
              key={`${exiting ? "exit" : "enter"}-${band}`}
              style={{
                transformOrigin: band % 2 === 0 ? "0% 50%" : "100% 50%",
                animationDelay: `${band * 14}ms`,
              }}
              className={`flex-1 bg-[#0a0914] border-b border-[#ffb000]/30 ${
                exiting ? "arcade-shutter-close" : "arcade-shutter-open"
              }`}
            />
          ))}
        </div>
      )}
    </div>,
    document.body,
  );
}
