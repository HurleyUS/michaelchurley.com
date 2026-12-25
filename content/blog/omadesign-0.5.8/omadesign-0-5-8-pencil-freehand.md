---
id: T029
title: Pencil freehand
slug: omadesign-0-5-8-pencil-freehand
excerpt: Pencil is N. Drag a freehand curve on the same canvas as the pen. Hold Shift and the stroke locks to horizontal, vertical, or 45 degrees.
tags: [omadesign, 0.5.8, drawing]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-pencil-freehand/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-pencil-freehand/og.png
---

## Who

Not every mark wants the ceremony of placing Bézier handles one click at a time. When I need a hand-drawn underline, a loose leaf silhouette, a wavy rule under a headline, or a signature mark that still has to stay scalable vectors, I reach for `N`. If you grew up on Illustrator's or Affinity Designer's Pencil—and refuse to sketch in a separate app just to import dumb SVG anchors back into your poster—this tool stays right inside your working document.

## What

Press `N` in Design to draw freehand vector curves directly into your `.oma` file—no separate raster brush, no hidden auto-smoothing dialog rewriting what you drew, and no second "sketch persona":

```text
N            Pencil
Drag         Freehand curve
Shift        Horizontal, vertical, or 45°
Ctrl+Z       Remove the stroke
A            Edit the points
P            Continue an open end if you need to
```

Exact rules and interoperability in 0.5.8:

- **One shared Shift constraint:** Holding `Shift` mid-drag locks the stroke to horizontal, vertical, or 45°—the exact same constraint dialect used by Pen (`P`) and Move (`V`). Release `Shift` while still holding the mouse button to let the stroke wander freehand again. (Note: pixel Brush `B` paints pixels on a pixel layer with `[` and `]` for size and anchors its Shift line at the last free point; Pencil `N` is pure vector curves and works in any vector-only document.)
- **Real editable path data:** The stroke you drag is the path stored in `.oma`. Switch to Node (`A`) to drag points, delete doubled anchors, `Alt-click` between corner and smooth, or `Alt-drag` handles to break symmetry. Switch to Move (`V`) to scale with the eight handles, rotate with the top handle, or `Alt-drag` (plus `Shift` to constrain) to clone. Press `P` and click an open endpoint to extend or close it.
- **Full stroke, color, snapping, and undo integration:** Open pencil paths use centered strokes with widths above 64 pixels supported in the inspector (and Expand stroke converts to fills later when a vendor wants outlines). `X` swaps fill and stroke, `D` restores default fill and stroke, and `Super+D` duplicates a stroke you like so a family of rules stays cohesive. Snapping tracks object/artboard edges and centers, guides, grid, and equal spacing (`Ctrl+Shift+;` toggles snapping; hold `Ctrl` mid-drag to invert it temporarily). Every stroke is one `Ctrl+Z` undo step—never a collapsed opaque "pencil session."

## Where

Pencil (`N`) sits right beside Pen (`P`) in the Design tool strip and draws directly onto your active `.oma` canvas alongside type, rectangles, and artboards. Save with `Ctrl+S` and the freehand curve stays native inside the project.

## When

Grab `N` whenever you want gestural linework faster than clicking corners with `P`. Hold `Shift` only on the flat or 45° stretches that need strict geometry (a 10° rise stays freehand without `Shift`). If a stroke misses the mark at presentation zoom, hit `Ctrl+Z` and drag again; if it is 90% right, tap `A` to clean up one stray bump and `Super+D` to duplicate refined variants.

## Why

Orphaning freehand sketches in external drawing apps adds SVG round-trip friction, and aggressive hidden smoothing silently guesses curves you did not draw. Keeping `N` honest—raw vector paths in `.oma`, one-stroke undo, shared `Shift` constraints, and seamless handoff to `A`, `P`, and `V`—makes quick organic marks effortless on Linux.

Do you prefer a vector pencil tool that preserves your raw hand-drawn path for manual Node cleanup, or one that aggressively auto-smooths every stroke?
