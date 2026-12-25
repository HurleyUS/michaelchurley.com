---
id: T025
title: Break path
slug: omadesign-0-5-8-break-path
excerpt: Object → Break path turns a live shape into points that sit on the rotated artwork. The first node edit converts the same way. Selecting the path writes no undo.
tags: [omadesign, 0.5.8, paths]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-break-path/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-break-path/og.png
---

## Who

I rely on **Break path** when a rotated card, badge, or star stops being a clean parametric shape and needs custom anchor edits—without fighting ghost handles stuck back in the pre-rotation bounding box.

## What

**Object → Break path** converts a selected live shape into an editable vector path on your schedule, with every anchor and Bézier handle sitting directly on the visible rotated ink.

Here is the exact behavior and shortcut sequence:

```
R                         Rectangle
V                         Move, then the rotate handle
A                         Node
Object → Break path
Ctrl+Z                    Undo the edit
Ctrl+Shift+Z  or  Ctrl+Y Redo
```

Key details to keep straight:

- **Live shape parameters stay live until conversion:** Rectangles keep corner radius, polygons keep side count, and stars keep inner radius in **Transform** right through moves, scales, rotations, and `Ctrl+T` Free transform (which keeps both live text and shape parameters intact). Ellipses convert to four smooth anchors. Conversion happens only when you run **Object → Break path** or perform your first node edit.
- **Points sit on the rotated artwork:** After conversion, rotation lives in the displayed path geometry itself. Point drags, handle drags, segment drags, and clicking a curve to insert a point all operate at the displayed rotated locations—and reopen identically from the saved `.oma`.
- **Node (`A`) editing controls:** Drag points or handles, `Shift`-click to add a node, box-select nodes, drag a segment to move the line, click a curve to insert a point, `Alt`-click to toggle corner/smooth, `Alt`-drag a handle to break symmetry, hold `Shift` on a handle for 45-degree constraints, and press `Delete` to remove selected points.
- **Clean undo and zero-noise selection:** Clicking a rotated path just to inspect it writes no undo entry. Moving one anchor leaves untouched anchors where they are even when the path's bounds grow. `Ctrl+Z` restores both geometry and rotation together in one step (`Ctrl+Shift+Z` or `Ctrl+Y` redoes).
- **Adjacent commands:** Flipping a dashed rectangle or ellipse also converts it to a path so dashes mirror along the visible axis (with Undo restoring the original parameters). Converting live text stays on the separate, explicit **Object → Convert to path** command.

## Where

**Object → Break path** runs inside the single `.oma` document alongside the **Node** tool (`A`) and **Transform** inspector. Because there is no secondary outline rebuild step or hidden unrotated shadow copy, the anchors displayed on screen are the exact anchors saved to disk.

## When

Draw a rectangle with `R`, dial in its corner radius in **Transform**, switch to `V`, and rotate it with the top handle until it fits the layout. Before breaking a star or polygon, double-check its inner radius or side count in **Transform**—once converted, those parameters become raw curve geometry. When you need a custom corner, press `A`, run **Object → Break path** (or drag a point directly to trigger conversion), pull the exact anchor sitting on the ink, and save.

## Why

Keeping an unrotated shape in one internal pocket and a rotation angle in another is how node handles drift off the stroke and break trust ten minutes before a deadline. Waiting until you explicitly break or edit nodes—and then putting the real rotated anchors right under your cursor with single-step undo—lets you keep parametric shapes live as long as possible and edit curves cleanly the moment you need custom geometry.

When you rotate geometric shapes in a logo or poster, do you break them into paths right away or hold onto live corner-radius parameters until final cleanup?
