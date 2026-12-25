---
id: T076
title: Whole folder apply
slug: omadesign-0-5-8-whole-folder-apply
excerpt: Browse a folder, apply a copied look or a preset to the whole folder, and write one .omaphoto per photo in the background. Pixels stay untouched. Subfolders stay out.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-whole-folder-apply/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-whole-folder-apply/og.png
---

## Who

I built **Whole folder apply** for photographers who organize shoots by directory and refuse to pay the RAM tax of loading a thousand RAWs into a catalog filmstrip just to sync one lighting look. When a shoot lives in `2026-04-client/raw` alongside separate `selects` and `exports` subfolders, you want to stamp `.omaphoto` sidecars onto that exact directory in the background without touching pixels or recursively trampling sibling folders.

## What

Whole folder apply writes name-matched `.omaphoto` sidecars (such as `frame_0042.RAF.omaphoto` beside `frame_0042.RAF`) directly to disk in the background:

```
Library → … → Browse folder…
```

How the batch job protects your files and memory:

- **Zero pixel writes & zero full-shoot RAM load:** Camera files stay byte-for-byte identical, and Omadesign never loads the entire folder of images into memory just to write small settings files.
- **Strict non-recursive scope:** `N` counts only supported photo filenames sitting **directly inside the browsed directory**. Subfolders (`selects`, `rejects`, `exports`, etc.) stay completely out until you browse them intentionally as their own jobs.
- **Representative RAW check first:** Filename recognition finds candidates, not a guarantee that every camera body decodes — so open one representative RAW from the folder first, verify the look on real pixels, copy with `Ctrl+Shift+C` (or pick a saved `.omapreset` via **Presets… → Use preset…**), then run **Apply adjustments → Whole folder → Write settings for N photos**.
- **Selective category preservation:** Uses the same category checkboxes as Paste adjustments. Light/tone can apply while **Effects** (detail group), tone curve, color mixer, and color grading only overwrite when selected — and **crop and rotation stay off by default** so existing per-frame crops survive untouched. Existing invalid or mismatched sidecars are surfaced and reported instead of silently stomped.
- **Immediate sidecar save, live progress, Cancel, and batch Undo/Redo:** Unlike pasting onto a loaded Library selection (which still requires `Ctrl+S`), Whole folder writes land saved immediately (note: this writes settings only, not N exported JPEGs — Export remains active-photo only). You get on-screen progress, per-file error visibility, **Cancel** to stop remaining files cleanly, and batch **Undo/Redo** that restores prior sidecars while refusing to overwrite any sidecar modified externally outside the job.

## Where

Run it from the **Photo** persona via **Library → … → Browse folder…**, writing `.omaphoto` sidecars straight next to each camera file in that single chosen directory.

## When

1. Put the shoot you want graded in one directory (keeping rejects or exports in separate folders).
2. In Photo, open **Library → … → Browse folder…** and point it at that shoot directory.
3. Open one representative RAW, dial the grade, press `Ctrl+Shift+C` (or pick **Presets… → Use preset…**), open **Apply adjustments → Whole folder**, confirm the `N` count, and click **Write settings for N photos**.
4. Watch progress in the background — hit **Cancel** if anything looks wrong, or hit **Undo** to roll back completed sidecars as one batch without touching any externally edited file.
5. If a subfolder genuinely needs the same look, browse that subfolder explicitly so it gets its own `N`, progress bar, and undo batch.

## Why

A recursive batch tool feels thorough right up until it overwrites your carefully culled `selects/` or `exports/` directory, and loading a full shoot into RAM just to write tiny text settings wastes time and battery. Keeping Whole folder strictly single-directory, backgrounded, non-destructive, and batch-undoable matches how folder-first photographers actually work.

Do you prefer applying a base lighting grade across a whole shoot folder via a saved `.omapreset` or copying off a hero frame with `Ctrl+Shift+C`?
