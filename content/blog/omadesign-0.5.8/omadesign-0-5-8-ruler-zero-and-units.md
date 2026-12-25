---
id: T051
title: Ruler zero and units
slug: omadesign-0-5-8-ruler-zero-and-units
excerpt: Drag the ruler corner to set zero. Double-click resets it. px, mm, cm, in, and pt follow document DPI and leave the artwork in pixels.
tags: [omadesign, 0.5.8, rulers]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-ruler-zero-and-units/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-ruler-zero-and-units/og.png
---

## Who

I built ruler zero and unit switching for print and screen designers who measure from a trim mark, spine, or live-area corner ten times a day without wanting a modal dialog in their way. If your poster needs millimeters, your type spec needs points, and your screen UI needs pixels — without resampling or shifting a single anchor — this matches the hand habit you already have.

## What

Omadesign stores all document geometry (width, height, paths, type size, and guide positions) in **document pixels** inside the `.oma`. The ruler is strictly a display layer driven by your document DPI:

- **Five display units:** **Pixels (`px`)**, **Millimeters (`mm`)**, **Centimeters (`cm`)**, **Inches (`in`)**, and **Points (`pt`)**, accessible from **View → Ruler units** or by right-clicking the top or left ruler.
- **Exact DPI math:** An inch is `DPI` pixels, a point is `DPI / 72` pixels, a millimeter is `DPI / 25.4` pixels, and a centimeter is `DPI / 2.54` pixels. For example, a guide 72 pixels from zero reads as `1 in` and `72 pt` at 72 DPI, or `0.24 in` at 300 DPI — without moving the path by a fraction of a pixel. If document DPI is missing or non-positive, conversion falls back to `72` while keeping pixels untouched.
- **Draggable zero origin:** Drag the top-left ruler intersection onto the canvas and release to set zero (hover hint: *"Drag to set ruler zero · double-click to reset"*). Ticks count positively right and down from that drop point and negatively the other direction. Double-click the corner — or choose **Reset ruler zero** on the ruler menu — to snap origin back to `0, 0`.
- **Saved and undoable:** Unit, origin, guide visibility (`Ctrl+;`), and guide lock live together in ruler settings inside the `.oma`. Hiding rulers via **View → Rulers** preserves your custom zero and unit when you show them again. Each origin or unit change is a single Undo step (`Ctrl+Z` / `Ctrl+Shift+Z`).
- **Pointer-first:** Setting and resetting zero requires no key chord and never competes with the Shortcut HUD (`F1` still shows the full map).

## Where

Enable or hide the rulers under:

```
View → Rulers
```

Right-click either the top or left ruler for direct access to units, **Reset ruler zero**, guide show/hide (`Ctrl+;`), lock, and clear. All ruler metadata travels inside your local `.oma` and is automatically omitted from exported PNGs and other outputs.

## When

1. Create your board at the real job DPI (for instance 300 DPI for print, or 72 / 96 DPI for screen) before relying on physical tick marks.
2. Turn on **View → Rulers**, grab the top-left corner crosshair, and drop it onto your trim edge, live area, or mark center.
3. Drag guides out from the rulers and right-click the ruler anytime you want to read the same pixel positions in `mm`, `pt`, `cm`, `in`, or `px`.
4. Double-click the ruler corner (or pick **Reset ruler zero**) when you want measurements back from `0, 0`, and use `Ctrl+Z` if you switched units or bumped zero by mistake.

## Why

A unit selector should tell the truth about document DPI rather than silently resampling artwork or shifting guides across the page. Keeping one pixel coordinate space in one `.oma` guarantees zero conversion drift, zero account sync clutter, and instant switching between print and screen readings.

The edge is clear: changing ruler units never resamples, reflows, or resizes your artboard — to change actual pixel dimensions, resize the artboard or frame directly.

When you switch between print and screen layouts in the same week, which unit do you keep pinned on your rulers most often?
