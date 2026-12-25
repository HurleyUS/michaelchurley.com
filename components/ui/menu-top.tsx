"use client";

import Link from "next/link";
import {
  PiArticleLight,
  PiBriefcaseLight,
  PiCalendarPlusLight,
  PiClockCounterClockwiseLight,
  PiGithubLogoLight,
  PiInstagramLogoLight,
  PiLinkedinLogoLight,
  PiListLight,
  PiXLogoLight,
} from "react-icons/pi";
import BookingModal from "@/components/booking/booking-modal";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "./button";
import { ThemeToggle } from "./theme-toggle";

const NAV_LINKS = [
  { href: "/wrapped/2026", label: "2026 Wrapped", highlight: true },
  { href: "/blog", label: "Blog", highlight: false },
  { href: "/portfolio", label: "Portfolio", highlight: false },
  { href: "/nightly", label: "Nightly", highlight: false },
];

export default function MenuTop() {
  return (
    <>
      {/* Mobile Arcade Menu */}
      <div className="flex items-center gap-2 lg:hidden">
        <ThemeToggle />
        <Sheet>
          <SheetTrigger
            aria-label="Open menu"
            className="inline-flex h-9 w-9 items-center justify-center border-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] text-foreground shadow-[2px_2px_0_var(--arcade-shadow)] hover:border-[var(--arcade-amber)] hover:text-[var(--arcade-amber)]"
          >
            <PiListLight className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent className="p-0 bg-[var(--arcade-bg)] border-l-2 border-[var(--arcade-border)] z-50 w-full max-w-[24rem] h-dvh overflow-x-clip overflow-y-auto">
            <SheetTitle className="sr-only">Navigation menu</SheetTitle>
            <SheetDescription className="sr-only">
              Site navigation, social profiles, and booking actions.
            </SheetDescription>
            <div className="flex flex-col items-stretch justify-start divide-y-2 divide-[var(--arcade-border)]">
              <div className="flex items-center justify-between gap-2 p-4 pr-14">
                <div className="flex items-center gap-1.5 text-lg">
                  <Link
                    href="https://github.com/michaelmonetized"
                    aria-label="GitHub profile"
                    className="inline-flex h-9 w-9 items-center justify-center text-foreground hover:text-[var(--arcade-amber)]"
                  >
                    <PiGithubLogoLight />
                  </Link>
                  <Link
                    href="https://www.linkedin.com/in/michaelchurley/"
                    aria-label="LinkedIn profile"
                    className="inline-flex h-9 w-9 items-center justify-center text-foreground hover:text-[var(--arcade-amber)]"
                  >
                    <PiLinkedinLogoLight />
                  </Link>
                  <Link
                    href="https://instagram.com/michaelh_rley"
                    aria-label="Instagram profile"
                    className="inline-flex h-9 w-9 items-center justify-center text-foreground hover:text-[var(--arcade-amber)]"
                  >
                    <PiInstagramLogoLight />
                  </Link>
                  <Link
                    href="https://x.com/michaelh_rley"
                    aria-label="X profile"
                    className="inline-flex h-9 w-9 items-center justify-center text-foreground hover:text-[var(--arcade-amber)]"
                  >
                    <PiXLogoLight />
                  </Link>
                </div>
              </div>

              <nav aria-label="Mobile navigation" className="flex flex-col gap-2 p-4">
                <SheetClose asChild>
                  <Link
                    href="/wrapped/2026"
                    className="flex items-center justify-between border-2 border-[var(--arcade-amber)] bg-[var(--arcade-amber)] px-3 py-2.5 font-pixel text-xs font-bold uppercase text-[var(--arcade-amber-ink)] hover:text-[var(--arcade-amber-ink)] no-underline hover:no-underline shadow-[3px_3px_0_var(--arcade-shadow)]"
                  >
                    <span>2026 Wrapped</span>
                    <span aria-hidden="true">▶</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/blog"
                    className="flex items-center gap-2.5 border-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] px-3 py-2.5 font-pixel text-xs uppercase text-foreground no-underline hover:border-[var(--arcade-amber)] hover:text-[var(--arcade-amber)] hover:no-underline"
                  >
                    <PiArticleLight className="h-4 w-4" />
                    <span>Blog</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/portfolio"
                    className="flex items-center gap-2.5 border-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] px-3 py-2.5 font-pixel text-xs uppercase text-foreground no-underline hover:border-[var(--arcade-amber)] hover:text-[var(--arcade-amber)] hover:no-underline"
                  >
                    <PiBriefcaseLight className="h-4 w-4" />
                    <span>Portfolio</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/nightly"
                    className="flex items-center gap-2.5 border-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] px-3 py-2.5 font-pixel text-xs uppercase text-foreground no-underline hover:border-[var(--arcade-amber)] hover:text-[var(--arcade-amber)] hover:no-underline"
                  >
                    <PiClockCounterClockwiseLight className="h-4 w-4" />
                    <span>Nightly</span>
                  </Link>
                </SheetClose>
                <BookingModal
                  trigger={
                    <button
                      type="button"
                      className="flex items-center gap-2.5 border-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] px-3 py-2.5 text-left font-pixel text-xs uppercase text-foreground hover:border-[var(--arcade-amber)] hover:text-[var(--arcade-amber)]"
                    >
                      <PiCalendarPlusLight className="h-4 w-4" />
                      <span>Book a Call</span>
                    </button>
                  }
                />
              </nav>

              <div className="flex flex-wrap items-center justify-end gap-3 p-4">
                <Button asChild variant="outline" size="sm">
                  <Link href="mailto:michaelmonetized@gmail.com">Email Me</Link>
                </Button>
                <Button asChild variant="secondary" size="sm">
                  <Link href="tel:+18285931935">Call or Text</Link>
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Arcade Nav */}
      <div className="hidden lg:flex flex-row grow items-center justify-end gap-3 text-xs">
        <NavigationMenu>
          <NavigationMenuList className="flex items-center gap-1.5">
            {NAV_LINKS.map((item) => (
              <NavigationMenuItem key={item.href}>
                <Link
                  href={item.href}
                  className={
                    item.highlight
                      ? "mr-1 inline-flex border-2 border-[var(--arcade-amber)] bg-[var(--arcade-amber)] px-3 py-1.5 font-pixel text-[11px] font-bold uppercase tracking-wider text-[var(--arcade-amber-ink)] hover:text-[var(--arcade-amber-ink)] shadow-[2px_2px_0_var(--arcade-shadow)] no-underline hover:no-underline hover:-translate-x-0.5 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 transition-transform whitespace-nowrap"
                      : "inline-flex px-3 py-1.5 font-pixel text-[11px] uppercase tracking-wider text-foreground no-underline hover:no-underline hover:text-[var(--arcade-amber)] hover:bg-[var(--arcade-surface)] transition-colors whitespace-nowrap"
                  }
                >
                  {item.label}
                </Link>
              </NavigationMenuItem>
            ))}

            <NavigationMenuItem className="ml-2 flex items-center gap-1 border-l-2 border-[var(--arcade-border)] pl-3">
              <Link
                href="https://github.com/michaelmonetized"
                aria-label="GitHub profile"
                className="inline-flex h-8 w-8 items-center justify-center text-base text-muted-foreground hover:text-[var(--arcade-amber)] transition-colors"
              >
                <PiGithubLogoLight />
              </Link>
              <Link
                href="https://www.linkedin.com/in/michaelchurley/"
                aria-label="LinkedIn profile"
                className="inline-flex h-8 w-8 items-center justify-center text-base text-muted-foreground hover:text-[var(--arcade-amber)] transition-colors"
              >
                <PiLinkedinLogoLight />
              </Link>
              <Link
                href="https://x.com/michaelh_rley"
                aria-label="X profile"
                className="inline-flex h-8 w-8 items-center justify-center text-base text-muted-foreground hover:text-[var(--arcade-amber)] transition-colors"
              >
                <PiXLogoLight />
              </Link>
              <ThemeToggle />
            </NavigationMenuItem>

            <NavigationMenuItem className="pl-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/book">Book a Call</Link>
              </Button>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </>
  );
}
