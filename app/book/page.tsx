import { ContainerBoxedCenter } from "@/components/layout/containers";
import BookingForm from "@/components/booking/booking-form";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book a Call",
  description:
    "Book a 30-minute working call with Michael C. Hurley on technical SEO, AEO/GEO, Next.js/Convex engineering, or local search.",
  alternates: { canonical: "/book" },
};

export default function BookPage() {
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-Base to-Crust">
      <section className="py-12 pt-24">
        <ContainerBoxedCenter
          propsInner={{
            className: "flex flex-col items-center justify-center gap-md grow w-full",
          }}
        >
          <div className="text-center space-y-4 mb-8">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight">Book a Call</h1>
            <p className="text-muted-foreground text-lg max-w-[36rem] mx-auto">
              Grab 30 minutes to talk technical SEO, AEO/GEO, software builds, or local search in
              Western North Carolina. Straight to the point.
            </p>
          </div>

          <div className="w-full max-w-[42rem] bg-background/80 backdrop-blur-sm rounded-xl p-8 shadow-lg border border-border/50">
            <BookingForm />
          </div>

          <div className="text-center mt-8 space-y-2">
            <p className="text-sm text-muted-foreground">Prefer to reach out directly?</p>
            <div className="flex items-center justify-center gap-4 text-sm">
              <a href="mailto:michaelmonetized@gmail.com" className="text-primary hover:underline">
                Email
              </a>
              <span className="text-muted-foreground">•</span>
              <a href="tel:+18285931935" className="text-primary hover:underline">
                828-593-1935
              </a>
            </div>
          </div>
        </ContainerBoxedCenter>
      </section>
    </div>
  );
}
