---
id: T027
title: Pen tool
slug: omadesign-0-5-8-pen-tool
excerpt: Pen is P. Click for a corner, click-drag for a smooth point, and a twitch under 3px stays a corner. Shift holds 45°. Esc drops the last point, then cancels.
tags: [omadesign, 0.5.8, pen]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-pen-tool/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-pen-tool/og.png
---

## Who

You judge a vector app inside the first thirty seconds with the Pen tool. If your muscle memory comes from `P` in Illustrator or Affinity—and you are sick of a two-pixel mouse twitch spawning unwanted Bézier handles or a single `Esc` vaporizing twenty carefully placed anchors—I built Omadesign's Pen tool to keep your wrist relaxed and your paths clean.

## What

Press `P` in Design to draw cubic Bézier paths directly into your `.oma` document with live curve preview while dragging—never drawing blind:

```text
P                 Pen
Click             Corner
Click-drag        Smooth point
Drag under 3px    Stays a corner
Shift             45°
Alt-drag          Break the handles
Enter             Finish open
Esc               Drop the last point, then cancel
Click first point Close
```

Exact behaviors built into 0.5.8:

- **3-pixel twitch guard:** A click-drag shorter than `3px` stays a sharp corner instead of laying down accidental microscopic handles. Pull past `3px` on purpose when you want smooth handles.
- **Shared modifier dialect with Node (`A`):** `Shift` locks both placed segments and dragged handles to horizontal, vertical, or 45° angles (matching moves, pencil strokes, and artboard drags). `Alt-drag` breaks handle symmetry on the fly so a curve can change direction with or without a sharp cusp—the exact same muscle memory once you switch to `A`.
- **Two-stage `Esc` and direct endpoint continuation:** Pressing `Esc` once peels off only the last point; pressing `Esc` a second time cancels the in-progress path. Finish open strokes with `Enter` or double-click, close shapes by clicking the first point, or click any existing open endpoint with `P` to extend or join two paths without hunting for a separate Join command.
- **Live smart snapping and inspector strokes:** Point placement snaps to object edges, artboard edges, centers, guides, grid, and equal/balanced spacing gaps (showing alignment lines and gap readouts even while holding `Shift`). Toggle snapping with `Ctrl+Shift+;` or hold `Ctrl` mid-drag to invert snapping temporarily. Open paths take centered strokes; closed paths support inside, center, or outside strokes (with widths above 64 pixels in the inspector) without baking stroke decisions into anchors.

## Where

The Pen lives directly on the Design canvas inside the same `.oma` document holding your type, rectangles, and artboards—no separate sketch file or secondary tracing step. Every point you place is immediately editable by `A` (Node), and every step reverses cleanly with `Ctrl+Z` without spawning a cryptic "pen session" history branch.

## When

Grab `P` whenever you are cutting a custom logotype off a scan, drawing crisp ticks and arrow shafts (finished open via `Enter` or double-click), or extending an existing open path by clicking its endpoint. Hit `Esc` once the second you misplace a point, switch to `A` once the contour is down to refine handles with the same `Shift` and `Alt-drag` gestures, and use `Ctrl+Z` to walk bad points back one at a time.

## Why

A pen tool that punishes real trackpads for microscopic click jitter—or blows away an entire trace on the first `Esc`—breaks flow when precision matters most. Sharing one modifier language between Pen and Node, enforcing a 3-pixel corner threshold, rendering live cubics as you pull, and keeping undo strictly step-by-step makes drawing curves predictable on Linux.

What is the single fastest tell that makes you trust (or walk away from) a vector app's Pen tool?
