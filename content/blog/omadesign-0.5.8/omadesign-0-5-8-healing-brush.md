---
id: T062
title: Healing brush
slug: omadesign-0-5-8-healing-brush
excerpt: Shift+J. Alt-click clean texture, then paint the blemish. The dab blends that texture into the local color. The source stays fixed for the stroke. Undo restores the whole stroke.
tags: [omadesign, 0.5.8, pixel]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-healing-brush/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-healing-brush/og.png
---

Clone (`J`) copies literal pixels; Healing (`Shift+J`) copies texture and blends it into the destination's local color while preserving transparency. In Omadesign 0.5.8, the sampled source locks for the duration of your stroke so you never smear wet paint back onto itself, and `Ctrl+Z` reverses the entire stroke in one step.

## Who

I built this healing brush for photographers, retouchers, and Linux designers cleaning portraits, dust spots, and product cutouts directly on pixel layers inside `.oma` without round-tripping through an external pixel editor.

## What

The Healing brush operates strictly on the active, visible, unlocked pixel layer inside your `.oma` (placed pixel images, painted pixel layers, or raster layers imported from PSD, OpenRaster, or flat files—never rewriting camera RAWs on disk):

- **Distinct chord (`Shift+J`)**: Available in the **Pixel** persona only, keeping `Shift+J` (Heal) cleanly separated from bare `J` (Clone).
- **Fixed source per stroke**: `Alt`-click clean texture to set the source offset. When you start painting, the source buffer freezes for the entire stroke so newly painted dabs never feed later dabs in the same gesture. After release, you can `Alt`-click again (even over freshly healed pixels) for the next stroke.
- **Texture-to-color blend with intact alpha**: Each dab transfers sampled texture matched to the destination's local color and lighting while keeping transparent cutout edges transparent.
- **Whole-stroke undo**: Releasing the mouse commits one history entry; `Ctrl+Z` restores the entire stroke at once instead of nibbling dab by dab.
- **Brush controls and constraints**: `[` and `]` step brush size by `2` pixels between `1` and `256`; `Shift+[` and `Shift+]` step hardness by `0.08` between `0` and `1` (matching the Brush studio). Holding `Shift` mid-stroke constrains direction from the last free hinge point (same as brush, smudge, and clone) without bouncing back to Clone.
- **Explicit guardrails**:
  - Active selections clip healing just like brush, fill, clone, and smudge (`Esc` clears ants; `Delete` clears selected pixels rather than healing).
  - If no source is set yet, the stroke refuses to start and reports `"Alt-click clean texture to set the healing source."`
  - If the inspector is set to **Mask**, healing stops with `"Choose Pixels to use the healing brush."` (masks are grayscale coverage; switch the inspector to **Pixels** / **Artwork** first—Clone enforces the same rule).
  - Vector shapes and embedded frame image fills cannot be healed directly—create a pixel layer via `Layers → ··· → New pixel layer` or heal a placed image before converting it into a frame fill. For whole-selection retouching (blur, sharpen, chroma key), use the background-applied filters in **Raster** studio instead.

## Where

Switch to the **Pixel** persona, confirm the target is a visible unlocked pixel layer (with the inspector set to **Pixels**, not **Mask**), and press `Shift+J`.

## When

Use Heal whenever lighting shifts across a surface so a literal Clone stamp would leave a discolored patch:

```text
Shift+J
Alt-click   clean texture
paint       the blemish
Ctrl+Z      restores the whole stroke
```

1. Zoom in with `Z` or `Ctrl+scroll`, press `Shift+J`, and `Alt`-click clean texture nearby so grain scale matches (nearby sky for a dust spot, nearby cheek for skin—never right on a cloud edge).
2. Paint the blemish in short strokes. If a halo appears, press `Ctrl+Z`, soften the brush with `Shift+[`, `Alt`-click again, and repaint.
3. Keep an active marquee when repairing near a sharp product boundary so dabs cannot spill across the edge, or press `Esc` to heal freely.
4. Save the `.oma` with `Ctrl+S`—the healed pixels save in your pixel layer while any source RAW in Photo remains untouched on disk.

## Why

A healing brush that drifts its sample offset mid-stroke smears blemishes instead of removing them, and a brush that silently guesses whether you meant to paint pixels or a layer mask ruins cutouts. Freezing the source buffer per stroke, enforcing explicit Pixels-mode and source-set prompts, preserving transparency, and rolling the whole stroke into one `Ctrl+Z` keeps retouching fast and trustworthy.

When you clean up dust or skin texture, do you mostly tune brush hardness with `Shift+[` and `Shift+]`, or keep one soft preset and adjust diameter only?
