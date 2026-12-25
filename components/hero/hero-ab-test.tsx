"use client";

import Image from "next/image";
import posthog from "posthog-js";
import { useEffect, useState } from "react";
import Logo from "@/components/ui/logo";

type Variant = "signature" | "photo" | null;

export default function HeroABTest() {
  const [variant, setVariant] = useState<Variant>(null);

  useEffect(() => {
    if (posthog.isFeatureEnabled !== undefined) {
      const flagVariant = posthog.getFeatureFlag("hero-image-test");
      if (flagVariant === "photo") {
        setVariant("photo");
        return;
      }
      if (flagVariant === "signature") {
        setVariant("signature");
        return;
      }
    }

    const cookieName = "hero_ab_variant";
    const existingCookie = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${cookieName}=`));

    if (existingCookie) {
      const value = existingCookie.split("=")[1] as Variant;
      setVariant(value);
    } else {
      const newVariant: Variant = Math.random() < 0.5 ? "signature" : "photo";
      document.cookie = `${cookieName}=${newVariant}; path=/; max-age=${60 * 60 * 24 * 30}`;
      setVariant(newVariant);

      posthog.capture("hero_ab_test_assigned", {
        variant: newVariant,
      });
    }
  }, []);

  return (
    <div className="flex h-48 w-full items-center justify-center overflow-hidden">
      {variant === "photo" ? (
        <Image
          src="/michael-hero.jpeg"
          width={192}
          height={192}
          alt="Michael C. Hurley"
          className="h-48 w-48 border-2 border-[#ffb000] object-cover shadow-[4px_4px_0_#241d47]"
          priority
        />
      ) : variant === "signature" ? (
        <Logo multiplier={1.6} />
      ) : (
        <div aria-hidden="true" className="h-48 w-48 border-2 border-[#342c57] bg-[#0a0914]" />
      )}
    </div>
  );
}
