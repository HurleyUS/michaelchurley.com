---
id: T102
title: Open layered foreign docs
slug: omadesign-0-5-8-open-layered-foreign-docs
excerpt: File → Open reads layered PSD, PSB, XCF, every PDF page, PDF-compatible AI, OpenRaster, SVG, and Affinity via the optional bridge. Each file opens in its own tab at its size. Save writes a .oma and leaves the source.
tags: [omadesign, 0.5.8, import]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-open-layered-foreign-docs/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-open-layered-foreign-docs/og.png
---

## Who

Nobody moves to a Linux design studio with an empty hard drive. You have client `.psd` and `.psb` files, multi-page `.pdf` decks, Illustrator `.ai` artwork, GIMP `.xcf` stacks, OpenRaster `.ora` archives, `.svg` icons, and Affinity files sitting in project folders. I built layered open for operators who want those files to open at their real dimensions (a 3300×5100 poster stays 3300×5100) without mangling the source file on disk.

## What

`File → Open` (`Ctrl+O`) reads foreign layered formats directly into Omadesign's native layer tree, running heavy channel decodes off the frame loop so the UI stays responsive. Every import opens in its own tab as unsaved work while leaving the original file completely untouched.

Here is the honest breakdown of what comes across and where the boundaries sit:

- **PSD and PSB** (native layered reader): groups, names, placement, visibility, opacity, blend modes, pixel masks, and supported Normal color overlays survive. Text and smart objects arrive as the saved pixel layers—the type tool does not reconstruct live text from Photoshop pixels.
- **PDF and PDF-compatible `.ai`:** every page imports as an artboard with paths, supported text, images, and optional-content layers. Private Illustrator data is not reconstructed; if PDF-compatible pages are blank, the tab is blank and the note explains why. Encrypted PDFs must be resaved without password protection first.
- **Older PostScript `.ai`, EPS, and PS:** routed through locally installed Ghostscript inside a private temporary directory into PDF, then imported. If Ghostscript is missing, Omadesign prints setup guidance instead of faking a reader.
- **OpenRaster (`.ora`):** opens pixel layers and groups from `stack.xml`.
- **SVG and SVGZ:** opens objects, names, transforms, text, images, and supported masks; scripts, animation, and foreign content are skipped.
- **GIMP `.xcf`** (native reader): pixel layers, groups, names, visibility, opacity, offsets, supported blends, and applied layer masks become native layers. Live text, layer effects, paths, and floating selections are not reconstructed, high bit depth becomes 8-bit RGBA, and there is no `.xcf` writer—export OpenRaster or PSD to return to GIMP.
- **Affinity (`.afdesign`, `.afphoto`, `.afpub`, `.aftemplate`, `.afpackage`):** handled through an optional GPL converter you install once via `./scripts/setup-affinity-import.sh` (kept separate so the Rust binary stays MIT, and never auto-downloaded). Vectors, text, pixels, groups, visibility, opacity, masks, and artboards can cross via SVG; adjustments and history often do not. Your file manager can offer Open With without hijacking your existing defaults.
- **Camera RAW:** not a layered document tab—RAW files route straight to the Photo persona.

## Where

Use `Ctrl+O` (`File → Open`) from any tab, or drop a layered file directly onto the canvas or welcome screen. Check **View → Document conversion notes** immediately after opening to see every unsupported feature or conversion explicitly listed. When you press `Ctrl+S` (or `Ctrl+Shift+S` for Save As), Omadesign writes a new `.oma` master beside the original, carrying those conversion notes along so they survive across sessions.

## When

Open foreign files whenever you need to inspect or continue work from Photoshop, Illustrator, GIMP, or Affinity. Read **View → Document conversion notes** before assuming a text layer is live—if the note says text landed as pixels, edit the pixels or set fresh type with `T`. Press `Ctrl+Shift+S` to save your `.oma` master while keeping the original PSD, PDF, `.xcf`, or Affinity file untouched in case you need to hand it back upstream.

## Why

Listing a format in an Open dialog is not a license to pretend 100% feature parity or to overwrite a client's master file on save. Opening at original dimensions, recording every conversion gap in persistent notes, keeping optional bridges explicit, and writing edits exclusively to a new `.oma` protects both the incoming archive and your sanity.

Which legacy format gives you the most grief when moving projects onto Linux—Photoshop smart objects, Illustrator private data, or Affinity files?
