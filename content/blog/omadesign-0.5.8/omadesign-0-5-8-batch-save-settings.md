---
id: T074
title: Batch save settings
slug: omadesign-0-5-8-batch-save-settings
excerpt: After a paste, Ctrl+S writes a .omaphoto sidecar for every selected photo. The batch is one Undo and one Redo. Categories travel on their own.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-batch-save-settings/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-batch-save-settings/og.png
---

## Who

I built this workflow for photographers and hybrid design operators grading a full roll of frames who hit `Ctrl+S` by reflex and expect every selected photo's grade—not just the one hero image in the viewer—to survive a quit without mangling the original camera files.

## What

After pasting adjustments across a set of photos in the Photo persona, pressing:

```
Ctrl+S
```

runs **Save settings** and writes a lightweight `.omaphoto` sidecar file beside every photo in the current selection (for example, `photo.png` gets `photo.png.omaphoto`, and `chair.NEF` gets `chair.NEF.omaphoto`). The original camera file stays untouched, and the sidecar stores only the grade—not the image pixels.

Key mechanics to rely on:

- **Selection defines the batch:** Even if the viewer is still focused on the hero frame, every selected photo receives an updated `.omaphoto` sidecar. Watch the selection count before hitting `Ctrl+S`.
- **Single-step batch history:** Pasting Light, Color, and a tone curve onto thirty photos creates one Undo (`Ctrl+Z`) and one Redo (`Ctrl+Shift+Z`) in Photo's own history stack (separate from Design history). Ordinary single-photo slider moves still record one step at a time, and re-applying identical values adds no duplicate undo step.
- **Independent adjustment categories:** **Light / tone**, **Color**, **Effects** (the detail group), **tone curve**, **color mixer**, and **color grading** travel independently. Saving writes only what you sent—a frame that received Light keeps its own color mixer, and crop and rotation stay off unless you explicitly enabled them on paste.
- **Loaded selection vs. folder jobs vs. export:** A whole-folder apply writes `.omaphoto` sidecars directly to disk in the background, so those are already saved when the job finishes. Pasting onto photos loaded in the Library lives in session memory until `Ctrl+S`. Batch save does not batch-export—JPEG, PNG, and TIFF exports still process the active photo in the viewer at full developed resolution (with crop and rotation, in the background; RAW PNG and TIFF preserve 16-bit channels).
- **Safe failure and quit order:** Failed saves keep your edits marked unsaved so you can retry, and slider moves made while a save is still in flight remain marked unsaved. Quitting prompts for unsaved photo settings first (**Save all**, **Discard**, or **Cancel**), waits for writes to complete, and only then prompts for palettes and artwork. Opening a sidecar reports missing originals, changed originals, or invalid settings without replacing your currently open photo; opening an original with unusable sidecar settings loads default development with a note.

## Where

Every `.omaphoto` file lives directly beside its matching original image on disk, paired by filename (`chair.NEF` and `chair.NEF.omaphoto`). Reopen either the original or the sidecar through **File → Open**, drag-and-drop, or **Photo → Library → ··· → Open photo or settings…**—just keep the pair in the same folder. Saving a Design `.oma` never stores RAW sources or `.omaphoto` settings; placing a photo into Design creates an 8-bit developed pixel layer with its own Undo, while the RAW and sidecar stay your 16-bit linear develop source.

## When

Grade your hero frame, press `Ctrl+Shift+C` to copy, select your target frames with `Ctrl`-click, `Shift`-click range, or `Ctrl+A`, press `Ctrl+Shift+V` to paste only the categories you want (leaving crop and rotation off unless framing matches), verify the selection count, and hit `Ctrl+S`. If you want to test or revert the whole application, one `Ctrl+Z` pulls it off every selected frame at once.

## Why

Catalog-only writes and per-frame save prompts make batch photo grading fragile—you either forget to flush sidecars to disk or burn twelve undos trying to reverse one bad sync. Pairing sidecar writes directly to the active selection with single-step batch Undo and strict quit ordering keeps your original pixels safe and your grades durable on disk.

When you batch-grade a shoot, do you copy tone and color together upfront or keep color grading separate per scene?
