import type { Metadata } from "next";
import BookingForm from "@/components/booking/booking-form";
import { ContainerBoxedCenter } from "@/components/layout/containers";

export const metadata: Metadata = {
  title: "Book a Call",
  description:
    "Book a 30-minute working call with Michael C. Hurley on technical SEO, AEO/GEO, Next.js/Convex engineering, or local search.",
  alternates: { canonical: "/book" },
};

export default function BookPage() {
  return (
    <div className="w-full min-h-screen bg-[var(--arcade-bg)] arcade-pixel-grid">
      <section className="py-12 sm:py-16">
        <ContainerBoxedCenter
          propsInner={{
            className: "flex flex-col items-center justify-center gap-6 grow w-full",
          }}
        >
          <div className="text-center space-y-3 mb-4">
            <h1 className="font-pixel text-2xl sm:text-4xl font-bold tracking-tight text-foreground">
              Book a Call
            </h1>
            <p className="text-muted-foreground text-sm max-w-[38rem] mx-auto leading-relaxed">
              Grab 30 minutes to talk technical SEO, AEO/GEO, software builds, or local search in
              Western North Carolina. Straight to the point.
            </p>
          </div>

          <div className="arcade-card w-full max-w-[44rem] p-6 sm:p-8">
            <BookingForm />
          </div>

          <div className="text-center mt-4 space-y-2">
            <p className="text-xs text-muted-foreground">Prefer to reach out directly?</p>
            <div className="flex items-center justify-center gap-4 text-xs font-pixel">
              <a
                href="mailto:michaelmonetized@gmail.com"
                className="text-[var(--arcade-amber)] hover:underline"
              >
                Email
              </a>
              <span className="text-muted-foreground">·</span>
              <a href="tel:+18285931935" className="text-[var(--arcade-cyan)] hover:underline">
                828-593-1935
              </a>
            </div>
          </div>
        </ContainerBoxedCenter>
      </section>
    </div>
  );
}
