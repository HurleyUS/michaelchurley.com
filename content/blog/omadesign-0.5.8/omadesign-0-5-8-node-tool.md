---
id: T024
title: Node tool
slug: omadesign-0-5-8-node-tool
excerpt: "Node is A. Drag points and Bézier handles, Shift-click to add, Alt-click to convert corner and smooth, Alt-drag to break symmetry, Delete to remove points."
tags: [omadesign, 0.5.8, vectors]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-node-tool/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-node-tool/og.png
---

## Who

If your left hand already hits `A` for direct selection in Illustrator or Affinity's Node tool, this is built for your muscle memory. I wanted vector node editing on Linux where anchors sit on the geometry I actually see—even when a shape is rotated 30 degrees—and where selecting a path does not clutter my undo stack.

## What

The **Node** tool lives on `A` and edits paths after `P` (Pen) or shape tools create them. Here is the exact 0.5.8 gesture split between Pen and Node:

| Gesture | Pen `P` | Node `A` |
| --- | --- | --- |
| Click | Corner | Select, Shift adds |
| Click-drag | Smooth point | Move selected points |
| Alt-drag | Break handle | Break handle |
| Shift | 45° on placement | 45° on handles |
| Esc | Drop last point, then cancel | — |
| Enter or double-click | Finish open path | — |
| Box drag | — | Select those nodes |
| Drag a segment | — | Move the line |
| Click a curve | — | Insert |
| Alt-click a point | — | Corner or smooth |
| Delete | — | Remove selected points |

Key behaviors in 0.5.8:

- **Parametric conversion on first edit:** Rectangles, ellipses, polygons, and stars stay parametric until your first Node edit (or until you run **Object → Break path**). Once you drag an anchor, the shape converts to path data; `Ctrl+Z` restores the original parametric shape in one undo step. Free transform (`Ctrl+T`) and Move (`V`) never trigger that conversion.
- **Corner-radius handles:** For corners that still carry a radius, Alt-drag a corner-radius handle to update every corner together, or Shift-select a subset of corners and drag one selected corner's radius handle to round only that subset. Note the distinction: Alt-drag on a Bézier handle breaks symmetry; Alt-drag on a corner-radius handle sets every corner.
- **Rotated paths and compound paths:** Rotated artwork displays anchors and handles directly on the rotated geometry while preserving the saved rotation—no unrotating to edit. Repeated boolean unions and subtractions preserve independent contours and holes; double-click with Select or Node to edit inside a compound path, and all node edits, insertions, deletions, and broken contours survive save (`Ctrl+S`), reopen, undo, redo, and SVG export.

## Where

All node editing happens directly on the Design persona canvas inside your single `.oma` document. Draw a rectangle with `R` or a path with `P`, hit `A`, and work straight on the anchors, Bézier handles, segments, and corner-radius handles.

```text
R
P
A
```

Just clicking to select a path never pushes an undo entry; history only records actual geometry changes.

## When

Switch to `A` whenever a path already exists and you need to bend curves, insert points along a segment, toggle corner/smooth points with Alt-click, break handle symmetry with Alt-drag, or strip stray points with Delete (which removes only the selected points while keeping the path on the layer). Stay in `V` or `Ctrl+T` when you still want live rectangle corner-radius or polygon side-count fields tomorrow. And remember: `Esc` belongs to `P` for dropping the last placed point or canceling an in-progress path—it does not cancel Node or undo a point edit.

## Why

A vector tool that floats handles inside an unrotated bounding box lies to your eyes, and a tool that splits "convert shape" and "move anchor" into separate undo entries punishes you for experimenting. Keeping `A` honest—one-step undo back to parametric shapes, anchors glued to rotated artwork, compound holes intact, and Delete scoped strictly to selected points—makes precision vector work predictable in a single Linux binary.

Which Node gesture trips you up most when switching between vector editors: breaking handle symmetry, corner-radius dragging, or accidental full-object deletes?
