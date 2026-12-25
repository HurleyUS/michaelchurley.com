---
id: T082
title: Keyframe editing
slug: omadesign-0-5-8-keyframe-editing
excerpt: Drag a shape to write keys at the playhead. The first key after zero also plants the rest pose at zero. K keys X, Y, rotation, and scale. Delete peels a key, then the animation, then the object.
tags: [omadesign, 0.5.8, motion]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-keyframe-editing/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-keyframe-editing/og.png
---

Arming a stopwatch before every move is how you accidentally wreck a whole composition, and hitting `Delete` on a timeline shouldn't erase your logo on the first press. In Omadesign 0.5.8, dragging a shape in Motion writes keys directly at the playhead, automatically plants your rest pose at time zero, and uses a three-step `Delete` ladder that protects your artwork.

## Who

I built this keyframe model for designers and solo builders animating marks, posters, and UI artwork directly inside their `.oma` file who want fast, stopwatch-free keyframing without risking their underlying drawing.

## What

Motion separates the animation clip from your drawn rest pose—Design moves the drawing, while Motion writes time-based keyframes on top of it:

- **Direct drag-to-key**: Move the playhead and drag a selected shape; Omadesign writes position keyframe diamonds directly on the row at the playhead with no separate record or stopwatch mode.
- **Automatic rest-pose plant at `0`**: Whenever your first key lands after time `0`, the exact same edit plants your drawn rest pose at `0` so the object animates smoothly out of your artboard instead of popping in from nowhere. One `Ctrl+Z` undoes both the new key and the planted rest key together.
- **Transform key (`K`)**: Pressing `K` keys **X, Y, rotation, and scale** for the current selection at the playhead without requiring a drag (also applying the automatic rest-pose plant at `0` if it is the first key after zero). Opacity and stroke/fill reveal channels remain editable via presets and timeline rows.
- **Diamond retiming & easing**: Drag any keyframe diamond left or right along its row to retime without changing its value; use **Cycle ease** on a selected key to adjust interpolation curves. Transport stays on `Space` (play), `Home`, and `End`.
- **Three-step `Delete` ladder**:
  1. **Diamond selected → `Delete`**: Removes only that single keyframe; other keys and artwork stay.
  2. **Object name clicked / no diamond selected → `Delete`**: Strips all animation tracks from the selected artwork while leaving the shape untouched at its rest pose on the artboard.
  3. **Press `Delete` again with animation already gone**: Removes the artwork object itself.

## Where

All keyframe editing runs inside the **Motion** persona on the timeline docked below the canvas. If you realize you meant to move the static rest pose instead of animating, undo (`Ctrl+Z`), switch to **Design**, and move the artwork there.

## When

Block out and refine a move in seconds:

```text
drag at the playhead
```

1. Scrub the playhead to the beat where the move lands, select your shape, and drag it into place. Scrub back to `0` to confirm the auto-planted rest pose holds where you drew it (`Ctrl+Z` reverts both in one step if needed).
2. Move to another timestamp and press:

```text
K
```

   to stamp X, Y, rotation, and scale keys cleanly on the selection.
3. Slide diamonds along the row to tweak timing, press `Space` to judge rhythm, and cycle easing on selected diamonds.
4. Click a single diamond and press `Delete` to drop one key, or click the object name on the timeline and press `Delete` to strip all motion while keeping your drawing intact. Press `Delete` a second time only when you genuinely want the object removed.

## Why

Designers think in poses on a beat, not armed property flags. Making dragging write keys directly, anchoring time zero to your artboard automatically, and forcing `Delete` to peel away a key, then the clip, and only then the shape prevents the two most frustrating timeline mistakes—forgetting to arm a track and accidentally deleting finished artwork.

Does stopwatch-free drag-to-key feel more natural for motion graphics, or do you prefer explicitly arming channels like in After Effects?
