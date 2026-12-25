---
id: T023
title: Free transform
slug: omadesign-0-5-8-free-transform
excerpt: "Ctrl+T puts the selection into Move with scale and rotation handles ready. Live text stays live. Shape parameters stay editable. The command is also under Object."
tags: [omadesign, 0.5.8, vectors]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-free-transform/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-free-transform/og.png
---

Your hand hits `Ctrl+T` automatically whenever you want to scale or rotate a selection. In Omadesign 0.5.8, `Ctrl+T` gives you those handles immediately in Move without silently expanding live text into outlines or stripping corner-radius parameters off a rectangle.

## Who

I built `Ctrl+T` this way for designers moving from Photoshop, Illustrator, and Affinity who want instant free-transform muscle memory without worrying that scaling a headline or rounded card is secretly baking geometry behind the scenes.

## What

`Ctrl+T` (with `Shift` up—bare `T` selects the Type tool, and adding `Shift` does not invoke a second transform) activates **Free transform**, which puts your current selection straight into **Move** (`V`) with full transform handles ready, regardless of whether you were holding Pen or Type:

- **Eight scale handles** around the bounding box and **one rotation handle** above the box.
- **Move behaviors stay live**: `Shift` constrains dragging (shown in the HUD while held), `Alt`-drag clones, and corner dots still adjust rectangle radii directly.
- **Zero silent expand**: Live text remains live editable text (double-click to edit the string; Character studio keeps font, size, tracking, leading, and OpenType features). Rectangles keep editable corner radii and Transform fields; polygons keep side counts.
- **One-step undo**: Every handle drag uses Move's normal `Ctrl+Z` undo—no extra Enter-to-commit or Esc-to-cancel modal dance required.
- **Placed photographs**: Pressing `Ctrl+T` on a placed photo scales and rotates that 8-bit pixel layer cleanly without touching the camera RAW or `.omaphoto` sidecar on disk.
- **Honest boundary with Reshape**: Free transform does **not** launch distort cages, skew, perspective, or the nine-handle warp mesh. Those live under `Object → Reshape` (where `Enter` finishes, `Esc` cancels the active drag, and moving the first handle explicitly converts live text or parameterized shapes to paths because a warp is no longer a rectangle—with `Ctrl+Z` restoring the live form). Likewise, `Object → Convert to path` or node editing with `A` handles intentional path conversion.

## Where

You can trigger Free transform from two places, and inspect it from two more:

- Keyboard: `Ctrl+T` (documented in `F1`, and displayed on the HUD as a `Ctrl` command while `Ctrl` is held without triggering it).
- Menu:

```text
Object → Free transform
```

## When

Use `Ctrl+T` anytime you are mid-draw in Pen, Type, or Node and need immediate scale or rotation:

1. Select a rectangle and a text object with `V` (`Shift`-click or `Shift`-drag to multi-select) and press `Ctrl+T`.
2. Drag a corner handle to scale both, then drag the top handle to rotate them together. Press `Ctrl+Z` once to undo rotation and again to undo scale.
3. Click the text alone, press `Ctrl+T`, scale it wide, then double-click to edit the wording—confirming the font stayed live.
4. Click the rectangle alone, drag a corner dot or edit the radius numerically in Transform, and switch back to `P` for Pen whenever you are ready—your transformed geometry stays put.
5. When you actually want distort, skew, perspective, or a warp mesh, `Alt`-drag a clone and open `Object → Reshape → Distort` (`Ctrl+Z` restores the live shape if you change your mind). Save with `Ctrl+S` and reopen with live text, corner radii, and rotation intact.

## Why

The rule across Omadesign is simple: do the least destructive thing that makes the handle honest. Scaling and rotating do not require converting shapes or headlines into paths, so `Ctrl+T` refuses to do it—keeping your `.oma` editable tomorrow while still honoring the single shortcut already wired into your left hand.

How often do you reach for uniform scale and rotation versus full perspective or warp cages during layout work?
