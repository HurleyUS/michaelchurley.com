---
id: T039
title: Pathfinder ops
slug: omadesign-0-5-8-pathfinder-ops
excerpt: Object → Pathfinder runs Union, Subtract, Intersect, XOR, and Divide on two or more vectors on the same layer. Stacking order matters. Each operation is one undo. Holes survive Divide.
tags: [omadesign, 0.5.8, pathfinder]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-pathfinder-ops/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-pathfinder-ops/og.png
---

## Who

Every logo designer knows the five Pathfinder words by heart—and also knows the quiet bugs that wreck a boolean: rotated shapes cutting along axis-aligned bounds instead of where the ink sits, empty intersections hallucinating slivers, holes filling back in, or guides accidentally getting welded into artwork. I built Omadesign's Pathfinder for vector operators who want boolean math that obeys visible geometry and reverses cleanly in one `Ctrl+Z`.

## What

`Object → Pathfinder` runs five boolean operations on **two or more vector objects on the same layer**:

```text
Same layer, two or more vectors
Object → Pathfinder → Union
Object → Pathfinder → Subtract
Object → Pathfinder → Intersect
Object → Pathfinder → XOR
Object → Pathfinder → Divide
Ctrl+Z                         That one operation
```

Exact rules and guarantees in 0.5.8:

- **Five clean operations:** **Union** welds into one fill; **Subtract** cuts strictly according to stacking order; **Intersect** keeps only the overlap (an empty intersection stays genuinely empty, with no invented sliver); **XOR** keeps non-overlapping regions; **Divide** slices everything into separate objects along overlaps while preserving existing holes.
- **Visible rotated geometry and editable compounds:** Rotated artwork booleans right where it appears on canvas—no unrotating and re-rotating. Holes subtract as real open counters. Repeated unions and subtractions share one geometry path and remain editable compounds in 0.5.8—double-click with Move (`V`) or Node (`A`) to edit individual contours and holes directly.
- **One undo per command:** Every Pathfinder run is a single history entry (`Ctrl+Z` restores the original separate objects; `Ctrl+Shift+Z` or `Ctrl+Y` redoes). Requiring objects to live on the same layer first keeps layer reordering and boolean cutting as separate, legible undo steps.
- **Strict guardrails and gradient behavior:** Pathfinder accepts all artwork **or** all guides, and refuses a mixed selection so a construction line never gets baked into a mark. Shape gradients automatically hug the new silhouette including holes; older two-color radials track the resulting bounds until you edit them in Appearance to upgrade to multi-stop.
- **Distinct from compound combine and group:** Use `Object → Pathfinder` for booleans, `Ctrl+8` / `Ctrl+Shift+8` to combine/release a compound shape, and `Ctrl+G` / `Ctrl+Shift+G` to group/ungroup without altering paths.

## Where

Arrange stacking order on one layer first—drag rows onto an insertion line, or use `Ctrl+[` and `Ctrl+]` to step a selected layer row backward/forward (add `Shift` to jump to the back/front of its group; click the canvas to return bracket shortcuts to object stacking). Select your vectors with `V` (`Shift`-click to add) and trigger `Object → Pathfinder`.

## When

Run **Union** when modular shapes need a single outline, **Subtract** when cutting counters (if stacking order cut the wrong direction, hit `Ctrl+Z`, flip the order, and Subtract again), **Intersect** or **XOR** for lens cutouts, and **Divide** when you want separate fragments you can select and hit `Delete` on. If Pathfinder refuses your selection, check for a stray guide mixed with artwork—deselect or release the guide and run it again.

## Why

A boolean engine that silently reparents across layers, merges construction guides into ink, or splinters a single Divide into twenty undo steps makes destructive vector editing stressful. Enforcing same-layer inputs, honoring rotated canvas ink, preserving holes, keeping compounds editable, and binding every op to one `Ctrl+Z` lets you iterate fast inside one `.oma`.

Which Pathfinder bug has burned you most in other vector apps—rotated bounding-box glitches, mysteriously filled counters, or messy undo histories?
