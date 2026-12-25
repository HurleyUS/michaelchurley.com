---
id: T064
title: Layer masks
slug: omadesign-0-5-8-layer-masks
excerpt: Add a layer mask from the layer menu or the Pixel inspector. Reveal all, hide all, or start from the selection. Black hides. White reveals. The pixels stay put.
tags: [omadesign, 0.5.8, masks]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-layer-masks/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-layer-masks/og.png
---

Deleting pixels directly is a one-way trap once you close the file. In Omadesign 0.5.8, layer masks store coverage in a second buffer right on the layer inside your `.oma`—black hides, white reveals, grays give partial transparency, and your original pixels or vector paths stay untouched.

## Who

I built layer masks for retouchers, brand designers, and illustrators working on pixel cutouts or soft-edged vector fades who want non-destructive masking on both raster and vector layers without painting accidentally over color pixels.

## What

Masks live directly on the layer row inside `.oma` (documents using object masks save as `.oma` format 6 so older builds refuse to silently load and drop them):

- **Three mask starting modes**:
  - **Reveal all**: Full white mask; layer stays visible and you paint black to hide.
  - **Hide all**: Full black mask; layer disappears and you paint white to reveal.
  - **From selection**: Converts active marching ants into mask coverage (enabled only when a pixel selection exists; triggering it with no ants reports `"Make a pixel selection first"`). When a mask already exists, menu items update honestly to **Replace from selection**, **Reset to reveal all**, and **Reset to hide all**.
- **Explicit target switch (`Paint on`)**: The inspector displays `Paint on`: **Pixels** (on raster layers) or **Artwork** (on vector layers) beside **Mask** (enabled once a mask exists). Selecting **Mask** shows **Hide** (sets brush to black) and **Reveal** (sets brush to white) plus `"Original pixels stay untouched"`. Clicking the main **Add layer mask** button creates a reveal-all mask, switches straight into mask painting with black selected, and shows `"Painting mask · black hides · white reveals"`.
- **Full tool integration**: Brush (`B`) paints coverage including soft grays (50% dab = partial coverage) with standard `[`/`]` size and `Shift+[`/`Shift+]` hardness keys, clipped by any active selection. Eraser hides when targeting the mask; Fill (`K`) fills coverage when **Mask** is active or color when **Pixels** is active.
- **Vector masks & silhouette transfer**: Vector layers take painted masks while keeping live paths editable with `A` (baking via **Apply to pixels** is offered for pixel layers only—asking a vector layer to bake reports that the mask stays editable). To build a pixel mask from an existing vector shape without manual tracing, `Ctrl`-click a rendered outline in Pixel and run **From selection**, or use **Mask from item…** from the layer/object menu and click the target row in Layers (coordinates stay aligned in document space).
- **Locks, undo, and SVG export**: Adding, painting, and removing masks each undo in one `Ctrl+Z`. Locked or hidden layers refuse mask paint (`"Unlock this layer to paint"` / `"Show this layer to paint"`). SVG export preserves mask luminance, alpha, placement, and order (masks applied before effects) while `.oma` keeps the editable mask. **Remove mask** restores the untouched layer; **Apply to pixels** is the explicit separate command that bakes coverage into alpha.

## Where

Add or manage masks from two places: the layer's right-click **Mask** submenu, or the **Pixel** inspector (**Add layer mask** button and the `···` layer mask actions menu).

## When

Use either selection-driven or freehand mask starts cleanly:

```text
Add layer mask
```

1. **With a selection**: Select your pixel layer, make a marquee, lasso, or wand selection, and pick **Mask → From selection** (from the layer menu or inspector `···`). Confirm **Paint on** is set to **Mask**, press `B`, tap **Reveal** or **Hide**, soften edges at low hardness, and `Ctrl+Z` any stroke without touching color pixels.
2. **Freehand hide**: Click **Add layer mask** (starts reveal-all with black brush active), paint away the background, tap **Reveal** to bring back clipped edges, then switch **Paint on** back to **Pixels** whenever you want to paint color.
3. **Vector fade**: Select a vector logo layer, click **Add layer mask**, paint a soft fade while keeping paths live for `A`, lock the layer once approved, and save with `Ctrl+S`.

## Why

Ambiguous mask thumbnails are how designers accidentally paint a black streak across a portrait. Putting a plain-word **Pixels / Artwork vs. Mask** switch right in the inspector, saving object masks in format 6 so nothing silently strips them, and keeping **Remove** and **Apply to pixels** strictly separate makes non-destructive cutouts fast and hard to mess up.

Do you start most cutouts by building a selection first and converting it with **From selection**, or by dropping a reveal-all mask and painting black by hand?
