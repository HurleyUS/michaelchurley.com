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

describe("Validation utilities", () => {
  describe("sanitizeString", () => {
    test("removes control characters", () => {
      const input = "Hello\x00\x08World\x1F";
      expect(sanitizeString(input)).toBe("HelloWorld");
    });

    test("removes script tags", () => {
      const input = "Hello <script>alert('xss')</script> World";
      expect(sanitizeString(input)).toBe("Hello  World");
    });

    test("trims whitespace", () => {
      expect(sanitizeString("  Hello World  ")).toBe("Hello World");
    });

    test("limits length", () => {
      expect(sanitizeString("a".repeat(20000)).length).toBe(10000);
    });

    test("handles non-string input", () => {
      expect(sanitizeString(123 as unknown as string)).toBe("");
    });
  });

  describe("sanitizeEmail", () => {
    test("removes invalid characters and extra @ symbols", () => {
      expect(sanitizeEmail("test@example.com!@#")).toBe("test@example.com");
      expect(sanitizeEmail("a@@b@c.com")).toBe("a@bc.com");
    });

    test("converts to lowercase", () => {
      expect(sanitizeEmail("Test@EXAMPLE.COM")).toBe("test@example.com");
    });

    test("trims whitespace", () => {
      expect(sanitizeEmail("  test@example.com  ")).toBe("test@example.com");
    });

    test("limits length", () => {
      expect(sanitizeEmail(`${"a".repeat(300)}@example.com`).length).toBe(254);
    });

    test("handles non-string input", () => {
      expect(sanitizeEmail(null as unknown as string)).toBe("");
    });
  });

  describe("sanitizeHtml", () => {
    test("escapes HTML entities", () => {
      expect(sanitizeHtml('<script>alert("xss")</script>')).toBe(
        "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;",
      );
    });

    test("escapes ampersands", () => {
      expect(sanitizeHtml("Tom & Jerry")).toBe("Tom &amp; Jerry");
    });

    test("handles non-string input", () => {
      expect(sanitizeHtml(123 as unknown as string)).toBe("");
    });
  });

  describe("checkRateLimit", () => {
    test("allows requests within limit", () => {
      const result = checkRateLimit("test-key-allow", {
        windowMs: 60000,
        maxRequests: 10,
      });

      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(9);
    });

    test("blocks requests over limit", () => {
      const config = { windowMs: 60000, maxRequests: 2 };
      checkRateLimit("test-key-block", config);
      checkRateLimit("test-key-block", config);

      const result = checkRateLimit("test-key-block", config);
      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
    });

    test("resets deterministically after window expires", () => {
      const base = 1_800_000_000_000;
      const config = { windowMs: 100, maxRequests: 2 };
      try {
        setSystemTime(new Date(base));
        expect(checkRateLimit("test-key-reset", config).allowed).toBe(true);
        expect(checkRateLimit("test-key-reset", config).allowed).toBe(true);
        expect(checkRateLimit("test-key-reset", config).allowed).toBe(false);

        setSystemTime(new Date(base + 100));
        const afterExpiry = checkRateLimit("test-key-reset", config);
        expect(afterExpiry.allowed).toBe(true);
        expect(afterExpiry.remaining).toBe(1);
      } finally {
        setSystemTime();
      }
    });

    test("rejects non-positive, fractional, infinite, or NaN config values", () => {
      for (const bad of [
        { windowMs: 1000, maxRequests: 0 },
        { windowMs: 1000, maxRequests: 0.5 },
        { windowMs: 1000, maxRequests: -5 },
        { windowMs: 1000, maxRequests: Number.POSITIVE_INFINITY },
        { windowMs: 1000, maxRequests: Number.NaN },
        { windowMs: 0, maxRequests: 5 },
        { windowMs: -100, maxRequests: 5 },
        { windowMs: Number.POSITIVE_INFINITY, maxRequests: 5 },
        { windowMs: Number.NaN, maxRequests: 5 },
      ]) {
        const result = checkRateLimit("test-key-bad", bad);
        expect(result.allowed).toBe(false);
        expect(result.remaining).toBe(0);
      }
    });
  });

  describe("handleApiError", () => {
    test("handles ValidationError", () => {
      const result = handleApiError(new ValidationError("Invalid input", "email"));
      expect(result).toEqual({ message: "Invalid input", status: 400 });
    });

    test("handles RateLimitError", () => {
      const result = handleApiError(new RateLimitError("Too many requests", 60));
      expect(result).toEqual({ message: "Too many requests", status: 429 });
    });

    test("handles ZodError", () => {
      const schema = z.object({ name: z.string().min(1) });
      try {
        schema.parse({ name: "" });
        expect.unreachable("Expected schema.parse to throw ZodError");
      } catch (error) {
        const result = handleApiError(error);
        expect(result.status).toBe(400);
        expect(result.message).toContain("name");
      }
    });

    test("handles generic Error", () => {
      const result = handleApiError(new Error("Something went wrong"));
      expect(result).toEqual({ message: "Internal server error", status: 500 });
    });

    test("handles unknown error", () => {
      const result = handleApiError("unknown error");
      expect(result).toEqual({ message: "Internal server error", status: 500 });
    });
  });

  describe("Schema validation", () => {
    test("contactFormSchema validates correct data", () => {
      const validData = {
        name: "John Doe",
        email: "john@example.com",
        subject: "Test Subject",
        message: "This is a test message",
      };
      expect(contactFormSchema.parse(validData)).toEqual(validData);
    });

    test("contactFormSchema rejects invalid email", () => {
      const invalidData = {
        name: "John Doe",
        email: "invalid-email",
        subject: "Test Subject",
        message: "This is a test message",
      };
      expect(() => contactFormSchema.parse(invalidData)).toThrow();
    });

    test("blogPostSchema validates correct data", () => {
      const validData = {
        title: "Test Post",
        content: "This is test content",
        published: true,
      };
      expect(blogPostSchema.parse(validData)).toEqual(validData);
    });

    test("portfolioItemSchema validates correct data", () => {
      const validData = {
        title: "Test Project",
        description: "A test project",
        technologies: ["React", "TypeScript"],
        url: "https://example.com",
        featured: true,
      };
      expect(portfolioItemSchema.parse(validData)).toEqual(validData);
    });
  });
});
