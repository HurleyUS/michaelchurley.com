import { beforeAll, describe, expect, mock, spyOn, test } from "bun:test";
import { ConvexProvider, type ConvexReactClient } from "convex/react";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToReadableStream } from "react-dom/server";
import Home from "@/app/page";

let RootLayout: typeof import("@/app/layout").default;

beforeAll(async () => {
  mock.module("next/font/google", () => ({
    JetBrains_Mono: () => ({ variable: "--font-mono" }),
    Silkscreen: () => ({ variable: "--font-pixel" }),
    Press_Start_2P: () => ({ variable: "--font-arcade" }),
  }));
  const layoutMod = await import("@/app/layout");
  RootLayout = layoutMod.default;
});

const stubConvexClient = {
  watchQuery: () => ({
    onUpdate: () => () => {},
    localQueryResult: () => undefined,
    journal: () => undefined,
  }),
  mutation: async () => undefined,
  action: async () => undefined,
  setAuth: () => {},
  clearAuth: () => {},
  connectionState: () => ({
    hasInflightRequests: false,
    isWebSocketConnected: false,
    timeOfOldestInflightRequest: null,
    hasEverConnected: false,
    connectionCount: 0,
    connectionRetries: 0,
    inflightMutations: 0,
    inflightActions: 0,
  }),
} as unknown as ConvexReactClient;

async function renderHomeHtml(): Promise<string> {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify({}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
  );
  try {
    const stream = await renderToReadableStream(
      <ConvexProvider client={stubConvexClient}>
        <Home />
      </ConvexProvider>,
    );
    await stream.allReady;
    return await new Response(stream).text();
  } finally {
    fetchSpy.mockRestore();
  }
}

function collectElements(node: ReactNode, out: ReactElement[] = []): ReactElement[] {
  if (Array.isArray(node)) {
    for (const child of node) collectElements(child, out);
    return out;
  }
  if (!isValidElement<{ children?: ReactNode }>(node)) return out;
  out.push(node);
  if (node.props.children) collectElements(node.props.children, out);
  return out;
}

describe("Home Page", () => {
  test("renders accessible resume, landmarks, structured data, and zero money figures", async () => {
    const html = await renderHomeHtml();

    // Single H1 and valid unbroken heading hierarchy
    const headingLevels = [...html.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
    expect(headingLevels.filter((level) => level === 1)).toHaveLength(1);
    for (let i = 1; i < headingLevels.length; i++) {
      expect(headingLevels[i] ?? 1).toBeLessThanOrEqual((headingLevels[i - 1] ?? 1) + 1);
    }

    // Every section[aria-labelledby] references a real heading id
    const labelledByIds = [...html.matchAll(/<section\b[^>]*aria-labelledby="([^"]+)"/gi)].map(
      (m) => m[1],
    );
    expect(labelledByIds.length).toBeGreaterThanOrEqual(4);
    for (const id of labelledByIds) {
      expect(html).toContain(`id="${id}"`);
    }

    // ProfilePage JSON-LD, contact links, Naarchy counts nav, hero alt="", and booking modal button
    expect(html).toContain('"@type":"ProfilePage"');
    expect(html).toContain('href="mailto:');
    expect(html).toContain('href="tel:');
    expect(html).toContain('href="/book"');
    expect(html).toContain('href="/wrapped/2026"');
    expect(html).toContain("Replay 2026 Wrapped");
    expect(html).toContain('aria-label="Naarchy counts"');
    expect(html).toContain('alt=""');
    expect(html).toContain('aria-label="Book a meeting"');

    // Zero dollar/revenue figures on the public home page
    expect(html).not.toMatch(/\$\s*\d/);
  });

  test("RootLayout renders <html lang=en>, skip link, and <main id=main>", () => {
    const tree = RootLayout({ children: null });
    const elements = collectElements(tree);

    const htmlEl = elements.find((el) => el.type === "html");
    expect((htmlEl?.props as { lang?: string } | undefined)?.lang).toBe("en");

    const skipLink = elements.find(
      (el) => el.type === "a" && (el.props as { href?: string }).href === "#main",
    );
    expect(skipLink).toBeDefined();

    const mainEl = elements.find(
      (el) => el.type === "main" && (el.props as { id?: string }).id === "main",
    );
    expect(mainEl).toBeDefined();
  });
});
