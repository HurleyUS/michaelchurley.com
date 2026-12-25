---
id: T075
title: omapreset library
slug: omadesign-0-5-8-omapreset-library
excerpt: Save a named Photo look, filter the library, and move it as a .omapreset file. The preset keeps development values and categories, and a name clash keeps both.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-omapreset-library/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-omapreset-library/og.png
---

## Who

If you develop photos across different cameras and shoots, you want to name a look while it is fresh on screen, filter for it later without scrolling a chronological dump, and carry it to another Linux machine without digging through hidden Adobe preference directories or signing into a cloud account. I built `.omapreset` for photographers who treat looks as portable files, not app-locked settings.

## What

The Photo preset library stores named, reusable looks inside Omadesign and exchanges them as standalone `.omapreset` files:

```text
.omapreset
```

Unlike an `.omaphoto` sidecar (which is tied to one original photo on disk), a `.omapreset` stores only development values and the specific categories you chose to include—matching the same category checkboxes used for paste: **Light / tone**, **Tone curve**, **Color**, **Effects** (the detail group), **Color mixer**, **Color grading**, **Crop**, and **Rotation**.

Because categories travel with the values, crop and rotation stay out unless you explicitly turn them on—no more applying a "Kitchen warm" look to a portrait and accidentally inheriting last month's crop. A preset built on a Fujifilm RAF applies cleanly to a Canon CR3, a DNG, a PNG scan, or a phone JPEG.

Two strict guardrails protect your library:

- **Zero silent overwrites:** Importing a `.omapreset` whose name already exists (such as a second "North window") keeps both looks under distinct names instead of overwriting yours or averaging two grades together.
- **No hidden link to the source image:** Later slider tweaks on the photo you were viewing when you saved a preset never rewrite that preset. A preset changes only when you save a preset; a photo's sidecar changes only when you save settings (`Ctrl+S`).

## Where

Your preset library persists locally between sessions inside the single Omadesign binary, with library reads and writes running in the background so saving a look never freezes the viewer on a large RAW. Export a look to a `.omapreset` file when you want to drop it on an archive drive, email it to yourself, keep it beside a client shoot, or import it on another workstation. Apply any saved look via **Presets… → Use preset…** (for single photos or whole folders) and narrow long lists immediately with the name filter.

## When

Develop a hero frame until the grade earns a name, pick only the categories that belong in the reusable look (for example, tone and color while leaving Effects, Crop, and Rotation off), and save it to the library. Next time you open an unrelated shoot, filter by name (like "Warm"), run **Presets… → Use preset…**, and hit `Ctrl+S` on the target image to write that photo's own `.omaphoto` sidecar.

## Why

A preset that quietly drags along unwanted crops, hides inside an undocumented preferences tree, or clobbers an existing look on name collision breaks trust fast. Separating single-image sidecars (`.omaphoto`) from portable, category-scoped looks (`.omapreset`)—with background I/O and non-destructive conflict handling—keeps your looks fast to find and safe to move across machines.

Which preset category has bitten you the hardest when applying an old look to a new shoot—accidental crop, rotation, or sharpening?
