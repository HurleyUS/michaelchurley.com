---
id: T042
title: Reshape distort skew
slug: omadesign-0-5-8-reshape-distort-skew
excerpt: Object → Reshape opens Distort, Skew, Perspective, or a nine-handle Warp mesh. Shift constrains. Ctrl reverses snapping. Enter finishes. The first handle you move converts live text and parameter shapes to paths.
tags: [omadesign, 0.5.8, reshape]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-reshape-distort-skew/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-reshape-distort-skew/og.png
---

## Who

I built Reshape for vector designers who need a quick skew, perspective plane, free corner distort, or flag-style warp mesh without exporting to a plugin or falling into a destructive trap. If you are used to Illustrator's Free Transform, Shear, and Envelope Distort, Affinity's warp groups, or Photoshop's transform cages, you expect handles that follow your drag and an `Esc` key that always stays safe.

## What

**Object → Reshape** opens an interactive cage mode right on the Design canvas with four modes: **Distort**, **Skew**, **Perspective**, and **Warp mesh** (a nine-handle mesh — nine grips, no hidden denser grid).

```
Object → Reshape → Distort
Object → Reshape → Skew
Object → Reshape → Perspective
Object → Reshape → Warp mesh     Nine handles
Shift                            Constrain the handle
Ctrl                             Reverse snapping while held
Enter                            Finish
Esc                              Cancel the drag, or leave the mode
Ctrl+Z                           One completed drag, or the original form
```

Key behaviors built into the cage:

- **Switch modes mid-edit:** The inspector lets you switch between Distort, Skew, Perspective, and Warp mesh while the cage is active, and **Done** finishes just like `Enter`.
- **Lazy conversion with full undo:** Simply opening Reshape to inspect the cage does **not** convert live text or parameter shapes. The first handle you actually move converts live text and parameter shapes (like rounded rectangles) into paths — and `Ctrl+Z` restores the original live text or shape parameters (`Ctrl+Shift+Z` or `Ctrl+Y` redoes). If you need scale and rotation while keeping live text and shape parameters intact, use Free transform (`Ctrl+T`) instead.
- **Granular undo and safe Esc:** Every completed handle drag is its own Undo step. Pressing `Esc` mid-drag cancels and restores that drag without committing; pressing `Esc` with no active drag exits Reshape cleanly. Switching tools, documents, selections, or personas also exits the cage so a warp can never get stranded.
- **Modifiers that match the rest of the studio:** `Shift` constrains handle movement; holding `Ctrl` reverses snapping for that drag and returns to whatever `Ctrl+Shift+;` set when released.
- **Clean vector rendering under distortion:** Stroke widths stay uniform instead of turning into raster-like wedges, radial gradients stay radial, linear gradients on rotated artwork map from the skewed pose so fades stay anchored, and compound outlines keep their holes intact.
- **Photos stay un-rasterized:** Placed photographs are refused by Reshape and stay on move, scale, and rotate so the command never slips a surprise rasterization into your `.oma`.

## Where

Reshape runs strictly on vector artwork inside the **Design** persona, with mode switching and **Done** mirrored in the inspector and finished paths saved directly inside the `.oma`.

## When

1. Set a headline with `T`, select it with `V`, and open **Object → Reshape → Warp mesh** to inspect the nine handles — press `Esc` without dragging and double-click the text to verify the caret and live type are still untouched.
2. Reopen **Warp mesh** and drag a handle (such as the top-middle grip) to convert to paths and bend the wordmark, holding `Shift` for straight moves or `Ctrl` to bypass a greedy guide.
3. Switch to Skew, Perspective, or Distort in the inspector if another geometry fits better, then press `Enter` (or click **Done**) and save after finishing — not mid-drag.
4. Press `Ctrl+Z` to peel back individual drags or step all the way back to the live headline or parameter rectangle.

## Why

Looking at a warp cage should never be a one-way tollbooth, and `Esc` must never commit a bad drag. Deferring path conversion until the first real handle move, keeping strokes uniform, and refusing placed photos keeps vector distortion predictable and honest inside one `.oma`.

Do you reach for perspective and skew more often on typography lockups, or on geometric poster planes?
