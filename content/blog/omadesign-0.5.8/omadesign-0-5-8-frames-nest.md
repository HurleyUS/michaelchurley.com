---
id: T054
title: Frames nest
slug: omadesign-0-5-8-frames-nest
excerpt: Press F and drag a frame. Draw another inside it and it nests. Wrap a selection, or drop an image fill, in the same .oma as the drawing.
tags: [omadesign, 0.5.8, layout]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-frames-nest/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-frames-nest/og.png
---

Screens are boxes inside boxes, and your icon shouldn't have to leave its `.oma` file just to sit inside a mobile header mockup. In Omadesign 0.5.8, Layout frames nest directly inside the same layer tree as your vector illustrations and pixel layers.

## Who

I built nested frames for product designers, indie builders, and developers who design marks and UI screens together and want real parent-child layout hierarchy without maintaining a separate mockup file or linking brittle external image paths.

## What

Layout runs in the same binary and saves into the same `.oma` file (format 5 or newer—the format version that added frames, auto-layout, constraints, and optional cloud metadata, which older builds cannot open):

- **Geometric nesting**: Press `F` and drag a frame; press `F` again and drag inside it and the inner frame nests automatically as a child, stored via parent ID in the `.oma`.
- **Wrap and reparent**: Use `Object → Wrap selection in frame` to parent an existing selection while keeping layer order (enabled whenever the selection can be wrapped; `Shift`-click layer rows to multi-select first), or drag rows directly onto the center of a group or Layout frame in Layers. `Ctrl+Z` undoes a wrap in one step.
- **Clip content**: Nesting establishes the parent link; **Clip content** is a separate checkbox on the frame, off by default so you can see stray children while arranging and switch clipping on when you want bounds masking.
- **Opacity and blend**: A frame's opacity and blend apply to its entire subtree; an object's own opacity applies once to its combined fill, image, and stroke, all surviving save.
- **Blank starters vs. Fieldwork**: With nothing selected, the inspector prompts `"Start with a frame"` (`F` to draw, `T` for text, `Shift+A` to arrange) with quick blank frame buttons for **Phone** (`390 × 844`), **Tablet** (`768 × 1024`), and **Desktop** (`1440 × 900`). **Open Fieldwork starter** opens a separate unsaved `1280 × 900` (`96 DPI`) responsive prototype template.
- **Embedded image fills**: Under **Image fill** in the inspector, `Choose image…` (or `Replace image…` once filled) accepts PNG, JPEG, WebP, GIF, and TIFF, decodes in the background (`"Loading image…"` spinner, safely cancelling with a status message if the document changes mid-decode), clears the dashed placeholder flag, embeds the bytes directly in `.oma` (`"Image placed · embedded in this document"`), and exposes **Fill**, **Fit**, **Stretch**, and **Focus** crop controls.
- **Dragging placed images onto frames**: Dropping a placed image layer onto a Layout frame converts it into an image fill while preserving position, rotation, opacity, blend mode, and effects. Honest caveat: any editable layer mask on that placed image is baked into the image alpha because the fill stores pixels—press `Ctrl+Z` to restore the original image layer and editable mask together in one step if you still need to paint the mask.

## Where

Switch to the **Layout** persona (`F` Frame, `R` Rectangle, `T` Type) inside any existing `.oma`, or start from the welcome screen via **+ Layout** (starters) or the Layout file icon (blank size). You can keep your illustration and screen mockup in one tab or split them across tabs with `Ctrl+N`—frames never force a file split. Exporting a single screen later writes a separate PNG, SVG, or HTML snapshot of that frame and its descendants while leaving the `.oma` tree intact.

## When

Assemble a nested screen in a few quick moves:

```text
F          drag a frame
F again    drag inside to nest
Object → Wrap selection in frame
```

1. Press `F` to drag outer phone bounds, press `F` again to nest a header inside, press `T` to add a title (`Esc` or click away to finish), and use `R` only when you want a plain non-parenting rectangle.
2. Drag your existing logo's layer row onto the center of the screen frame—or select shapes and run `Object → Wrap selection in frame`.
3. Select a placeholder frame, open **Image fill → Choose image…**, pick a photo, and toggle **Fill**, **Fit**, or **Stretch** plus **Focus** to dial the crop.
4. Keep **Clip content** off while positioning children, toggle it on once edges are dialed in, resize outer handles to verify child pins, and hit `Ctrl+S` to save the entire embedded tree in `.oma`.

## Why

Maintaining parallel files for artwork and mockups breeds stale assets and broken external image links. Making frames native nodes in the `.oma` tree—with embedded image fills, non-destructive undo across wraps and mask-baked drops, and explicit clipping—keeps icons, photos, and responsive screens living together cleanly on disk.

Do you prefer keeping marketing illustrations and UI screens inside one master file, or splitting them into separate documents per deliverable?
