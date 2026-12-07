import { afterEach, describe, expect, test } from "bun:test";
import { GET } from "@/app/api/health/route";

describe("/api/health", () => {
  const originalConvexDeployment = process.env.CONVEX_DEPLOYMENT;

  afterEach(() => {
    if (originalConvexDeployment === undefined) {
      delete process.env.CONVEX_DEPLOYMENT;
    } else {
      process.env.CONVEX_DEPLOYMENT = originalConvexDeployment;
    }
  });

  test("returns 200 and healthy status when CONVEX_DEPLOYMENT is set", async () => {
    process.env.CONVEX_DEPLOYMENT = "dev:test-deployment";
    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.status).toBe("healthy");
    expect(data.timestamp).toBeDefined();
    expect(data.uptime).toBeGreaterThan(0);
    expect(data.checks.database.status).toBe("healthy");
  });

  test("returns 503 and degraded status when CONVEX_DEPLOYMENT is unset", async () => {
    delete process.env.CONVEX_DEPLOYMENT;
    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(503);
    expect(data.status).toBe("degraded");
    expect(data.checks.database.status).toBe("degraded");
  });

  test("includes all required health checks and metadata", async () => {
    process.env.CONVEX_DEPLOYMENT = "dev:test-deployment";
    const response = await GET();
    const data = await response.json();

    expect(data.checks.database).toBeDefined();
    expect(data.checks.api.status).toBe("healthy");
    expect(data.checks.api.message).toBe("API responding");
    expect(data.checks.memory.status).toMatch(/^(healthy|degraded|unhealthy)$/);
    expect(typeof data.checks.memory.details.rss).toBe("number");
    expect(typeof data.checks.memory.details.heapUsed).toBe("number");
    expect(typeof data.checks.memory.details.heapTotal).toBe("number");
    expect(data.version).toBeDefined();
    expect(data.environment).toBeDefined();
  });

  test("sets no-store JSON headers", async () => {
    const response = await GET();
    expect(response.headers.get("Cache-Control")).toBe("no-cache, no-store, must-revalidate");
    expect(response.headers.get("Content-Type")).toBe("application/json");
  });
});
