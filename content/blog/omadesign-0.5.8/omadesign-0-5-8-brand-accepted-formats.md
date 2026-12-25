---
id: T096
title: Brand accepted formats
slug: omadesign-0-5-8-brand-accepted-formats
excerpt: A brand bank takes PNG, JPEG, WebP, TIFF, BMP, GIF, SVG, and .oma. SVG uses the supported import subset. Save bank copy… clones the bank, its name, and its nested folders to another project.
tags: [omadesign, 0.5.8, brand]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-brand-accepted-formats/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-brand-accepted-formats/og.png
---

## Who

I rely on this format contract whenever a client hands over a mixed brand zip—web PNGs, print TIFFs, JPEGs, WebPs, legacy BMPs or single-frame GIFs, SVG marks, and native `.oma` files—and I want a local cupboard that stays honest about what it can place as vectors and can clone cleanly into a spinoff project.

## What

A brand bank inside `.omabrand/` accepts exactly the formats the placer knows how to bring onto the canvas:

```
.png  .jpg  .jpeg  .webp  .tif  .tiff  .bmp  .gif  .svg  .oma
```

The Brand sidebar organizes those files with three filter chips:

- **Image:** PNG, JPEG, WebP, TIFF, BMP, and GIF (placed as raster images).
- **SVG:** Imported through Omadesign's supported SVG import subset. Simple vector marks come in as vectors, while complex SVG features may not carry over. Both the background tile thumbnail and placement use that same importer, while the bank keeps your original SVG bytes intact on disk so you can still open them in another editor. When a mark relies on vector structure outside the SVG subset, keep and place the native `.oma` file instead.
- **omadesign:** Native `.oma` files place as editable artwork—shapes stay shapes, text stays text, and masks and motion tracks travel along with fresh object IDs. `Ctrl+Z` removes the placement in one step, and the bank file itself stays untouched.

To duplicate a bank into another project folder without flattening `logos/print` into a pile of filename collisions, run:

```
··· → Save bank copy…
```

That native dialog clones the entire `.omabrand/` cupboard—display name, nested folders, assets, typography kit, and font files under `.omabrand/fonts/`—while leaving the source project untouched. Share copied font files only under their license terms.

## Where

Every bank lives as plain files inside `.omabrand/` right in your project folder rather than an opaque package format. **Save bank copy…** copies `.omabrand/`, the typography kit, and its fonts into the destination project folder, but it intentionally does not copy `.omacolors`. Swatches live beside the bank in `.omacolors` (and role names live in `.omatype` pointing to `fonts/…` inside `.omabrand/`). If you copy a project by hand instead of using **Save bank copy…**, turn hidden files on so all three—`.omabrand/`, `.omatype`, and `.omacolors`—travel together.

## When

Use **··· → Add assets…** when unpacking a client brand folder; your originals stay where they were, and copies land inside `.omabrand/`. Drag a tile to drop at the pointer, or double-click to center it on the selected artboard (or document center if none is selected). When a spinoff job needs the same kit, run **··· → Save bank copy…** to clone the cupboard, then switch to **Palettes** and run **Export collection…** to write `.omacolors` into the destination if the swatches should come along too (on **Load palettes…**, conflicting names get suffixes—save the palette so the merge sticks).

## Why

Listing formats the canvas cannot actually place creates dead tiles you only discover under deadline, and pretending complex SVG filters import losslessly leads to broken exports. Keeping the accepted list tied directly to the placer, keeping SVG bytes untouched while staying upfront about the import subset, and giving **Save bank copy…** a clean nested-folder clone command keeps multi-project brand work predictable on disk.

When a client sends an SVG full of obscure filters, do you clean it into a native `.oma` master once or keep a raster fallback beside it in your brand folder?
