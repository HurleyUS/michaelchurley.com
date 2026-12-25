---
id: T106
title: Export matrix
slug: omadesign-0-5-8-export-matrix
excerpt: Export writes PNG at 1×, 2×, and 3×, plus JPEG, SVG, animated SVG, Lottie JSON, layered PSD and PSB, PDF, and OpenRaster. Layers a format cannot keep may become pixel layers, with notes. There is no native .af or .ai writer.
tags: [omadesign, 0.5.8, export]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-export-matrix/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-export-matrix/og.png
---

Your `.oma` file is the master. Everything else is a compiled export target, and I refuse to ship fake native writers that slap an `.ai` or `.afdesign` extension onto a partial fallback and hope nobody notices.

## Who

I built this export matrix for working designers, front-end engineers, and local-first Linux operators who hand files off to Photoshop, Illustrator, Affinity, GIMP, print shops, and motion players without running Creative Cloud or an Affinity runtime in the background. If you have ever been burned by a "save as AI" option that quietly wrote a PDF with a lying extension, you know why every writer here is named straight up—along with what this binary will not emit.

## What

Omadesign 0.5.8 compiles every export writer directly into the same local binary:

- **PNG at 1×, 2×, and 3×**: Flat raster delivery, including scaled variants for high-DPI screens. `Ctrl+E` triggers the PNG export path across studios; in Photo, `Ctrl+E` writes the developed PNG from the photo pipeline at full resolution with crop and rotation applied.
- **JPEG**: Flat raster delivery when file size matters and you do not need transparency.
- **SVG**: Vector delivery for the web. Project-font text is drawn as vector outlines so typography survives machines that lack your font kit, while your `.oma` keeps live editable text.
- **Animated SVG and Lottie JSON**: Motion deliveries beside the static list. `File → Lottie` brings Lottie motion back in; Lottie JSON takes it out to a player.
- **Layered PSD and PSB**: RGB, 8-bit, with separate layers. Vectors, native text, transformations, and effects that the PSD writer cannot preserve as live objects render into individual pixel layers. A supported color overlay can stay editable, and opaque canvas paper exports as a background layer.
- **PDF**: Writes pages, paths, raster images with alpha, opacity and blending, and optional-content layer metadata (names, order, visibility, and locks). Text becomes vector outlines. Gradients, masks, effects, and complex compositing render at document resolution into the affected layer or group, while unaffected vector layers remain editable paths. A rendered group becomes one named PDF layer, hidden layers keep their visibility state, and backdrop-dependent pass-through can force a whole page to render. Every fallback writes a conversion note. Fallback images are bounded at 64 megapixels each and a 512 MiB total pixel budget.
- **OpenRaster (`.ora`)**: Follows the public 0.0.6 layout with layers, `stack.xml`, a merged preview, and a thumbnail no larger than 256×256. Vector artwork renders per layer, and a masked or effected group becomes one pixel layer for round-tripping to GIMP or any other ORA reader.
- **Layout frame export**: `File → Export frame PNG / SVG / HTML` exports the selected frame as PNG, SVG, or an HTML snapshot of that frame (not a full website and not a print format).

There is **no native writer** for `.af`, `.afdesign`, `.afphoto`, `.afpub`, `.ai`, or `.xcf`. Installing the optional Affinity bridge only adds an importer; it never turns into an exporter.

## Where

Every interactive export runs from the active studio via `Ctrl+E` or the `File` menu, while Layout's single-screen snapshots live under `File → Export frame PNG / SVG / HTML`. You inspect rasterization fallbacks in `View → Document conversion notes`.

From the terminal, headless conversion writes `.oma`, `.svg`, `.png`, `.jpg` or `.jpeg`, `.psd`, `.psb`, `.pdf`, and `.ora`:

```sh
omadesign --convert poster.oma --output poster.pdf
```

Same-file headless conversion is refused on purpose, so `--output` cannot overwrite the `.oma` master you still need.

## When

Finish your edits in the `.oma` and hit `Ctrl+S` first, then export only the delivery file the downstream tool actually opens:

- Hit `Ctrl+E` for a 1× PNG at document pixels (or developed full-res PNG in Photo), and use 2× or 3× PNG for Retina/HiDPI targets or JPEG when transparency is unnecessary.
- Export SVG for web logos and verify project-font text converted to paths; edit copy back in `.oma` and re-export when wording changes.
- Export PDF for press or Illustrator, then check `View → Document conversion notes` so you know which layers stayed live paths and which fell back to pixels.
- Export PSD or PSB for Photoshop (knowing text becomes pixels in the output, as noted), OpenRaster or PSD for GIMP, and Lottie JSON or animated SVG to match your motion player.
- Hand Affinity a PDF, SVG, or PSD, and hand Illustrator a PDF or SVG—never overwrite the original files you imported, because import never touched them.

## Why

Silent data loss wrecks production handoffs. When a destination format cannot natively represent a layer, group, or effect, Omadesign renders that layer into pixels and logs a conversion note rather than quietly dropping the effect and handing you a broken file that looks clean on the surface. Keeping `.oma` as the single editable source of truth and sticking to real compiled interchange writers—PDF, SVG, PSD, PSB, OpenRaster, Lottie, PNG, JPEG—means you always know what stayed live, what rasterized, and where to reopen tomorrow.

Which interchange format in your own handoff pipeline—PDF, layered PSD, SVG, or OpenRaster—causes the most silent surprises today?
