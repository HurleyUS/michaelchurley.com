import { isValidElement, type ReactNode } from "react";

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function slugifyHeadingText(text: string): string {
  const normalized = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || "section";
}

/** Per-render factory producing unique deterministic heading IDs from React children. */
export function createHeadingIdFactory(
  reservedIds: Iterable<string> = ["main"],
): (children: ReactNode) => string {
  const used = new Set<string>(reservedIds);
  return (children: ReactNode) => {
    const base = slugifyHeadingText(extractText(children));
    let candidate = base;
    let suffix = 2;
    while (used.has(candidate)) {
      candidate = `${base}-${suffix++}`;
    }
    used.add(candidate);
    return candidate;
  };
}
