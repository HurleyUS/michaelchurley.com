"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { WRAPPED_STORAGE_KEY } from "@/lib/wrapped-2026-data";

const BOT_UA_RE =
  /bot|crawler|spider|googlebot|bingbot|duckduckbot|slurp|yandex|baiduspider|facebookexternalhit|twitterbot|linkedinbot|headlesschrome|lighthouse/i;

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const DynamicWrapped2026 = dynamic(() => import("./wrapped-2026").then((mod) => mod.Wrapped2026), {
  ssr: false,
  loading: () => (
    <div className="min-h-dvh w-full flex items-center justify-center bg-[#07080d] text-white/80 font-mono text-xs tracking-[0.16em] uppercase">
      Loading Michael C. Hurley 2026 Wrapped… (Press Esc to skip)
    </div>
  ),
});

/**
 * Client-only home page takeover for Michael C. Hurley 2026 Wrapped.
 * Renders nothing during SSR so crawlers, AI agents, and no-JS visitors always
 * receive the full server-rendered home page immediately.
 */
export function HomeWrappedTakeover() {
  const [active, setActive] = useState(false);
  const [exiting, setExiting] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const finishingRef = useRef(false);
  const shouldRestoreFocusRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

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
        setActive(true);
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
        setActive(true);
      }
    } catch {
      // If localStorage is blocked, leave the normal home page accessible
    }
  }, []);

  const handleFinish = useCallback(() => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    shouldRestoreFocusRef.current = true;
    try {
      window.localStorage.setItem(WRAPPED_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setActive(false);
      finishingRef.current = false;
      return;
    }
    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      setActive(false);
      setExiting(false);
      finishingRef.current = false;
    }, 320);
  }, []);

  // Lock background scroll, make underlying page siblings inert, focus overlay, trap Tab, and handle Escape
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
      const modalCount = document.body.querySelectorAll(
        '[role="dialog"][aria-modal="true"]',
      ).length;
      if (modalCount > 1) {
        return;
      }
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
      if (event.shiftKey && document.activeElement === first) {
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

  // Clean up exit timer on unmount
  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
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
      className={`fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-[#07080d] outline-none transition-opacity duration-300 motion-reduce:transition-none ${
        exiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <DynamicWrapped2026
        mode="takeover"
        onFinishTakeover={handleFinish}
        scrollContainerRef={scrollRef}
      />
    </div>,
    document.body,
  );
}
