---
id: T044
title: FX export to SVG
slug: omadesign-0-5-8-fx-export-to-svg
excerpt: FX parameters are the SVG parameters. The canvas shows them rasterized. SVG export writes a filter element and the fe primitives, so the graph you built is the graph you share.
tags: [omadesign, 0.5.8, svg]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-fx-export-to-svg/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-fx-export-to-svg/og.png
---

Too many design tools show a crisp drop shadow on canvas, then export an SVG where the shadow is either silently missing, baked into a blurry bitmap, or shifted to a different radius. In Omadesign 0.5.8, FX parameters are SVG filter parameters from the start—rasterized on canvas so your eyes can judge, and written out as a real `<filter>` graph when you export SVG.

## Who

I built this pipeline for brand designers, front-end engineers, and motion builders who want web-ready SVGs whose blur, shadows, and displacement match the canvas without hidden authoring-only effect blobs or silent export drops.

## What

The FX studio stores the exact SVG filter list so canvas preview and exported SVG never drift apart:

- **Supported FX primitives**: blur, drop and inner shadow, offset, dilate and erode, saturate, hue rotate, brightness, contrast, invert, color matrix, turbulence, and displacement.
- **Non-destructive canvas view**: The canvas rasterizes the stack live so you can judge pixels (`Ctrl+1` inspects at 100%, and zooming never alters stored parameters), while your `.oma` retains the live editable FX stack.
- **Static SVG export**: `File → Export` writes `<filter>` and the corresponding `fe*` primitives directly into the SVG (no private binary effect blob—rendering depends only on standard SVG filter support in the target renderer). Masks survive SVG export and are applied before effects.
- **PNG and JPEG export**: Deliver the flat rasterized picture (or rest pose in Motion) with no `<filter>` graph, leaving the live stack untouched inside `.oma`.
- **Animated SVG export (`File → Export animated SVG…`)**: Retains transforms, stroke and fill reveals, layer masks, and effects while outlining text in the exported file so glyph geometry and reveals match the canvas (source text in `.oma` stays editable).
- **Lottie export (`File → Export Lottie…`)**: Targets Bodymovin 5.x shape animation with trim paths and fill masks. It **cannot** preserve pixel layers, layer masks, or effects—and refuses to fake it by emitting a clear error instead of shipping a JSON file that silently dropped your shadow.

```text
FX                         SVG parameters, rasterized on the canvas
SVG export                 <filter> and fe*
PNG / JPEG                 The picture, no filter graph
File → Export animated SVG Masks and effects retained
File → Export Lottie       Errors on pixel layers, masks, and effects
```

## Where

Build and inspect effect stacks in the **FX** studio, audit matching stacks across artboards using **Same Effects** before exporting so stray blur values do not emit duplicate filter graphs, and review import conversion logs in `View → Document conversion notes`. Remember that export writes a delivery copy—your live editable project is the `.oma` saved with `Ctrl+S`, backed by idle crash-recovery snapshots (`.oma.swp`) under `~/.local/share/omadesign/`.

## When

Walk a shadowed mark from live FX to delivery cleanly:

1. Select your logo, add a drop shadow and blur in FX, and tune the numbers at 100% (`Ctrl+1`).
2. Run **Same Effects** if you need to audit matching objects across the canvas before export.
3. Export SVG and open it in a browser or text editor to verify the `<filter>` and `fe*` primitives traveled intact; export PNG or JPEG alongside it when a slide deck or printer wants a flat bitmap.
4. On a Motion timeline (`Space` to play over the rest pose), if you hit **File → Export Lottie…** while effects are attached, read the clear error and either switch to **File → Export animated SVG…** to keep masks and effects or strip the effects deliberately before writing Lottie JSON.
5. Hit `Ctrl+S` on your `.oma` so the live filter graph is saved for tomorrow.

## Why

A design app should never invent one proprietary effect model on screen and guess at `feDropShadow` or `feGaussianBlur` at export time. Standardizing on SVG filter primitives from the first slider move—and throwing a loud error when Lottie cannot carry them—gives you two honest export contracts and zero mystery regressions in production.

When you ship animated icons or logos with shadows to the web, do you prefer animated SVG to keep filters intact or strip effects to stay inside Lottie's shape subset?
