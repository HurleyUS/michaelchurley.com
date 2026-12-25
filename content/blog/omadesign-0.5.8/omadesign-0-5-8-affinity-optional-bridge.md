---
id: T108
title: Affinity optional bridge
slug: omadesign-0-5-8-affinity-optional-bridge
excerpt: Affinity files open through the optional converter from setup-affinity-import.sh. Vectors, text, pixels, groups, masks, and artboards can come across. Adjustments and history often do not. The app does not download the converter.
tags: [omadesign, 0.5.8, affinity]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-affinity-optional-bridge/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-affinity-optional-bridge/og.png
---

## Who

I wrote this bridge workflow for designers and operators who have real `.afdesign`, `.afphoto`, and `.afpub` archives sitting on local disks and want to pull editable layers into Omadesign without pretending a partial importer is magic. If you are migrating working files off Affinity and still need honest conversion notes instead of a silent flat preview, this is the path I use.

## What

Once installed, the optional Affinity bridge lets **File → Open** (`Ctrl+O`) read `.afdesign`, `.afphoto`, `.afpub`, `.aftemplate`, and `.afpackage` files through a pinned external converter, plus the newer `.af` container via upstream Affinity V3 work. Supported vectors, text, pixel layers, groups, visibility, opacity, masks, and artboards import via SVG into a tab at the source dimensions. The original Affinity file stays untouched, and saving (`Ctrl+Shift+S`) writes a `.oma` that retains the import notes.

A few concrete details and limits I keep front and center:

- **Setup command:** Run once from the Omadesign source tree:

```sh
./scripts/setup-affinity-import.sh
```

- **Dependencies:** Inkscape's Python modules plus Python `zstandard`, `Pillow`, and `NumPy`. Without them, the bridge is not active, and Omadesign will never download anything in the background on open.
- **Format-9 raster tiles:** A separate GPL compatibility module reads floating-point channel tiles (including constant-one alpha tiles), which brought a real Affinity Photo test file from four image objects up to seven with no conversion exceptions. Channels convert to 8-bit RGBA, values outside `0–1` clip, and custom profile transforms are not applied—this is not HDR-preserving, and the import report states that explicitly.
- **Verification boundaries:** Legacy Designer fixtures and real `.afdesign` and `.afphoto` files have been exercised, while no real unified `.af` fixture was verified in this change. General fidelity is not established for `.afpub`, `.aftemplate`, `.afpackage`, or unified `.af`, and multi-spread documents can fail.
- **Non-document files:** `.afassets`, `.afbrushes`, `.afstyles`, `.afpalette`, and `.afmacro` are resource packs and will not open as layered documents. `.afbook` references chapter files, and `.afpackage` is a document plus resource folders (not necessarily a renameable ZIP) whose linked resources must remain reachable on disk.
- **Headless CLI:** `omadesign --inspect artwork.afdesign` outputs JSON containing canvas size, pages, layer metadata, and import notes; `omadesign --convert artwork.afphoto --output artwork.oma` writes the `.oma` and prints notes to `stderr` (same-file conversion is refused).
- **Place and desktop integration:** **Place** (`Ctrl+Shift+P`) imports an Affinity file into the current document with nested layers and masks intact. Dropping an Affinity document onto the canvas or welcome screen opens it as a layered document. File manager **Open With** works without replacing Affinity as your default double-click app.

## Where

The MIT-licensed Omadesign binary stays clean and separate from Inkscape's converter and `scripts/affinity-bridge/`, which are GPL programs. Setup preserves their source and license files on disk. Inside the app, you inspect what made it across and what got dropped in **View → Document conversion notes**, and you save your editable `.oma` beside the original `.afdesign` or `.afphoto` without overwriting the source.

## When

Run `./scripts/setup-affinity-import.sh` once when you actually need to bring Affinity files onto your Linux box. On each import, check the layer tree first—verify groups, masks, artboards, and whether text stayed editable text (some complex text turns into outlines)—and then read **View → Document conversion notes**. Adjustments, live effects, publishing structures, custom profiles, and edit history are commonly dropped. If a Publisher file, template, or package misses badly, export PDF or SVG from Affinity and open that instead (PDF import is native and needs no script). When you need to send work back out, export PDF, SVG, or PSD from the `.oma`—there is no native writer for `.af`, `.afdesign`, `.afphoto`, or `.afpub`.

## Why

Quietly swallowing GPL code into an MIT binary or phoning out for an unpinned downloader on first click breaks trust and licensing discipline. A local-first tool has to respect its own binary boundary and tell the truth about partial imports: keep the original Affinity file, make the bridge an explicit opt-in, and put every dropped adjustment or clipped channel right in the conversion notes so you never ship a silent flatten by mistake.

When you pull an old `.afdesign` or `.afphoto` archive into a new editor, which dropped feature—live adjustments, custom profiles, or multi-spread layouts—hurts your workflow most?
