---
id: T012
title: Design persona tools
slug: omadesign-0-5-8-design-persona-tools
excerpt: "Design is the mark, the poster, the layout. The first keys are Move V, Pen P, Rectangle R, and Type T, in the same .oma you will paint and animate."
tags: [omadesign, 0.5.8, design]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-design-persona-tools/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-design-persona-tools/og.png
---

## Who

I open almost every mark, poster, and vector layout in the **Design** persona because the first minute of any real job comes down to four keys—Move, Pen, Rectangle, and Type—working cleanly inside one `.oma` without bouncing between separate vector and raster apps.

## What

**Design** is the default persona for blank vector documents and all **52 templates**. Its four priority tool keys stay familiar and focused:

- **Move (`V`):** Click to select, drag to move, use eight handles to scale, and drag the top handle to rotate. `Shift`-click adds/removes objects, `Shift`-drag box adds to selection, dragging a selected item moves the whole selection, `Shift` constrains moves to horizontal, vertical, or 45 degrees, `Alt`-drag clones, and corner dots round a rectangle without converting it to a path.
- **Pen (`P`):** Click for a corner, click-drag for a smooth point (a twitch under `3 pixels` stays a corner). `Shift` constrains to 45 degrees, `Alt`-drag breaks handle symmetry, and cubics draw live as you go. `Enter` or double-click finishes an open path; `Esc` drops the last point and then cancels; clicking the first point closes the path; clicking an open endpoint continues or joins it.
- **Rectangle (`R`):** Drag to draw (`Shift` constrains to a square—note Omadesign uses `R` explicitly rather than Illustrator's `M`). Corner radius stays editable in **Transform** and via Move corner dots. Sibling shape keys sit right alongside: Ellipse (`O`), Polygon (`Y`), Star (`S`), and Line (`L`).
- **Type (`T`):** Click to place; the first keystroke replaces the `"Type"` placeholder. `Enter` inserts a new line, `Esc` or clicking away finishes, and double-clicking edits existing type. The **Character** studio exposes system fonts plus **Project fonts** from your brand library, size, tracking, leading, and OpenType controls (`kerning`, `ligatures`, `tabular figures`, and `small caps`).

Surrounding Design tools and core chords: Node (`A`), Pencil (`N`), Gradient (`G`), Eyedropper (`I`), Artboard (`Shift+O`), Zoom (`Z`), Hand (`H` or `Space`), Free transform (`Ctrl+T`), Group (`Ctrl+G`), Ungroup (`Ctrl+Shift+G`), Compound (`Ctrl+8`), Undo (`Ctrl+Z`), Redo (`Ctrl+Shift+Z`), and Save (`Ctrl+S`). The bottom Shortcut HUD tracks your active tool and shows constrained gestures when you hold `Shift` (`Ctrl+/` hides it; `F1` opens the full shortcut table).

## Where

Every object you draw with `V`, `P`, `R`, and `T` lives inside the single `.oma` document and unified layer stack—no Creative Cloud session between pressing `T` and seeing glyphs. Persona boundaries stay strict on the keyboard: `B` does not secretly switch to a brush or flatten a vector poster inside Design (painting requires switching to **Pixel** on an unlocked pixel layer), `F` belongs to **Layout**, and `C` belongs to **Photo**.

## When

Open a blank vector document or one of the 52 templates—Design is already active—and block in your layout immediately:

```text
R   → draw a card (drag corner dots for radius, keeping it parametric)
P   → draw custom marks or polygons (Esc drops last point, Enter ends open path)
T   → place live headlines and body copy
V   → position, scale, rotate, or Alt-drag clones
Ctrl+S → save to .oma with type and shapes still live
```

Live rectangles stay parameterized until your first **Node** (`A`) edit or explicit **Object → Break path**, and live text stays editable through Move and `Ctrl+T` Free transform until you explicitly run **Object → Convert to path** (which still undoes cleanly back to text).

## Why

Bouncing between separate vector and raster binaries is how headlines get rasterized, fonts go missing, and undo history gets split across apps. Keeping `V`, `P`, `R`, and `T` as crisp, non-destructive first-minute tools inside one `.oma`—backed by persona-scoped keys—lets you draft fast and switch to Pixel or Motion later without losing live vectors or type.

When starting a brand mark or poster from a blank canvas, which of those four keys—`R`, `P`, `T`, or `V`—do you hit first?
