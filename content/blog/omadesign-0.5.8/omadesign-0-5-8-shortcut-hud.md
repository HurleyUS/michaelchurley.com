---
id: T017
title: Shortcut HUD
slug: omadesign-0-5-8-shortcut-hud
excerpt: "The Shortcut HUD sits on the bottom edge. The upper row follows the tool. The lower row lists letter keys. Hold Ctrl, Shift, or Alt to see those commands. Ctrl+/ toggles it."
tags: [omadesign, 0.5.8, shortcuts]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-shortcut-hud/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-shortcut-hud/og.png
---

## Who

I built the Shortcut HUD for designers transitioning from Illustrator, Photoshop, or Affinity onto Linux who refuse to tape a stale cheat sheet to their monitor or lose keyboard focus to a web-style help modal. When you hold `Ctrl`, `Shift`, or `Alt`, the commands that matter change immediately — so the bottom strip should change with your fingers and snap back the moment you let go.

## What

The Shortcut HUD is a fixed-height, two-row strip docked along the bottom edge of the Omadesign window (standing behavior carried through 0.5.8):

- **Upper row (context-sensitive):** Follows your current tool, persona, or active edit. Pick Pen (`P`) and you see angle constraints, handle controls, and path finish cues; pick Move (`V`) and you see select, scale, rotate, and clone cues; switch to Pixel (`B`), Photo, Motion, text editing, or a menu and the row updates automatically.
- **Lower row (plain letter keys):** Displays single-letter tool keys (`V`, `P`, `R`, `T`, `B`, etc.) so your way out to another tool is always one glance away. (Remember: rectangle here is `R`, not Illustrator's `M`.)
- **Live modifier swap:** Hold `Ctrl`, `Shift`, `Alt`, or a combination and the strip swaps to the exact commands active for that hold in your current focus — lighting up held gestures with compact keycaps (for example, holding `Ctrl` shows **S · Save** under the Ctrl heading). Release the modifier and the tool rows return.
- **Constant height & narrow-window overflow:** The strip never changes height when swapping modifier views, so an active drag never jumps when you press `Shift`. On compact windows, extra hints fold under a **+ more** hover.
- **Toggle and full reference:** Press `Ctrl+/` or click **View → Shortcut HUD** to hide or show the strip (UI preference saved under `~/.config/omadesign`). Press `F1` anytime for the complete shortcut reference (tools, undo, group, compound, free transform, guides, snapping, zoom, Photo batch chords, and Motion's `Space` and `K`).

## Where

```sh
omadesign
```

The HUD sits along the bottom edge of the single Omadesign window — never as a floating palette you have to dock or chase around the screen — and shares the exact same shortcut router as the app itself.

```text
Ctrl+/
```

## When

1. Launch `omadesign`, open any Design document, and press `P` — check the upper row for pen hints and the lower row for plain tool keys (`V`, `T`).
2. Mid-path, hold `Shift` to watch the row switch to 45-degree constraints, place your point, and release `Shift` without interrupting the path.
3. Hold `Ctrl` to read **S · Save** and release without pressing `S` — looking never triggers a save. Hold `Alt` while dragging with `V` to see the clone cue light up.
4. Click into text with `T` and type — focus stays inside the text object so typed letters never fire lower-row tools.
5. Toggle the strip out of the way with `Ctrl+/` once your hands know the map (`Ctrl+Z`, `Ctrl+G`, `P`, and every chord stay active while hidden), and press `F1` whenever you need the full table.

## Why

A hint bar that steals keyboard focus, fires commands on hover, or resizes the viewport mid-drag is worse than no hint bar at all. Driving the HUD from the app's own focus-aware shortcut routing keeps it strictly informational, honest about what your next keypress will actually execute, and effortless to dismiss with `Ctrl+/`.

Do you keep the Shortcut HUD visible while learning a new persona like Motion or Pixel, or hide it immediately with `Ctrl+/`?
