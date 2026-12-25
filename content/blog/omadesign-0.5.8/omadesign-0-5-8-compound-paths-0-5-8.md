---
id: T038
title: Compound paths 0.5.8
slug: omadesign-0-5-8-compound-paths-0-5-8
excerpt: In 0.5.8, repeated unions and subtractions stay editable compound paths. Holes stay holes. Double-click with Move or Node and you can move points, pull handles, insert, delete, and break a contour.
tags: [omadesign, 0.5.8, paths]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-compound-paths-0-5-8/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-compound-paths-0-5-8/og.png
---

## Who

I build marks, letterforms, and emblems with punched counters all the time, and nothing slows vector work down faster than a boolean stack that welds holes shut or forces me to keep hidden backup circles off to the side of the artboard. This 0.5.8 upgrade is built for anyone who chains Pathfinder unions and subtractions and expects the resulting compound to stay editable.

## What

In Omadesign 0.5.8, repeated **Object → Pathfinder → Subtract** and **Object → Pathfinder → Union** operations stay single editable compound paths with every counter preserved—even across deep boolean stacks (verified against a subtraction followed by twenty-four consecutive unions, with matching renders after conversion, holes intact, and pointer-editable nodes).

```
Object → Pathfinder → Subtract   Knock the hole
Object → Pathfinder → Union      Add, and keep the hole
V or A, double-click             Edit the compound
Drag a node                      That contour moves
Ctrl+Z                           One step back
```

Key capabilities built into this behavior:

- **In-place contour editing:** Double-click a compound with **Move** (`V`) or **Node** (`A`)—no special third tool required—to step inside without releasing it into scraps. Drag points on the outer contour without disturbing the hole, or drag a node on the hole without shifting the outer silhouette. Pull Bézier handles, click a curve to insert a point, press `Delete` to remove points, or break a contour. Click away when finished and it moves as one object again.
- **Corner-radius handles survive booleans:** Inside **Node** (`A`), corner-radius handles remain live on compound paths—`Alt`-drag adjusts every corner on the path, and dragging a `Shift`-selected set updates those corners together.
- **Standard undo, save, and export:** Every point move, insertion, deletion, or contour break uses the standard `Ctrl+Z`, `Ctrl+Shift+Z`, and `Ctrl+Y` history stack. Native `.oma` save/reopen and **SVG** export keep the compound contours and holes intact (if you later export a Lottie, remember effects and pixel layers carry their own limits).
- **Clear boundaries with groups and release:** Pathfinder operates on vector objects on the same layer. `Ctrl+G` remains an editable layer group (separate objects moving together without fusing), and `Ctrl+Shift+8` releases the compound whenever you actually want the contours back as separate objects.

## Where

Compound paths live directly in your `.oma` vector layer stack, editable in **Design** with `V` and `A` and exported cleanly through **SVG**.

## When

Draw an outer circle with `O`, place a smaller circle over it on the same layer, run **Object → Pathfinder → Subtract** to cut the ring, and keep adding shapes with **Object → Pathfinder → Union** as the design evolves. Whenever a counter or outer curve needs tweaking—or after converting to paths—double-click with `V` or `A`, pull the node on that contour, and click out.

## Why

Flattening holes shut after repeated booleans turns vector construction into a dead end where every small client tweak means starting over from backup shapes. Preserving multi-contour compound geometry through deep boolean runs, native saves, SVG exports, and double-click node editing keeps complex marks live from first sketch to final delivery.

How deep do your Pathfinder stacks usually get before you expect a vector editor to break a hole or force a manual rebuild?
