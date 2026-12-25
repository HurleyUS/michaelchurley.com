---
id: T071
title: Photo export bit depth
slug: omadesign-0-5-8-photo-export-bit-depth
excerpt: Export JPEG, PNG, or TIFF in the background at full developed size, crop and rotation included. RAW PNG and TIFF keep 16-bit channels. Place in Design adds an 8-bit pixel layer and one undo.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-photo-export-bit-depth/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-photo-export-bit-depth/og.png
---

## Who

When I finish grading a RAW photograph, I want full-sensor resolution with my crop and rotation baked cleanly—16-bit TIFF or PNG when the file still has downstream print or grading stops, 8-bit JPEG for web delivery, or a fast undoable 8-bit pixel layer straight inside my poster—without ever touching the camera original on disk.

## What

Photo export develops full source resolution (never the 1600-pixel working preview) on a background worker so the viewer and sliders stay alive while **`Exporting…`** disables export controls until completion (any write failure reports on the status line and leaves the original untouched).

Bit depth follows the source and destination deliberately:

```text
PNG or TIFF       16-bit on a RAW
JPEG              8-bit delivery
Place in Design   8-bit pixel layer, one undo
```

- **16-bit RAW PNG and TIFF:** Exporting a RAW to PNG or TIFF preserves **16-bit display sRGB channels** at the exact cropped and rotated dimensions, with no transparent edge fringe. (An input that was already 8-bit stays 8-bit—there is no fake bit-depth promotion.)
- **8-bit JPEG delivery:** Exports the same full-resolution cropped/rotated grade as compact 8-bit display sRGB—never carrying the sensor mosaic, camera edit history, or every source tag.
- **Place in Design:** Develops an **8-bit** pixel layer in the background and drops it into your active Design document (preserving existing layers, or sizing a new document to the photo's actual dimensions) in a single `Ctrl+Z` undo step. The RAW and `.omaphoto` sidecar stay on disk as the editable master—the placed layer does not auto-sync to later grade changes; if you tweak Exposure next week, save the sidecar, Place in Design again, and delete the stale layer.
- **Verified pipeline:** Tested on real cropped sidecars producing 16-bit TIFFs matching an independent develop and 8-bit JPEGs at identical dimensions.

## Where

In the Photo persona, use the `File` menu—`Export PNG…` (`Ctrl+E`), `Export TIFF…`, and `Export JPEG…` (document SVG/PSD exporters stay hidden while in Photo)—or pick JPEG, PNG, or TIFF right in the Develop panel next to **Export…** (hover hint: *"Full resolution. RAW PNG and TIFF retain 16-bit precision."*) and **Place in Design** directly underneath.

Watch the persona scope on `Ctrl+E`: in Photo it runs full-resolution photo PNG export; in Design `Ctrl+E` rasterizes your `.oma` document at `1×`, `2×`, or `3×`.

From the CLI, headless `--convert` runs the exact same develop pipeline, applies `.omaphoto` sidecars automatically, renders 8-bit pixel layers when targeting `.oma`, and refuses same-file overwrite:

```sh
omadesign --convert photograph.NEF.omaphoto --output developed.tif
omadesign --convert photograph.dng --output photograph.jpg
```

## When

Zoom to 100% tiles to judge sharpness before exporting (don't judge fine grain solely on the 1600-pixel preview). Commit your crop with `C` and `Enter` and set any rotation (like 90° in Detail) before hitting Export. Export 16-bit TIFF or PNG whenever a printer or second editor needs extra headroom, 8-bit JPEG for slides or web pages, and **Place in Design** the moment you are ready to mask the shot and set type over it inside your `.oma`.

## Why

Exporting an uncropped sensor frame with a "crop later" note invites print mistakes, and silently cramming a 16-bit RAW inside a design project bloats `.oma` files while obscuring where the real negative lives. Giving PNG/TIFF honest 16-bit RAW channels, keeping JPEG and Place in Design strictly 8-bit, and keeping every write off the original camera file makes delivery predictable.

For client handoffs and print prep, do you still archive 16-bit TIFFs, or are 16-bit PNGs covering more of your pipeline now?
