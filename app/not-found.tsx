import { headers } from "next/headers";
import NotFoundFooterButtons from "@/components/layout/not-found-footer-buttons";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

export default async function NotFound() {
  const headersList = await headers();

  const pathname = headersList.get("x-pathname") || "this page";
  const referrer: string = headersList.get("referrer") || "/";

  console.error(`404 Page Not Found: ${pathname} (referrer: ${referrer})`);

  return (
    <section className="flex grow flex-col items-center justify-center bg-[var(--arcade-bg)] arcade-pixel-grid px-4 py-16">
      <div className="mx-auto flex w-full max-w-[1170px] flex-col items-center justify-center gap-6 text-center">
        <p
          aria-hidden="true"
          className="font-arcade text-3xl sm:text-5xl text-[var(--arcade-amber)]"
        >
          GAME OVER
        </p>

        <Card className="max-w-[32rem] w-full">
          <CardHeader>
            <h1 className="font-pixel text-xl font-bold leading-snug text-foreground">
              404 — Stage Not Found
            </h1>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Looked everywhere for <code className="text-foreground">{pathname}</code>, and that
              cartridge isn&apos;t in the slot.
            </p>
          </CardContent>
          <CardFooter className="justify-center">
            <NotFoundFooterButtons />
          </CardFooter>
        </Card>
      </div>
    </section>
  );
}
