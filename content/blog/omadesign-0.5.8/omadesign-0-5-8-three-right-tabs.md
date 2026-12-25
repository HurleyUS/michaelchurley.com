---
id: T089
title: Three right tabs
slug: omadesign-0-5-8-three-right-tabs
excerpt: The right sidebar is three tabs. Inspect for the selected artwork, Palettes for reusable colors, and Brand for logos, images, fonts, and other assets.
tags: [omadesign, 0.5.8, palettes]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-three-right-tabs/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-three-right-tabs/og.png
---

## Who

I built the three-tab right column for working designers on laptops and tiled Linux windows who are done playing panel safari across floating 2004 palettes or juggling three separate apps just to grab a brand green and a client logo. If you like how Affinity Publisher keeps resources and object inspection in one window — and want that same tight reach across vectors, layout, pixels, photo, and motion inside one binary with zero cloud login — this is the column.

## What

The right sidebar holds three fixed tabs inside one scrolling column:

```
Inspect · Palettes · Brand
```

- **Inspect:** Everything about the currently selected artwork — fill, stroke, type, geometry, and properties — whether you selected a vector in Design, text on a Layout frame, or a keyframed shape in Motion. Edits here belong to the `.oma` document Undo stack (`Ctrl+Z`).
- **Palettes:** Reusable swatches split explicitly into **Personal** (colors kept across all jobs) and **Project** (colors stored with the current project folder, with the folder button available to switch directories). Build named palettes, filter swatches, add the current color or the selection's fill/stroke, type hex codes, and click a swatch with Fill or Stroke armed. Palettes have their own **Save**, intentionally separate from saving the `.oma`.
- **Brand:** Your local folder-based asset cupboard — load or create a bank, add files, filter tiles, drag logos/images/SVGs/`.oma` pieces onto the canvas (placing a copy so `Ctrl+Z` undoes the placement while leaving the bank file intact), and manage **Typography** (font files copied into the project, roles like Heading and Body, applied to selected or next-created text). Even from **Photo**, double-clicking a brand asset lands it cleanly in Design.
- **Compact-screen friendly:** On short laptop or tiled windows, the **Brand** tab scrolls cleanly so long asset names never shove **Add** or **Save** off the bottom of the screen, and the canvas stays put.

## Where

The three tabs stay docked along the right edge across every persona in the single Omadesign window (the Shortcut HUD at the bottom tracks your tool while **Inspect** tracks your object). From the Welcome screen, **Projects → recent**, **Edit brand…**, and **+ Project** open the exact same local brand cupboard before a document is even open.

## When

1. Open any `.oma` and use **Inspect** to dial fills, strokes, and type on selected artwork (`Ctrl+Z` walks every document edit back).
2. Switch to **Palettes**, pick **Personal** or **Project**, add or filter a swatch, click it with Fill or Stroke armed, and hit the palette **Save** when updating the library.
3. Switch to **Brand**, filter for a client mark or font role, drag a tile onto the artboard (or hit `Ctrl+Z` if placed in the wrong spot — the original asset stays untouched in the folder).
4. Switch personas (for example into **Motion**) knowing the right column stays right where you left it instead of getting hijacked by the timeline.

## Why

Splitting document undo from library saves — and local project folders from personal swatches — stops you from accidentally mutating a client palette when you meant to tweak one poster, or wondering why `Ctrl+Z` did not delete a file out of a brand bank. Keeping **Inspect**, **Palettes**, and **Brand** in one predictable, zero-login column lets you finish a whole job without leaving the window.

Do you spend more of a layout session parked on **Inspect**, or bouncing back and forth between **Palettes** and **Brand**?
