---
id: T030
title: Shape tools
slug: omadesign-0-5-8-shape-tools
excerpt: Rectangle R, ellipse O, polygon Y, star S, and line L drag on like any shape tool you already know. Shift constrains. Radius, sides, and inner radius stay in Transform until you edit nodes.
tags: [omadesign, 0.5.8, shapes]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-shape-tools/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-shape-tools/og.png
---

## Who

I built the five shape tools for poster, badge, and layout designers whose bread-and-butter geometry is a rounded rectangle behind type, a circular portrait crop, an eight-sided badge, a star burst, and a straight rule. If you hate tools that immediately explode shapes into raw anchor points so changing "6 sides" to "8 sides" forces a full redraw, you will feel right at home here.

## What

Five single-letter tools create live parameter shapes in Design:

```
R          Rectangle
O          Ellipse
Y          Polygon
S          Star
L          Line
Shift      Constrain, equal proportions
Alt        Draw from the center
Transform  Corner radius, sides, inner radius
Ctrl+T     Free transform, parameters stay
A          Nodes, and the shape converts on the edit
```

Key mechanics:

- **Live parameters in Transform:** Rectangles remember corner radius (adjustable both numerically in **Transform** for exact specs and interactively via corner dots with Move `V`), polygons remember side count, and stars remember inner radius. Parameters save directly inside the `.oma` and stay editable after moving, scaling, rotating with `V`, or using Free transform (`Ctrl+T`).
- **Modifiers that compose cleanly:** Hold `Shift` for equal proportions or 45-degree angle locks; hold `Alt` to draw from the center; hold `Alt+Shift` together to pull a centered circle or square right off a guide intersection.
- **Explicit conversion to paths:** Shapes stay parametric until you actually edit them with the Node tool (`A`) or run **Object → Break path**. When converted, ellipses become four smooth anchors, and node corner-radius handles appear with `A` on paths too.
- **Lines and strokes:** `L` drags an open line constrained by `Shift`. Open paths use centered strokes (inside, center, and outside stroke alignment apply to closed paths), and stroke widths above `64` pixels are valid in the stroke field. `X` swaps fill and stroke; `D` restores defaults.
- **Shortcut distinctions:** `S` alone is Star (`Ctrl+S` saves); `O` alone is Ellipse (`Shift+O` is Artboard in Design). Each created shape is one Undo step (`Ctrl+Z`).

## Where

All five shape tools live in the **Design** persona, write parametric shape records directly into your `.oma`, and pair with **Transform** in the right column and Move (`V`) on the canvas (`Alt-drag` clones, `Shift-click` adds/removes from selection).

## When

1. Press `R`, hold `Shift`, drag a square behind your headline, then type the exact corner radius into **Transform** and position it with `V`.
2. Press `O`, hold `Alt+Shift`, and drag a centered circle over a portrait without converting it to anchors.
3. Press `Y` for a polygon or `S` for a star, dial in side count or inner radius in **Transform**, and hit `Ctrl+Z` if you want to discard a trial badge in one step.
4. Press `L` with `Shift` for a crisp horizontal rule, set the stroke weight, and clear the fill (`X` / `D` as needed).
5. Wait until the shared corner radius is finalized before pressing `A` or choosing **Object → Break path** when a single corner needs custom anchor work, then save with `Ctrl+S`.

## Why

Expanding geometry on creation turns a five-second parameter tweak into a tedious point-counting exercise. Keeping corner radius, side count, and inner radius alive through moves, rotations, and `Ctrl+T` — and refusing to convert until you explicitly edit nodes or break the path — keeps vector layouts fast to revise next week, not just today.

When you build badges and cards, do you dial corner radii numerically in Transform or pull them by eye with the on-canvas dots?
