---
id: T084
title: Export animated SVG
slug: omadesign-0-5-8-export-animated-svg
excerpt: File → Export animated SVG… writes animated transforms and stroke and fill reveals, and it keeps masks and effects. Text is outlined in that file. The .oma text stays editable.
tags: [omadesign, 0.5.8, motion]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-export-animated-svg/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-export-animated-svg/og.png
---

## Who

I built my web-motion delivery around **Export animated SVG…** because when a developer asks for a vector mark that actually moves on a webpage—complete with masks, effects, and exact typography—shipping a heavy video or an After Effects plugin workaround is the wrong answer.

## What

Running:

```
File → Export animated SVG…
```

opens the native save dialog (strictly local, zero uploads) and writes a delivery SVG that captures every animation channel from the **Motion** timeline:

- **Full channel fidelity:** Exports keyed `X`, `Y`, `rotation`, `scale`, and `opacity` transforms alongside **stroke reveal** (`Draw stroke`) and **fill reveal** (`Fill up`). The native canvas preview, animated SVG, and Lottie share those exact reveal channels so what you preview with `Space` matches the exported file.
- **Masks and effects survive:** Unlike **Export Lottie…** (which stops with a clear error on pixel layers, layer masks, and effects), animated SVG keeps masks and effects intact so masked marks and styled compositions ship without getting stripped down to naked shapes.
- **Text outlined in the export only:** Exported headlines and copy are converted to glyph outlines so reveals follow exact letter geometry and render identically on any visitor's machine without requiring installed fonts or questionable web-font embedding—just like project fonts on static SVG export. Inside your `.oma` document, text stays 100% live and editable with the **Type** tool (`T`).
- **Clear split from stills and master files:** Still **PNG**, **JPEG**, and static **SVG** exports always render the rest pose regardless of where the playhead sits. Treat the exported animated SVG as a delivery artifact and keep the `.oma` as your editable source—edit words or keyframes in `.oma` and re-export rather than round-tripping the SVG back in.

## Where

The animation tracks, rest pose, live text, masks, and effects all live together inside one `.oma` file in the **Motion** persona, and **File → Export animated SVG…** writes a standalone `.svg` to any local folder you pick.

## When

Preview your clip in **Motion** with `Space` (and press `Home` to check the rest pose), save the `.oma` first, then run **File → Export animated SVG…** and give it a delivery filename distinct from your working file. Reach for animated SVG specifically whenever a composition uses masks, effects, or pixel layers that **Export Lottie…** rejects. If a headline word changes later, edit it live with `T` in your `.oma` and export again.

## Why

Outlining type inside the working file destroys editability, while leaving live SVG text elements in a delivery SVG risks font fallbacks that break glyph reveals on a visitor's browser. Outlining glyphs only on export, keeping masks and effects intact, and keeping still exports locked to the rest pose gives you crisp vector motion on the web without ever sacrificing your editable `.oma` master.

When shipping animated vector marks to the web, do you prefer standalone animated SVGs that preserve masks and effects, or shape-only Lottie JSON?
