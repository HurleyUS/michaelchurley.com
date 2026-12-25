---
id: T110
title: OpenRaster GIMP
slug: omadesign-0-5-8-openraster-gimp
excerpt: OpenRaster imports and exports layers, stack.xml, a merged preview, and a thumbnail. GIMP .xcf opens in a native reader and does not write back. Text and effects arrive as pixels. Keep the .oma. Send ORA or PSD back.
tags: [omadesign, 0.5.8, openraster]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-openraster-gimp/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-openraster-gimp/og.png
---

## Who

If you work in Linux open-source pipelines alongside GIMP or Krita, you have folders full of `.xcf` files and layered `.ora` archives. I built native OpenRaster round-tripping and a native `.xcf` reader so you can open GIMP stacks without launching GIMP, keep your master work in `.oma`, and send clean layered files back without ever emitting a corrupt half-baked `.xcf`.

## What

Omadesign 0.5.8 splits GIMP and OpenRaster cleanly along what the binary can defend reliably:

- **OpenRaster (`.ora`) import and export (0.0.6 ZIP/XML spec):**
  - Imports pixel layers, groups, offsets (including negative offsets), names, visibility, opacity, isolation, and supported blend modes. Hidden layers stay hidden, 16-bit PNG channels convert to 8-bit RGBA with a note, imported pass-through group opacity applies to descendants with a note, and layer locks can ride in an Omadesign XML extension (which other apps may ignore).
  - Exports a strict spec-compliant archive: uncompressed `mimetype` entry first, followed by `stack.xml`, `mergedimage.png`, and a thumbnail no larger than `256×256`. Vector layers render to individual pixel layers clipped to the document canvas; a masked or effected group bakes to one pixel layer. Translucent native pass-through groups add a note warning that overlapping children may composite differently—use isolated groups when cross-app compositing fidelity matters.
  - Strict safety limits: ZIP entries read directly in memory without extracting to the filesystem (blocking path traversal), with a 512 MiB cap for archive, expanded data, and aggregate pixels, plus a 32,768-pixel side limit and 64-megapixel ceiling. Unsupported blend modes and non-PNG extended layer payloads are rejected outright instead of silently rewritten to Normal.
  - Cross-checked both directions against independent Python `zipfile`, XML, and Pillow fixtures—not just self-testing reader against writer.
- **GIMP `.xcf` native reader (import only):**
  - Follows GIMP's XCF spec without spawning GIMP: supports 32-bit and 64-bit pointers and RLE, uncompressed, or zlib tiles. Prefers 8-bit RGB, grayscale, and indexed documents; higher precision reduces to 8-bit RGBA with a note.
  - Brings in pixel layers, groups, names, visibility, opacity, offsets, supported blends, and applied layer masks. Live GIMP text, layer effects, paths, and floating selections are not reconstructed; unmapped blends display as Normal and record a note. Verified with independently encoded fixtures including bounded rejection of oversize inputs.
  - **No `.xcf` writer:** Omadesign never overwrites or writes `.xcf`. Keep your `.oma` as master (and keep the original `.xcf` if GIMP still needs live text), and export `.ora` or `.psd` to go back to GIMP.

## Where

On the desktop, press `Ctrl+O` (or drag and drop onto the canvas or welcome screen) to open `.xcf` or `.ora` at its native dimensions in a fresh tab. Use `Ctrl+Shift+P` (Place) instead when you want to composite one into your current document. Check **View → Document conversion notes** to inspect any rasterized text, reduced precision, or unmapped blends. Press `Ctrl+Shift+S` to save your `.oma` master beside the original.

The CLI uses the exact same readers and writers, printing notes to `stderr` (and saving them inside `.oma` outputs) while refusing same-file conversion:

```sh
omadesign --inspect artwork.xcf
omadesign --convert artwork.oma --output artwork.ora
```

## When

Open `.xcf` when pulling legacy GIMP artwork into Omadesign, read the conversion notes immediately, and set fresh live text with `T` rather than hunting for a live-GIMP-text toggle. When collaborating back with GIMP or Krita, keep groups isolated (or accept the single-layer bake on masked/effected groups) and export OpenRaster `.ora`—or `.psd` if the downstream shop prefers Photoshop interchange.

## Why

Writing a partial `.xcf` exporter that mangles GIMP's tile internals, effect stacks, or text engine would destroy trust on day one. Refusing to write `.xcf`—and refusing to silently rewrite unsupported OpenRaster blends to Normal—keeps the interchange boundary honest, verifiable, and safe against malformed archives.

When moving layered files between GIMP, Krita, and other Linux editors, do you reach for OpenRaster `.ora` first or fall back to `.psd`?
