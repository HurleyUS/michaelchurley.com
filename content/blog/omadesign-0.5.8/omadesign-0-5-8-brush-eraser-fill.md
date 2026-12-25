---
id: T061
title: Brush eraser fill
slug: omadesign-0-5-8-brush-eraser-fill
excerpt: Brush is B. Size is the bracket keys. Hardness is Shift plus the brackets. Eraser E, Fill K, Clone J, Smudge M. Alt-click sets the clone source.
tags: [omadesign, 0.5.8, pixel]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-brush-eraser-fill/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-brush-eraser-fill/og.png
---

## Who

I use these five direct raster tools every time a composite or photo cleanup needs quick paint, spot removal, mask brushing, or flood fills on Linux—without fighting a reinvented keymap or clicking into floating brush sliders mid-stroke.

## What

Omadesign 0.5.8 puts the core Photoshop- and Affinity-familiar pixel tools directly into the native binary (no cloud brush library required; plugin brushes are optional extras):

```
B          brush
[  ]       size, 2 px steps, 1–256
Shift+[ ]  hardness, 0.08 steps, 0–1
E          eraser
K          fill
J          clone
Alt-click  clone source
M          smudge
```

Important operational details and boundaries:

- **Bounded keyboard adjustments:** `[` and `]` step brush size by `2 px` from `1` to `256`. `Shift+[` and `Shift+]` (and curly braces `{` / `}` where keyboard layouts emit them) step hardness by `0.08` from `0` to `1`. The same numbers live in the **Brush** studio if you prefer dragging sliders.
- **Persona-aware neighbor keys:** In Pixel, `M` is Smudge while `Shift+M` is the marquee, and `J` is Clone while `Shift+J` is the separate Healing brush (because Healing blends). `I` samples with the Eyedropper, `X` swaps fill and stroke, `D` resets default fill and stroke, and `Ctrl+D` clears a pixel selection (keep that distinct from `Super+D` for duplicate).
- **Color and Mask targets:** The **Color** studio handles saturation/brightness, hue, alpha, 8-digit `#RRGGBBAA` hex, swatches, recent colors, and a **Current / Previous** color chip. On a mask, the inspector provides **Hide** (black) and **Reveal** (white), and Eraser hides; on a pixel layer, Eraser removes real image pixels instead of painting into an empty preview. Fill (`K`) floods whichever paint target—**Pixels / Artwork** or **Mask**—is active in the inspector.
- **Selection clipping and clean undo:** A marching-ant selection limits brush, fill, clone, heal, and smudge to inside the selection (`Delete` clears selected pixels, `Esc` drops the ants). Clone keeps its `Alt`-click source across strokes until you `Alt`-click again, and refuses to guess a source beforehand. `Ctrl+Z`, `Esc`, tool switches, and tab switches cleanly finish or cancel any in-flight stroke so one undo always restores the committed stroke.
- **Explicit target warnings:** On a missing, hidden, locked, or non-pixel layer, the status line calls it out plainly—`"Choose an unlocked pixel layer to paint."`, `"Choose an unlocked pixel layer to smudge."`, or `"Choose an unlocked pixel layer to clone."`

## Where

All five tools operate in the **Pixel** persona against a real unlocked pixel layer (or its mask) inside your `.oma` document. If you are starting from a vector document, add a pixel target via **Layers → ··· → New pixel layer**. The non-focusable Shortcut HUD along the bottom reflects the active tool and updates when you hold `Shift` (`Ctrl+/` toggles it; `F1` opens the full shortcut table).

## When

Switch to **Pixel**, select an unlocked pixel layer, press `B`, tap `[` or `]` to match your detail size, and paint (`Ctrl+Z` peels back the entire stroke). Press `J`, `Alt`-click clean texture to set the clone source, and clean up a blemish; hit `E` for stray dabs, `K` to flood a marquee or wand selection, and `M` to nudge a highlight with Smudge. Lock finished paint layers before switching back to type so an accidental `B` cannot touch finished pixels.

## Why

Renaming classic raster keys or letting an eraser pretend to paint into a dead preview burns time you do not have during retouching. Binding `B`, `E`, `K`, `J`, `M`, and the bracket keys straight to bounded tool state, real pixel buffers, single-step undo, and loud target warnings keeps raster cleanup fast and trustworthy.

When retouching on a mixed vector-and-raster canvas, do you lock finished pixel layers immediately or rely on mask painting to keep edits reversible?
