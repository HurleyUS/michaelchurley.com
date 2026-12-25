---
id: T107
title: PSD PSB bridge
slug: omadesign-0-5-8-psd-psb-bridge
excerpt: PSD and PSB open through a native layered reader and export as RGB 8-bit layers. Groups, names, masks, blends, and supported Normal color overlays can survive. Text and smart objects arrive as saved pixels.
tags: [omadesign, 0.5.8, psd]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-psd-psb-bridge/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-psd-psb-bridge/og.png
---

## Who

I built the PSD/PSB bridge for Linux designers and production operators who still receive layered Photoshop files from clients, agencies, or legacy archives and cannot afford a flat composite masquerading as a layered open. When you open a PSD outside Photoshop, you already know the three things that can degrade — type, smart objects, and layer styles — and you want a tool that tells you straight up what survived and what turned into pixels while keeping your groups, names, and masks intact.

## What

Omadesign ships a native layered `.psd` and `.psb` reader and writer inside the single Linux binary, with zero Photoshop dependency and no shelling out.

On import (`File → Open` via `Ctrl+O` for a new tab at original dimensions, or `Place` via `Ctrl+Shift+P` to bring nested layers and masks into the current document):

- **Channel decoding:** Decodes raw, RLE, ZIP, and ZIP with prediction across Grayscale, RGB, and CMYK documents at 8, 16, or 32 bit. Because Omadesign edits in 8-bit RGBA, higher bit depths reduce with a conversion note, CMYK conversion is approximate, and embedded ICC profiles are not applied.
- **Structure that survives:** Groups, Unicode layer names, placement including negative offsets, visibility (hidden layers stay hidden), opacity, supported blend modes, and pixel masks with placement, default fill, and density. Mask feathering is not supported, and clipping relationships bake into editable pixel masks (the mask stays real, but the live clip link to the base layer does not).
- **Effects and masks:** Supported Normal color overlays import as editable native color effects; other adjustments, fills, and effects are noted in conversion notes rather than recreated. Vector masks use their stored cached pixel mask when present, with a note when unavailable.
- **Text and smart objects:** Import as the rendered raster pixels Photoshop saved inside the file. You can move, mask, and paint those layers, but you cannot click them with `T` to edit the original words or open an embedded smart object. Retype on a new text object with project fonts when words need to change.

On export, Omadesign writes layered 8-bit RGB PSD or PSB files with separate layers, groups, pixel masks, offsets, and supported color overlays. Vectors, live text, transforms, and other effects render into individual pixel layers, and opaque canvas paper exports as a background layer. History states do not travel.

Independent checks with `psd-tools`, nine focused codec tests covering masks and groups, a real 37 MB PSD, and independent Photoshop samples verified that supported color overlays stayed editable after export, original layer pixels remained unchanged, and saved composites matched pixel for pixel.

## Where

The same native codecs power both the desktop studio and the headless CLI:

- **Desktop:** `Ctrl+O` to open, `Ctrl+Shift+P` to place, `Ctrl+Shift+S` to save a `.oma` master beside the source PSD, and **View → Document conversion notes** to inspect every reduction.
- **CLI:**
  - `omadesign --inspect artwork.psd`
  - `omadesign --convert artwork.oma --output artwork.psd`

Same-file conversion is refused so `--convert` never overwrites the input PSD. Both Open and Place leave the source PSD modification time untouched.

## When

Use this workflow whenever a layered Photoshop deliverable hits your desk:

1. Press `Ctrl+O` on the `.psd` or `.psb` and walk the layer stack to verify groups, hidden options, opacity, blend modes, and negative-offset masks.
2. Open **View → Document conversion notes** immediately so you know exactly which type layers, smart objects, bit-depth reductions, or effects were reduced.
3. Press `Ctrl+Shift+S` and save a `.oma` master beside the untouched PSD. Use `T` to set new live copy when text needs edits.
4. When handing a layered file back to a Photoshop user, export 8-bit RGB PSD or PSB and keep the `.oma` as your editable source for vectors and live text.

## Why

A trustworthy file bridge beats a magic promise that silently shifts colors or flattens your stack. Hard safety bounds protect the process from hostile or runaway files: **64 megapixels**, **512 MiB** decoded working budget, **8,192 layers**, and **64 group levels**. Files past those bounds are refused cleanly so you can split them in Photoshop or open a flattened delivery instead.

The limits stay explicit: export is strictly 8-bit RGB (never 16-bit or CMYK), ICC profiles are not applied for press proofing, and live PSD type or embedded smart objects stay as their saved rasters unless you rebuild them in the `.oma`.

When a client hands you a heavy PSD on Linux, which layer feature matters most to survive the round trip — masks, groups, or blend modes?
