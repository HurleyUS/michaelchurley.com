---
id: T137
title: One binary not three apps
slug: omadesign-0-5-8-one-binary-not-three-apps
excerpt: Design, Layout, Pixel, Photo, and Motion are personas in one Linux binary. The letters V, P, T, and B stay put. F1 lists the rest while the same .oma stays open.
tags: [omadesign, 0.5.8, personas]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-one-binary-not-three-apps/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-one-binary-not-three-apps/og.png
---

## Who

When a single poster needs vector type, a retouched photograph, a screen layout, and a three-second motion clip, bouncing between Illustrator, Photoshop, and After Effects turns a half-hour job into an export relay. Affinity's StudioLink got closer by letting Designer, Photo, and Publisher pass work around, but you still juggle separate apps and shifting shortcuts. I built Omadesign for Linux operators who want one window, one undo history, and tool keys (`V`, `P`, `T`, `B`) that stay put while the job changes.

## What

Omadesign is one native Linux binary (`~/.local/bin/omadesign`) hosting five personas over one shared `.oma` document and one key table:

- **Design** (default): marks, posters, vector artwork. First tools: Move `V`, Pen `P`, Rectangle `R`, Type `T`.
- **Layout:** screens, landing pages, dashboards. Frame `F`, Rectangle `R`, Type `T`, with nested frames, `Stack children`, constraints, and frame PNG export from the File menu inside the same `.oma`.
- **Pixel:** painting and retouching on pixel layers (add one from the Layers studio in a vector doc before paint sticks). Brush `B`, Eraser `E`, Clone `J`, Wand `W`.
- **Photo:** non-destructive grading with Crop `C`, library folder browsing, Light/Color/Detail develop sliders, `.omaphoto` sidecars beside untouched camera originals, and **Place in Design** (bringing an 8-bit develop straight into your poster without exporting a side-trip TIFF).
- **Motion:** animating an existing artboard without altering its Design rest pose. `Space` plays/pauses, `K` sets keys, **File → Lottie** exports, and the motion clip saves inside the same `.oma`.

Shared guardrails and chrome across the whole window:

- The bottom Shortcut HUD tracks the active tool on the upper row and tool letters on the lower row, shows modifier chords while you hold a modifier, hides with `Ctrl+/`, and opens the complete shortcut map on `F1`.
- Persona gates disable letters that do not apply (Photo keeps Hand, Zoom, Crop, and Eyedropper) without swapping to a different keymap.
- Window chrome inherits Omarchy theme colors, `omarchy font current` (or fontconfig `sans-serif`), and Phosphor Light icons with no separate in-app light/dark switch.

## Where

Everything runs in one process, one dock icon, and one tabbed window (`Ctrl+N` and `Ctrl+O` open document tabs, not extra apps). From the welcome screen, **+ Vector** and vector templates launch into Design, **+ Raster** opens a blank pixel document, **+ Layout** opens frame starters, and **+ Photo** opens the photo workspace. Motion intentionally has no empty-workspace button because it animates existing artwork. The welcome funnel filters your single recent `.oma` list by Vector, Raster, Layout, Photo, or Motion.

## When

Start in Design with `R`, `T`, `P`, and `V`. Need paint? Add a pixel layer, switch to Pixel, hit `B` and `E`, and hit `Ctrl+Z`—one undo stack covers both the brush stroke and the rectangle. Need a screen mockup? Switch to Layout, press `F` to frame or wrap a selection, and keep working in the same file. Need a graded photo? Jump to Photo, grade the RAW, hit **Save settings**, click **Place in Design**, and drop right back into the poster. Need movement? Open Motion, hit `K` and `Space`, return to Design, and press `Ctrl+S` to write one `.oma`. Hit `F1` anytime a chord slips your mind.

## Why

Spawning three separate binaries forces three undo stacks, three preference trees, and constant format handoffs every time a project crosses from vectors into pixels or motion. Keeping Design, Layout, Pixel, Photo, and Motion inside one native binary—while still respecting clean boundaries like keeping camera RAWs in `.omaphoto` sidecars until you place them—gives you StudioLink-level reach without leaving one window or one `.oma` file.

Which boundary costs you the most time in your current toolset—jumping from vector to pixel retouching, photo grading to layout, or static artboard to motion?
