import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { listPieces, parseKind } from "@/lib/portfolio/pieces";

function walkPublicExact(dir: string, prefix = ""): Set<string> {
  const files = new Set<string>();
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = `${prefix}/${entry.name}`;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      for (const child of walkPublicExact(full, rel)) {
        files.add(child);
      }
    } else {
      files.add(rel);
    }
  }
  return files;
}

describe("portfolio catalog", () => {
  test("lists valid work assets under /work with exact on-disk paths", () => {
    const publicFiles = walkPublicExact(path.join(process.cwd(), "public"));
    const pieces = listPieces();
    expect(pieces.length).toBeGreaterThan(0);
    expect(pieces.some((p) => p.category === "marks")).toBe(true);
    for (const piece of pieces) {
      expect(piece.src).toBe(`/work/${piece.file}`);
      expect(piece.title.length).toBeGreaterThan(0);
      expect(publicFiles.has(piece.src)).toBe(true);
    }
  });

  test("maps known live URLs, titles, and exact interface pieces", () => {
    const pieces = listPieces();
    const macks = pieces.find((p) => p.id === "web-macksbbqshack");
    expect(macks?.title).toBe("Mack's BBQ Shack");
    expect(macks?.href).toBe("https://www.macksbbqshack.com");
    expect(macks?.category).toBe("sites");
    const terre = pieces.find((p) => p.id === "web-delaterrestore");
    expect(terre?.title).toBe("de la Terre");
    expect(terre?.href).toBe("https://www.delaterrestore.com");
    expect(terre?.category).toBe("sites");
    const terreMark = pieces.find((p) => p.id === "art-delaterre");
    expect(terreMark?.title).toBe("de la Terre");
    expect(terreMark?.category).toBe("marks");
    expect(pieces.filter((p) => p.id.startsWith("web-getatme")).map((p) => p.id)).toEqual([
      "web-getatme",
    ]);
    expect(pieces.filter((p) => p.title === "Hurley US" && p.category === "marks")).toHaveLength(1);
    expect(pieces.some((p) => p.id === "web-hustlepay" || p.id === "web-hustlechat")).toBe(false);
    expect(pieces.filter((p) => p.category === "interfaces").map((p) => p.id)).toEqual([
      "ui-book-slots-alive",
      "ui-naarchy-home-alive",
      "ui-naarchy-clipboard",
    ]);
    expect(pieces.some((p) => p.id === "web-mockup-gallery")).toBe(false);
    expect(
      pieces.some((p) =>
        [
          "art-hustle-launch-palette-alive",
          "art-kings-logo-alive",
          "art-macks-brisket",
          "art-macks-pig-alive",
          "art-macks-sides",
          "art-macks-tape-alive",
          "art-michaelchurley-logo-alive",
          "art-salespromis",
          "art-signsrus",
          "art-vizible",
        ].includes(p.id),
      ),
    ).toBe(false);
  });

  test("parseKind only accepts catalog filters", () => {
    expect(parseKind(undefined)).toBe("all");
    expect(parseKind("sites")).toBe("sites");
    expect(parseKind("interfaces")).toBe("interfaces");
    expect(parseKind("marks")).toBe("marks");
    expect(parseKind("nope")).toBe("all");
  });
});
