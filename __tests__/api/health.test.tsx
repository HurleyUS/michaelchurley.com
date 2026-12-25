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

  test("returns 200 healthy payload with required checks and no-store JSON headers when CONVEX_DEPLOYMENT is set", async () => {
    process.env.CONVEX_DEPLOYMENT = "dev:test-deployment";
    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-cache, no-store, must-revalidate");
    expect(response.headers.get("Content-Type")).toBe("application/json");
    expect(data.status).toBe("healthy");
    expect(data.checks.database.status).toBe("healthy");
    expect(data.checks.api.status).toBe("healthy");
    expect(data.checks.memory.status).toMatch(/^(healthy|degraded|unhealthy)$/);
    expect(typeof data.checks.memory.details.rss).toBe("number");
  });

  test("returns 503 degraded status when CONVEX_DEPLOYMENT is unset", async () => {
    delete process.env.CONVEX_DEPLOYMENT;
    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(503);
    expect(data.status).toBe("degraded");
    expect(data.checks.database.status).toBe("degraded");
  });
});
