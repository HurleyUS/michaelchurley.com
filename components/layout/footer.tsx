import Link from "next/link";
import {
  PiGithubLogoLight,
  PiInstagramLogoLight,
  PiLinkedinLogoLight,
  PiXLogoLight,
} from "react-icons/pi";
import { FooterAgentLinks } from "@/components/layout/footer-agent-links";
import { PROFILE } from "@/lib/site-profile";

export default async function Footer() {
  return (
    <footer className="border-t-2 border-[var(--arcade-border)] bg-[var(--arcade-surface)] text-foreground">
      <div className="mx-auto flex w-full max-w-[1170px] flex-col items-center justify-center gap-4 px-4 py-8 text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <span className="font-pixel text-foreground">
            © {new Date().getFullYear()} MICHAEL C. HURLEY
          </span>
          <span aria-hidden="true">·</span>
          <Link href={PROFILE.telephoneHref} className="hover:text-[var(--arcade-amber)]">
            {PROFILE.telephoneDisplay}
          </Link>
          <span aria-hidden="true">·</span>
          <Link href={`mailto:${PROFILE.email}`} className="hover:text-[var(--arcade-amber)]">
            {PROFILE.email}
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/wrapped/2026" className="font-pixel text-[var(--arcade-amber)]">
            2026 WRAPPED
          </Link>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-3 text-base">
            <Link
              href="https://github.com/michaelmonetized"
              title="Michael Hurley on GitHub"
              aria-label="GitHub profile"
              className="text-muted-foreground hover:text-[var(--arcade-amber)]"
            >
              <PiGithubLogoLight className="h-5 w-5" />
            </Link>
            <Link
              href="https://www.linkedin.com/in/michaelchurley/"
              title="Michael Hurley on LinkedIn"
              aria-label="LinkedIn profile"
              className="text-muted-foreground hover:text-[var(--arcade-amber)]"
            >
              <PiLinkedinLogoLight className="h-5 w-5" />
            </Link>
            <Link
              href="https://instagram.com/michaelh_rley"
              title="Michael Hurley on Instagram"
              aria-label="Instagram profile"
              className="text-muted-foreground hover:text-[var(--arcade-amber)]"
            >
              <PiInstagramLogoLight className="h-5 w-5" />
            </Link>
            <Link
              href="https://x.com/michaelh_rley"
              title="Michael Hurley on X"
              aria-label="X profile"
              className="text-muted-foreground hover:text-[var(--arcade-amber)]"
            >
              <PiXLogoLight className="h-5 w-5" />
            </Link>
          </span>
        </div>
        <FooterAgentLinks />
      </div>
    </footer>
  );
}
