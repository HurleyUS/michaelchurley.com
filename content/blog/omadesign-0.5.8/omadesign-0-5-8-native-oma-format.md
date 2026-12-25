---
id: T101
title: Native oma format
slug: omadesign-0-5-8-native-oma-format
excerpt: A .oma is JSON, PNG-packed rasters, and a motion clip in one file. Version 5 carries frames, auto-layout, constraints, and opt-in cloud metadata. Save imports as .oma to keep the editable document and the conversion notes.
tags: [omadesign, 0.5.8, oma]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-native-oma-format/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-native-oma-format/og.png
---

## Who

I build local-first design tools on Linux out of Western NC, and I want my working file to be one thing I can copy with `cp`, track with `git`, and open tomorrow with live type, named layers, and intact pixels. If you came from Illustrator's `.ai`, Photoshop's `.psd` or `.psb`, or Affinity's `.afdesign`, `.afphoto`, and `.afpub`, you know the pain of opaque packages, stray thumbnail caches, lock files, and older builds quietly stripping features they do not recognize.

## What

A `.oma` file is Omadesign's single working document: inspectable JSON, PNG-packed rasters, and a motion clip packed together. One file holds the entire layer tree—groups, vectors, layout frames, comments, text, pixels, masks, effects, pages, and import conversion notes—with zero sibling `.png` files or external motion clips to lose.

Omadesign 0.5.8 reads `.oma` formats 1 through 6, with explicit version boundaries so older builds fail closed instead of silently stripping work:

- **Version 5** carries layout frames, auto-layout (`Stack children`), child constraints, and opt-in cloud metadata saved after a push. Builds older than 0.5.0 cannot open version 5 files. Documents carrying the 0.5.4 gradient format require 0.5.4 or later and will not read cleanly in 0.5.3.
- **Format 6** triggers only when a document uses object masks or inside/outside strokes, forcing older format-5 readers to refuse the file rather than drop those features silently. Documents without those features stay format 5 compatible.

What stays outside `.oma` by design:

- Camera RAW sensor data and Photo develop settings live in `.omaphoto` sidecars next to the original photo; using Place in Design stores the placed 8-bit pixel layer inside `.oma`, not the raw mosaic.
- Brand kits live beside the document as `.omacolors`, `.omatype`, and `.omabrand/`. Saving artwork into another folder copies the project fonts used by the text into that folder's `.omabrand/fonts/`, and recovery snapshots carry those faces too so text still shapes properly after recovery.

## Where

Save and reopen happen directly on local disk with no account or remote service required. Even when opt-in cloud metadata lives inside the file, the local `.oma` remains the document of record.

- **Desktop:** Open a foreign PSD, PDF, SVG, `.xcf`, or Affinity file with `Ctrl+O` (`File → Open`). It opens in its own tab at original dimensions as unsaved work while leaving the source file untouched. Press `Ctrl+Shift+S` (`Save As`) to write the editable `.oma` master alongside the original—including conversion notes you can revisit anytime under `View → Document conversion notes`. Press `Ctrl+S` to save subsequent edits; use `Ctrl+E` for PNG export or the dedicated PDF, SVG, PSD, and OpenRaster writers for delivery.
- **Welcome screen:** `Your Work` scans your home directory for `.oma` files sorted by modification time while skipping hidden directories, Trash, and symlinks.
- **CLI:** Run headless `--inspect` to dump JSON for canvas size, pages, layer metadata, and import notes. Convert foreign files into native `.oma` with the exact same reader the desktop uses:

```sh
omadesign --convert artwork.afphoto --output artwork.oma
```

Same-file conversion is refused so a CLI convert never overwrites your source file.

## When

Save to `.oma` the moment you import a foreign file and want to keep both the editable layer tree and its conversion notes across sessions. Stay on format 5 automatically for standard vectors, frames, and layouts, and expect the automatic jump to format 6 as soon as you add object masks or inside/outside strokes. Re-save with `Ctrl+S` as your master throughout editing, and export separately only when you are ready to hand off deliverables.

## Why

One native binary needs one honest working format. I refuse to scatter rasters across sidecar folders, hide document structure behind a proprietary binary wall, or let an older version open a file just to delete an object mask behind my back. Packing JSON, PNG rasters, and motion into one readable `.oma`—and bumping the version number only when a silent strip would destroy artwork—keeps the source files safe, the losses visible, and the local disk in charge.

When a design app opens a newer file format, would you rather it fail closed on the spot or open with unsupported features quietly stripped out?
