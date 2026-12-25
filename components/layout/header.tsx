import Link from "next/link";
import MenuTop from "@/components/ui/menu-top";

export default async function Header() {
  return (
    <div className="sticky top-0 left-0 right-0 z-50 w-full border-b-2 border-[var(--arcade-border)] bg-[var(--arcade-bg)]/95 backdrop-blur-sm">
      <header className="mx-auto flex w-full max-w-[1170px] items-center justify-between gap-4 px-4 py-3 text-foreground">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 no-underline hover:no-underline shrink-0"
          aria-label="Michael C. Hurley — Home"
        >
          {/* Crisp 8-bit Blue Ridge Arcade emblem */}
          <span
            aria-hidden="true"
            className="grid h-8 w-8 grid-cols-4 grid-rows-4 border-2 border-[var(--arcade-amber)] bg-[#0a0914] p-1 shadow-[2px_2px_0_var(--arcade-shadow)] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5"
          >
            <span className="bg-[#ffb000]" />
            <span className="bg-transparent" />
            <span className="bg-transparent" />
            <span className="bg-[#ffb000]" />
            <span className="bg-[#ff7b29]" />
            <span className="bg-[#ff7b29]" />
            <span className="bg-[#ff7b29]" />
            <span className="bg-[#ff7b29]" />
            <span className="bg-[#ff2e88]" />
            <span className="bg-transparent" />
            <span className="bg-transparent" />
            <span className="bg-[#ff2e88]" />
            <span className="bg-[#00e5ff]" />
            <span className="bg-transparent" />
            <span className="bg-transparent" />
            <span className="bg-[#00e5ff]" />
          </span>
          <span className="font-pixel text-sm sm:text-base font-bold tracking-wider text-foreground group-hover:text-[var(--arcade-amber)] transition-colors">
            M.C. HURLEY
          </span>
        </Link>
        <MenuTop />
      </header>
    </div>
  );
}
