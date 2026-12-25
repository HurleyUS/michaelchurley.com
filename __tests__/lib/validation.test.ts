import { describe, expect, setSystemTime, test } from "bun:test";
import { z } from "zod";
import {
  blogPostSchema,
  checkRateLimit,
  contactFormSchema,
  handleApiError,
  portfolioItemSchema,
  RateLimitError,
  sanitizeEmail,
  sanitizeHtml,
  sanitizeString,
  ValidationError,
} from "@/lib/validation";

describe("Validation and rate-limiting utilities", () => {
  test("sanitizes untrusted strings, emails, and HTML safely", () => {
    expect(sanitizeString("  Hello\x00<script>alert(1)</script>World  ")).toBe("HelloWorld");
    expect(sanitizeString("a".repeat(12000))).toHaveLength(10000);
    expect(sanitizeString(123 as unknown as string)).toBe("");

    expect(sanitizeEmail("  USER@Example.COM  ")).toBe("user@example.com");
    expect(sanitizeEmail("test@example.com!@#")).toBe("test@example.com");
    expect(sanitizeEmail("user@@example.com")).toBe("user@example.com");
    expect(sanitizeEmail("a@@b@c.com")).toBe("a@bc.com");
    expect(sanitizeEmail(`${"a".repeat(300)}@example.com`).length).toBeLessThanOrEqual(254);
    expect(sanitizeEmail(null as unknown as string)).toBe("");

    expect(sanitizeHtml("<script>alert(\"xss\" & '1')</script>")).toBe(
      "&lt;script&gt;alert(&quot;xss&quot; &amp; &#x27;1&#x27;)&lt;/script&gt;",
    );
    expect(sanitizeHtml(null as unknown as string)).toBe("");
  });

  test("enforces sliding-window rate limits, resets after window expiry, and rejects invalid configs", () => {
    const base = new Date("2026-12-25T12:00:00.000Z");
    const id = `rate-limit-window-${Math.random().toString(36).slice(2)}`;
    const config = { maxRequests: 2, windowMs: 60_000 };

    try {
      setSystemTime(base);
      expect(checkRateLimit(id, config)).toMatchObject({ allowed: true, remaining: 1 });
      expect(checkRateLimit(id, config)).toMatchObject({ allowed: true, remaining: 0 });
      expect(checkRateLimit(id, config)).toMatchObject({ allowed: false, remaining: 0 });

      // Advance past window expiry and verify recovery
      setSystemTime(new Date(base.getTime() + 61_000));
      expect(checkRateLimit(id, config)).toMatchObject({ allowed: true, remaining: 1 });
    } finally {
      setSystemTime();
    }

    const badConfigs = [
      { maxRequests: 0, windowMs: 1000 },
      { maxRequests: 0.5, windowMs: 1000 },
      { maxRequests: -5, windowMs: 1000 },
      { maxRequests: Number.POSITIVE_INFINITY, windowMs: 1000 },
      { maxRequests: Number.NaN, windowMs: 1000 },
      { maxRequests: 2, windowMs: 0 },
      { maxRequests: 2, windowMs: -100 },
      { maxRequests: 2, windowMs: Number.POSITIVE_INFINITY },
      { maxRequests: 2, windowMs: Number.NaN },
    ];
    for (const [idx, bad] of badConfigs.entries()) {
      expect(checkRateLimit(`${id}-bad-${idx}`, bad)).toMatchObject({
        allowed: false,
        remaining: 0,
      });
    }
  });

  test("maps API errors to accurate HTTP status codes and redacts internal 500 messages", () => {
    expect(handleApiError(new ValidationError("Bad input"))).toMatchObject({
      status: 400,
      message: "Bad input",
    });
    expect(handleApiError(new RateLimitError("Too fast", 60))).toMatchObject({
      status: 429,
      message: "Too fast",
    });

    const parsed = z.object({ email: z.string().email() }).safeParse({ email: "nope" });
    expect(parsed.success).toBe(false);
    const zodRes = handleApiError((parsed as { success: false; error: z.ZodError }).error);
    expect(zodRes.status).toBe(400);
    expect(zodRes.message.toLowerCase()).toContain("email");

    expect(handleApiError(new Error("sensitive db password leak"))).toMatchObject({
      status: 500,
      message: "Internal server error",
    });
    expect(handleApiError("unknown")).toMatchObject({
      status: 500,
      message: "Internal server error",
    });
  });

  test("validates contact, blog post, and portfolio Zod schemas", () => {
    expect(
      contactFormSchema.safeParse({
        name: "Michael",
        email: "michael@example.com",
        subject: "Project inquiry",
        message: "Looking for technical SEO and Next.js architecture help.",
      }).success,
    ).toBe(true);
    expect(
      contactFormSchema.safeParse({
        name: "Michael",
        email: "not-an-email",
        subject: "Hi",
        message: "",
      }).success,
    ).toBe(false);

    expect(
      blogPostSchema.safeParse({
        title: "Valid Post",
        excerpt: "A short summary of the build.",
        content: "Enough real body copy to satisfy minimum content validation rules.",
        tags: ["seo"],
      }).success,
    ).toBe(true);

    expect(
      portfolioItemSchema.safeParse({
        title: "Valid Project",
        description: "A valid portfolio entry description.",
        technologies: ["Next.js", "Rust"],
      }).success,
    ).toBe(true);
  });
});
