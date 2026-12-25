---
id: T022
title: Layer reorder shortcuts
slug: omadesign-0-5-8-layer-reorder-shortcuts
excerpt: "Select a layer row, then Ctrl+[ or Ctrl+] to reorder it. Add Shift to send it to the back or front of its group. Each reorder is one undo."
tags: [omadesign, 0.5.8, vectors]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-layer-reorder-shortcuts/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-layer-reorder-shortcuts/og.png
---

You touch the Arrange menu once and then live on bracket keys for the rest of your career. In Omadesign 0.5.8, `Ctrl+[` and `Ctrl+]` reorder selected layer rows inside the single shared `.oma` stack—and adding `Shift` sends a child to the back or front of its own group instead of ripping it out to the document root.

## Who

I wired these reorder shortcuts for designers and front-end builders coming from Illustrator, Photoshop, and Affinity who organize deep groups, auto-layout stacks, and mixed vector/pixel trees and want predictable bracket keys plus crisp drag-and-drop targets.

## What

One shared layer tree holds Design vectors, Layout frames, and Pixel layers in your `.oma`, and reordering never converts shapes or text into paths:

- **Layer-row bracket chords**: Select a layer row in the layer list, then use:
  - `Ctrl+]` — move forward one step.
  - `Ctrl+[` — move backward one step.
  - `Ctrl+Shift+]` — send to the **front of its group**.
  - `Ctrl+Shift+[` — send to the **back of its group**.
- **Explicit target switching (row vs. canvas)**: Clicking a layer row aims the bracket chords at layer-list reordering; clicking an object on the canvas with `V` switches the exact same bracket chords back to canvas object stacking. Omadesign never guesses between the two—your last click decides. (The Shortcut HUD displays the chord while `Ctrl` is held without triggering it.)
- **Group integrity**: `Ctrl+Shift+]` and `Ctrl+Shift+[` stay inside the item's parent group rather than promoting it to document root. Moving a group always moves all of its children together (double-click into the group or ungroup with `Ctrl+Shift+G` if you want to move a single child out).
- **Distinct drag targets**: Dragging a layer name onto the **insertion line** between rows reorders siblings; dragging onto the **center** of a group or Layout frame nests inside it (`Shift`-click rows to multi-select). Dragging a placed image layer onto the center of a Layout frame converts it to an embedded image fill (preserving position, rotation, opacity, blend, and effects, while baking any existing layer mask into alpha—with one-step `Ctrl+Z` restoring the original image layer and editable mask together).
- **Auto-layout and locks**: Layout frames with **Stack children** derive visual order directly from layer order, so `Ctrl+[` and `Ctrl+]` reorder stacked UI elements cleanly while preserving gap and padding. Reordering never clears locks or unhides hidden rows, and every reorder or nest commits as one clean `Ctrl+Z` undo (`Ctrl+Shift+Z` to redo).

## Where

Click any row in the **Layers** panel to target list reordering with `Ctrl+[` / `Ctrl+]` (and `Shift` variants), or drag rows onto insertion lines vs. container centers directly inside Layers.

## When

Test both keyboard and mouse paths on a simple three-shape stack:

1. Press `R` and draw three rectangles, then click the top row in the layer list (not the canvas).
2. Step it down with `Ctrl+[`, jump it to the top of its container with `Ctrl+Shift+]`, and press `Ctrl+Z` (`Ctrl+Shift+Z` to redo) to verify each reorder is a single undo step.
3. Drag a row onto an insertion line to reorder siblings, or drop onto a group center to nest (`Ctrl+Z` lifts it right back out).
4. Click a rectangle on canvas with `V` to switch brackets back to canvas stacking; click a layer row again when returning to list order.
5. On a Layout frame with **Stack children** enabled, reorder children via `Ctrl+[` / `Ctrl+]` to rearrange visual stack order, then save with `Ctrl+S`—reopening `.oma` restores the exact order.

## Why

Sending a button label to the front of its group should never fling it over the page footer, and dragging between rows should never accidentally nest a logo inside a neighboring container. Separating insertion-line drops from center-target drops, scoping `Shift` brackets to the active group, and keeping every move one undo step makes complex layer trees effortless to steer.

When you reorganize layers or auto-layout children, do you mostly tap `Ctrl+[` and `Ctrl+]` on the keyboard or drag rows directly in the Layers tree?
