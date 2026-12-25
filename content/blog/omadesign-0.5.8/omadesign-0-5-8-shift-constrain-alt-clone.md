---
id: T053
title: Shift constrain Alt clone
slug: omadesign-0-5-8-shift-constrain-alt-clone
excerpt: Shift locks pen, brush, and moves to horizontal, vertical, or 45 degrees. Alt-drag clones. On a brush, Shift anchors at the last free point.
tags: [omadesign, 0.5.8, modifiers]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-shift-constrain-alt-clone/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-shift-constrain-alt-clone/og.png
---

## Who

I wired `Shift` and `Alt` for designers and illustrators who have thirty years of muscle memory in Illustrator and Photoshop and refuse to open a menu just to draw a straight line or pull a quick duplicate. If you have ever been annoyed by a brush tool that snaps your mid-stroke Shift lock all the way back to the first dab instead of hinging where your hand actually is, this behavior fixes that directly.

## What

Two modifiers drive axis constraints and instant duplication across Omadesign with zero modal dialogs:

```
Shift     constrain to horizontal, vertical, or 45°
Alt-drag  clone
Shift+Alt constrained copy
```

Exact behavior across tools:

- **Universal `Shift` constraint:** Locks pen points and handles, pencil and brush strokes, and object or artboard moves to horizontal, vertical, or 45 degrees. Shape tools (`R`, `O`, `Y`, `S`, `L`) honor `Shift` for equal proportions or angles while keeping parameters editable in Transform (corner dots still round rectangles afterward).
- **Brush/paint mid-stroke hinge:** During a Brush (`B`), Pencil (`N`), Smudge (`M`), or Clone (`J`) stroke, pressing `Shift` anchors the 45-degree fan at the **last free point** before `Shift` went down — never snapping back to the first dab of the stroke. Releasing `Shift` drops the hinge so the stroke turns free again, and pressing `Shift` later takes a fresh hinge at the new last point.
- **Pen & Node precision:** In Pen (`P`), `Shift` locks the next point or handle to 45 degrees, a drag under `3` pixels stays a corner, and `Alt-drag` on a handle breaks symmetry. In Node, `Shift` locks handle drags to the 45-degree fan, `Shift-click` adds points to the node selection, and `Delete` removes selected points without converting the path.
- **Unlinked `Alt-drag` clone:** `Alt-drag` clones selected objects or artboards (in Design, `Shift+O` is the artboard tool; handles scale, top handle rotates, `Alt-drag` clones, and **Object → Wrap selection in artboard** wraps existing art). Add `Shift` to slide the copy along a clean baseline or center axis. Copies are independent geometry (not linked symbols), multi-object clones undo in one `Ctrl+Z` step, and moving an artboard with its contents returns together on Undo. (`Ctrl+C` / `Ctrl+V` remain clipboard copy/paste at original positions.)
- **Composable with `Ctrl` snap inversion:** Hold `Shift` and `Ctrl` together to stay on the 45-degree fan while temporarily inverting snapping; releasing `Ctrl` restores whatever `Ctrl+Shift+;` set without dropping your `Shift` lock.
- **Live HUD feedback:** Holding `Shift` or `Alt` swaps the bottom Shortcut HUD strip to matching modifier gestures without resizing the canvas (hover **+ more** on narrow windows) and never steals keyboard focus from the drag.

## Where

These modifiers work across **Design** and **Pixel** inside the same Linux window, reading real key-press and key-release events directly from the desktop without interrupting active drags.

## When

1. Select a mark or card, hold `Alt`, drag to clone, add `Shift` before releasing the mouse button to keep it on the same baseline, and hit `Ctrl+Z` if you want the whole duplicated selection gone in one step.
2. Paint a loose edge in Pixel with `B`, press `Shift` mid-stroke to pull a crisp straight tail from the last free dab, release `Shift` to go freehand again, and press `Shift` again whenever another straight segment is needed.
3. Click through a `P` path holding `Shift` for clean 45-degree legs and `Alt-drag` any handle that needs broken symmetry.
4. Drag an artboard with `Shift` to stay on axis, or `Alt-drag` it when you need a second board fast.

## Why

Modifiers should stay in your hand, never behind a step-and-repeat dialog or a sticky "constrain mode." Hinging brush `Shift` at the last free sample and keeping `Alt-drag` clones independent and single-step undoable makes everyday layout and painting feel predictable from the first drag.

Do you use `Alt-drag` plus `Shift` more for building repeated card grids, or for iterating logo variations side by side?
