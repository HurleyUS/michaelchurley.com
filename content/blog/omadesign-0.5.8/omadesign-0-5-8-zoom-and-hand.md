---
id: T036
title: Zoom and hand
slug: omadesign-0-5-8-zoom-and-hand
excerpt: Zoom is Z. Drag a box, click to zoom in, Alt-click to zoom out. Ctrl-click fits the artboard. Hand is H, and Space pans. Scroll zooms the canvas, not the panels.
tags: [omadesign, 0.5.8, canvas]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-zoom-and-hand/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-zoom-and-hand/og.png
---

## Who

I built canvas zoom and pan for illustrators, UI builders, and photographers who get lost at 1600% magnification fifty times a day and refuse to fight a scroll wheel that accidentally rescales the entire app window and panels. Your tool strip, layers list, and inspector are the desk; the canvas is the paper — only the paper should ever zoom.

## What

```
Z                  Zoom
Drag a box         Zoom to that area
Click              Zoom in one step
Alt-click          Zoom out one step
Ctrl-click         Fit the artboard
Ctrl+Shift-click   Fit the selection, or every object
Ctrl++  Ctrl+-     Zoom the canvas
Ctrl+0             Fit
Ctrl+1             100%
H  or  Space       Pan
```

Exact canvas navigation rules across personas:

- **Zoom strictly targets the canvas (never egui chrome):** `Ctrl++` (also accepts `=`), `Ctrl+-`, `Ctrl+scroll`, `Alt+scroll`, trackpad pinch (even when not on `Z`), and two-finger scroll while `Z` is active all magnify the paper while panels, toolbars, and inspectors stay locked at your UI scale.
- **Two distinct fit clicks on `Z`:** `Ctrl-click` fits the artboard; `Ctrl+Shift-click` fits the active selection — or fits **every object** when nothing is selected (ideal for spotting a stray path left way out on the pasteboard). `Ctrl+0` (Fit) and `Ctrl+1` (100% actual size for honest type inspection) stay reachable from any active tool without switching to `Z`.
- **Borrowable Hand vs. persistent Hand:** Hold `Space` while on Pen, Rectangle, or Move to slide the paper and automatically return to your active tool on release; press `H` when you want Hand to stay selected.
- **Persona-aware targets:** In **Design**, `Ctrl+0` fits the artboard and `Space` pans; in **Photo**, `Ctrl+0` fits the photo, `Ctrl+1` is 100%, `Space`/Hand/middle-drag/two-finger scroll pan, and pinch/`Ctrl+scroll`/`Alt+scroll` zoom; in **Motion**, `Space` plays the timeline (with `Home`/`End` jumping), so `H` stays your always-reliable pan key.
- **Zero interference with drawing state:** Snapping, guides (`Ctrl+;`), Node points, and Undo history stay untouched by zooming or panning.

## Where

All zoom and pan gestures operate on the central canvas inside the single Omadesign window across **Design**, **Photo**, and **Motion** without altering your `.oma` document or chrome scale.

## When

1. Press `Z`, drag a tight box around a tangled anchor knot or wordmark, click to step closer, `Alt-click` to back out, or `Ctrl-click` to snap the full artboard back into frame.
2. Select one icon and `Ctrl+Shift-click` with `Z` to fill the viewport with it — or deselect everything and `Ctrl+Shift-click` to expose any stray object hiding off-board.
3. Hit `Ctrl+1` before approving body text size, and `Ctrl+0` whenever you need a quick fit without leaving your current drawing tool.
4. Hold `Space` mid-Pen path to slide to the next point and release to keep clicking anchors; switch to `H` if you are in **Motion** where `Space` controls playback.

## Why

A scroll or pinch gesture that resizes the UI controls you need to zoom back out is a classic desktop trap, and forcing a tool switch just to check 100% type size slows down real work. Keeping magnification aimed strictly at the canvas and keeping `H` as the universal pan guarantees smooth navigation in every persona.

Do you rely more on `Z` box-zooming or trackpad pinch + `Ctrl+0` when jumping between detail work and full-poster checks?
