"use client";

import Link from "next/link";
import {
  PiArticleLight,
  PiBriefcaseLight,
  PiCalendarPlusLight,
  PiGithubLogoLight,
  PiInstagramLogoLight,
  PiLinkedinLogoLight,
  PiListLight,
  PiXLight,
  PiXLogoLight,
} from "react-icons/pi";
import BookingModal from "@/components/booking/booking-modal";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "./button";
import { ThemeToggle } from "./theme-toggle";

export default function MenuTop() {
  return (
    <>
      <div className="flex flex-col lg:hidden">
        <Sheet>
          <SheetTrigger aria-label="Open menu">
            <PiListLight />
          </SheetTrigger>
          <SheetContent className="p-0 bg-Base z-50 w-full h-dvh overflow-x-clip overflow-y-auto">
            <SheetTitle className="sr-only">Navigation menu</SheetTitle>
            <div className="flex flex-col items-stretch justify-start divide-y divide-y-foreground">
              <div className="flex items-center justify-between gap-md p-md w-full text-md">
                <Link
                  href="https://github.com/michaelmonetized"
                  aria-label="GitHub profile"
                  className="text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky transition-colors"
                >
                  <PiGithubLogoLight />
                </Link>

                <Link
                  href="https://www.linkedin.com/in/michaelchurley/"
                  aria-label="LinkedIn profile"
                  className="text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky transition-colors"
                >
                  <PiLinkedinLogoLight />
                </Link>

                <Link
                  href="https://instagram.com/michaelh_rley"
                  aria-label="Instagram profile"
                  className="text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky transition-colors"
                >
                  <PiInstagramLogoLight />
                </Link>

                <Link
                  href="https://x.com/michaelh_rley"
                  aria-label="X profile"
                  className="text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky transition-colors"
                >
                  <PiXLogoLight />
                </Link>

                <ThemeToggle />

                <SheetTrigger aria-label="Close menu">
                  <PiXLight />
                </SheetTrigger>
              </div>

              {/* Navigation Links */}
              <div className="flex flex-col gap-2 p-md">
                <SheetClose asChild>
                  <Link
                    href="/wrapped/2026"
                    className="flex items-center gap-2 p-2 rounded-lg font-bold text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky hover:bg-accent transition-colors"
                  >
                    <span>2026 Wrapped</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/portfolio"
                    className="flex items-center gap-2 p-2 rounded-lg text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky hover:bg-accent transition-colors"
                  >
                    <PiBriefcaseLight />
                    <span>Portfolio</span>
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link
                    href="/blog"
                    className="flex items-center gap-2 p-2 rounded-lg text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky hover:bg-accent transition-colors"
                  >
                    <PiArticleLight />
                    <span>Blog</span>
                  </Link>
                </SheetClose>
                <BookingModal
                  trigger={
                    <button
                      type="button"
                      className="flex items-center gap-2 p-2 rounded-lg text-left text-Latte-Text dark:text-Mocha-Text hover:bg-accent transition-colors"
                    >
                      <PiCalendarPlusLight />
                      <span>Book a Call</span>
                    </button>
                  }
                />
              </div>

              <div className="flex items-center justify-end gap-md p-md">
                <Button asChild variant="outline" className="text-Latte-Text dark:text-Mocha-Text">
                  <Link href="mailto:michaelmonetized@gmail.com">Email Me</Link>
                </Button>
                <Button asChild variant="secondary" className="font-black text-Mocha-Crust">
                  <Link href="tel:+18285931935">Call or Text Me</Link>
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="hidden lg:flex flex-row grow items-center justify-end gap-md text-xs">
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem className="flex items-center gap-4 mr-4">
              <Link
                href="/wrapped/2026"
                className="text-sm font-bold whitespace-nowrap text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky hover:underline transition-colors"
              >
                2026 Wrapped
              </Link>
              <Link
                href="/portfolio"
                className="text-sm text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky hover:underline transition-colors"
              >
                Portfolio
              </Link>
              <Link
                href="/blog"
                className="text-sm text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky hover:underline transition-colors"
              >
                Blog
              </Link>
            </NavigationMenuItem>

            <NavigationMenuItem className="flex items-center justify-between gap-md px-md">
              <Link
                href="https://github.com/michaelmonetized"
                aria-label="GitHub profile"
                className="text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky transition-colors"
              >
                <PiGithubLogoLight />
              </Link>

              <Link
                href="https://www.linkedin.com/in/michaelchurley/"
                aria-label="LinkedIn profile"
                className="text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky transition-colors"
              >
                <PiLinkedinLogoLight />
              </Link>

              <Link
                href="https://instagram.com/michaelh_rley"
                aria-label="Instagram profile"
                className="text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky transition-colors"
              >
                <PiInstagramLogoLight />
              </Link>

              <Link
                href="https://x.com/michaelh_rley"
                aria-label="X profile"
                className="text-Latte-Text dark:text-Mocha-Blue hover:text-Mocha-Crust dark:hover:text-Mocha-Sky transition-colors"
              >
                <PiXLogoLight />
              </Link>
            </NavigationMenuItem>

            <NavigationMenuItem className="flex items-center justify-between gap-md text-xs">
              <Button
                asChild
                size="sm"
                variant="outline"
                className="text-xs no-underline text-Latte-Text dark:text-Mocha-Text"
              >
                <Link href="mailto:michaelmonetized@gmail.com">
                  <span className="text-[14px]">Email Me</span>
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                variant="secondary"
                className="text-xs no-underline text-Mocha-Crust"
              >
                <Link href="tel:+18285931935">
                  <span className="text-[14px]">Call or Text</span>
                </Link>
              </Button>
              <ThemeToggle />
              <BookingModal iconOnly />
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </>
  );
}
