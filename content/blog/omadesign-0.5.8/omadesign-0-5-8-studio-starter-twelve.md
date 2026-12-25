---
id: T121
title: Studio starter twelve
slug: omadesign-0-5-8-studio-starter-twelve
excerpt: Studio starter ships twelve Lua actions on first install. A duotone, a shadow, an SVG icon, two brushes, a canvas tool, a pattern, a gradient, a palette, a batch nudge, and two behaviors that stay off until you opt in.
tags: [omadesign, 0.5.8, plugins]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-studio-starter-twelve/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-studio-starter-twelve/og.png
---

## Who

I shipped **Studio starter** inside the Linux package for designers and builders who hate spending the first hour on a fresh box reassembling basic actions, brush presets, swatch banks, and starter macros. With **Lua 5.4.9** and **plugin API 1** compiled straight into Omadesign 0.5.8 — no separate scripting runtime, no network fetch — you get twelve live working actions out of the gate and a clean codebase to study before writing your own.

## What

Under **Plugins → Manage plugins** (window title **Lua plugins**), **Studio starter** (`org.omadesign.studio-starter`, version `1.0.0`, also distributable as `studio-starter-1.0.0.omaplug`) ships twelve actions formatted as `Category · Name` across ten categories (**Filters, Effects, Icons, Brushes, Tools, Behaviors, Batch, Patterns, Gradients, Swatches**):

1. **Filters · Midnight duotone:** Reads the active raster layer, mixes pixels toward dark navy and pale ink by luminance while preserving original alpha (`Strength` 0–1, default `1`).
2. **Effects · Soft offset shadow:** Applies a native drop shadow (`Blur` default `12`, `Offset` default `8`, color `#11182780`) to selected vectors, staying editable in the FX stack.
3. **Icons · Orbit icon:** Reads `orbit.svg` from the plugin folder and places editable vectors centered at default size `160`.
4. **Brushes · Soft ink brush:** Configures the native Raster brush (`size 36`, `hardness 0.25`, `flow 0.28`, `opacity 0.85`, `spacing 0.08`, color `#BAC2DE`), switches to Pixel, and selects Brush (preset change, not a document Undo step).
5. **Brushes · Dry marker brush:** Fixed Raster brush preset (`size 18`, `hardness 0.95`, `flow 0.55`, `opacity 0.9`, `spacing 0.32`, color `#A6E3A1`), switches to Pixel, and selects Brush.
6. **Tools · Ribbon path:** Interactive canvas tool (`stroke width 14`, color `#A6E3A1`). Activate, drag with a live preview line, and release to create an open stroked path named **Ribbon** with no fill (`Escape` or **Plugins → Exit plugin tool** cancels; fewer than two points creates nothing).
7. **Patterns · Dot field:** Generates a centered grid of `10`-pixel normal ellipses (`columns 8`, `rows 6`, `spacing 32`, fill `#A6E3A1`, rows/columns capped at `40`).
8. **Gradients · Aurora gradient:** Applies a three-stop linear gradient (`#89B4FA`, `#CBA6F7`, `#A6E3A1`) to the selection, editable afterward with Gradient (`G`).
9. **Swatches · Night studio swatches:** Saves a personal palette named **Night studio** (`#11111B`, `#1E1E2E`, `#BAC2DE`, `#89B4FA`, `#A6E3A1`, `#F38BA8`) into your personal color library (separate from document Undo).
10. **Batch · Translate selection:** Translates selected vectors (`Horizontal 16`, `Vertical 0`), registered under command id `nudge` for CLI batch runs.
11. **Behaviors · Selection count:** Listens to `selection_changed` and prints the selection count in the status bar.
12. **Behaviors · Document dimensions:** Listens to `document_opened` and reports the document name and pixel dimensions.

Document actions undo cleanly in a single `Ctrl+Z` step (status line confirms the plugin message or *"Plugin completed · Undo restores document edits"*), while brush presets and personal palettes save settings cleanly outside the document Undo stack.

## Where

- Live installed plugin: `~/.local/share/omadesign/plugins/org.omadesign.studio-starter`
- Clean read-only reference copy: `~/.local/share/omadesign/plugin-examples/studio-starter`
- Behavior opt-in state: `behaviors.json` inside the plugin folder

First install populates the live folder; subsequent app updates leave an existing `plugins/org.omadesign.studio-starter` untouched so your local edits survive. Reinstalling through the manager renames the previous folder to a hidden `.backup-…` name and rolls back if the new copy fails.

## When

1. Open any document and open **Plugins → Manage plugins** (confirm Studio starter's enable box is checked).
2. Try a pixel action (**Filters · Midnight duotone** on an active raster layer) or vector action (**Effects · Soft offset shadow**, **Icons · Orbit icon**, **Patterns · Dot field**, **Gradients · Aurora gradient**, or **Batch · Translate selection**), testing `Ctrl+Z` to verify single-step undo.
3. Run **Brushes · Soft ink brush** or **Dry marker brush** to jump straight into Pixel with the brush armed, or click **Activate tool** on **Tools · Ribbon path** and drag across the canvas.
4. Run **Swatches · Night studio swatches** and check **Palettes → Personal** to see the saved palette.
5. Leave the separate opt-in checkbox **Run enabled plugins' document and selection behaviors** unchecked until you explicitly want **Selection count** and **Document dimensions** writing to the status bar.

## Why

Shipping twelve real, diverse Lua actions offline proves every major surface of plugin API 1 — filters, native FX, SVG placement, brushes, interactive canvas tools, geometry generation, gradients, swatches, batch commands, and event behaviors — without forcing anyone onto a network store. Keeping behaviors behind a second explicit opt-in switch ensures no plugin listens silently to your workspace just because it is enabled.

Which of these ten plugin categories — custom canvas tools, raster filters, or CLI batch commands — would save you the most manual clicks in your own workflow?
