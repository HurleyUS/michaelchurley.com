---
id: T063
title: Selections pixel
slug: omadesign-0-5-8-selections-pixel
excerpt: Marquee is Shift+M, elliptical marquee is Shift+O, lasso is Q, wand is W. Tolerance sits in Brush. Ants stay until Esc. Paint stays inside the selection.
tags: [omadesign, 0.5.8, pixel]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-selections-pixel/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-selections-pixel/og.png
---

## Who

I built Pixel selections for operators who know Photoshop and Affinity's marching-ants workflow and want that exact pixel fence inside the same `.oma` document as their vector paths. When you need to knock out a product background, recolor a label without touching the wall, or heal near a sharp edge without smudging across it, you want a fast selection boundary that stays strictly on pixel samples.

## What

Four Pixel-persona selection tools create a marching-ants fence on an unlocked, visible pixel layer:

```
Shift+M   marquee          (Pixel)
Shift+O   elliptical marquee (Pixel)
Q         lasso
W         wand
Esc       drop the ants
Ctrl+D    drop the ants in Pixel
Delete    clear selected pixels
```

How the fence works with every pixel tool:

- **Persona-scoped keys:** In **Pixel**, `Shift+O` is the elliptical marquee, `Shift+M` is rectangular marquee (`M` without Shift is Smudge), `Q` is lasso, and `W` is wand. In **Design**, `Shift+O` stays the artboard tool — if an artboard appears, switch to Pixel first.
- **No accidental duplicate confusion:** In Pixel, `Ctrl+D` clears the marching ants (just like `Esc`), while duplicating a layer object is `Super+D`. Dropping the ants is not a history edit; pressing `Delete` to clear pixels inside the ants is an undoable edit (`Ctrl+Z`).
- **Additive selection & wand tolerance:** Hold `Shift` while dragging or clicking to add to the existing ants. The wand's **Tolerance** slider lives right inside the **Brush** studio alongside size and hardness so you never hunt a hidden popover; Eyedropper (`I`) still samples color to the sidebar.
- **Every pixel edit stays inside the fence:** Brush (`B`), Eraser (`E`), Fill (`K`), Clone, Heal (`Shift+J`), and Smudge (`M`) clip strictly to the ants. **Raster studio → Filters / Effects** also respect the fence (target **Mask** or the image layer; partial coverage blends back via **Strength**; **Cancel** leaves pixels untouched; **Apply** runs at full resolution in the background as one Undo step).
- **Layer outline selections:** `Ctrl-click` an item in the Pixel layer list to load its rendered outline as a selection in document coordinates even when switching target layers (and **Mask from item…** on the layer menu turns an outline into a mask).
- **Honest layer guard:** If you target anything other than an unlocked visible pixel layer, the status line tells you directly: *"Choose an unlocked pixel layer to select."*

## Where

Pixel selections live in the **Pixel** persona of your active `.oma` session. The marching ants are transient session state — not a vector path in the layer tree — while the pixels you clear, paint, or filter save directly inside the `.oma`.

## When

1. Switch to **Pixel** and select an unlocked visible pixel layer (for example, a product shot on white).
2. Press `W`, tune Tolerance in the **Brush** studio until one click catches the background cleanly, `Shift-click` remaining bays, press `Delete` to knock them out, and hit `Esc` (or `Ctrl+D`) to drop the ants while keeping transparency.
3. Press `Shift+M` around a label, paint with `B` (or sample with `I` and fill with `K`) knowing paint stops hard at the border, then hit `Esc` when a shadow needs to cross that edge.
4. Press `Q` to lasso tricky edges like hair, heal inside with `Shift+J`, or run a Raster studio filter limited strictly to that loop.

## Why

Keeping vectors and rasters in one `.oma` only works if object selection (`V`) and pixel selection never blur into each other. A pixel selection never silently converts into vector paths (use Trace `U` when you actually want vectors) and never moves vector objects — it acts as a clean, predictable fence around samples and drops out of the way the instant you tap `Esc`.

Do you reach for the wand (`W`) or the freehand lasso (`Q`) first when isolating tricky edges on product photos?
