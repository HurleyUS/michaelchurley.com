---
id: T104
title: Drop to open or place
slug: omadesign-0-5-8-drop-to-open-or-place
excerpt: Drop a layered document on the canvas or the welcome screen to open it. Ordinary images place. A .oma opens. Lottie imports. The status bar confirms copy, cut, and paste. Copy style is Ctrl+Alt+C. Paste style is Ctrl+Alt+V.
tags: [omadesign, 0.5.8, place]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-drop-to-open-or-place/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-drop-to-open-or-place/og.png
---

## Who

I keep a file manager open beside Omadesign all day, and I never want a nagging "open or place?" modal every time I drag an asset across the window—or a silent clipboard that makes me guess whether my copy actually landed.

## What

Omadesign 0.5.8 routes every file drop deterministically by file type across both the canvas and the Welcome screen, and confirms every clipboard action right in the status bar:

- **Drop rules (no popup dialog):**
  - **Layered documents open** in a new tab at original dimensions (source untouched on disk; save as `.oma`): `PSD`, `PSB`, `PDF`, PDF-compatible `AI`, `OpenRaster`, `SVG`, GIMP `.xcf`, and supported `Affinity` files. If you actually want a layered file placed *inside* your current document, use **File → Place…** (`Ctrl+Shift+P`).
  - **`.oma` opens** as its own document tab rather than mystery-embedding inside the active tab.
  - **Ordinary single images place** (`PNG`, `JPEG`, and similar rasters) straight into your current document, with single-step `Ctrl+Z` undo.
  - **Lottie imports** via the Motion import path (same as **File → Lottie**; preview with `Space` in Motion).
- **Internal vs. external clipboard (`Ctrl+C`, `Ctrl+X`, `Ctrl+V`):**
  - **Internal copy/paste:** Objects copied inside Omadesign paste at their **original positions**, including across artboards (`Ctrl+Z` undoes the paste in one step), with the status bar confirming copy, cut, and paste. (`Alt`-drag clones in-document without touching the clipboard.)
  - **External paste (`Ctrl+V`):** Screenshots and browser images become pixel layers, plain text becomes an editable text layer, and SVG source or SVG files become vector artwork—all landing at the **center of the visible canvas** (accounting for pan and zoom). `Command+V` works through Omarchy's universal paste binding, and `Shift+Insert` from the `Alt+V` clipboard-history picker uses the same path. While editing inside a text object, paste inserts directly into that text instead of spawning a new layer.
- **Style chords vs. Photo develop chords:**
  - `Ctrl+Alt+C` (**Copy style**) and `Ctrl+Alt+V` (**Paste style**) transfer fills, strokes, and styling onto selected shapes without moving their geometry.
  - Keep `Alt` vs. `Shift` straight: on the canvas, `Ctrl+Alt+C` / `Ctrl+Alt+V` copies/pastes style; in **Photo**, `Ctrl+Shift+C` / `Ctrl+Shift+V` copies/pastes develop adjustments.

## Where

Drops work identically on both the open **canvas** and the **Welcome** screen. Clipboard confirmations appear in the window's **status bar**, and external pastes respect your current viewport center across zoom and pan.

## When

Drag a PSD or `.oma` onto Welcome or the canvas when you want it in its own tab; drag a PNG onto an open poster when you want it placed (`V` to position, `Ctrl+Z` to undo); drag a Lottie JSON when bringing motion into the timeline. Copy a styled rectangle with `Ctrl+Alt+C` and apply its fill/stroke onto another path with `Ctrl+Alt+V`, or copy objects across artboards with `Ctrl+C` / `Ctrl+V` while watching the status bar confirm exact-position placement.

## Why

Once you know the simple four-way rule—layered docs open, `.oma` opens, plain images place, Lottie imports—drag-and-drop becomes instant without prompt fatigue. Pairing that with visible status-bar clipboard confirmations and separate `Alt` chords for style keeps geometry, styles, and external screenshots from colliding.

Do you rely more on dragging files straight from your file manager onto the canvas, or pasting screenshots and SVGs straight off your clipboard?
