---
id: T091
title: Personal vs project palettes
slug: omadesign-0-5-8-personal-vs-project-palettes
excerpt: Palettes are Personal across your work or Project in the current folder. Name a palette, filter it, add the current color, the selection, or a hex including #RRGGBBAA, then click a swatch onto Fill or Stroke.
tags: [omadesign, 0.5.8, palettes]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-personal-vs-project-palettes/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-personal-vs-project-palettes/og.png
---

## Who

Every designer who juggles personal experiments alongside client brand kits has accidentally polluted one swatch book with the other—adding a client's forest green to a global app palette or dropping a personal test ink into a client folder. I built Omadesign's explicit **Personal** vs **Project** palette split for operators who want one clean UI panel backed by two strictly separate books on disk.

## What

The **Palettes** sidebar divides swatches into two non-overlapping scopes with zero silent cross-copying:

- **Personal:** Travels with you across all your work when no client kit is in play (for example, `"My ink"`).
- **Project:** Bound directly to the `.omacolors` file inside the active project folder (for example, `"Fieldwork"`). Unsaved documents without a folder show **Choose a project** first so a project book has a real address on disk.

Both books share the exact same fast gestures:

- **Create, name, and filter:** Click `+ Palette`, give it a clear name with **Rename**, and store multiple named palettes in the collection. One filter box searches by both palette name and hex string (typing `173F35` finds `#173F35` immediately).
- **Three ways to add swatches:** **+ Current color** captures the active swatch; **From selection** harvests fill and stroke colors directly from selected artwork; or paste a hex value and click **+**. Alpha travels right inside the string—6 digits (`#RRGGBB`) for opaque chips and 8 digits (`#RRGGBBAA`, such as `#D97C5B80`) for translucent varnishes, shadows, or overlays without a second opacity field. Older RGBA palette objects still load and upgrade cleanly to hex on Save.

```text
#RRGGBBAA
```

- **Targeted apply and per-swatch actions:** Arm **Fill** or **Stroke** and click a swatch to paint selected artwork—or **right-click** any swatch to apply it straight to **Stroke** without flipping the target first. Each swatch's `···` menu lets you replace it with the current color, copy its hex, or remove it.
- **Explicit write boundary:** Applying a swatch is an artwork edit on the document undo stack; adding, replacing, or removing swatches is a palette edit committed only when you click the palette **Save** button (never via artwork `Ctrl+S`, and palette Save never saves the `.oma`—quit prompts separately if either is dirty).

## Where

Open the **Palettes** sidebar inside Design and check the **Personal** / **Project** toggle at the top before adding chips:

```text
+ Palette
```

Project saves write directly to `.omacolors` in your project directory; Personal saves update your user-wide book.

## When

Select **Personal** for inks and utility ramps you reuse across side projects, and **Project** the moment you paste hex codes from a client brand email or pull fills off a client mockup with **From selection**. Right-click swatches whenever you want quick stroke swaps while keeping **Fill** armed. Remember to hit palette **Save** when your chips are right and `Ctrl+S` when the artwork changed.

## Why

When a design tool blurs global swatches and project libraries into one ambiguous list, client colors leak everywhere and translucent chips lose their alpha channel on export. Putting **Personal** and **Project** right up front, encoding alpha natively in `#RRGGBBAA`, and keeping swatch saves separate from `.oma` saves keeps every brand kit intentional.

How do you keep your personal go-to colors separated from client-specific palettes without constantly re-importing swatch files?
