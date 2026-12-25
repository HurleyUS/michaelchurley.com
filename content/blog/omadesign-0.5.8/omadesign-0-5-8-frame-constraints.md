---
id: T056
title: Frame constraints
slug: omadesign-0-5-8-frame-constraints
excerpt: A child of a frame pins with Min, Max, Stretch, Center, or Scale. The pins are stored on the object in the .oma and run when you resize the parent.
tags: [omadesign, 0.5.8, layout]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-frame-constraints/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-frame-constraints/og.png
---

Resizing a phone screen from 390px to 430px should not force you to nudge every header, close button, and hero image by hand. In Omadesign 0.5.8, frame constraints store directly on each child inside your `.oma` file and execute live the moment you drag the parent frame's handles.

## Who

I built frame constraints for UI designers, front-end builders, and Layout persona users who mock up responsive screens across Phone, Tablet, and Desktop widths and want pinning rules persisted inside the working document—not trapped in a disposable prototype player.

## What

Every direct child of a Layout frame gets independent **Horizontal** and **Vertical** pins stored on the object in `.oma` format 5 (the version that introduced frames, auto-layout, and constraints; older builds reading formats 1–4 cannot open files using these pins). The solver compares the child's pre-resize box against the parent's before/after box using five rules:

- **Min**: Keeps child size and distance to the parent's minimum edge (left on X, top on Y).
- **Max**: Keeps child size and distance to the parent's maximum edge (right on X, bottom on Y).
- **Stretch** (both edges): Keeps both insets so the child grows and shrinks with the parent, clamped so size never collapses below 1 pixel.
- **Center**: Keeps child size and maintains its center offset relative to the parent's center.
- **Scale**: Keeps both position and size as ratios of the parent's span (halfway across at one-quarter width stays halfway across at one-quarter of the new width).

Pins coexist cleanly with auto-layout stacks and sizing rules:

- **Stack vs. Absolute position**: When a parent frame has **Arrange children automatically** enabled, gap, padding, direction, and layer order own all in-flow children—pins do not fight the stack. Check **Absolute position** on a child (such as a corner close mark or badge) to pull it out of flow so its pins run. When auto-arrange is off, pins run directly without needing **Absolute position**.
- **Pin Stretch vs. Stack Stretch**: `Fixed`, `Hug`, and `Fill` (or stack `Align: Stretch`) size in-flow children across the stack line; `Position in frame → Stretch` keeps both parent insets for non-stacked or absolute children.
- **Clamping and Hug**: Child `min` and `max` sizes still clamp the output, and `Hug` ignores absolute and hidden children so a corner badge never inflates a card's measured bounds.
- **Responsive jumps**: Responsive frame jumps directly to Phone (`390`), Tablet (`768`), and Desktop (`1440`) widths while preserving height, with `+ Phone` and `+ Tablet` adding breakpoints at `600` and `1024`. **Present** opens an interactive responsive preview, while dragging handles runs the exact same pin math live on canvas.

## Where

Select any child inside a parent frame and open the **Position in frame** section in the right-hand inspector:

```text
Position in frame
Horizontal   Min · Max · Stretch · Center · Scale
Vertical     Min · Max · Stretch · Center · Scale
```

**Position in frame** appears only when the selected object actually has a frame parent—draw it inside a frame or wrap it first. **Absolute position** sits directly above the Horizontal and Vertical menus.

## When

Set pins once while assembling a screen frame:

1. Place a title 24px from left and 16px from top (`Horizontal: Min`, `Vertical: Min`), a close mark 16px from right and top (`Horizontal: Max`, `Vertical: Min`), and a full-bleed image 16px from both sides (`Horizontal: Stretch`, `Vertical: Min` to hold height, or `Vertical: Stretch` to grow on both axes).
2. Pin a centered logo with `Horizontal: Center` and `Vertical: Center`, or a proportional third-width bar with `Horizontal: Scale` and `Vertical: Min`.
3. If the parent frame is stacking, check **Absolute position** on any corner or overlay child that needs pins while siblings stay in flow.
4. Drag the parent's handle or hit Phone/Tablet/Desktop width jumps to verify insets live. Press `Ctrl+Z` to undo a resize in one step—parent and children revert together while your pin rules remain intact. Save to `.oma` and reopen tomorrow with every rule preserved.

## Why

A constraint solver should be transparent, deterministic, and saved inside the real design file. Separating in-flow stack layout from out-of-flow pinned children via a single **Absolute position** toggle removes the ambiguity that trips up responsive layouts, while storing pins in `.oma` guarantees your rules never vanish between edits.

When you build responsive frames, do you reach for auto-layout stacks first and pin only edge overlays, or do you still prefer manual frames with edge constraints?
