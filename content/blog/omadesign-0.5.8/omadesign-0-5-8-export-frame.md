---
id: T057
title: Export frame
slug: omadesign-0-5-8-export-frame
excerpt: File → Export frame PNG, SVG, or HTML writes the selected frame and its children. The rest of the artboard stays in the .oma.
tags: [omadesign, 0.5.8, layout]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-export-frame/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-export-frame/og.png
---

## Who

I build screen layouts right next to type ramps, alternate icons, notes, and sibling phone frames—so when a developer or presentation deck needs one specific screen, I want to export that exact frame and its children without cropping a full-canvas PNG by hand or deleting everything sitting around it.

## What

When a Layout frame is selected, three dedicated commands enable under the **Layout frame** section of the **File** menu (below the document-wide exporters) and repeat as **PNG**, **SVG**, and **HTML** buttons inside the inspector's **Export frame** section:

```
File → Export frame PNG…
File → Export frame SVG…
File → Export frame HTML…
```

Here is exactly what enters the exported snapshot and what stays behind in your `.oma`:

- **Tight frame-only boundary:** Collects only the selected frame and its descendants (with required ancestor layers filtered down to those shapes, un-parented as a clean root on a transparent snapshot sized to the frame's bounds, top-left shifted to origin, named from the frame's Transform name). Sibling objects and other artboards stay out. Photos must be an image fill or pixel layer inside the frame's tree to be included, and only referenced image fills and referenced Layout tokens come along (not your project's entire token list).
- **Automatic studio strip list:** **Guides**, **canvas comments**, and any **cloud link** are automatically stripped from the exported snapshot while remaining untouched inside your `.oma`.
- **Format and scale rules:** **PNG** honors the File menu **Scale** setting (`1×`, `2×`, or `3×`). **SVG** (frame SVG writer) and **HTML** (layout HTML writer turning stacks, constraints, and boxes into a viewable browser snapshot) ignore Scale. HTML is a visual/structural snapshot you can hand off to inspect—your `.oma` remains the editable master.
- **Explicit validation and zero undo noise:** With no frame selected (or a plain rectangle selected—use **Object → Wrap selection in frame** first), the commands stay disabled and the status line says `"Select a frame to export"`. Non-positive or non-finite bounds fail with `"Frame dimensions must be finite and positive."`. The native save dialog reports `"exported"` plus the path, or `"write failed"` / `"export failed"` with the reason, and a successful export adds no undo step because your `.oma` did not change.

## Where

Frame exports run on any selected frame in your `.oma` document while document-wide export (**PNG**, **JPEG**, **SVG**, animated SVG, **Lottie**, **PSD**, **PSB**, **PDF**, **OpenRaster**) stays available for exporting the entire tab.

## When

Click the frame's name in the **Layers** studio (useful when canvas clicks keep catching a nested child), rename it in the **Transform** name field if you want the exported filename to match the screen, set **Scale** (`1×`, `2×`, or `3×`) if exporting a sharp PNG for slides, and run **Export frame PNG…**, **SVG…**, or **HTML…**. Delete and re-export if you picked the wrong scale—your guides, comments, and sibling screens never moved.

## Why

Cropping screenshots of a messy workspace wastes time and leaks stray guides or review pins into handoffs, while bundling unused project tokens into a single button export bloats output. Isolating the selected frame's exact subtree, stripping studio chrome cleanly, and leaving the `.oma` master untouched keeps component and screen delivery crisp.

When handing a single UI screen to a developer or stakeholder, which format do you reach for first—a `2×` PNG, an SVG, or a browser-viewable HTML box snapshot?
