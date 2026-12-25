---
id: T124
title: Canvas tool plugins
slug: omadesign-0-5-8-canvas-tool-plugins
excerpt: A tool plugin arms with Activate tool. The drag previews as a line. Editable artwork appears on release. Escape exits. Pixel filters and brush presets still need a raster layer.
tags: [omadesign, 0.5.8, tools]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-canvas-tool-plugins/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-canvas-tool-plugins/og.png
---

## Who

I built this plugin-tool contract for developers and designers extending Omadesign with custom Lua drawing tools who want real click-and-drag canvas gestures—not clumsy modal dialogs pretending to be tools—while keeping pointer performance, undo safety, and raster boundaries rock solid.

## What

Any Lua plugin action declared with `tool = true` registers as a canvas tool. In **Plugins → Manage plugins**, its button reads **Activate tool** instead of **Run** (for example, Studio starter's **Tools · Ribbon path**, command id `ribbon`, category `Tools`, with stroke width defaulting to `14` across `1–100` and color `#A6E3A1`).

Here is how the host-owned gesture contract works:

- **Arming and live preview:** Pressing **Activate tool** adds **Exit plugin tool  Esc** to the **Plugins** menu and switches the canvas cursor to a crosshair. As you drag, the native host captures up to `8192` document-coordinate points (plus whether `Alt`, `Shift`, or `Ctrl` were held) and draws a `1.5`-pixel accent-colored preview line. That preview is not a shape, creates no layer row, and leaves the `.oma` unchanged until release.
- **Release commit and Undo:** On pointer release, the host invokes the plugin once with `ctx.gesture.points`. **Ribbon path** requires at least two points (a single click or sub-two-point drag fails the plugin's assert cleanly without creating a stray one-point object) and calls `oma.add_shape` with `kind = "path"`, those points, fill `none`, your stroke color and width, and the name `Ribbon`. Everything commits as one batch and one `Ctrl+Z` Undo step (or nothing at all on error), producing a normal path editable with the Node tool (`A`).
- **Clean exit and tool precedence:** Pressing `Escape` disarms the tool, drops the preview, sets status to **Plugin tool stopped**, and still honors normal studio Escape behavior. Picking any studio tool other than Move (such as `P`, `R`, or `B`) immediately drops the armed plugin tool so single-letter shortcuts never get hijacked. `Space`-pan stays on the hand tool path without firing the plugin.
- **Separate raster contract for filters and brush presets:** Pixel filters and brush presets are not canvas drag tools and require a raster layer. **Filters · Midnight duotone** needs `ctx.active_layer` to be a raster layer—on a vector-only selection it stops cleanly with `"Select a raster layer first"` and leaves the document unchanged; on a raster layer it updates pixels while preserving alpha. **Brushes · Soft ink brush** and **Brushes · Dry marker brush** call `oma.brush` and switch to the **Pixel** persona with the Brush tool active (`[` and `]` keep adjusting brush size afterward). Choose a Raster document or add a pixel layer in **Layers** before expecting raster filters or brush presets to paint.

## Where

You configure and arm tools inside **Plugins → Manage plugins**, drag directly on the canvas in document coordinates, and inspect or undo the resulting native `Ribbon` path inside your `.oma` layer stack. Pixel filters and brush presets execute in **Pixel** against an active raster layer.

## When

Open a vector document, go to **Plugins → Manage plugins**, select **Tools · Ribbon path**, adjust stroke width if `14` is not right, click **Activate tool**, drag your curve, and release (`Ctrl+Z` undoes in one step; `Escape` mid-drag cancels cleanly). When switching to pixel plugins like **Filters · Midnight duotone** or **Brushes · Dry marker brush**, select a raster layer first so the plugin has legal pixels to edit.

## Why

Feeding every raw mouse-move event into a Lua script makes strokes lag and risks leaving orphaned previews behind if a script errors out. Letting the native studio own pointer capture, the `1.5`-pixel preview, `Escape` cancellation, and atomic single-step undo—and keeping raster plugins honest about needing a raster layer—gives you responsive custom tools without sacrificing stability.

If you were writing your first Lua canvas tool plugin for your own workflow, what repetitive vector gesture would you automate first?
