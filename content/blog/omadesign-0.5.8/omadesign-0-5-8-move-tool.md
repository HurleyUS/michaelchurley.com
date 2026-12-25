---
id: T021
title: Move tool
slug: omadesign-0-5-8-move-tool
excerpt: "Move is V. Click selects, drag moves, eight handles scale, the top handle rotates. Shift adds or constrains. Alt-drag clones. Corner dots round a rectangle."
tags: [omadesign, 0.5.8, vectors]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-move-tool/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-move-tool/og.png
---

`V` is home base in any vector studio. In Omadesign 0.5.8, Move (`V`) gives you direct selection, eight scale handles, an immediate top rotation handle, `Shift` multi-select and angle constraints, `Alt`-drag cloning, and live rectangle corner dots—all without silently outlining text or converting shapes to paths.

## Who

I built Move for designers coming from Illustrator, Affinity Designer, and Photoshop who live on `V` all day and expect multi-select, group isolation, live corner rounding, and `Alt`-drag cloning to work out of the box without hunting preferences checkboxes.

## What

`V` is the primary selection tool in Design (and works across Layout frames too; keys stay persona-gated when a tool does not exist in the active room):

- **Select, scale, rotate**: Click to select (selecting does not pollute undo history); drag to move; use the **eight bounding-box handles** to scale and the **top handle** above the box to rotate—no separate rotate mode needed. `Ctrl+T` (**Free transform**, also under `Object`) drops your selection right into this exact same Move handle set.
- **Multi-select & constraints**: `Shift`-click adds or removes objects; `Shift`-drag draws an additive marquee (plain drag replaces selection); dragging any selected member moves the set; holding `Shift` mid-drag constrains motion to horizontal, vertical, or 45 degrees.
- **Snapping cooperation**: Snapping catches object/artboard edges and centers, guides, grids, and equal spacing. Toggle it with `Ctrl+Shift+;`, or hold `Ctrl` mid-drag to invert your current snap setting temporarily until release (displayed on the fixed-height Shortcut HUD).
- **Clone & duplicate**: `Alt`-drag clones under the pointer (`Alt+Shift`-drag makes a constrained copy), creating a real object in the same layer stack undoable in one `Ctrl+Z` (use `Super+D` when you want an in-place duplicate with zero offset).
- **Live parameter shapes & text**: Corner dots round rectangles live without converting to paths (numeric corner radius, polygon sides for `Y`, and star inner radius for `S` stay editable in Transform alongside ellipse `O` and line `L`). Scaling and rotating live text (`T`) never outlines glyphs. Conversion only happens explicitly via **Object → Convert to path**, **Object → Break path**, Node tool (`A`) point edits, or the first cage drag in **Object → Reshape**.
- **Groups & bracket handoff**: Groups (`Ctrl+G` to group, `Ctrl+Shift+G` to ungroup) move, duplicate, and align as units with their children; double-click an item to isolate and edit it alone until you click outside or select something else. Clicking an object on canvas with `V` also hands `Ctrl+[` and `Ctrl+]` back to canvas object stacking (click a layer row when you want layer-list reordering instead). Every move, scale, rotate, clone, and corner round is one clean `Ctrl+Z`.

## Where

Press `V` in Design (or Layout) on any `.oma` canvas, and pair it with numeric parameter fields in the **Transform** inspector whenever you want exact dimensions, angles, or corner radii.

## When

Run through Move's core gestures on a fresh board:

1. Press `R`, drag a rectangle, then press `V` and click it—drag a corner handle to scale, the top handle to rotate, and a corner dot inward to round corners while keeping the rectangle live (`Ctrl+Z` steps back one edit at a time).
2. Hold `Shift` while dragging to lock horizontal/vertical/45-degree motion; hold `Alt` and drag to pull off a clone; `Shift`-click or `Shift`-drag a marquee to build multi-selections.
3. Press `Ctrl+T` on live text (`T`), scale it, then double-click to verify characters remain editable.
4. Hold `Ctrl` mid-drag to temporarily flip `Ctrl+Shift+;` snapping, double-click into a `Ctrl+G` group to nudge one child, and hit `Ctrl+S` to save live radii, rotations, and clones inside `.oma`.

## Why

The tool you spend 70% of your session holding must never surprise you with destructive side effects. Keeping Move non-destructive on live text and parameter shapes, unifying `Ctrl+T` with `V`'s handles, and wiring snapping, cloning, and group isolation straight into standard modifier keys lets you move fast without second-guessing your `.oma`.

Which Move gesture saves you the most clicks every day—`Alt`-drag cloning, live corner dots, or double-click group isolation?
