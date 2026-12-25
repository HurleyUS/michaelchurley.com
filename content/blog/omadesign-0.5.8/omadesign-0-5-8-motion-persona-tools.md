---
id: T016
title: Motion persona tools
slug: omadesign-0-5-8-motion-persona-tools
excerpt: "Motion animates the artboard you already drew. Space plays, K sets transform keys, and File exports Lottie or animated SVG. The rest pose stays the drawing."
tags: [omadesign, 0.5.8, motion]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-motion-persona-tools/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-motion-persona-tools/og.png
---

Animating a logo shouldn't mean exporting it to a second app, outlining live text because a font didn't travel, and losing track of which file is the real source. In Omadesign 0.5.8, the **Motion** persona animates the artboard you already drew inside the same `.oma`—keeping your drawing untouched as the rest pose while exposing honest animated SVG and Lottie exports.

## Who

I built Motion's toolset for brand designers, UI builders, and solo operators who want quick, editable vector animation over existing Design and Layout artwork without leaving Linux or maintaining parallel animation project files.

## What

Motion sits as a persona over your existing `.oma` (there is intentionally no empty **+ Motion** button on the welcome screen—you draw in Design or Layout first, then animate):

- **Rest pose stays sacred**: Static PNG, JPEG, and SVG exports (`Ctrl+E`) always export your drawn rest pose; the animation clip lives beside it inside `.oma` without rewriting your artwork.
- **Seven native tracks**: `X`, `Y`, `rotation`, `scale`, `opacity`, `stroke reveal`, and `fill reveal`.
- **Thirteen local presets**: Select vector artwork and choose **Draw stroke** (requires visible stroke), **Pop in**, **Slam**, **Shake**, **Fill up** (requires closed filled shape), **Slide up**, **Slide down**, **Slide left**, **Slide right**, **Fly**, **Zoom**, **Buzz**, or **Fade in**. Set **Duration** above the list and open **Timing & energy** for delay, stagger, intensity, and start-at-playhead. Presets compile into ordinary editable keyframes in one undo step, replace only their own channels in their time window (extending clip length if needed while keeping unrelated animation), and safely skip incompatible, locked, hidden, and guide objects.
- **Direct keyframing & transport**: Dragging a shape writes keys at the playhead (planting the rest pose at `0` automatically on the first key after zero). `K` keys `X`, `Y`, `rotation`, and `scale` for the selection (scoped to Motion so it never collides with Pixel's Fill `K`). Drag diamonds to retime, use **Cycle ease** on selected keys, and control playback with `Space` (play/stop), `Home` (start), `End` (end), and the repeat icon (loop).
- **Three-step `Delete` ladder**: Clicking a diamond and pressing `Delete` removes that single key; pressing `Delete` with the object name selected (or no diamond selected) removes the animation while preserving your artwork; pressing `Delete` again removes the object itself.
- **Two honest motion exports + import**:
  - `File → Export animated SVG…` writes animated transforms plus stroke/fill reveals and retains masks and effects (outlining text in the export for glyph accuracy while `.oma` keeps live text).
  - `File → Export Lottie…` writes Bodymovin 5.x shape animation (trim paths and fill masks) and **errors clearly** if pixel layers, layer masks, or effects are present instead of silently dropping them.
  - `File → Import Lottie…` imports a basic shape-layer subset onto the timeline; keep `.oma` for the complete editable clip.

## Where

Switch to the **Motion** persona tab in the title bar on any `.oma` that already has artwork; the timeline docks straight beneath the canvas, and exports live under `File`:

```text
File → Export animated SVG…
File → Export Lottie…
```

## When

Take a drawn mark from static to shipping motion in one pass:

1. Build your logo, button, or title in **Design** or **Layout** (leaving text live), save a checkpoint (`Ctrl+S`), and switch to **Motion**.
2. Select artwork, set Duration (and **Timing & energy** stagger if animating multiple elements), apply a preset like **Fade in** or **Slide up**, and press `Space` to preview (`Home` confirms time `0` matches your drawing).
3. Scrub the playhead, drag a shape or press `K` to stamp transform keys, drag diamonds to fine-tune beats, or strip all motion cleanly with `Delete` on the object name if you want to start over.
4. Export via **File → Export animated SVG…** (when using masks or effects) or **File → Export Lottie…** (for clean shape-only animation—switching to animated SVG or trimming incompatible layers if Lottie errors), and keep editing inside `.oma` tomorrow.

## Why

Keeping the rest pose intact, turning presets into plain timeline keys, scoping `K` per persona, and refusing silent Lottie drops means one `.oma` carries both your static brand asset and its live animation without stale links or unpleasant export surprises.

Which of the 13 built-in Motion presets would cover most of your logo and UI entrance animations out of the box?
