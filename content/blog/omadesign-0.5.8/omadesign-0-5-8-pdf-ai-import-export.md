---
id: T109
title: PDF AI import export
slug: omadesign-0-5-8-pdf-ai-import-export
excerpt: PDF pages open as artboards with paths, supported text, images, and optional-content layers. Export writes pages, vectors, and that layer metadata. An .ai contributes its PDF-compatible artwork. Private Illustrator data stays unrebuilt.
tags: [omadesign, 0.5.8, pdf]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-pdf-ai-import-export/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-pdf-ai-import-export/og.png
---

## Who

PDF is the universal delivery envelope when the person on the other end does not run your design studio, and Illustrator `.ai` files are mostly PDFs carrying a private tail. I built native PDF import/export and honest `.ai` handling for Linux operators who need multi-page artboards, optional-content layers, and explicit diagnostics instead of silent visual drift.

## What

PDF import and export live directly inside the Omadesign binary, cross-verified against independent Poppler rendering:

- **PDF import:** Creates an artboard for every page with editable paths and strokes, nested optional-content groups (OCG layers—preserving names, structure, and visibility), embedded images as pixel layers, supported axial gradients, blending, opacity, and clipped artwork plus alpha/luminosity soft masks (as cropped pixel masks). Straightforward text and embedded OpenType can remain editable (noting embedded subset fonts may lack glyphs for new words—retype with a project font in `.oma`), while embedded CFF and transformed/complex text convert to editable outlines. Non-isolated transparency groups approximate as isolated groups; annotations and form fields are skipped. Every approximation—unsupported drawing operators, radial/mesh/pattern shading, dash phases/patterns, custom miter limits, font substitutions, ICC/spot/pattern colors, overprint, and knockout—writes explicitly to conversion notes. Verified on a real four-page kitchen drawing (608 shapes, 48 groups, 142 layers) checked visually against Poppler.
- **Illustrator `.ai`, EPS, and PS:** Modern `.ai` files import strictly via their PDF-compatible artwork stream—private Illustrator data, live effects, symbols, and appearance stacks are never reconstructed (and a 28-artboard `.ai` with blank PDF-compatible pages opens blank with a diagnostic note, matching independent PDF viewers). Older PostScript `.ai`, EPS, and PS route through locally installed **Ghostscript** inside a private temp directory with bounded runtime and output before PDF import; missing Ghostscript shows setup guidance instead of guessing paths. There is **no Save As `.ai`**—export PDF or SVG for Illustrator.
- **Encrypted PDFs:** Never cracked or overwritten. Save an unlocked copy from a tool that holds the password, then open that copy.
- **PDF export:** Writes multi-page PDFs with paths, raster images with alpha, opacity/blending, and OCG layer metadata (names, order, visibility, locks, keeping hidden layers hidden). Text exports as vector outlines so receiving RIPs never depend on your project fonts (keep `.oma` for live text). Simple vector layers stay editable, while gradients, masks, effects, and complex compositing render at document resolution into a single named PDF layer/group (and record a note). Backdrop-dependent pass-through effects can trigger a full-page raster fallback—verified pixel-for-pixel against Poppler's Cairo backend (with Splash-backend verification for layers and alpha)—capped at **64 megapixels** per fallback image and a **512 MiB** total pixel budget.

## Where

On the desktop, press `Ctrl+O` to open any PDF or `.ai` into its own multi-artboard tab, inspect `View → Document conversion notes`, press `Ctrl+Shift+S` to save your editable `.oma` master, and export PDF when you are ready to ship. From the terminal, run the exact same pipeline headless (notes print to `stderr`, source `.oma` stays untouched, same-file overwrite refused):

```sh
omadesign --convert artwork.oma --output artwork.pdf
```

## When

Open client PDFs and PDF-compatible `.ai` files whenever you need real multi-page artboards and editable paths (`A` Node tool) without leaving Linux. If an `.ai` opens blank, verify in a standard PDF viewer—if it is blank there too, ask for a PDF-compatible export from Illustrator rather than retrying the private stream. Save `.oma` as your source of truth and export PDF strictly as delivery.

## Why

Treating PDF as an editable master hides outlined type and rasterized effects until press day, while silently faking unsupported Illustrator private features wastes hours hunting ghost layers. Keeping `.oma` as the live edit, matching Poppler on fallbacks, bounding Ghostscript in private temp space, and documenting every approximation in conversion notes keeps PDF interchange dependable.

When a client hands you an `.ai` saved without PDF compatibility, how do you usually pull the artwork into a Linux workflow?
