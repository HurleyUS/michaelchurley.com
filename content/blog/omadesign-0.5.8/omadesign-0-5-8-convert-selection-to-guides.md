---
id: T048
title: Convert selection to guides
slug: omadesign-0-5-8-convert-selection-to-guides
excerpt: Object → Guides → Convert selection to guides turns vectors into non-printing contours you can still edit. Curves, compounds, shapes, and live text keep their data. Release guides restores the artwork.
tags: [omadesign, 0.5.8, guides]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-convert-selection-to-guides/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-convert-selection-to-guides/og.png
---

## Who

I use object-to-guide conversion whenever a layout needs more than straight ruler lines—when I need type or icons snapping directly to the curve of a logotype, the bowl of a live headline, a compound path's contour, or the exact frame of a placed photograph.

## What

**Object → Guides → Convert selection to guides** turns vector artwork into editable, non-printing snap contours while preserving the underlying object data and style:

```
Object → Guides → Convert selection to guides
V / A / Reshape                         Still edit, guides unlocked
Release guides                          Artwork again, edits kept
Ctrl+Z                                  Convert or release, one step
Ctrl+;                                  Hide, including these guides
PNG JPEG SVG Lottie                     Guides left out
```

Here are the exact rules and guarantees:

- **Zero hidden destruction:** Bézier curves stay Béziers, compound paths keep their holes, parameter shapes retain their parameters, and live text stays editable text with its characters and style intact (unlike Flip, converting to guides never secretly outlines live type—**Object → Convert to path** remains separate and explicit).
- **True curve snapping and editing:** Guides start locked; run **View → Guides → Unlock all guides** when you want to adjust them with **Move** (`V`), **Node** (`A`), or **Reshape** (note that dragging the first Reshape handle converts live text or parameter shapes to paths, with Undo restoring original form). Snapping follows the real curve—including during `Shift`-constrained drags—with live alignment lines and gap measurements. Hidden guides (`Ctrl+;`) do not take pointer clicks and do not snap.
- **Lossless Release guides and Undo:** **Release guides** turns guides back into printing artwork with original fills, strokes, and every geometry edit you made while they were guides. Both Convert and Release undo cleanly in a single `Ctrl+Z` step.
- **Placed images stay pixels:** Running Convert selection to guides on a placed photograph never traces the pixels into vectors—it keeps the photograph intact and adds a separate rectangular guide around its bounds so you can snap captions straight to the frame.
- **Clean export and boolean boundaries:** Exports (`PNG`, `JPEG`, `SVG`, animated SVG, and `Lottie`) omit guides automatically while `.oma` saves preserve them. **View → Clear ruler guides** clears only ruler guides and leaves converted object guides alone. Combine (`Ctrl+8`) and Pathfinder refuse a mixture of guides and live artwork—combine guides with guides, or release the guide first.

## Where

Converted guides live directly inside your `.oma` document alongside ruler guides, controlled from **Object → Guides** and **View → Guides**, and stripped cleanly on every delivery export.

## When

Select a logotype path or live headline, run **Object → Guides → Convert selection to guides**, and snap incoming elements along its real curve (hold `Shift` for horizontal/vertical alignment onto that curve). If the construction curve needs a nudge, unlock via **View → Guides → Unlock all guides**, move the node with `A`, lock guides again, and run **Release guides** whenever that guide becomes final ink.

## Why

Snapping to a curve's bounding box is just a clumsy ruler guide, and destructively outlining live text just to align another line wrecks editability. Keeping curves, compounds, shape data, and live text intact across Convert and Release—while keeping guides permanently out of delivery exports—removes the need to juggle hidden backup layers.

Do you turn custom curves or live typography into alignment guides in your logo work, or stick mostly to straight ruler grids?
