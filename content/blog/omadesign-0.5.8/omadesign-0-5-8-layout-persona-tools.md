---
id: T013
title: Layout persona tools
slug: omadesign-0-5-8-layout-persona-tools
excerpt: "Layout builds screens in the same .oma as the drawing. Frame is F, rectangle is R, type is T. Export the selected frame as PNG, SVG, or HTML."
tags: [omadesign, 0.5.8, layout]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-layout-persona-tools/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-layout-persona-tools/og.png
---

UI mockups shouldn't force a second app, a cloud URL, or a PDF round-trip just to place the logo you already drew onto a phone header. In Omadesign 0.5.8, the **Layout** persona builds screens, landings, and dashboards right inside the same `.oma` file using `F`, `R`, and `T`.

## Who

I built Layout's toolset for product designers, indie builders, and Linux developers who design marks and responsive UI screens in the same project and want nested frames, auto-layout stacks, constraints, canvas comments, and single-frame exports without spinning up a browser design suite.

## What

Layout shares the same native binary, layer tree, and one-step undo as Design while putting structural screen tools first on the keyboard:

- **Frame (`F`)**: Drag a frame; draw another inside it and it nests automatically. Use `Object → Wrap selection in frame` to frame existing artwork, and configure image placeholders directly in the inspector.
- **Rectangle (`R`) and Type (`T`)**: Match Design's exact keys and behavior—`Shift` constrains squares, `T` replaces the `"Type"` placeholder on your first keystroke (`Enter` for newline, `Esc` or click away to finish, double-click to re-edit), backed by the shared Character studio (font, size, tracking, leading, OpenType).
- **Auto-layout (`Stack children`)**: Turn on **Stack children** in the inspector to pack children vertically or horizontally with gap, padding, and stretch. Visual stack order follows layer order directly—reorder rows with `Ctrl+[` / `Ctrl+]` (and `Shift` variants for back/front of group, moving groups with their children) and the stack reflows immediately.
- **Constraints**: Pin any child of a frame to `min`, `max`, `both edges` (Stretch), `center`, or `scale` so resizing the parent runs your layout rules automatically.
- **Canvas comments**: Write a note, pin it straight onto the canvas, and resolve it when done—with open comment counts displayed on the frame in the inspector and zero cloud account required.
- **Frame export**: **File → Export frame PNG / SVG / HTML** writes a standalone snapshot of the selected frame for decks or developers while keeping `.oma` as the editable source of truth (HTML export is a snapshot, never the master file).
- **Artboard-less launch & starters**: Photo and Layout can open from the welcome screen without forcing an artboard, and saved artboard-less Layout documents preserve that state on reopen. **+ Layout** (and **File → Template library → Layout starters**) open five unsaved frame starters—Fieldwork responsive prototype, mobile screen, landing hero, dashboard, and card stack—while the Layout file icon opens a blank size chooser.
- **Optional cloud & Motion**: Pressing `F` never triggers cloud sync. **File → Sign in** (browser approval), pushing versioned designs/flat review snapshots, pulling shared cloud projects, loading review annotations, publishing, and competition entry remain explicit opt-in owner actions. Any Layout frame can also be animated later in **Motion** (`Space` plays over your layout rest pose).

## Where

Switch to the **Layout** persona in the title bar on any open `.oma`, or click **+ Layout** from the welcome screen after running:

```sh
omadesign
```

Because Design and Layout share one `.oma` layer stack, a mark drawn with `P` in Design already sits beside your frames (and copying across tabs opened via `Ctrl+O` pastes objects at their original coordinates).

## When

Spin up and export a screen frame cleanly:

1. Click **+ Layout** and double-click a starter (Fieldwork, mobile screen, landing hero, dashboard, or card stack) or pick a blank size.
2. Press `F` to drag an outer screen frame and `F` again to nest inner frames; enable **Stack children** and set gap and padding in the inspector.
3. Press `R` (`Shift` for square) to draw a button shape, press `T` to add its label, and set constraints (`min`, `max`, `both edges`, `center`, or `scale`) so it behaves on resize.
4. Pin a canvas comment on the frame if a review note belongs on the layout, resolve it when closed, and hit `Ctrl+S` to save the `.oma`.
5. Run **File → Export frame PNG / SVG / HTML** whenever someone needs a standalone snapshot without opening Omadesign.

## Why

Keeping `R` and `T` identical across Design and Layout while leading with `F` means zero context-switch penalty when jumping from brand work to screen mockups. Driving **Stack children** straight from layer order, keeping comments local by default, and treating PNG/SVG/HTML frame exports as honest snapshots keeps `.oma` clean and self-contained.

When you prototype screens beside brand artwork, which Layout frame export do you reach for first—PNG for slides, SVG for vector handoff, or an HTML snapshot?
