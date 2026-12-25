---
id: T142
title: Import honesty export choice
slug: omadesign-0-5-8-import-honesty-export-choice
excerpt: Open PSD, PDF, SVG, ORA, XCF, Affinity through the bridge, and RAW. Conversion notes stay in the .oma. Export PNG at 1× 2× 3×, SVG, Lottie, PSD, PDF, and ORA. There is no native AI or Affinity writer.
tags: [omadesign, 0.5.8, files]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-import-honesty-export-choice/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-import-honesty-export-choice/og.png
---

An import that succeeds silently and drops an effect you only catch during a client review is worse than an error. In Omadesign 0.5.8, every importer leaves your source file untouched, writes conversion notes permanently inside the `.oma`, and hands you real compiled exporters—never a fake `.ai` or `.af` writer.

## Who

I built this file-exchange contract for designers and Linux operators who inherit client PSDs, multi-page PDFs, Illustrator files, SVGs, GIMP XCFs, Affinity documents, and camera RAWs, and need clear visibility into what stayed editable and what converted before they ship.

## What

`File → Open` (or `Ctrl+O`) opens each foreign file in its own tab at original dimensions without modifying the source on disk. Every unsupported or converted feature is saved right inside the `.oma` and inspectable anytime via **View → Document conversion notes**:

- **PSD and PSB**: Import preserves groups, names, placement, visibility, opacity, blends, pixel masks, and supported Normal color overlays; text and smart objects arrive as their saved pixels, while unsupported effects, fills, and adjustments write notes. Export writes RGB 8-bit layered PSD/PSB (vectors and live text render into pixel layers).
- **PDF, AI, EPS, and PostScript**: PDF import builds artboards per page, paths, supported text, images, and optional-content groups (complex text can become editable outlines). `.ai` reads the PDF-compatible stream (or older PostScript via Ghostscript, which also handles EPS/PostScript if installed); Illustrator private data, symbols, and live effects are not reconstructed. PDF export writes pages, paths, images, opacity, and optional-content layers (text becomes outlines while `.oma` keeps live text; effects are never silently dropped or collapsed into a single gradient color, fallback images are capped, and backdrop-dependent blending can rasterize a page with a note).
- **SVG and SVGZ**: Import keeps objects, hierarchy, names, transforms, text, images, and supported masks (scripts, animation, and foreign content are skipped). Export keeps vectors, linear and radial stops, and outlines project fonts while `.oma` keeps live text; shape and conic gradients export as image patterns capped at `4096` pixels per side.
- **OpenRaster (`.ora`) and GIMP (`.xcf`)**: ORA round-trips pixel layers and groups (vectors/text render per layer on export; unsupported Porter-Duff modes are rejected rather than quietly mapped to Normal). `.xcf` imports pixels, groups, masks, and supported blends (high bit depth becomes 8-bit RGBA with a note; live text, effects, and paths are not reconstructed). There is no `.xcf` writer—send GIMP an ORA or PSD.
- **Affinity bridge**: Requires running `./scripts/setup-affinity-import.sh` once on a machine with the pinned converter's dependencies (never downloads during import). Legacy and newer containers are partial; adjustments, live effects, publishing structure, and history do not come across as native edits. There is no `.afdesign`, `.afphoto`, or `.af` writer—hand Affinity a PDF, SVG, or PSD.
- **Camera RAW**: Opens in Photo with `.omaphoto` sidecars beside the camera original; Photo exports JPEG, PNG, or TIFF, and Place into Design drops an 8-bit layer.
- **Export matrix (`File` menu / `Ctrl+E`)**: PNG at `1×`, `2×`, and `3×`, JPEG, SVG, animated SVG, Lottie JSON, layered PSD/PSB, PDF, and OpenRaster. Lottie targets shape animation and errors out on pixel layers, masks, and effects (use animated SVG to keep them); static PNG, JPEG, and SVG export the rest pose while the clip stays in `.oma`. There is **no native `.ai` or `.af` writer**.

## Where

Open files interactively via `Ctrl+O`, drag-and-drop onto the welcome screen (layered documents open, ordinary images place, `.oma` opens), and inspect logs under **View → Document conversion notes**. Run the exact same codecs headlessly from the terminal (writing `.oma`, `.svg`, `.png`, `.jpg`, `.psd`, `.psb`, `.pdf`, or `.ora` with notes on `stderr` and refusing same-file overwrite):

```sh
omadesign --inspect artwork.psd
omadesign --convert artwork.oma --output artwork.pdf
omadesign --convert artwork.oma --output artwork.ora
```

## When

Make reading conversion notes a reflex on every foreign import:

1. Press `Ctrl+O` on a layered PSD, open **View → Document conversion notes** to see which type layers arrived as pixels, save your `.oma` (leaving the original PSD untouched), and export PDF or ORA when handing off.
2. Open a multi-page PDF to get one artboard per page, check which text stayed live versus outlined paths, and export SVG or `2×` PNG as needed.
3. Open an SVG, tweak nodes with `A`, export again, and check notes if any mask had to rasterize.
4. For Affinity files, run `./scripts/setup-affinity-import.sh` once, open the `.afdesign`, read notes, save `.oma`, and hand back PDF or SVG.
5. For camera RAWs, stay in Photo (or run `omadesign --inspect photograph.NEF` to read metadata without writing a sibling file), and place or export only when you need pixels.

## Why

A file format listed in an Open dialog is never a magic guarantee that another vendor's private data survived intact. Storing conversion notes permanently inside `.oma`, refusing same-file CLI overwrites, never rewriting imported originals, and refusing to ship fake `.ai`, `.af`, or `.xcf` writers keeps your working master honest from first open to final handoff.

Which incoming client format—layered PSD, PDF-backed AI, Affinity, or SVG—gives you the most surprises when moving files into a new studio?
