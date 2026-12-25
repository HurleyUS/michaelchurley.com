---
id: T041
title: Expand stroke
slug: omadesign-0-5-8-expand-stroke
excerpt: Object → Expand stroke to outline turns the visible stroke into filled geometry, including caps, joins, and dashes. The fill you already had stays beneath. Compound outlines keep their holes.
tags: [omadesign, 0.5.8, strokes]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-expand-stroke/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-expand-stroke/og.png
---

## Who

I run **Expand stroke to outline** late in production whenever a vinyl cutter, print vendor, or legacy RIP demands pure filled shapes and refuses stroked paths—and I expect the expanded geometry to match the exact caps, joins, dashes, and fill layering I already approved on screen.

## What

**Object → Expand stroke to outline** promotes a path's visible stroke directly into filled vector geometry while preserving the original interior fill underneath:

```
Object → Expand stroke to outline
Fill                         Stays beneath the new geometry
Caps, joins, dashes          Become the filled shapes you saw
Compound holes               Stay open
Object → Reshape             Move outlined contours together
Ctrl+Z                       The stroke returns
```

Key behaviors built into the command:

- **Matches the visible stroke faithfully:** Reads the rendered stroke—including round/flat caps, miter/bevel joins, dash segments (a rotated dashed rounded rectangle expands into distinct dash pieces sitting right on the rotated corners), closed-path placement (`inside`, `center`, or `outside`), centered open paths (such as a `40`-pixel line drawn with `L`), and widths above `64` pixels.
- **Preserves existing fill and layer stack:** The object's existing fill stays intact directly beneath the newly created stroke outline rather than getting wiped out or jumping to the top of the document. You can recolor the pieces afterward, though the stroke width itself is now baked into filled geometry.
- **Preserves compound holes and pairs with Reshape:** Expanding a stroked compound path keeps its holes open. When inner and outer bands need to shift together as a set (rather than pulling single nodes apart), run **Object → Reshape** (**Distort**, **skew**, **perspective**, or **warp mesh**; `Esc` cancels a drag, `Enter` finishes, one undo per completed drag—note the first Reshape drag converts remaining parameter shapes and live text, while expanded outlines are already geometry).
- **Reversible and non-destructive workflow:** `Ctrl+Z` restores the live stroke and dash fields in one step. When you want to keep both a live stroke and an outlined version in the same `.oma`, press `Super+D` first (duplicates in place) and expand the copy.

## Where

**Object → Expand stroke to outline** runs directly inside your `.oma` vector layer stack in **Design**, saving standard vector fills that export cleanly to **SVG** for shops that reject strokes—no round-trip through Illustrator required.

## When

Wait until the silhouette and stroke width are final (while Pathfinder welds areas, Expand stroke promotes the stroke itself). Duplicate with `Super+D` if you want a live backup, then run **Object → Expand stroke to outline** on a rotated dashed shape or stroked compound ring. Verify the fill sits underneath and the holes stayed open, or hit `Ctrl+Z` to tweak the stroke width and expand again.

## Why

An outline command that drops your existing fill, ignores dash gaps on rotated corners, or plugs compound holes forces tedious manual rebuilding right before press handoff. Generating filled geometry straight from the visible stroke—preserving fill layering, stack order, rotation, compound counters, and single-step undo—makes final production prep fast and reliable.

Do you keep a hidden `Super+D` backup with live stroke widths inside your `.oma` before expanding strokes for final vendor exports?
