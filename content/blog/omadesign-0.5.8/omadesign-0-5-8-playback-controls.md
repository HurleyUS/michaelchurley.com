---
id: T083
title: Playback controls
slug: omadesign-0-5-8-playback-controls
excerpt: Space plays and pauses in Motion. Home and End jump the playhead. Loop is the repeat icon. Cycle ease on the key you selected. The preview stays in the persona.
tags: [omadesign, 0.5.8, motion]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-playback-controls/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-playback-controls/og.png
---

## Who

If you just want to check whether a headline stagger or stroke reveal feels snappy, you should not have to wait on an After Effects RAM preview, manage a disk cache, or pray that pressing `Space` plays the timeline instead of grabbing the Hand tool. I built Omadesign's Motion transport for operators who want instant in-window playback right on the artboard they drew.

## What

Motion runs inside the same Omadesign binary over the timeline stored in your `.oma`, with zero browser shell-outs and zero shortcut ambiguity:

- **`Space` plays and pauses:** In Photo, `Space` pans because a photograph has no timeline; in Motion, `Space` owns playback on the active canvas, updating the status cleanly between play and pause.
- **`Home` and `End` jump cleanly:** `Home` snaps the playhead to `0` (the artboard's rest pose plus any initial held keys) and stops playback; `End` snaps to the clip's duration and stops playback—so the playhead never fights your jump.
- **Loop (repeat icon):** A single repeat icon on the transport toggles looping—turn it on while tuning a short entrance, or turn it off for a single pass that lands at the final frame.
- **Per-key Cycle ease:** Select a single keyframe diamond and cycle its ease directly—no mandatory graph-editor detour just to smooth a fade, and other keys keep their existing curves untouched.
- **Clean undo separation:** Playing, pausing, jumping to `Home`/`End`, and toggling Loop never pollute the undo stack—only actual edits like **Cycle ease** (or presets, drags, and `K` keyframes) push an undo step.
- **Rest pose vs motion export:** Your `.oma` saves the timeline alongside the artwork; standard PNG export still renders the clean rest pose, while **Animated SVG** and **Lottie** export the motion explicitly when you are ready.

## Where

Switch to the **Motion** persona on any document with keys (from presets, canvas drags, or `K`), and drive playback right from the keyboard and transport strip under the canvas:

```text
Space
Home
End
```

Use the repeat icon on the transport bar for looping, and click individual diamonds on the timeline to cycle ease.

## When

Apply a motion preset or key a move with `K`, hit `Space` to judge the rhythm immediately, and press `Space` again to pause whenever you need a parked playhead before dragging new keyframes. Tap `Home` to inspect the rest pose, `End` to verify the settled frame, toggle Loop while nudging a diamond's timing, and select one diamond to cycle its ease (undoing immediately if the curve felt better before).

## Why

Exporting to a browser or bouncing into a separate compositing app just to inspect a two-second UI entrance kills iteration speed, and letting playback controls clutter Undo breaks muscle memory. Keeping `Space`, `Home`, `End`, Loop, and per-key Cycle ease native inside Motion turns timing adjustments into a tight two-second loop.

For short UI and brand animations, do you actually live in a full Bézier speed-graph editor, or do fast preset ease cycles cover 90% of what you ship?
