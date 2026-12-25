---
id: T055
title: Auto-layout stack
slug: omadesign-0-5-8-auto-layout-stack
excerpt: Select a frame and turn on Stack children. The inspector checkbox reads Arrange children automatically. Direction, gap, padding, and layer order do the packing.
tags: [omadesign, 0.5.8, layout]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-auto-layout-stack/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-auto-layout-stack/og.png
---

## Who

I built my UI layout workflow around auto-layout stacks because manually nudging cards every time a headline wraps is wasted effort. If you come from Figma and expect a parent frame to pack children by gap, padding, and layer order—while letting a fixed sidebar sit next to a stretching content pane—this is the exact control surface in Omadesign 0.5.8.

## What

In the Layout persona, select a frame and enable **Stack children** (the inspector checkbox under **Layout** is labeled **Arrange children automatically**—same switch), or press:

```
Shift+A
```

If a frame is selected, `Shift+A` turns stacking on. If loose objects are selected with no parent frame, `Shift+A` wraps them in a frame and enables stacking in one action, printing `"Auto layout · resize the frame to see it respond."` on the status line. The **Auto layout** inspector button (hover text: `"Shift+A · wrap and arrange selected objects"`) runs the same command, and the empty Layout inspector hint line lists `Shift+A` beside `F` and `T`.

Once enabled, the stack controls expose:

- **Flow modes:** **Stack** (choose **Horizontal** or **Vertical**), **Wrap** (breaks children onto new lines and adds a **Rows** cross-gap), and **Grid** (sets **Columns** from `1` to `24`, hides Horizontal/Vertical, keeps **Gap** as column gap, and adds **Rows**).
- **Spacing:** **Gap** runs from `0` to `1000`. **Padding** takes four independent values (top, right, bottom, left), each from `0` to `1000`. Plain numbers work directly; Layout color variables can feed values later if needed.
- **Align and Distribute:** **Align** supports `Start`, `Center`, `End`, and `Stretch` (use `Stretch` or set a child's sizing to `Fill` to span the cross axis). **Distribute** supports `Start`, `Center`, `End`, `Space between`, `Space around`, and `Space evenly`.
- **Child order and escape hatches:** Children pack strictly in **Layers** studio order—drag rows in Layers, use **Earlier** / **Later** on a child, or select a layer row and press `Ctrl+[` / `Ctrl+]` (add `Shift` for back or front of the group; one undo per reorder). **Detach from frame** pulls a child out. Checking **Absolute position** under **Position in frame** removes a single child from flow math so it follows pin rules (`Min`, `Max`, `Stretch`, `Center`, `Scale`) on Horizontal and Vertical pins during parent resize. Hidden children also stay out of flow measurement without leaving ghost gaps.
- **Independent switches:** **Clip content** and **Lock aspect ratio** stay independent of stacking.

## Where

Every stack setting lives directly on the frame inside the `.oma` document—no separate design-system side file that drifts out of sync with your artwork. `Shift+A` is scoped strictly to the **Layout** persona, and saving and reopening the `.oma` preserves the checkbox, gap, padding, and layer order verbatim.

## When

Draw an outer frame with `F`, drop nested frames or text inside (or select loose items), hit `Shift+A`, set **Vertical**, **Gap** to `16`, and **Padding** to `24`, then drag the bottom handle to confirm everything repacks cleanly (`Ctrl+Z` undoes any single layout change). Reorder a row in Layers when reading order shifts, check **Absolute position** with `Horizontal: Max` and `Vertical: Min` when a corner close mark needs to ignore the column, and switch flow to **Wrap** or **Grid** when a row needs to break into lines or a card grid.

## Why

Inventing a second, panel-only packing order separate from the layer tree guarantees the Layers studio and the canvas eventually disagree. Tying stack order straight to layer order—and letting hidden or absolute-positioned children step cleanly out of the gap math—keeps layout behavior deterministic inside one `.oma` file.

When you wire up a responsive card stack, do you prefer wrapping loose elements with `Shift+A` after roughing them out, or drawing nested frames upfront?
