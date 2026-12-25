---
id: T065
title: Mask invert apply
slug: omadesign-0-5-8-mask-invert-apply
excerpt: Invert flips coverage. Remove puts the original layer back. Apply to pixels bakes a raster and one undo restores both the pixels and the mask. Placed-image masks follow the transform.
tags: [omadesign, 0.5.8, masks]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-mask-invert-apply/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-mask-invert-apply/og.png
---

Half the time you build a mask off a selection, you selected the background when you meant the subject. In Omadesign 0.5.8, **Invert mask**, **Remove mask**, and **Apply to pixels** give you clean control over mask coverage—with single-step undo even after baking pixels, and placed-image masks that stay locked to your photo through every move, scale, and rotation.

## Who

I built these mask operations for retouchers, product designers, and illustrators refining cutouts on pixel and vector layers who want fast mask inversion, risk-free removal, reversible raster baking, and masks that travel with transformed photographs.

## What

Once a layer carries a mask, the mask menu exposes four commands—**Paint mask**, **Invert mask**, **Apply to pixels**, and **Remove mask**—each enforcing strict non-destructive boundaries:

- **Invert mask**: Flips coverage in place (`255` minus each pixel's mask value, including previously erased transparent mask samples inverting to white) while leaving underlying color pixels completely untouched (`"Mask inverted"`). One `Ctrl+Z` restores prior coverage.
- **Remove mask**: Drops the mask buffer and reveals the untouched layer (`"Mask removed · pixels preserved"`). `Ctrl+Z` puts the mask right back.
- **Apply to pixels (pixel layers only)**: Multiplies pixel alpha by mask coverage and removes the mask as one batched edit, so `Ctrl+Z` restores **both** the pre-bake pixel buffer and the editable mask together (`Redo` bakes again in one step). Useful before running **Trace** when you want Trace to read baked alpha.
  - **Vector refusal**: Asking Apply on a vector layer refuses to flatten your logo (`"Apply is available for pixel layers; vector masks stay editable"`), with `.oma` format 6 guarding documents that contain object masks from silent stripping in older builds.
  - **Dimension and lock checks**: Refuses mismatched buffer dimensions (`"Mask size does not match its pixel layer"`) and refuses locked layers until you unlock the row.
- **Placed-image transform lock**: Masks on placed photographs follow position, scale, and rotation (`V` drag, corner scale, top rotate handle) automatically so cutouts stay glued to the subject instead of drifting in document coordinates. (Note: dragging a masked placed image onto a Layout frame converts it to an image fill and bakes the mask into fill alpha—a separate drop command whose `Ctrl+Z` restores the image layer and editable mask together.)
- **Tool & export alignment**: Heal (`Shift+J`) and Clone (`J`) still require switching **Paint on** back to **Pixels** after inverting a mask—they never blend color into a mask buffer. SVG export agrees with the canvas across invert, remove, and apply on luminance, alpha, placement, mirroring, and mask-before-effects ordering.

## Where

Trigger **Invert mask**, **Apply to pixels**, and **Remove mask** from the layer's right-click **Mask** menu or the Pixel inspector's mask actions menu once a mask exists on the selected layer.

## When

Handle the four most common cutout moments in one sequence:

```text
Invert mask
```

1. **Selected background by mistake**: Convert selection to mask, then click **Invert mask** so the subject returns and the room disappears—color pixels stay intact while you touch up edges.
2. **Bad cutout**: Click **Remove mask** (`"Mask removed · pixels preserved"`) to recover the full untouched frame and build a cleaner selection.
3. **Final single-buffer bake**: Confirm the edge on a pixel layer, click **Apply to pixels**, and test `Ctrl+Z` to see both original pixels and editable mask come back together before re-applying and saving (`Ctrl+S`).
4. **Transform a masked photo**: Select the placed product shot with `V`, rotate `30` degrees, scale down, and position—the mask stays locked to the product with zero re-brushing. Switch **Paint on** to **Pixels** before using `Shift+J` or `J`.

## Why

Baking a mask shouldn't feel like stepping off a cliff, and rotating a masked photograph shouldn't detach the cutout from the subject. Making **Apply to pixels** an atomic, single-undo operation—while refusing to secretly flatten vector masks and preserving color samples on every invert or remove—keeps cutouts fast and reversible inside `.oma`.

When a cutout is finalized, do you usually leave the layer mask live indefinitely or bake it with **Apply to pixels** to keep the layer clean for tracing and export?
