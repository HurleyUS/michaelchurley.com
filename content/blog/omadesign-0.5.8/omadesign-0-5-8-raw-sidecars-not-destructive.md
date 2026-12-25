---
id: T140
title: RAW sidecars not destructive
slug: omadesign-0-5-8-raw-sidecars-not-destructive
excerpt: Save settings writes .omaphoto beside the camera file and leaves the pixels alone. Whole-folder apply writes sidecars only. Place in Design when the grade should enter the poster.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-raw-sidecars-not-destructive/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-raw-sidecars-not-destructive/og.png
---

## Who

I designed the Photo sidecar model for photographers and designers who want a single Linux binary for RAW grading and poster layout without ever worrying that hitting `Ctrl+S` will overwrite a camera file. If you appreciate Lightroom's non-destructive sidecars and Camera Raw's separation between grade and baked pixels, you want that exact safety boundary here too.

## What

In Omadesign's Photo persona, saving never touches the original image bytes — it writes a tiny sibling `.omaphoto` sidecar containing settings only.

- **Built-in LibRaw 0.22.2 decoder:** Opens DNG, CR2, CR3, NEF, NRW, ARW, RAF, ORF, RW2, PEF, and the format guide's extended family list directly inside the binary (no external converter or download). Produces 16-bit linear sRGB with camera white balance, color matrix, honored orientation, and automatic brightness off. Decode limits are **64 megapixels**, **512 MiB** input, and a **120-second** cooperative cancel. JPEG XL DNG, GPR, EIP, and R3D are not supported, and multi-image RAWs develop only the first image with a note.
- **Fast preview, honest Before:** The display preview caps at a **1600-pixel** long edge until you zoom in (`Ctrl+1` at 100% fills in full-resolution tiles; `Ctrl+0` fits; hold `Space` to pan). **Before** shows the default development, not the embedded camera JPEG. Rendering does not try to match Lightroom, Capture One, or in-camera JPEGs, and does not recreate lens corrections or proprietary camera looks.
- **Sibling sidecars:** **Save settings** (`Ctrl+S` saves selected photos' settings) writes a name-matched file like `DSC_0001.NEF.omaphoto` recording source size and modification time, with no pixels embedded. Resume from either file via **File → Open**, drag-and-drop, or **Photo → Library → ··· → Open photo or settings…**. If the original is missing, changed, or settings are invalid, an explicit settings open fails without replacing the current photo, while opening the original shows default development and a note. Failed saves keep your edits for retry, and quitting prompts **Save all**, **Discard**, or **Cancel** for unsaved photo settings before palettes and artwork.
- **Copy/paste and presets:** **Copy adjustments** (`Ctrl+Shift+C`) and **Paste adjustments** (`Ctrl+Shift+V`) selectively carry light, color, detail, tone curve, color mixer, and color grading (crop and rotation stay off by default) as one Undo step; later edits to the source do not alter a copied look. Presets save as `.omapreset` files holding adjustment values only, with no pixels or source identity.
- **Whole-folder apply:** From **Library → … → Browse folder…**, open a representative frame to verify decode, copy its look or pick **Presets… → Use preset…**, then choose **Apply adjustments → Whole folder → Write settings for N photos**. Runs in the background, stays inside that single directory with zero recursion, never loads the whole shoot into memory, leaves pixels untouched, preserves excluded categories, supports Cancel and Undo, preserves/reports externally changed files, and caps at **10,000 photos** and **32 MiB** of settings history.
- **Explicit export and Design handoff:** Export full-resolution JPEG (8-bit), PNG (16-bit for RAW), or TIFF (16-bit for RAW) including crop and rotation. **Place in Design** explicitly bakes an **8-bit** layer into your poster as one Undo step.

## Where

Sidecars live right next to their camera files in your shoot folder (`something.CR3` and `something.CR3.omaphoto`), keeping matching filenames. Reusable looks live in your preset library as `.omapreset` files, and placed 8-bit layers live inside your `.oma` document (which never embeds the RAW).

## When

1. Drop a CR3 or other RAW onto Photo, grade exposure and white balance on 16-bit linear data, and hit `Ctrl+S` — confirm the camera file's size and timestamp are untouched and `.omaphoto` sits beside it.
2. Select a range in the library with `Shift-click`, copy (`Ctrl+Shift+C`), paste (`Ctrl+Shift+V`) with crop unchecked, and hit `Ctrl+S` to write sidecars (`Ctrl+Z` undoes the batch paste cleanly).
3. For an entire shoot folder, browse it, open one frame that actually decodes, apply **Whole folder**, and cancel if anything looks off.
4. When a graded frame belongs on a poster, click **Place in Design**. If you re-grade later from the sidecar, place again and delete the old layer.

## Why

Putting Photo and Design in the same binary makes `Ctrl+S` dangerous unless Photo's save means "write sidecar settings, never overwrite camera pixels." Keeping the sidecar bound to file size and modification time (not a sensor-data hash), refusing recursion on whole-folder apply, and making **Place in Design** an explicit 8-bit handoff protects your negatives while letting one studio finish the poster.

How do you organize your shoot folders so selects, rejects, and sidecars never step on each other?
