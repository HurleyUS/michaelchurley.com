---
id: T043
title: SVG FX stack
slug: omadesign-0-5-8-svg-fx-stack
excerpt: The FX studio stacks SVG filters on the selection, then on the layer underneath. Blur, shadow, offset, color, turbulence, displacement. The parameters are the SVG parameters.
tags: [omadesign, 0.5.8, effects]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-svg-fx-stack/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-svg-fx-stack/og.png
---

## Who

I built the FX studio for vector and brand designers who expect live, editable shadows, blurs, morphology, color grades, and textures without watching their effect stack silently turn into a baked PNG or break the moment they export SVG. If you know Illustrator's Appearance stack, Photoshop's Layer Styles, or Affinity's Layer Effects, you want live parameters that stay truthful all the way to the exported file.

## What

The **FX studio** stacks native SVG filter primitives directly on your selected object — applying to **the selection, then the layer underneath** — using real SVG parameters rather than a proprietary approximation:

```
FX studio
blur, drop shadow, inner shadow, offset
dilate / erode
saturate, hue rotate, brightness, contrast, invert, color matrix
turbulence, displacement
Selection, then the layer underneath
Select → Same Effects
```

Specifically, the twelve-item SVG filter set includes:

- **Blur**, **drop shadow**, **inner shadow**, and **offset**
- **Dilate** and **erode** (SVG morphology to thicken or thin contours)
- **Saturate**, **hue rotate**, **brightness**, **contrast**, **invert**, and **color matrix**
- **Turbulence** (noise field) and **displacement** (pushing filtered pixels with that field)

How it integrates with the rest of Omadesign:

- **One definition, two outputs:** While you work, the canvas rasterizes the stack live at your current zoom (`Ctrl+1` for 100%, `Z` + `Alt-click` to step out; chrome never zooms). On export, **SVG** writes real `<filter>` and `fe*` primitives with the exact parameters you set, while **PNG** and **JPEG** carry the rasterized appearance.
- **Layer-underneath targeting:** Place a wordmark above a visible photograph in the **Layers** studio (eye and lock are per object), select the wordmark, and its FX stack applies to the mark and then the layer beneath it — letting shadows fall onto the photo. Objects on unrelated layers off to the side stay outside that stack.
- **Full color picker & property matching:** Effect colors use the standard studio picker with alpha and Current/Previous chips. Because the stack is a real saved `.oma` property, **Select → Same Effects** selects every object sharing that exact complete stack so you can update them together.
- **Clean split from blend modes and Pixel bakes:** Object/layer opacity, blend modes (`Normal`, `Multiply`, `Screen`, etc.), and group **Pass through** stay separate from FX. Destructive pixel filters (chroma key, levels, baked gaussian blur, film grain, swirl) stay in **Pixel → Raster studio → Filters / Effects** with preview, **Cancel**, and background full-res **Apply** (one Undo step).

## Where

Open the **FX** studio in the right sidebar inside the **Design** persona; every filter entry saves directly inside your `.oma` and exports cleanly to `<filter>` graphs in SVG or rasterized pixels in PNG/JPEG.

## When

1. Verify layer order in the **Layers** studio (for instance, put a visible photo on the layer directly underneath your wordmark).
2. Select the wordmark, open **FX**, add a drop shadow (and optional blur or morphology), and tune the exact SVG parameters you are happy exporting.
3. Press `Ctrl+1` to inspect edges at actual size, and use `Ctrl+Z` to peel back any individual FX tweak.
4. Run **Select → Same Effects** whenever multiple marks share a shadow stack that needs one synchronized edit, then save the `.oma`.

## Why

Maintaining one proprietary effect system for the canvas and a degraded fallback for SVG guarantees surprises on delivery. Sticking strictly to real SVG filter parameters keeps live vector effects honest between screen preview and exported `<filter>` markup, while keeping destructive pixel bakes cleanly segregated inside Pixel's Raster studio.

Which SVG filter primitive do you reach for most beyond drop shadow and blur — morphology (`dilate`/`erode`), `color matrix`, or `turbulence` + `displacement`?
