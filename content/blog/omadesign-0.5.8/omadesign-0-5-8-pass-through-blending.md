---
id: T046
title: Pass through blending
slug: omadesign-0-5-8-pass-through-blending
excerpt: Pass through lets child blend modes reach the backdrop outside an explicit group. Turn it off and the group isolates. Regular layers and Layout frames isolate on their own.
tags: [omadesign, 0.5.8, blending]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-pass-through-blending/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-pass-through-blending/og.png
---

## Who

If you have ever set three shapes to Multiply over a photograph and watched them either fail to darken the photo or suddenly leak through when you dropped container opacity to 40%, you know how maddening inconsistent group isolation is across Illustrator, Photoshop, and Affinity. I built Omadesign's compositing rules for operators who want predictable isolation on layers and frames, and explicit Photoshop-style Pass through when children actually need to reach the backdrop.

## What

Omadesign supports 16 blend modes across vector objects, Layout frames, and placed images: **Normal**, **Multiply**, **Screen**, **Overlay**, **Darken**, **Lighten**, **Color Dodge**, **Color Burn**, **Hard Light**, **Soft Light**, **Difference**, **Exclusion**, **Hue**, **Saturation**, **Color**, and **Luminosity**.

Here is the exact compositing contract in 0.5.8:

```text
Blend                 Multiply, Screen, Overlay, and the rest
Regular layer, frame  Children blend inside; the container meets the backdrop
Ctrl+G                Explicit group
Pass through on       Child blends reach outside the group
Pass through off      Isolated group blending
Opacity               Once, on the combined result
```

- **Regular layers and Layout frames always isolate:** Children inside a regular layer or a Layout frame blend with their siblings first, and the layer's or frame's own blend mode and opacity apply to the complete subtree against whatever sits below. That isolation holds at **every** opacity—40%, 50%, or 100%—with zero surprise leaks when fading a UI mock.
- **Explicit groups (`Ctrl+G`) own Pass through:** Turning **Pass through** on lets child blend modes punch out and blend directly with the backdrop behind the group. Turning **Pass through** off isolates the group so children resolve against each other and the group meets the backdrop using its own blend mode. Pass through is purely compositing—it never welds geometry, alters stacking order, or breaks group expand/rename/hide/lock (`Ctrl+Shift+G` still ungroups).
- **Honest single-pass opacity:** Object opacity hits the combined fill, image, and stroke **once**—a 50% shape with both fill and stroke does not double-thin where fill and stroke overlap. Layer opacity applies once to the full layer contents. FX like drop shadows coexist cleanly alongside a blend mode on the same object.
- **Round-trip and undo:** Blend modes and opacity save in `.oma`, export to SVG, and undo in one `Ctrl+Z` step without disturbing geometry.

## Where

Set **Opacity** and **Blend** inside the transform inspector for any vector object or Layout frame; for placed images, use the layer controls directly above the Layers tree. Create an explicit group with `Ctrl+G` whenever you need the **Pass through** switch—regular layers and Layout frames intentionally do not expose Pass through because their job is to isolate.

## When

Leave overlapping shapes on a regular layer or inside a Layout frame whenever you want them to blend against each other and land on a photo as one clean composited unit. Select those inks, press `Ctrl+G`, and enable **Pass through** the moment each Multiply shape needs to burn directly into the photograph underneath. Flip Pass through off again whenever you want isolated group compositing—even while dialing group opacity down to 50%.

## Why

Opacity bugs that double-fade fill-and-stroke overlaps or break isolation below 100% force designers into raster workarounds just to make a logo sit cleanly over photography. Making regular layers and Layout frames isolate unconditionally, scoping Pass through strictly to explicit groups, and applying opacity once to the combined result keeps vector compositing honest inside a single `.oma`.

When building layered marks over photography, do you default to isolated groups or do you rely on Pass through blending most of the time?
