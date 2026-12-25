---
id: T131
title: Adobe familiar tool keys
slug: omadesign-0-5-8-adobe-familiar-tool-keys
excerpt: The tool letters are V A P N R O Y S L T G I U B E K J, Shift+J, M C W H Z. F1 opens the full list. The HUD at the bottom follows the tool you are holding.
tags: [omadesign, 0.5.8, shortcuts]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-adobe-familiar-tool-keys/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-adobe-familiar-tool-keys/og.png
---

## Who

I built this keymap for anyone whose left hand already knows where the tools live from years in Illustrator, Photoshop, or Affinity. When I switch between vector drawing, UI layout, pixel cleanup, and RAW photo work on my Linux workstation, I do not want to relearn basic single-letter shortcuts or keep a PDF cheat sheet taped next to my monitor.

## What

Omadesign 0.5.8 maps one shared key table across all five personas (`Design`, `Layout`, `Pixel`, `Photo`, and `Motion`), backed by a live bottom Shortcut HUD and a full `F1` reference sheet.

Here are the plain single-letter tool keys from the manual and key table:

- `V` — Move. Click to select, drag to move, use the eight handles to scale, and drag the top handle to rotate. `Shift`-click adds or removes from the selection, and `Alt`-drag clones.
- `A` — Node. Edits points and Bézier handles. `Shift`-click adds a node to the selection, `Alt`-click toggles corner and smooth, `Alt`-drag breaks a handle, and `Delete` removes selected points.
- `P` — Pen. Click for a corner, click-drag for a smooth point. `Shift` constrains to 45 degrees. `Enter` or double-click finishes an open path; `Escape` drops the last point and then cancels; clicking the first point closes the path.
- `N` — Pencil, `R` — Rectangle, `O` — Ellipse, `Y` — Polygon, `S` — Star (in Design and Layout), and `L` — Line (`Shift` constrains; corner radius, sides, and inner radius live in Transform).
- `T` — Type. Click and type, press `Enter` for a new line, and hit `Escape` or click away to finish. Double-click existing type to edit it.
- `G` — Gradient. Drag across a selected shape; the active Fill or Stroke row in Appearance picks which paint you edit, and existing stops stay intact.
- `I` — Eyedropper, `U` — Trace (raster to vector on the active pixel layer), `B` — Brush, `E` — Eraser, `K` — Fill, `J` — Clone (`Alt`-click sets the source), `Shift+J` — Healing brush in Pixel (`Alt`-click clean texture, then paint), `M` — Smudge in Pixel, `C` — Crop, `W` — Wand, `H` — Hand, and `Z` — Zoom (click zooms in, `Alt`-click zooms out, or drag a box; holding `Space` also pans outside Motion).

A few adjacent keys sit in the same table:

- `F` — Frame in Layout, `Q` — Lasso, `Shift+O` — Artboard in Design and elliptical marquee in Pixel, `Shift+M` — rectangular marquee in Pixel, and `Shift+A` — auto-layout toggle on a Layout selection.
- `[` and `]` adjust brush size, while `Shift+[` and `Shift+]` adjust hardness. Those are plain keys; adding `Ctrl` hands them to layer stacking.

The Shortcut HUD sits along the bottom of the window. Its upper row tracks the active tool and its lower row shows letter keys. Holding `Ctrl`, `Shift`, `Alt`, or a combination updates the strip to show matching commands while keeping a fixed height so nothing jumps mid-drag. Hover **+ more** on narrow windows. Toggle it with `Ctrl+/` or **View → Shortcut HUD**, and open or close the full shortcut table with `F1`.

## Where

The same key table runs inside the single Omadesign binary across all five personas sharing the `.oma` document (with Photo's develop session keeping its own history beside the camera file).

Persona boundaries are strict:

- In **Design**, `V`, `A`, `P`, `R`, `T`, `S`, and the vector tools are active; add a pixel layer before pressing `B` if you want to paint.
- In **Layout**, `F`, `R`, `T`, `S`, and `Shift+A` work as expected.
- In **Pixel**, `J`, `Shift+J`, `M`, `W`, `Q`, `Shift+M`, and `Shift+O` (elliptical marquee) handle raster work.
- In **Photo**, only four tool letters are active: Hand (`H`), Zoom (`Z`), Crop (`C`), and Eyedropper (`I`). Pressing `P` over a RAW file does nothing.

Context boundaries hold too: while editing text, letters go into the text; while focused in an inspector field, non-global shortcuts are swallowed while save, open, and the HUD toggle still work.

## When

I rely on these letters from the very first minute of a blank document—press `R` to drag a rectangle, `P` for a quick path, `T` for type, `V` to move, `A` to tweak a node—and keep leaning on them as I switch personas mid-job. When I forget a modifier gesture before dragging, I hold `Shift` and glance at the HUD strip, or hit `F1` when I want the whole table in front of me.

## Why

Illustrator, Photoshop, and Affinity do not agree on every shortcut, but they overlap on enough muscle memory (`R` and `O` from Illustrator, `J` and `Shift+J` from Photoshop, `V`/`A`/`P`/`T`/`B`/`I`/`Z`/`H` across the board) that inventing cute letters just taxes the operator. At the same time, a persona cannot silently fall through to the wrong tool when a letter does not apply—Star belongs in Design and Layout, Smudge and Healing belong in Pixel, and Photo stays limited to four tool letters. Keeping the HUD strictly informational and non-focusable means reading a hint never steals your next keystroke.

Which single-letter tool key from your old editor breaks your flow fastest when a new app moves it?
