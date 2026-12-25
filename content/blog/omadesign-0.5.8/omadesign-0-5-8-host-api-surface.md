---
id: T126
title: Host API surface
slug: omadesign-0-5-8-host-api-surface
excerpt: API 1 is a short list of oma calls. Shapes, fills, effects, brushes, palettes, SVG, pixels, and a status message. Each run gets a fresh Lua VM.
tags: [omadesign, 0.5.8, plugins]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-host-api-surface/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-host-api-surface/og.png
---

Exposing an entire application object model to scripts turns every internal refactor into broken plugins and every third-party script into a security gamble. In Omadesign 0.5.8, Plugin API 1 is intentionally small: a tight set of `oma.*` calls executing inside a fresh sandboxed Lua 5.4 VM that emit native, editable document commands.

## Who

I designed API 1 for toolmakers, generative designers, and plugin authors who want to script native vectors, multistop gradients, SVG filter stacks, pixel kernels, brushes, and palettes without worrying about internal UI breakage or filesystem/network leaks.

## What

Plugins declare `api = 1` in their manifest (also reported via `ctx.api`) and implement `run(ctx, params)` on a background worker against a document snapshot:

- **Context (`ctx`)**: Supplies document `width`, `height`, and `name`, active `layer` index (or `nil`), `selection` entries (`layer`, `id`, `name`, `geom`, `style`, `rotation`), `layers` entries (`index`, `name`, `locked`, `visible`, `raster` as `{width, height}` or `nil`), and `gesture` points (`{x, y}` in document coordinates plus `alt`, `shift`, `ctrl`) or `nil`. Lua arrays are 1-based; layer indexes and pixel coordinates are 0-based; shape IDs are integers.
- **Native geometry and tags**: Geometry and fills use Omadesign's native tagged JSON (matching `src/geom.rs`, `src/document.rs`, and `src/filter.rs`, inspectable via `omadesign --inspect document.oma`, with path anchors carrying `pt`, `h_in`, `h_out`, `smooth`, and `radius`).
- **The `oma` host calls**:
  - `oma.add_shape(...)` → returns `layer, id` (kinds: `rect` with `radius`, `ellipse`, `line`, `path` with `points` and optional `closed`, and `geometry` taking a native `geom` table; creates a vector layer automatically when needed).
  - `oma.translate(layer, id, dx, dy)`, `oma.set_geometry(...)` (supports editable compound paths), and `oma.remove(...)`.
  - `oma.set_fill(...)` (hex, `"none"`, or native fill table), `oma.gradient(colors, kind)` (`linear`, `radial`, `conic`, or `shape`—editable afterward in the gradient editor), `oma.color(hex)` (returns `{r, g, b, a}` in `0..255`), and `oma.set_effects(...)` (replaces effect stack with tagged tables: `Blur`, `Shadow`, `InnerShadow`, `Offset`, `Morphology`, `Saturate`, `Brightness`, `Contrast`, `Invert`, `HueRotate`, `ColorMatrix`, `Turbulence`, `Displacement`).
  - `oma.brush(...)` (activates a Raster preset), `oma.palette(name, colors)` (adds a named palette to the personal library), `oma.read_asset(relative_path)` (reads a UTF-8 file strictly inside the plugin folder), `oma.svg(svg_text, x, y, width)` (imports editable vector paths preserving aspect ratio), `oma.pixel(layer, x, y)` (reads stable source `r, g, b, a`, returning transparent black out of bounds), `oma.map_pixels(layer, callback)` (`function(r, g, b, a, x, y)` returning four channels), and `oma.message(text)` (writes to the status bar).
- **Validated parameters**: Action parameter types are `number` (with optional `min`/`max`), `text`, `color` (`#RRGGBB` or `#RRGGBBAA`), and `boolean`—each with `id`, `label`, and typed `default`. The host validates parameters across both desktop and CLI and rejects unknown parameters.
- **Strict sandbox boundaries**: Every run starts a fresh Lua 5.4 VM (globals never persist across runs; keep state in the `.oma` or plugin presets). Only `table`, `string`, `math`, `utf8`, and basic functions exist—no `require`, no filesystem handles, no network sockets, so a plugin is a single `main.lua` plus assets read through `oma.read_asset`. `oma` is unavailable during manifest loading (top-level code calling `oma` fails discovery). Hidden, locked, and guide shapes are non-writable, and every run commits as one atomic `Ctrl+Z` undo or not at all.

## Where

Install plugin folders via **Plugins → Manage plugins → Install folder…**, where each folder holds a `main.lua` returning `api = 1`, a stable plugin `id` (letters, digits, dots, hyphens, underscores, no leading dot), `name`, your own `version`, and unique action IDs.

## When

Build and verify a plugin loop quickly:

1. Start from the minimal color-dots pattern: loop in `run`, call `oma.add_shape` with `kind = "ellipse"`, position, `12`-pixel size, color parameter, and name `Dot`, then call `oma.message` to confirm editability. Install the folder, press **Run**, move a dot with `V`, and undo the entire row in one `Ctrl+Z`.
2. Draw a curve with `P`, save an `.oma`, and run `omadesign --inspect document.oma` whenever you want to inspect the exact native `geom` table tags accepted by `kind = "geometry"`.
3. Loop `ctx.selection` with `oma.set_fill`, `oma.gradient`, or `oma.set_effects` (`Shadow`), then press `G` or open FX to confirm everything remains native and editable.
4. For image filters, read neighbors via `oma.pixel` inside `oma.map_pixels`—the source buffer stays immutable across the pass, out-of-bounds reads return transparent black, and you return explicit alpha.

## Why

A narrow, native-command API gives you the two properties plugin ecosystems usually lose: safety by default and first-class editable results. Every shape takes nodes under `A`, every gradient opens in `G`, every shadow edits in FX, and every failed or unwanted run rolls back cleanly in a single undo.

What repetitive geometry, palette, or pixel operation in your own design workflow would you automate first inside a single `main.lua` plugin?
