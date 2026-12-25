---
id: T123
title: Plugin categories
slug: omadesign-0-5-8-plugin-categories
excerpt: Plugin actions declare a category. Filters, effects, icons, brushes, tools, behaviors, batch, patterns, gradients, and swatches each have a precondition, and the manager groups them that way.
tags: [omadesign, 0.5.8, plugins]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-plugin-categories/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-plugin-categories/og.png
---

## Who

When a plugin manager lumps every script into one flat "Run Script" list, you never know whether clicking Run will bake pixels, stamp vectors, change your brush, or register a background hook. I designed Omadesign's plugin categories so every action declares its precondition up front—and so the host API enforces what each kind of action is actually allowed to do.

## What

The plugin manager's dropdown groups actions into ten fixed categories (**Filters**, **Effects**, **Icons**, **Brushes**, **Tools**, **Behaviors**, **Batch**, **Patterns**, **Gradients**, and **Swatches**), prefixed as `Category · Name` (custom `category` strings remain legal and appear under **All categories**). Studio starter ships twelve actions spanning all ten categories (including two brushes and two behaviors) as a live working map:

- **Filters** (`oma.map_pixels`, `oma.pixel`): Requires a Raster document and active raster layer (e.g. *Midnight duotone*). Callbacks receive straight RGBA `0–255` (return alpha to preserve transparency); `oma.pixel` reads cleanly from the source image across the whole pass so neighborhood filters never feed back on newly written pixels. One Undo step.
- **Effects** (`oma.set_effects`): Targets selected non-hidden, unlocked, non-guide vectors (e.g. *Soft offset shadow*). Replaces the native FX stack using the same effects as the FX studio—blur (max `512`), shadow, inner shadow, offset (max `4096`), morphology (max radius `64`), saturate, brightness, contrast, invert, hue rotate, color matrix, turbulence (max `8` octaves, base frequency `1`), and displacement (max `4096`)—up to `32` effects.
- **Icons** (`oma.read_asset` + `oma.svg`): Imports editable vector artwork preserving aspect ratio in one Undo (e.g. *Orbit icon*). Supports paths, presentation attributes, and local `url(#gradient)` fragments; rejects external references, stylesheets, and CSS escapes (icon fonts must be outlined paths).
- **Brushes** (`oma.brush`): Configures a Pixel Brush preset (*Soft ink*, *Dry marker*)—size `1–2048`, hardness/opacity/flow `0–1`, spacing `0.05–4`, hex color—and switches to Pixel + Brush (still requires a raster layer to paint; does not push a document Undo step). Desktop Plugins menu only.
- **Tools** (`tool = true`, reads `ctx.gesture`): Interactive canvas tools activated via **Activate tool** (e.g. *Ribbon path*). Requires a pointer gesture, so it cannot run headless from the CLI.
- **Patterns** (`oma.add_shape`): Adds `rect`, `ellipse`, `line`, `path`, or `geometry` (alongside `oma.translate`, `oma.set_geometry` for editable compound paths, `oma.remove`, and status-only `oma.message`).
- **Gradients** (`oma.gradient` + `oma.set_fill`): Builds native multistop `linear`, `radial`, `conic`, or `shape` gradients on selected vectors.
- **Swatches** (`oma.palette`): Writes colors directly to your personal palette library (desktop Plugins menu only—not a CLI batch command).
- **Batch:** Document-editing actions exposing a command ID (e.g. *Translate selection* with ID `nudge`) runnable across folders from the CLI via `--command`.
- **Behaviors:** Actions declaring `event` (`selection_changed` or `document_opened`), staying silent until the manager's behavior checkbox is explicitly enabled.

Parameters validate on both desktop and CLI before execution: numeric `min`/`max`, `#RRGGBB`/`#RRGGBBAA` colors, booleans, and text. Unknown parameters are rejected outright so a typo never mutates half a document.

## Where

Open **Plugins → Manage plugins**, narrow the list via the category dropdown or the **Find a plugin or action…** search field, verify the plugin's enable checkbox is checked (disabled plugins hide their buttons), set any action parameters, and click **Run** (or **Activate tool** for canvas tools).

## When

Match the category to what you have selected before clicking Run: selected vectors on one unlocked visible layer for **Effects**, **Gradients**, or **Batch**; an active raster layer in a Raster document for **Filters** (and before painting with **Brushes**); empty selection for new **Icons** or **Patterns**; **Tools** before dragging on canvas; and **Batch** from the terminal with `--command` when processing folders of `.oma` files.

## Why

A category label should never be decorative marketing—and it must never relax host preconditions. By binding narrow Lua host calls to honest categories, validating parameters up front, and refusing impossible contexts (like running a gesture tool or brush preset from a headless CLI), you always know what a plugin can touch before you press Run.

Which plugin category would save you the most repetitive clicks in a normal design week—batch transforms, custom vector effects, or procedural patterns?
