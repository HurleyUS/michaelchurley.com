---
id: T052
title: Snapping system
slug: omadesign-0-5-8-snapping-system
excerpt: Snap to edges, centers, guides, the grid, and equal gaps. Ctrl+Shift+; toggles. Hold Ctrl during a drag to reverse that choice, then let go.
tags: [omadesign, 0.5.8, snapping]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-snapping-system/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-snapping-system/og.png
---

## Who

I built the snapping system for layout, vector, and motion designers who want smart alignment lines and equal-gap readouts directly on the canvas — plus a one-key master toggle and a momentary `Ctrl` hold so you never have to dig into Preferences mid-drag. If you have ever watched a dragged box vibrate against its own shadow or fought a grid intersection overpowering a deliberate guide, this behavior fixes both.

## What

Omadesign snaps across **Design**, **Layout**, and **Motion** using cached candidate targets collected per gesture, drawing temporary alignment lines and equal-gap measurements right on the canvas (never saved as objects in `.oma` and never polluting `Ctrl+Z` history):

```
Ctrl+Shift+;
```

- **Five candidate families (with individual View toggles):**
  - **Snap to objects** (edges and centers)
  - **Snap to artboards** (edges and centers)
  - **Snap to guides** (straight ruler guides **and** curved contours converted from artwork; hidden guides via `Ctrl+;` stay completely out of snapping, while locked guides stay snappable without being draggable)
  - **Snap to grid** (objects and guides win ties against the grid so intentional rails beat nearby grid intersections)
  - **Equal spacing** (matches neighbor gaps on moving objects, artboards, and even Pen tool clicks while honoring edge, center, guide priority, and `Shift` angle constraints)
- **Master toggle + momentary `Ctrl` invert:** `Ctrl+Shift+;` (also accepts shifted colon) toggles snapping on or off permanently for the session (mirrored under **View → Disable snapping / Enable snapping**), with the status line reading *"Snapping on · hold Ctrl while dragging to invert"* (or the off equivalent). Holding `Ctrl` mid-drag reverses snapping only for that gesture without changing your saved toggle or View checkboxes.
- **Zero self-snapping:** Point targets are cached and frozen at drag start with the moving selection (or moving artboard) excluded, so artwork never vibrates against its own previous shadow. Cache rebuilds cleanly on release.
- **Animated geometry in Motion:** In Motion, snapping evaluates the visible animated positions at the current playhead — not only the rest pose — so you can align keyframes against where artwork actually sits on screen.
- **HUD harmony:** Holding `Ctrl` or `Shift` updates the fixed-height Shortcut HUD without jumping the canvas (`Ctrl+/` hides the HUD without affecting snapping).

## Where

Snapping runs across the shared canvas in **Design**, **Layout**, and **Motion**, with individual family checkboxes (**Snap to grid**, **Snap to guides**, **Snap to objects**, **Snap to artboards**, **Equal spacing**) under the **View** menu and session settings stored locally with no dialogs or accounts.

## When

1. Draw three cards, confirm snapping is active with `Ctrl+Shift+;`, drag the third card until the equal-spacing readout matches the first gap, then align its center to the artboard center.
2. When you need one freehand nudge off a magnetic line, hold `Ctrl` during that single drag and release — snapping returns automatically on the next drag.
3. Open **View** and uncheck **Snap to grid** whenever grid lines compete with your custom guides; re-enable it when blocking out a fresh board.
4. Hide guides with `Ctrl+;` to verify hidden rails never pull your pointer, or lock guides so you can snap type onto a margin without accidentally moving the rail.
5. In **Motion**, scrub to a moved frame and drag a second object to snap directly against the live animated pose.

## Why

Good snapping stays invisible until you need it and gets out of the way in one keypress the instant it guesses wrong. Freezing targets without the dragged objects, prioritizing objects and guides over the grid, and keeping `Ctrl` strictly momentary lets you move fast without ever rewriting your preferences by accident.

Which snapping family do you toggle off most often when refining tight typography — the grid or object centers?
