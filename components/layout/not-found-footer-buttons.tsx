"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function NotFoundFooterButtons() {
  const router = useRouter();

  return (
    <div className="flex flex-row items-center justify-center gap-4 p-4 text-center">
      <Button type="button" variant="outline" onClick={() => router.back()}>
        Go Back
      </Button>
      <Button type="button" onClick={() => router.push("/")}>
        Go Home
      </Button>
    </div>
  );
}
