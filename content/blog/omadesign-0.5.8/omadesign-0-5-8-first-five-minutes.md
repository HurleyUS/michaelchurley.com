---
id: T003
title: First five minutes
slug: omadesign-0-5-8-first-five-minutes
excerpt: "Launch omadesign, pick a size or one of the 52 templates, then draw. Design starts on R, P, and T. Pixel paints with B. Photo grades a folder."
tags: [omadesign, 0.5.8, welcome]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-first-five-minutes/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-first-five-minutes/og.png
---

Your first five minutes in a creative tool should put a mark on a page, not trap you in an account wall, a cloud sync prompt, or a desktop theme fight. Launch `omadesign`, pick a size or one of the 52 local templates, and start drawing.

## Who

I built this startup flow for designers, developers, and photographers moving to a local-first Linux workflow who are tired of spending minute one deciding which of three separate apps to open and minute two hunting down which key draws a rectangle. Whether you are sketching a poster, painting a pixel layer, or grading a folder of camera RAWs, you start from one binary with zero login required.

## What

Omadesign ships as one native binary, one `.oma` document format, and five personas over a single shared layer stack—inheriting your Omarchy palette, your desktop font from `omarchy font current` or fontconfig, and Phosphor Light icons automatically. No separate demo button is hidden behind the welcome screen; the real creation doors sit right in the center:

- **+ Vector**: Opens 52 editable local vector templates (with live type, editable shapes, paper layers, nine category filters, name/idea search, built-in or custom width/height/DPI sizes, distinct portrait/square/wide artwork, automatic dropping of unreadable secondary copy at tiny sizes, and an editorial weekly drop plan that never gates files). The file icon beside Vector opens a blank vector size chooser.
- **+ Layout**: Opens frame-based screen starters—Fieldwork responsive prototype, mobile screen, landing hero, dashboard, and card stack. Its file icon opens a blank size chooser.
- **Raster**: Opens a blank pixel canvas size chooser.
- **+ Photo**: Opens the Photo workspace (folder icon picks a folder, image icon picks a single file) for `C` crop and Light, Color, and Detail develop sliders while leaving camera originals untouched beside `.omaphoto` sidecars.
- **+ Project**: Opens a brand editor for a local folder containing `.omabrand`—no account required.
- **Optional AI/Cloud hooks**: **Learn with AI** and **Create with agent** hand a prompt to whatever default agent you configured under **Omarchy → Setup → Default → Agent** (Omadesign never picks one for you, and you can ignore both). **Sign up for cloud** is an optional link; **Team** only appears after signing in with a shared project.

Templates always open as new unsaved documents without closing your existing tab. Startup defaults live under **omadesign → Config** (start on welcome, lock a mode, or remember last mode, plus choosing the default welcome tab: New, Templates, Recent, Recovered, or remember-last-tab).

## Where

Launch straight from your shell or app launcher:

```sh
omadesign
```

If `omadesign` is not on your `PATH`, run `~/.local/bin/omadesign`. Inside the open document, Design is the default persona for vector starts, Pixel paints on pixel layers added in the Layers studio, Photo grades camera files in place on disk, and Motion opens once your artboard already has artwork to animate (Motion intentionally has no empty-workspace creation button on the welcome screen).

## When

Here is the fastest path from cold launch to a saved `.oma` in under five minutes:

1. Click **+ Vector**, pick one of the 52 templates, and double-click the card (or press **Use this template**) to open an unsaved tab in **Design**.
2. Press `R` and drag a rectangle. Press `P` for Pen (click for a corner, click-drag for a smooth curve, click the first point to close, or `Enter` to finish an open path). Press `T`, click once on the page, and type—the placeholder word `Type` clears on your first character, `Enter` adds a new line, and `Esc` or clicking away finishes. Press `V` for Move (eight handles scale; the top handle rotates).
3. Switch to **Pixel**, add a pixel layer in Layers if the document is vector-only, and press `B` to paint (`[` and `]` adjust brush size) while your vectors stay live on their own layers.
4. Open **+ Photo** when you need a photograph, grade with Light/Color/Detail and `C` crop, and use **Place in Design** to drop an 8-bit developed pixel layer onto the poster while keeping your RAW and `.omaphoto` untouched on disk.
5. Press `Ctrl+S` to save the `.oma` onto disk so it lands in Recents. Once artwork is on the canvas, switch to **Motion** (`Space` plays, `K` keys transforms—whereas `K` is Fill in Pixel).

## Why

The boundaries that protect real production files should hold on minute five the exact same way they hold on hour five: Photo never rewrites your camera file, Design never swallows your RAW into an `.oma`, templates never require a network round-trip, and local work never waits on a cloud account. One binary and one `.oma` let you test the entire workflow before you ever touch a preference screen.

When you try a new design app for the first time, what is the very first thing you draw or test to decide whether it earns a permanent spot on your machine?
