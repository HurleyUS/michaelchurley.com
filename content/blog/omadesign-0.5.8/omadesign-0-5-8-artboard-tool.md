---
id: T028
title: Artboard tool
slug: omadesign-0-5-8-artboard-tool
excerpt: Artboard is Shift+O. Draw a board, drag to move it, scale from the handles, rotate from the top handle. Alt-drag clones. Rename it in Transform.
tags: [omadesign, 0.5.8, artboards]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-artboard-tool/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-artboard-tool/og.png
---

## Who

I use the Artboard tool whenever a project needs multiple exportable pages side by side—a print poster next to a square crop and a vertical story crop—without turning every sheet of paper into a UI layout container. If your left hand already hits `Shift+O` from Illustrator and `Alt`-drags to clone a page, this works the way you expect.

## What

`Shift+O` activates the Artboard tool in the Design persona. Here is the complete gesture and command set:

```
Shift+O                              Artboard
Drag                                 Draw
Drag inside the board                Move
Handles                              Scale
Top handle                           Rotate
Alt-drag                             Clone
Shift                                Constrain the move to H / V / 45°
Object → Wrap selection in artboard  Board around the selection
Transform name                       Rename
Ctrl+Z                               Board and contents together
```

A few important operational details:

- **One-step undo:** Moving an artboard brings its artwork along, and `Ctrl+Z` restores both the board and its contents together as a single gesture. Multi-object duplicates follow the same single-step undo rule.
- **Position-aware paste:** Objects copied inside Omadesign paste at their original positions, including across artboards, and the status bar confirms it—no surprise coordinate offset when copying between neighboring sheets.
- **Snapping and camera:** Artboard edges and centers act as snap targets alongside object edges and centers, guides, the grid, and equal spacing, with live alignment lines and gap labels. `Ctrl+Shift+;` toggles snapping, and holding `Ctrl` during a drag reverses it for that drag. To fit the view back to a board, use the Zoom tool (`Z`) and `Ctrl`-click to fit the artboard, or press `Ctrl+0` for Fit.
- **Watch the `Shift` key:** `O` alone is the Ellipse tool. If `Shift` misses on your first drag and you draw a filled oval, undo and hit `Shift+O` again.

## Where

Artboards live in the **Design** persona inside your `.oma` document, and you rename them directly by clicking the name field in the **Transform** inspector rather than hunting a separate artboard panel. Design and Layout share the same `.oma` file, but the tools stay separate: artboards (`Shift+O`) are Design pages, while frames (`F`) belong to **Layout** for nesting, stacking children, constraints, and **File → Export frame** (PNG, SVG, or HTML). **Motion** can animate artwork sitting on an artboard with tracks for position, rotation, scale, opacity, and reveals (`Space` plays the clip in Motion), while the artboard stays the rest pose for still PNG, JPEG, or SVG export.

## When

Draw an artboard with `Shift+O` right at the start of a poster or campaign set, and rename it in Transform immediately ("Poster" beats "Artboard 1" a month later). If you drew artwork first and want the page to fit around it, select the art with `V` and run **Object → Wrap selection in artboard**. When you need another crop size, `Alt`-drag the board (add `Shift` to keep it on the same horizontal line). Only grab the top rotate handle when the sheet itself should rotate—use `V` on individual paths to tilt a headline.

## Why

Blurring print pages and UI flex frames into one hybrid box makes posters sprout unwanted padding and turns screen mocks into bare pages by accident. Keeping `Shift+O` strictly for pages, `F` strictly for Layout frames, and keeping Motion tracks layered on top without rewriting the rest pose keeps the `.oma` file readable and trustworthy on every undo.

Do you start most multi-format campaigns by drawing your artboards upfront, or do you sketch freely and wrap the final artwork into boards afterward?
