---
id: T047
title: Ruler guides
slug: omadesign-0-5-8-ruler-guides
excerpt: Drag a horizontal guide from the top ruler and a vertical guide from the left. Delete, drag off the canvas, or use the context menu to remove one. Ctrl+; shows or hides ruler and object guides.
tags: [omadesign, 0.5.8, guides]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-ruler-guides/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-ruler-guides/og.png
---

## Who

I built ruler guides for layout and poster designers whose muscle memory already reaches for the top and left rulers without opening a coordinate dialog. If you have ever had a hidden guide secretly yank a logo out of place, or accidentally dragged a margin rail while trying to nudge a headline, these defaults were built to stop both headaches.

## What

Omadesign stores guides directly as document objects inside your `.oma` (never exported into PNG, JPEG, SVG, or Lottie) and wires them to the shortcuts you expect:

```
Drag from the top ruler     Horizontal guide
Drag from the left ruler    Vertical guide
View → Guides → Unlock all  Move them
View → Guides → Lock all    Leave them while you set type
Delete                      Remove the selected guide
Drag off the canvas         Remove it
Ctrl+;                      Show or hide ruler and object guides
View → Clear ruler guides   Clear the ones from the rulers
```

Key details in 0.5.8:

- **Guides start locked:** Fresh documents keep rails put so stray headline drags never bump your grid. In 0.5.8, **View → Guides → Lock all guides** and **View → Guides → Unlock all guides** are explicit separate commands (never a vague blind toggle), alongside lock, unlock, and clear-all in the ruler context menu and **Object → Guides**.
- **Real hide with `Ctrl+;`:** `Ctrl+;` toggles visibility for ruler guides and object guides (created via **Convert selection to guides**) together. Hidden guides genuinely stop taking pointer clicks and stop participating in snapping.
- **Snapping stays independent:** Snapping uses visible guides alongside object/artboard edges, centers, grid, and equal spacing (displaying alignment lines and gap readouts as you move). Toggle snapping globally with `Ctrl+Shift+;`, or hold `Ctrl` during a single drag to temporarily reverse snapping while keeping guides visible. `Shift` still constrains artwork drags to horizontal, vertical, or 45 degrees against a guide.
- **Four ways to remove:** Select a guide and press `Delete` (targets the guide, not artwork underneath), drag it back off the canvas (the pasteboard does not act as a storage drawer), remove via its right-click context menu, or run **View → Clear ruler guides** (also on ruler context menus) to wipe ruler guides while leaving converted object-guide contours untouched. `Ctrl+Z` recovers an early clear or delete.

## Where

Rulers sit on the top and left edges of the canvas window; guide state saves inside the `.oma` document and stays out of every image or motion export.

## When

1. Open your layout and run **View → Guides → Unlock all guides** before placing construction rails.
2. Pull horizontal guides from the top ruler for cap lines and vertical guides from the left ruler for margins, then run **View → Guides → Lock all guides** before setting headlines with `T`.
3. Press `Ctrl+;` before sharing a clean canvas screenshot (verify dragging across a hidden rail no longer snaps), or hold `Ctrl` mid-drag when you want to see guides while ignoring snap for one move.
4. Remove stray guides by pressing `Delete`, dragging off the canvas, or right-clicking; when the construction phase is done, run **View → Clear ruler guides** and save with `Ctrl+S`.

## Why

Construction rails should stay put while you finish typography and vanish completely when you hide them — both visually and physically for the pointer and snapper. Splitting Lock all and Unlock all into distinct menu items and separating `Ctrl+;` (guide visibility) from `Ctrl+Shift+;` (snapping) eliminates blind guesswork during tight layout passes.

Do you prefer locking guides as soon as your base grid is down, or keeping them unlocked so you can tweak margins on the fly?
