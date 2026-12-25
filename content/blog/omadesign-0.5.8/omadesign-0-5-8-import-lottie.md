---
id: T086
title: Import Lottie
slug: omadesign-0-5-8-import-lottie
excerpt: Import Lottie… places a shape-layer Lottie on the timeline. The importer covers a basic shape subset. Keep the .oma for the full editable animation. Still exports remain the rest pose.
tags: [omadesign, 0.5.8, motion]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-import-lottie/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-import-lottie/og.png
---

A Lottie JSON is a delivery format, not an After Effects project file—and pretending otherwise leads to silent substitutions and broken client promises. In Omadesign 0.5.8, **Import Lottie…** brings basic shape-layer Lotties directly onto your Motion timeline as editable shapes and keyframes while staying upfront about the subset boundary.

## Who

I built Lottie import for motion designers, brand operators, and front-end builders who receive a Bodymovin shape-layer JSON with no source comp attached and need it on a local timeline beside their poster artwork—with zero cloud library links or After Effects dependency.

## What

**Import Lottie…** parses a basic shape-layer Lottie JSON into native objects and animation tracks inside your current `.oma` document:

- **What imports**: Basic shape layers and the timeline tracks Omadesign understands, landing right on the Motion timeline where `Space` plays, `Home` and `End` jump, the repeat icon loops, dragging a diamond retimes a key, clicking a diamond and pressing `Delete` removes that key, and `K` keys transforms on a selection.
- **Honest subset ceiling**: Bodymovin JSON carries far more dialect features than a basic shape importer promises to rebuild. Lotties packed with unsupported effects, images, or non-shape layer types will not magically reconstruct a full After Effects comp—what fits arrives cleanly as editable shapes and keys; what sits outside the subset does not pretend to fit.
- **Keep `.oma` as the working master**: **Export Lottie…** writes Bodymovin 5.x shape animation with trim paths and fill masks. If you authored the motion in Omadesign, always reopen your `.oma` rather than round-tripping through JSON (export → import → export never increases fidelity). The imported JSON stays untouched on disk as your delivery original.
- **Rest pose rule holds for stills**: Importing a Lottie never switches still exporters to "current frame." PNG, JPEG, and static SVG exports always render the document's rest pose regardless of playhead position. Use **Export animated SVG…** or **Export Lottie…** from the File menu to ship motion out again.

## Where

Two entry points bring a Lottie onto the canvas—no external plugins or cloud services required:

```text
Import Lottie…
```

- Use **Import Lottie…** from the menu to choose a `.json` file via the native file dialog.
- Or drag and drop a Lottie `.json` directly onto the canvas (file suffix decides drop behavior: layered documents open, ordinary images place, `.oma` opens, Lottie `.json` imports).

## When

Follow a safe save-first workflow whenever importing external motion JSON:

1. Save your `.oma` poster first so you have a clean rollback point if the JSON is the wrong file.
2. Run **Import Lottie…** (or drop the `.json` onto the canvas), switch to **Motion**, and press `Space` to preview and scrub the tracks that arrived.
3. Retime keyframes by dragging diamonds, remove stray keys with `Delete`, or press `K` to add transform keys on selected shapes.
4. If half an After Effects comp is missing, stop there—the basic shape subset ended, so either request the source comp or rebuild the remaining motion natively with presets and keys.
5. Save your `.oma` (`Ctrl+S`) to preserve the editable result, then re-export Lottie or animated SVG for delivery (knowing any PNG export remains the rest pose).

## Why

Stating the basic shape-subset ceiling plainly prevents the worst trap in motion handoffs: telling a client you can tweak a compiled JSON before checking what actually survives import. Putting shape-layer Lotties directly onto the same `.oma` timeline—while keeping still exports locked to the rest pose and leaving the original JSON untouched—gives you a fast, honest local path when a JSON is all you were handed.

When a client sends you a Lottie JSON without the source project file, how often is it simple shape animation versus something you end up rebuilding from scratch?
