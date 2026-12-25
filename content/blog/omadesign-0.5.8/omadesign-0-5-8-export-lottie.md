---
id: T085
title: Export Lottie
slug: omadesign-0-5-8-export-lottie
excerpt: Export Lottie… writes a Bodymovin 5.x shape animation with trim paths and fill masks. Pixel layers, layer masks, and effects stop the export with a clear error. Use animated SVG for those.
tags: [omadesign, 0.5.8, motion]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-export-lottie/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-export-lottie/og.png
---

## Who

I built my icon-animation handoff around **Export Lottie…** for pure vector shape animations—and I value a hard, honest error way more than a quiet export that drops a photograph or layer mask and lets a broken JSON slip onto a homepage.

## What

Running:

```
Export Lottie…
```

writes standard **Bodymovin 5.x** shape animation JSON directly from your **Motion** timeline without bouncing through After Effects:

- **Supported shape animation channels:** Exports keyed vector transforms (`X`, `Y`, `rotation`, `scale`, `opacity`), maps **stroke reveal** (`Draw stroke`) to Lottie **trim paths**, and maps **fill reveal** (`Fill up`) to Lottie **fill masks**—matching what you preview in Motion with `Space`.
- **Hard stop on unsupported features:** **Pixel layers**, **layer masks**, and **effects** cannot be preserved by this exporter. Instead of half-applying or silently dropping a background photograph and shipping only an animated headline, **Export Lottie…** stops with a clear error, writes no broken JSON, and leaves your `.oma` and rest pose completely untouched.
- **Explicit alternative for mixed compositions:** Whenever the error flags pixel layers, layer masks, or effects, switch to:

```
File → Export animated SVG…
```

  Animated SVG retains masks and effects (outlining text in the exported SVG while leaving source text editable in `.oma`). If a developer strictly requires Lottie and the error was caused by an unnecessary pixel layer, duplicate into a shape-only document or strip that layer from a copy rather than expecting a silent strip on your master.
- **Master and import boundaries:** Exporting Lottie never bakes the playhead into the artboard or outlines live `.oma` text. Still exports (**PNG**, **JPEG**, static **SVG**) stay on the rest pose. Lottie import covers a basic shape-layer subset only, so always treat the `.oma` as your complete editable animation master and the JSON strictly as a delivery file.

## Where

You author keyframes and reveals inside the **Motion** persona of your `.oma` document, export standard Bodymovin 5.x JSON straight to disk via **Export Lottie…**, and fall back to **File → Export animated SVG…** inside the same **File** menu when a composition uses masks, effects, or raster layers.

## When

Build your homepage icon or emblem purely from vector shapes, apply **Draw stroke** to stroked paths and **Fill up** to closed fills, preview with `Space`, save the `.oma`, and run **Export Lottie…**. If you hit an error on a poster that pairs a photograph with animated typography, read the message and export via **File → Export animated SVG…** instead.

## Why

Silent format degradation is the worst kind of bug in motion handoffs—you approve a rich composition in your editor and only discover on production that half the layers disappeared in the JSON player. Enforcing a loud stop whenever pixel layers, layer masks, or effects enter a Bodymovin 5.x export—and pointing straight to animated SVG right beside it—keeps both export formats honest.

When a web developer asks for a Lottie file of a design that includes raster textures or effects, do you simplify it to pure shapes or convince them to ship animated SVG instead?
