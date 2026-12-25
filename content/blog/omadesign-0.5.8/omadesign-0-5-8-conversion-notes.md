---
id: T105
title: Conversion notes
slug: omadesign-0-5-8-conversion-notes
excerpt: View → Document conversion notes lists what an import dropped or converted. The notes stay in the .oma. Affinity-only features, live Photoshop type, smart objects, effects, and private Illustrator data stay unrebuilt.
tags: [omadesign, 0.5.8, import]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-conversion-notes/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-conversion-notes/og.png
---

## Who

I rely on **Document conversion notes** every time I open a foreign PSD, `.ai`, `.xcf`, OpenRaster, or Affinity file from a client or archive—because clicking through a one-time modal and discovering a week later that a shadow vanished or live type flattened into a bitmap is how production mistakes happen.

## What

**View → Document conversion notes** maintains a persistent, per-document record inside the `.oma` listing every feature an import (or export fallback) converted, approximated, or dropped. It does not magically rebuild proprietary features—it documents the exact gap for the specific file in front of you:

- **Affinity (via optional bridge):** Vectors, text, pixels, groups, visibility, opacity, masks, and artboards can import via SVG, while most adjustments, live effects, publishing structures, custom profiles, and edit history are not retained and multi-spread files can fail.
- **Photoshop (`.psd` / `.psb`):** Live text and smart objects import as the pixel layers already stored in the file. A supported Normal color overlay can become an editable native color effect, while other adjustments, fills, and effects are not recreated. Mask feathering is unsupported, and clipping is baked into an editable pixel mask so base edits no longer propagate through a live clip.
- **Illustrator (`.ai`):** Reads PDF-compatible artwork (or older PostScript via Ghostscript). Live effects, symbols, and appearance stacks that exist only in Illustrator's private editing data are not reconstructed. If an `.ai` file has blank PDF-compatible pages (verified blank in independent PDF renderers too), it opens blank with a note—export a PDF or SVG containing the artwork from Illustrator first.
- **Other readers and export fallbacks:** High bit depth reducing to 8-bit RGBA, unmapped blend modes displaying as Normal, GIMP live text and layer effects importing as pixels, and OpenRaster vectors and text importing as per-layer pixels all record notes instead of silently substituting. PDF export fallbacks also write notes whenever editability is reduced (such as a rasterized group), rather than quietly dropping effects or collapsing gradients to flat color.
- **Headless parity:** `omadesign --inspect` includes import notes in its JSON output, and `omadesign --convert artwork.psd --output artwork.oma` writes a separate `.oma` while printing the exact same notes to `stderr`.

## Where

Notes are stored right inside the `.oma` file—accessible anytime through **View → Document conversion notes** even after saving (`Ctrl+S` / `Ctrl+Shift+S`), quitting, reopening, or moving the `.oma` to another machine. Opening never overwrites the original PSD, `.ai`, `.xcf`, or Affinity source on disk.

## When

Press `Ctrl+O` to open any foreign file and check **View → Document conversion notes** before making your first edit. If a note says text arrived as pixels, don't hunt for a caret—retype on a fresh `T` layer (using your project font kit if you have one). If an effect wasn't recreated, don't stack another effect assuming the first is live. When batch-converting from a script, read `stderr` and keep `artwork.psd` whenever `stderr` is non-empty. Before sending an exported PDF to press, check export fallback notes too so you know the `.oma` remains your master.

## Why

A file extension showing up in **File → Open** is never a promise of 100% parity with another vendor's private data model. Recording every loss permanently inside the `.oma`—and matching that exact output on CLI `stderr`—eliminates silent flattens and tells you immediately when to hang onto the original source file.

When you inherit a complex PSD or `.ai` from another studio, what silent conversion loss has bitten you hardest in the past?
