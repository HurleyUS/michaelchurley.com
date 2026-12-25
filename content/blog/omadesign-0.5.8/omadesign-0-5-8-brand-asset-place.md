---
id: T095
title: Brand asset place
slug: omadesign-0-5-8-brand-asset-place
excerpt: Filter brand tiles by name, path, or type. Thumbnails load in the background and refresh about every three seconds. Drag onto the canvas or double-click to center. Ctrl+Z undoes the place.
tags: [omadesign, 0.5.8, brand]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-brand-asset-place/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-brand-asset-place/og.png
---

## Who

I built my day-to-day logo and mark placement flow around this panel because scrolling blindly through two hundred brand files—or waiting on a cloud library to finish syncing before dropping a mark—slows real production work to a crawl.

## What

The Brand sidebar turns `.omabrand/` into a fast, filterable tile grid with non-blocking thumbnails and deterministic copy-on-place behavior:

- **Filtering:** Narrow tiles by filename, nested folder path (such as `lockups/horizontal`, `marks/leaf`, or `lockup`), or the type chips **Image**, **SVG**, and **omadesign**.
- **Background thumbnails and refresh:** Thumbnails decode off the UI thread for visible rows inside a bounded texture cache so heavy folders never lock the canvas. External file additions or edits in `.omabrand/` refresh automatically about every three seconds (matching the palette library cadence), or immediately via **··· → Refresh now** (refresh updates tiles only and never places anything).
- **Drag or double-click placement:** Dragging a tile places an independent copy at the exact drop point. Double-clicking places a copy at the center of the selected artboard, or at the document center when no artboard is selected.
- **Native `.oma` and single-step Undo:** Native `.oma` tiles place as editable artwork—shapes, text, masks, and motion tracks—with fresh object IDs so they never alias the bank file. Pressing `Ctrl+Z` removes the entire placement in one step, even when a placed `.oma` brought dozens of objects.
- **In-flight safety:** Pressing `Escape` cancels a pending load before it lands, and switching document tabs while a load is in flight never drops a late placement into the wrong tab.

## Where

Tiles read directly from the project's `.omabrand/` directory beside your `.oma` file. Drag placement targets artboards in Design and Layout. In the **Photo** persona, dragging onto the RAW develop surface is refused; instead, double-clicking a brand tile places the asset into **Design** while leaving the RAW file and its `.omaphoto` sidecar untouched.

## When

Open **Brand**, click a type chip like **SVG** or type a path fragment:

```
lockup
```

If you just exported a new PNG into `.omabrand/` from another tool, wait three seconds or click **··· → Refresh now**. Drag the tile where you want it, or double-click to drop it dead center. If it lands in the wrong spot, hit:

```
Ctrl+Z
```

And if you triggered the wrong tile while it is still resolving, hit `Escape` to cancel before it hits the canvas.

## Why

Placement has to be a clean copy with one undo step. Editing placed vectors should never quietly mutate your shared `.omabrand/` master, and updating a file in `.omabrand/` should never silently rewrite a poster you exported last week. Keeping decodes asynchronous, scoping loads to the requesting tab, and making `Ctrl+Z` peel off an entire placed `.oma` in one move makes the sidebar safe to use at speed.

When you drop logos onto multi-artboard layouts, do you drag straight to position or double-click to center and align from there?
