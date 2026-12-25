---
id: T103
title: Place command
slug: omadesign-0-5-8-place-command
excerpt: File → Place… is Ctrl+Shift+P. The artwork loads in the background, then you click or drag to place it. Nested layers and masks come along. Undo removes the placement in one step. Enter places at center. Esc cancels.
tags: [omadesign, 0.5.8, place]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-place-command/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-place-command/og.png
---

## Who

When a poster tab is already sized and halfway laid out, I do not want to open a second tab just to copy-paste a diagram SVG or a layered product PSD—and I definitely do not want a 37 MB PSD freezing my canvas or arriving flattened into one dead bitmap. I built `File → Place…` for designers who want external artwork to land inside the active document with its real layers and masks intact, reversible in a single `Ctrl+Z`.

## What

`File → Place…` (`Ctrl+Shift+P`, also available from right-clicking the canvas) runs through the exact same native readers as `File → Open`—never a weaker flattening importer—and keeps heavy decoding off the frame loop:

- **Supported inputs:** Layered PSD and PSB, PDF pages, PDF-compatible AI, OpenRaster (`.ora`), SVG and SVGZ, GIMP `.xcf`, standard raster images, and Affinity files when the optional bridge is installed. Conversion notes still record partial features under **View → Document conversion notes**, and the source file on disk is never modified.
- **Non-blocking load and explicit commit:** Native file dialogs pick your file; the reader decodes in the background while your canvas stays live. Nothing touches your layer stack until you commit: **click** to land it, **drag** a rectangle to scale the entire hierarchy into that box, press **`Enter`** to drop it centered on the document, or press **`Esc`** to discard the loaded preview cleanly with zero leftover layers.
- **Full hierarchy preserved, PNG-packed on save:** Nested groups, layer names, relative mask placement, and Pass-through vs isolated group blending survive intact. Saving the `.oma` with `Ctrl+S` packs placed rasters as PNG right inside the project—zero fragile linked-file paths to break tomorrow.
- **One-step undo:** Pressing `Ctrl+Z` removes the entire placed tree (nested layers and masks included) in one step; `Ctrl+Shift+Z` redoes it.
- **Clear command boundaries:** Use `Ctrl+O` (`File → Open`) for a new tab at original dimensions, `Ctrl+Shift+P` (`File → Place…`) to embed an external file into your active `.oma`, `Alt-drag` with `V` to clone existing objects, brand tiles to drag from the brand panel, and Photo's **Place in Design** when developing a full-resolution camera photograph straight from the Photo persona.

## Where

Trigger Place inside any open Design tab via `Ctrl+Shift+P`, `File → Place…`, or right-clicking the canvas:

1. Press `Ctrl+Shift+P` and choose the file from the native dialog while the canvas stays responsive.
2. Drag a bounding box on the artboard (scaling nested layers and masks cleanly into place), click to land, or press `Enter` to center it (then adjust with `V`).
3. Hit `Esc` before committing if you picked the wrong file, or `Ctrl+Z` after committing to pull the whole placement back in one step.

## When

Reach for `Ctrl+Shift+P` whenever an external SVG diagram, layered PSD product shot, PDF page, or `.xcf` stack needs to enter an existing layout without leaving your tab. Check **View → Document conversion notes** right after placing foreign layered formats so you know immediately if any text or effects landed as pixels, then hit `Ctrl+S` to pack everything into your `.oma`.

## Why

A Place command that blocks the UI on large PSDs, strips groups and masks into a flat raster, or forces you to delete twelve child layers one by one after an accidental click slows down real composition. Decoding in the background, preserving full layer trees, honoring `Esc` before commit, and binding the whole placement to one `Ctrl+Z` makes compositing external assets fast and fearless.

When compositing logos or product shots into a layout, do you prefer self-contained embedded layers inside the project file or live external file links?
