---
id: T060
title: Pixel layer
slug: omadesign-0-5-8-pixel-layer
excerpt: Paint lives on a pixel layer in the same stack as the vectors. If the document is vector-only, add one from the Layers menu. The paths stay paths.
tags: [omadesign, 0.5.8, pixel]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-pixel-layer/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-pixel-layer/og.png
---

## Who

I hate having to choose between a vector app that cannot paint a soft shadow and a raster app that flattens my wordmark into pixels the moment I touch a brush. If you want vector paths and painted textures sitting in the same layer stack—with the same eye icons, locks, groups, and reorder chords—Omadesign's pixel layers keep both worlds live in one file.

## What

One `.oma` document holds vector geometry alongside PNG-packed pixel layers—switching between Design and Pixel personas changes the tools in your hand, never the file format:

```text
Layers → ··· → New pixel layer
B
```

Exact rules in 0.5.8:

- **Explicit paint targets:** A brush never paints onto a vector layer, never flattens paths, and never silently invents a hidden bitmap over the document background. In a vector-only file, Brush (`B`), Eraser (`E`), Fill, Clone (`J`), Smudge, and Heal tell you plainly on the status line (`"add a pixel layer to paint"` or `"Choose an unlocked pixel layer to paint"`), while the mask inspector displays `"Unlock this layer to paint"` or `"Show this layer to paint"` on locked or hidden rows.
- **Unified layer stack:** Under `Layers → ···`, create **New vector layer**, **New pixel layer**, or **New group**. Reorder any row with `Ctrl+[` / `Ctrl+]` (add `Shift` for back/front of group) or by dragging onto an insertion line. Pixel layers nest inside groups right next to vectors, respect Pass through on explicit groups, and apply layer opacity once to the layer contents (placed images use the layer opacity and blend controls above the Layers tree).
- **Blank paint layers vs placed photos:** Use **New pixel layer** for blank paint, or `Ctrl+Shift+P` (Place) to load a photo in the background and click/drag it down as its own undoable layer—both coexist cleanly in the stack.
- **Non-destructive round-trip back to vectors:** Trace (`U`) or `Object → Trace to vector` (with threshold, color count, and smoothness in the Trace studio) generates vector paths from the active pixel layer without deleting the pixel layer—keep both or hide the paint when paths are the deliverable.
- **Single-step undo and honest saving:** Adding a pixel layer, releasing a paint stroke, or placing an image is each one `Ctrl+Z` undo step. `Ctrl+S` writes `.oma` unflattened (format 5 normally, bumping to format 6 only when object masks or inside/outside strokes are present so older builds cannot strip them). Export PNG/JPEG when you need a flat picture, or SVG to preserve vectors where supported.

## Where

Add and target pixel layers inside the **Layers** studio (`Layers → ··· → New pixel layer`), paint using Pixel persona tools (`B` Brush, `E` Eraser, `J` Clone, `W` Wand), and switch back to Design (`P`, `T`, `R`) anytime without reordering or converting your stack.

## When

Add a pixel layer whenever a vector poster needs grain, a hand-painted shadow, or edge repair—and lock that row once the texture is right so a stray brush click does not ruin it while you return to Design type edits. Use `U` or `Object → Trace to vector` whenever a painted shape deserves clean vector anchors.

## Why

Flattening a poster into a TIFF just to paint behind a logo creates rework the next time copy changes, while auto-generating hidden bitmaps leaves mystery layers nobody asked for. Making pixel layers explicit peers inside the `.oma` stack keeps your paths live, your paint contained, and your undo history readable.

When mixing painted textures with vector typography, do you prefer keeping everything in one hybrid document or compositing separate raster and vector files at the end?
