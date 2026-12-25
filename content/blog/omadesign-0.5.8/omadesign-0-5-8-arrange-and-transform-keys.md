---
id: T133
title: Arrange and transform keys
slug: omadesign-0-5-8-arrange-and-transform-keys
excerpt: Ctrl+G groups and Ctrl+Shift+G ungroups. Compound is Ctrl+8 and release is Ctrl+Shift+8. Front and back, free transform, guides, snapping, the HUD, and F1 sit on the chords beside them.
tags: [omadesign, 0.5.8, shortcuts]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-arrange-and-transform-keys/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-arrange-and-transform-keys/og.png
---

## Who

I rely on these chords whenever I am assembling real layouts, logos, or multi-layer vector drawings and need fast structural control without hunting menus. If your fingers already separate grouping from compound paths from Illustrator, Photoshop, or Affinity, these bindings match that exact muscle memory.

## What

Omadesign keeps four distinct structural operations on four separate chords, alongside stacking, free transform, guides, snapping, and HUD toggles—all matching the canvas right-click menu and the manual:

- **Groups vs. Compounds:**
  - `Ctrl+G` (**Group**) creates an editable layer group; double-click in to edit a child.
  - `Ctrl+Shift+G` (**Ungroup**) releases the group without running a boolean or combining paths.
  - `Ctrl+8` (**Compound shape**) builds one compound path with holes (disabled until at least two objects are selected).
  - `Ctrl+Shift+8` releases the compound. Even when `Shift` turns the number-row `8` into punctuation at the window system level, the handler reads the physical `8` so the chord resolves cleanly.
- **Combine, Release, and Pathfinder:** Combine and Release preserve guide state, rotation, stacking, and gradient endpoints in a single undo step, and shape gradients follow the resulting silhouette. They require either all artwork or all guides and refuse a mix. For boolean operations on two or more vectors on the same layer, **Object → Pathfinder** provides Union, Subtract, Intersect, XOR, and Divide (Divide produces separate pieces and keeps holes; each is one undo and stays separate from `Ctrl+G`).
- **Stacking:** `Ctrl+]` moves a selected layer row or clicked canvas object forward, `Ctrl+[` moves it backward, `Ctrl+Shift+]` runs **Bring to front** (of its group), and `Ctrl+Shift+[` runs **Send to back**. Each reorder is one undo step. Without `Ctrl`, bare `[` and `]` stay reserved for brush size.
- **Free Transform and Flip:** `Ctrl+T` (also under **Object**) activates Move with live scale and rotate handles while keeping live text editable and shape parameters intact (outlining type stays on the separate **Convert to path** command). Horizontal and vertical **Flip** live in the right-click and **Object** menus and follow canvas axes after rotation; live text must be converted to a path before a flip outlines it, and Undo restores the text.
- **Guides, Snapping, and Reference:** `Ctrl+;` toggles ruler guides and object guides; `Ctrl+Shift+;` toggles snapping; holding `Ctrl` during a drag inverts snapping for that single gesture and returns your saved toggle when released (let go of `Ctrl` before releasing the mouse button if you want your saved mode back on drop). Individual snapping switches live in **View**. Guides start locked, with lock, clear-all, and unlock controls under **View → Guides**, the ruler menu, and **Object → Guides**. `Ctrl+/` toggles the Shortcut HUD, and `F1` opens or closes the full shortcut table.

## Where

One shared key table serves every persona that edits objects, and the canvas right-click menu prints the exact same chords (`Group`, `Ungroup`, and `Compound shape`, with `Compound shape` greyed out until two objects are selected). In the **Photo** persona, vector group chords stay dark because Photo does not group vectors.

## When

Use `Ctrl+G` and `Ctrl+Shift+G` when you want a container you can still step inside and nudge, and reach for `Ctrl+8` and `Ctrl+Shift+8` when overlapping shapes need to punch holes as one editable contour (press `A` afterward to confirm the nodes are still live). Hit `Ctrl+T` when scaling live headlines or parametric rectangles without baking them down, and hold `Ctrl` mid-drag whenever snapping is on and one stubborn drop needs to ignore a guide for half a second.

## Why

A shortcut sheet that blurs "group" and "combine" onto one chord causes mistakes you only catch ten minutes later—grouping when you meant to punch a hole, or reaching for Ungroup when you needed Release compound. Giving every container, boolean, reorder, and temporary snap override its own explicit chord—with clean single-step undo on every operation—keeps complex files predictable under your hand.

Do you catch yourself fighting snapping overrides more often during layout drags, or reaching for compound paths versus groups?
