"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Hides global site header/footer chrome on immersive full-bleed Wrapped routes
 * (/wrapped and /wrapped/*) while rendering them normally across the rest of the site.
 */
export function SiteChromeGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/wrapped" || pathname?.startsWith("/wrapped/")) {
    return null;
  }
  return <>{children}</>;
}
