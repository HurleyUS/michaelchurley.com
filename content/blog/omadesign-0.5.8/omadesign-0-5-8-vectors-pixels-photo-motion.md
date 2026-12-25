---
id: T138
title: Vectors pixels photo motion
slug: omadesign-0-5-8-vectors-pixels-photo-motion
excerpt: Design, Pixel, Photo, and Motion share one layer stack in a .oma. Layout frames live in that file when the brief is a screen. The RAW stays beside it until you place.
tags: [omadesign, 0.5.8, documents]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-vectors-pixels-photo-motion/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-vectors-pixels-photo-motion/og.png
---

## Who

I built Omadesign around one unified document stack for operators who are tired of the Adobe file-format bounce — maintaining an `.ai`, a `.psd`, and an After Effects project in the same folder and praying versions stay linked whenever a client tweaks a headline. If you want vectors, painted pixel layers, responsive UI frames, non-destructive RAW grades, and motion keys inside one native Linux binary, this is how the five personas fit together.

## What

One native `.oma` file stores JSON vectors, packed PNG rasters, Layout frames, and the Motion clip together under one document Undo history (format `6` when using newer Layout/auto-layout features so older builds never silently strip them; other documents stay format `5`; 0.5.8 reads formats `1` through `6`). Switching personas switches tools — never files:

- **Design:** Vectors, Move, Pen (`P`), Type (`T`), shapes (`R`), gradients, SVG FX, pathfinder, groups (with **Pass through** controlling child blend backdrop visibility), and compounds.
- **Pixel:** Paint directly on pixel layers in the same layer stack with brush, eraser, clone, heal, smudge, masks, and marquee-limited Raster studio filters (**Cancel** leaves pixels untouched; **Apply** commits as one Undo step saved inside `.oma`). Reorder any vector, pixel, or placed layer in one list (`Ctrl+[`, `Ctrl+]`, and `Shift` variants for front/back), with per-object eye/lock, opacity, and blend modes.
- **Layout:** Add frames (`F`), nest frames inside frames, **Object → Wrap selection in frame**, enable **Stack children** with gap, padding, and constraints, pin canvas comments, and export via **File → Export frame** to PNG, SVG, or HTML.
- **Photo (sidecar-backed, never bloating `.oma`):** Opens DNG, CR2, CR3, NEF, ARW, RAF, ORF, RW2, and other recognized RAWs via the built-in decoder. **Save settings** writes `name.NEF.omaphoto` next to the untouched camera file; export full-res JPEG, 16-bit PNG, or 16-bit TIFF directly; or click **Place in Design** to drop an **8-bit** developed pixel layer into your `.oma` (one Undo step in Design; Photo retains its own history and `.oma` never embeds the RAW or sidecar).
- **Motion:** Animates the same artboard across seven tracks (`X`, `Y`, `rotation`, `scale`, `opacity`, `stroke reveal`, `fill reveal`) with the drawing kept intact as the rest pose. Presets write plain keys, `K` keys selection, `Space` plays, and `Delete` peels key → animation → object in order. Static PNG/SVG export the rest pose; **Animated SVG** keeps pixel layers, masks, and effects; **Lottie** targets vectors (pixel layers, masks, and effects produce a clear error; **Import Lottie…** loads a basic shape subset onto the timeline).

## Where

Multiple `.oma` documents open side by side in tabs above the canvas (`Ctrl+S` saves the active tab), while camera RAWs and matching `.omaphoto` sidecars remain in your photo folders on disk. **View → Document conversion notes** stays available whenever a layer arrived via PSD or PDF import.

## When

1. Start in **Design**: draw a board (`R`), headline (`T`), and rule (`P`), add a pixel layer, then switch to **Pixel** to paint shadows or run a raster filter — verify all rows sit in one Layers list.
2. Switch to **Layout**, press `F` for a screen frame, nest your headline, and enable **Stack children** without leaving the `.oma`.
3. Open a CR3 or DNG in **Photo** (`+ Photo`), adjust exposure, click **Save settings** to write `.omaphoto`, then click **Place in Design** (`Ctrl+Z` undoes placement while `.omaphoto` stays beside the RAW).
4. Switch to **Motion**, apply **Fade in** or key with `K`, preview with `Space`, hit `Ctrl+S`, quit, and reopen — live type, pixels, frames, and motion keys all come back intact while reopening the RAW or `.omaphoto` restores your 16-bit Photo grade.

## Why

Duplicating sensor RAWs inside poster files bloats backups and traps grades inside single documents, while splitting vectors, pixels, UI frames, and motion across four apps guarantees broken links. Keeping `.oma` as the unified layer/frame/motion master and keeping RAWs + `.omaphoto` sidecars outside until explicit 8-bit placement gives you one clean workflow with zero hidden conversions.

Which two personas do you bounce between most often inside a single project — Design and Pixel, or Design and Motion?
