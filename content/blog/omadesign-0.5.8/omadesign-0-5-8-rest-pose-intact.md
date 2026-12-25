---
id: T079
title: Rest pose intact
slug: omadesign-0-5-8-rest-pose-intact
excerpt: The artboard you drew is the rest pose. Motion keeps a clip of tracks in the .oma and does not rewrite that drawing. Still PNG, JPEG, and SVG export the rest pose.
tags: [omadesign, 0.5.8, motion]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-rest-pose-intact/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-rest-pose-intact/og.png
---

## Who

I built this model for designers who animate logos, marks, and poster lockups on Linux without wanting an After Effects comp drifting out of sync with an Illustrator file. If you have ever nudged a layer on a timeline only to discover your static export shipped frame 12 instead of the clean logo you drew, you know why I refuse to let Motion overwrite your artboard.

## What

In Omadesign, the artboard you draw in Design stays the **rest pose**, and Motion layers a clip of keyframed tracks on top without modifying the underlying drawing.

- **Single `.oma` container:** One file holds the JSON vectors, packed PNG rasters, and the motion clip together — no sidecar timeline file and no second motion binary.
- **Explicit, honest track list:** Motion keys **X, Y, rotation, scale, opacity, stroke reveal, and fill reveal**. Presets, dragged keys, and `K` all write into those exact seven channels instead of a hidden private effect stack that exports cannot faithfully carry.
- **Live design after animating:** Jump back to Design anytime to move a node, recolor a fill, or edit live type. That edit becomes the updated rest pose, and your existing Motion keys play directly from it — no flattening, expanding, or relinking.
- **Clean split between still and animated exports:** Exporting **PNG, JPEG, or static SVG** always renders the rest pose you authored, even if the playhead is parked mid-slam. Animated output leaves explicitly through **File → Export animated SVG…** or **Export Lottie…**, carrying transforms and reveals while keeping the `.oma` editable.

## Where

```
.oma
```

Everything lives inside that single `.oma` file and the same window: **Design** to draw, **Motion** to animate with the timeline docked under the canvas, sharing one layer stack and one Undo model. Copy the `.oma` to another Linux machine and both the rest pose and the motion clip open together (project fonts stay a brand-kit concern, not a hidden timeline link).

## When

1. Draw your mark, pen paths, and type in **Design** and save the `.oma`.
2. Switch to the **Motion** persona — the timeline appears beneath the canvas with zero surprise transform jump on your artwork.
3. Select a vector object and apply a preset, press `K`, or drag at a later playhead position to write tracks.
4. Switch back to **Design** whenever the geometry or copy needs revision; move a node or tweak a fill, then return to **Motion** and watch the keys play off the updated pose.
5. Export **PNG**, **JPEG**, or static **SVG** anytime you need the clean mark at rest, and use **File → Export animated SVG…** or **Export Lottie…** when shipping the motion clip.

## Why

You should not have to burn a logo or maintain two diverging files just to fade a wordmark on Linux. Keeping the rest pose intact guarantees that boring still exports stay boring — the exact artboard you designed — and that Undo stays clean because Motion never destroyed your anchors in the first place.

The trade-off is blunt and intentional: the clip lives strictly inside the `.oma`, never in a separate timeline file you could forget in a folder, so keeping the `.oma` is keeping both the drawing and the motion.

How often do you need to revise the base vector geometry of a logo after you have already started animating it?
