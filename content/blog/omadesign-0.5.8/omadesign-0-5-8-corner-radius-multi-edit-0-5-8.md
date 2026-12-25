---
id: T031
title: Corner radius multi-edit 0.5.8
slug: omadesign-0-5-8-corner-radius-multi-edit-0-5-8
excerpt: In 0.5.8, Alt-drag a corner-radius handle with the Node tool and every corner on the path changes. Shift-select a set of corners, then drag one selected handle, and that set moves together.
tags: [omadesign, 0.5.8, corners]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-corner-radius-multi-edit-0-5-8/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-corner-radius-multi-edit-0-5-8/og.png
---

## Who

I added this to my daily vector muscle memory the moment 0.5.8 shipped—because clicking around an eight-corner badge, broken ticket shape, or rotated compound path one corner at a time is slow and almost always ends up a pixel off.

## What

In Omadesign 0.5.8, the **Node** tool (`A`) supports two multi-corner radius gestures directly on paths—both committing as a single undo step (`Ctrl+Z` / `Ctrl+Shift+Z` / `Ctrl+Y`):

```
A            Node, radius handles visible
Alt-drag     Every corner on the path
Shift-select The corners that share the next drag
Drag         One selected corner's radius handle moves that set
Ctrl+Z       Put the radii back
```

Important details and boundaries:

- **All corners at once (`Alt`-drag):** Holding `Alt` while dragging any corner-radius handle updates every corner on that path together—ideal for reuniting corners that drifted on a badge, ticket, or broken rectangle.
- **Subset of corners (`Shift`-select + drag):** `Shift`-select the specific corners you want to pair (for instance, top-left and bottom-right for a two-sharp, two-round card), then drag one selected corner's radius handle. Only that selected set moves; unselected corners stay untouched. Watch which handle you grab—in **Node** (`A`), `Shift`-click adds an anchor when editing points, whereas on corner-radius handles it builds the shared corner selection.
- **Rotated paths and booleans:** Handles sit directly on the displayed rotated corners of the artwork, and work on paths converted from rectangles (`R` + **Object → Break path** or first node edit), ellipses (four smooth anchors), and compound contours after repeated Boolean work.
- **Parameter rectangles still stay parametric:** If you have an unconverted rectangle where all four corners should share one live number, **Move** (`V`) corner dots and the single radius field in **Transform** still do that without converting the rectangle into points.

## Where

Multi-corner radius editing runs natively inside your `.oma` document under the **Node** tool (`A`)—persisting cleanly on disk, rotation included, with zero external round-tripping.

## When

Draw a rectangle with `R`, break it into a path (via **Object → Break path** or editing with `A`), and use `Alt`-drag when every corner should share one radius again, or `Shift`-select two opposite corners and drag one handle when building an asymmetric ticket or tab. Rotate the path with `V` anytime—switching back to `A` keeps every corner-radius handle right on the rotated corners.

## Why

Visiting corners one by one breaks visual symmetry and fills your undo stack with separate tweaks. Giving **Node** explicit "all corners" (`Alt`-drag) and "this exact set" (`Shift`-select + drag) gestures—each backed by single-step undo even on rotated paths and boolean compounds—turns multi-corner cleanup into one deliberate drag.

Do you reach for selective two-corner rounding more often on UI cards and badges, or uniform `Alt`-drag rounding on custom vector emblems?
