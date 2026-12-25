---
id: T049
title: Guides survive save
slug: omadesign-0-5-8-guides-survive-save
excerpt: Guides stay in the .oma when you save, and they stay out of PNG, JPEG, SVG, and Lottie. A placed photo keeps its pixels.
tags: [omadesign, 0.5.8, guides]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-guides-survive-save/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-guides-survive-save/og.png
---

A guide is a rail, never ink. It needs to come back at the exact measure you placed when you reopen your `.oma` tomorrow, disappear completely from PNG, JPEG, SVG, and Lottie exports, and stop grabbing your pointer the second you hide it.

## Who

I built guide persistence this way for print designers, brand builders, and layout operators who depend on margin grids, cap-height lines, and custom vector contour guides across multi-day projects without maintaining sidecar guide files or remembering to toggle export checkboxes.

## What

Both ruler guides and converted object guides persist directly inside your `.oma` document (and idle recovery snapshots) without baking into pixels or leaking into delivery exports:

- **Ruler guides**: Drag down from the top ruler for horizontal guides or right from the left ruler for vertical guides (right-click a ruler to change display units). Drag existing guides to reposition, or remove them with `Delete`, dragging off canvas, the context menu, or `View → Clear ruler guides`.
- **Object guides**: `Object → Guides → Convert selection to guides` turns vector artwork into editable, non-printing contours (`"editable guides · original artwork preserved"` in the status bar). Curves remain curves, compound paths keep holes, parameter shapes retain parameters until node-edited, and live text retains text and style. Move (`V`), Node (`A`), and Reshape edit guides directly, snapping follows the actual curve (including `Shift`-constrained drags), and **Release guides to artwork** restores editable artwork including geometry edits made while it was a guide—all in single-step undo (`Ctrl+Z`).
- **Placed photos stay photos**: Converting a placed image creates a separate non-printing guide contour around the image bounds while leaving the pixels intact on the layer (`"image artwork kept"`).
- **Hide truly turns guides off (`Ctrl+;`)**: Pressing `Ctrl+;` toggles visibility (`"Guides shown"` / `"Guides hidden"`). Hidden guides never capture pointer clicks and never participate in snapping. Converting a selection while guides are hidden automatically shows them so you see what you created; if guides are locked, new object guides are created and immediately dropped from selection so you cannot nudge them by mistake.
- **Compound path hygiene**: Combining and releasing compound paths preserves guide state, rotation, stacking, and gradient endpoints in one undo step—and explicitly refuses mixing artwork with guides (with a clear status message) so a compound never silently turns a rail into a filled shape.
- **Clear vs. Export**: `Clear all guides` (under `Object → Guides` or the ruler menu) removes both ruler guides and converted object guides in one undoable step. Delivery writers (PNG, JPEG, SVG, Lottie) always omit guides; if a line belongs in the export, release it back to artwork first.

## Where

Turn rulers on from `View`, manage object guides under `Object → Guides`, and toggle all guide visibility anywhere on canvas with:

```text
Ctrl+;
```

Everything saves into the `.oma` on `Ctrl+S` (which also clears the idle recovery swap).

## When

Set up and verify your layout rails in one pass:

1. Enable rulers under `View`, drag horizontal cap-height and vertical margin guides onto the board, and right-click a ruler if you want a different unit readout.
2. Select structural vectors (logo lockups or hairline rules) and run `Object → Guides → Convert selection to guides`; refine curves with `A` or reposition with `V` (`Ctrl+Z` reverts in one step).
3. Select a placed photograph (`File → Place` or drag-drop) and convert it to get a bounds contour while keeping every pixel of the photo untouched.
4. Save with `Ctrl+S`, quit, and reopen the `.oma`—every ruler guide, contour guide, and photo bounds guide returns in place, and **Release guides to artwork** restores editable text and vector shapes with any edits intact.
5. Hit `Ctrl+;` when judging color or selecting artwork underneath rails so hidden guides never snag clicks or snaps; export PNG, JPEG, SVG, or Lottie knowing zero rails will leak into the deliverable.

## Why

Hiding a guide should never leave an invisible magnet snagging drags, converting a photo to a bounds rail should never destroy the image, and exporting a deliverable should never require remembering an "exclude guides" checkbox. Storing guides natively inside `.oma` while keeping every export writer strictly artwork-only makes the studio predictable from save to ship.

Do you build most of your grids from straight ruler guides, or do you regularly convert custom vector curves and shapes into non-printing guides?
