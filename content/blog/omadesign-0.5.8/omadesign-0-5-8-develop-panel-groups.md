---
id: T068
title: Develop panel groups
slug: omadesign-0-5-8-develop-panel-groups
excerpt: Develop is three groups: Light, Color, and Detail. Tone curve, color mixer, and color grading stay collapsed until you open them. Before is the default development. Auto light sets exposure from the preview.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-develop-panel-groups/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-develop-panel-groups/og.png
---

## Who

I grade photographs on laptop screens and compact Linux setups where an ever-open wall of sliders shoves the actual image down to a postage stamp. I prefer three clean top-level groups—**Light**, **Color**, and **Detail**—with heavier editors tucked away until the primary sliders run out of room.

## What

The **Develop** panel sits beside your image in the **Photo** persona, displaying the filename, RAW make/model and exposure line, histogram, **Auto light**, **Before**, and a top-right **Reset** button (`"Reset all adjustments for this photo"`):

```
Light     Exposure Contrast Highlights Shadows Whites Blacks
          Tone curve
Color     Temperature Tint Vibrance Saturation Hue
          Color mixer · Color grading
Detail    Clarity Dehaze Grain Vignette
          0° 90° 180° 270° · Clear crop
```

Exact slider ranges and collapsible sub-panels (which start closed and keep their values when closed again):

- **Light:** **Exposure** (`−4` to `4`), **Contrast** (`0.2` to `2.4`), and **Highlights**, **Shadows**, **Whites**, **Blacks** (`−1` to `1`). Collapsible **Tone curve** exposes five points (**Blacks**, **Shadows**, **Midtones**, **Highlights**, **Whites**, each `0` to `1`).
- **Color:** **Temperature** and **Tint** (`−100` to `100`), **Vibrance** and **Saturation** (`0` to `2`), and **Hue** (`−180` to `180`). Collapsible **Color mixer** covers eight channels (`Red`, `Orange`, `Yellow`, `Green`, `Aqua`, `Blue`, `Purple`, `Magenta`) with **Hue** (`−40` to `40`), **Saturation** (`−1` to `1`), and **Luminance** (`−1` to `1`). Collapsible **Color grading** offers **Shadows** and **Highlights** (Red, Green, Blue each `−0.4` to `0.4`) plus **Balance** (`−1` to `1`).
- **Detail:** **Clarity**, **Dehaze**, and **Vignette** (`−1` to `1`), plus **Grain** (`0` to `1`). Below sit **Orientation** (`0°`, `90°`, `180°`, `270°`) and **Clear crop** (enabled whenever a crop exists; Crop itself is tool `C`, `Enter` to apply, `Esc` to cancel).

Two deterministic helper controls sit right above the groups:

- **Auto light:** Locally samples luma from the displayed preview image (on RAW, the `1600`-edge preview stand-in until full tiles arrive), measures the `1st` and `99th` percentiles, and sets **Exposure** (recentering the midpoint), **Blacks**, and **Whites**—never locking sliders and never secretly rewriting the **Contrast** slider (hover mentions balancing exposure and contrast via those endpoints). An empty preview does nothing. For full-sensor endpoint decisions, zoom into full-resolution tiles and dial Exposure, Blacks, and Whites by hand.
- **Before:** Toggles `show original` to display the default camera-balanced linear development (automatic brightness left off—never the camera's embedded JPEG) while keeping all of your slider values loaded and untouched.

## Where

Every control runs inside the **Photo** persona of the single Omadesign binary. On RAW images, Exposure and white balance operate on the 16-bit linear sensor source before display transfer. Photo maintains its own per-photo `Ctrl+Z` undo stack completely separate from Design tabs (repeating identical values adds no duplicate history step). Sliders never modify your camera file and never save into a Design `.oma`; **Save settings** writes an `.omaphoto` sidecar beside the original when you ask.

## When

Open a RAW frame—you land in **Light** (and the panel remembers your active group tab during the session). Click **Auto light** if a frame starts dark or flat, then pull **Highlights** back or open **Tone curve** only if basic sliders cannot shape the curve. Switch to **Color** for **Temperature**/**Tint** and selective **Color mixer** tweaks (like dropping Blue Luminance on a bright sky), click **Detail** for **Clarity** or rotation, toggle **Before** to check your real delta, and use **Reset** whenever you want that single photo—never the rest of the roll—back to defaults and marked dirty. Hit **Save settings** when you want the `.omaphoto` written to disk.

## Why

Forcing every advanced curve, HSL channel, and grading wheel open at once wastes screen real estate and encourages over-editing. Grouping core tone, color, and detail controls cleanly, keeping **Auto light** transparent about preview percentiles, and making **Before** show the honest camera-balanced linear decode keeps photo grading fast and grounded.

When you open a new RAW shoot, do you hit an auto-exposure baseline first or always start every slider from zero by hand?
