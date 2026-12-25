---
id: T092
title: Palette save export
slug: omadesign-0-5-8-palette-save-export
excerpt: Palette Save is its own write, separate from the artwork. Load palettes… merges and suffixes name clashes. Export one palette or the whole collection. Duplicate and remove are there.
tags: [omadesign, 0.5.8, palettes]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-palette-save-export/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-palette-save-export/og.png
---

## Who

Every designer has hit `Ctrl+S` on a poster, closed the laptop, and discovered the next morning that the new brand red only lived in RAM because swatches lived outside the document. I built Omadesign's palette save and export flow for builders who share color kits across multiple `.oma` files, diff JSON in Git, and refuse to let an incoming swatch import overwrite an existing `"Ink"` palette.

## What

Personal palettes and project `.omacolors` files sit outside the `.oma` document on purpose, so palette persistence stays explicitly decoupled from artwork saves:

- **Dedicated Save button:** Artwork `Ctrl+S` never rewrites `.omacolors`, and clicking **Save** in the Palettes tab never saves the `.oma`. Two files, two dirty flags, two controls. On quit, Omadesign prompts **Save all**, **Discard**, or **Cancel** for unsaved palettes before asking about the artwork—and keeps the app open if a library write fails or conflicts.
- **Non-destructive merge on load (`··· → Load palettes…`):** Incoming palettes merge alongside your existing collection without deleting anything. Colliding names (such as two `"Ink"` palettes) receive numbered suffixes so both remain visible. A load lives in session memory until you click **Save**—skip Save (reload saved colors or discard on quit) to abandon a mistaken import cleanly.
- **Readable JSON export and flexible import:** Use **Export selected palette…** for one palette or **Export collection…** for the entire book (writing a copy to any path without overwriting `.omacolors`). Full files use simple, diffable JSON with 6-digit opaque hex and 8-digit translucent hex (like `#D97C5B80`):

```json
{
  "version": 1,
  "palettes": [
    { "name": "Fieldwork", "colors": ["#173F35", "#F5EBDC", "#D97C5B80"] },
    { "name": "Ink", "colors": ["#202420", "#FFFFFF"] }
  ]
}
```

The loader also opens older RGBA palettes (upgrading them to hex on the next Save), a single handwritten `{ "name", "colors" }` object, or a bare array of hex strings so you can bootstrap a kit from a script or text editor.
- **Built-in housekeeping:** **Duplicate** creates a variant palette and **Remove** deletes a palette from the collection—both stay pending until you click **Save**. Removing a swatch never strips colors already applied to objects on the canvas; applied fills stay as values.

## Where

All palette persistence lives in the **Palettes** sidebar—not in the `File` menu beside your poster. Project palettes write to the dot-prefixed `.omacolors` JSON file in your project folder (enable hidden files when checking on disk). Click:

```text
Save
```

inside the Palettes tab to commit chips, duplicates, removals, or loaded merges, and use the `···` menu for **Load palettes…**, **Export selected palette…**, and **Export collection…**.

## When

Press the palette **Save** right after adding chips, duplicating a palette before an experiment, removing dead-end swatches, or confirming a merged import via `··· → Load palettes…`—and save your poster with `Ctrl+S` separately whenever the artwork changed. Save your panel first before hand-editing `.omacolors` in a text editor so you do not trigger an external-change conflict.

## Why

Collapsing swatch writes into document `Ctrl+S` means saving one poster could accidentally mutate a shared project color kit for every other file in the folder. Keeping palette Save explicit, making imports merge safely with collision suffixes, and using plain hex JSON you can read and script keeps reusable brand colors clean and versionable.

Do you keep your reusable brand swatches inside each design document, or do you maintain a separate JSON/swatch file per project?
