---
id: T034
title: Gradient eyedropper
slug: omadesign-0-5-8-gradient-eyedropper
excerpt: Gradient is G. Drag across a selected shape and the active fill or stroke keeps its stops. Eyedropper is I and samples the fill. X swaps fill and stroke. D restores defaults.
tags: [omadesign, 0.5.8, color]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-gradient-eyedropper/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-gradient-eyedropper/og.png
---

Touching the gradient tool should reposition your existing ramp, not wipe a five-stop gradient back to black-and-white. In Omadesign 0.5.8, `G` drags gradients directly onto whichever Fill or Stroke row is active, `I` samples fill color, `X` swaps fill and stroke, and `D` resets defaults.

## Who

I built this color and gradient workflow for brand designers and illustrators moving from Illustrator or Affinity who expect direct on-canvas gradient drags, predictable fill sampling, eight-digit `#RRGGBBAA` hex alpha, and honest export boundaries for non-SVG gradient types.

## What

Four plain-letter paint keys (none use `Ctrl`—`Ctrl+X` remains cut) pair with Appearance and Color studios:

```text
G              Gradient on the selected shape
Fill or Stroke The Appearance row G edits
I              Eyedropper, samples fill
X              Swap fill and stroke
D              Restore defaults
#RRGGBBAA      Hex with alpha
```

- **Active Fill or Stroke targeting**: Appearance maintains an active Fill row and an active Stroke row. Pressing `G` and dragging edits whichever row is active, preserving its gradient type and existing stops while keeping endpoints visible on canvas while `G` is selected.
- **Five paint modes**: Appearance offers `Solid`, `Linear`, `Radial`, `Shape`, and `Conic` for both fills and strokes. Click the gradient ramp to insert a stop, drag stop handles to reposition, select a stop to edit color, alpha, and percentage, use Plus/Minus to add or remove stops, `Reverse` to flip order, `Even` to space stops equally, and `Angle` to rotate linear, radial, and conic ramps.
- **How each gradient behaves**: `Radial` spreads outward from your drag start. `Conic` sweeps around that start point. `Shape` follows the actual silhouette—including interior holes/counters on compound paths—from interior out to boundary. Legacy two-color radial fills from older files remain readable and upgrade to multi-stop format once you edit them in Appearance.
- **Color studio and Eyedropper (`I`)**: `I` does one job—samples a fill color (full appearance copy/paste lives separately on `Ctrl+Alt+C` and `Ctrl+Alt+V`). Color studio provides saturation/brightness, hue slider, alpha, eight-digit `#RRGGBBAA` hex (shared consistently across gradient stops, paint, Layout color variables, and Design effect colors), swatches, recent colors, and a **Current / Previous** chip so clicking **Previous** restores the pre-edit color without undoing geometry.
- **Honest export limits**: All four gradient types remain editable inside `.oma`. On SVG export, `Linear` and `Radial` emit real editable SVG gradient stops (including on strokes), while `Shape` and `Conic` export as embedded image patterns capped at `4096` pixels per axis. Lottie reports `Shape` and `Conic` as unsupported out loud instead of dropping fills silently.

## Where

Press `G`, `I`, `X`, or `D` on the canvas while inspecting paint in the **Appearance** studio (selecting the Fill or Stroke row first) and **Color** studio.

## When

Build and tune gradients straight on the artboard:

1. Select a shape with `V`, click the **Fill** row in Appearance, press `G`, and drag across the shape to set a linear run; drag visible endpoints to shorten or tilt it.
2. Click the ramp to drop a third stop, type `#RRGGBBAA` hex or press `I` to sample a fill off another object, adjust stop alpha, and hit `Even`, `Reverse`, or `Angle` to clean up spacing.
3. Click the **Stroke** row and press `G` to drag a separate gradient onto the stroke without disturbing the fill; press `X` to swap fill and stroke, or `D` to reset messy paint to defaults.
4. Pick `Radial` (drag outward from center), `Conic` (sweeps around start), or `Shape` (tracks compound silhouettes and counters), then save with `Ctrl+S` to keep every stop editable in `.oma`. Export SVG knowing `Linear`/`Radial` stay real stops and `Shape`/`Conic` rasterize to patterns up to `4096`px per axis.

## Why

Keeping `I` strictly scoped to fill color, scoping `G` to the active Appearance row without wiping existing stops, supporting `#RRGGBBAA` everywhere, and refusing to lie about how `Shape` and `Conic` gradients serialize to SVG or Lottie eliminates the two worst surprises in vector color work: accidental resets while drawing and vanished fills after export.

Do you rely mostly on linear and radial stops that stay pure SVG, or do you regularly reach for conic and silhouette-following shape gradients?
