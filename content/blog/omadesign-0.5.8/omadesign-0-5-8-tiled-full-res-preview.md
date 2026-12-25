---
id: T072
title: Tiled full-res preview
slug: omadesign-0-5-8-tiled-full-res-preview
excerpt: The first view is a preview whose long edge is at most 1600 pixels. Zoom in and full-resolution tiles fill in from a background develop. The preview stays up until those tiles exist.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-tiled-full-res-preview/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-tiled-full-res-preview/og.png
---

## Who

I built tiled full-res previews for photographers grading large RAW files on Linux laptops who refuse to stare at a blank frozen window while an entire 26-megapixel sensor uploads to the GPU just so they can nudge Exposure. You want live sliders immediately on open, crisp sensor detail when you zoom to 100%, and zero stale tiles flashing back from an older slider move or the previous photo.

## What

Photo keeps three separate layers in memory inside the session: the **linear LibRaw decode** (retained so Reset and Undo change settings without re-running LibRaw), the **develop settings**, and a bounded **1600-pixel long-edge preview**:

```
Ctrl+0   fit
Ctrl+1   100%, ask for full-resolution tiles
pinch, Ctrl+scroll, Alt+scroll   zoom
Space, Hand, middle-drag, two-finger scroll   pan
```

How the pipeline behaves:

- **Instant bounded first draw:** Opening a large RAW (like a `6246 × 4170` RAF) renders an aspect-preserved preview capped at a **1600-pixel** long edge (smaller JPEGs under 1600px never upscale). The develop header, histogram, sliders, Shortcut HUD, and Auto light are immediately interactive. (Decoder limits still apply: files over **64 megapixels** or **512 MiB** are rejected.)
- **On-demand background tiles:** Zooming in (`Ctrl+1`, pinch, `Ctrl+scroll`, or `Alt+scroll`) asks a background worker to develop full-resolution detail and uploads **only the visible tiles** to the GPU. The scaled preview stays on screen until tiles arrive so the viewport never flashes empty, and panning (`Space`, Hand, middle-drag, or two-finger scroll) keeps full pointer responsiveness while fetching new visible regions.
- **Strict stale-result rejection:** If you tweak Exposure or Highlights — or switch to another photo in the library — while a background tile job is running, any late tiles from the older photo or older adjustment are discarded automatically instead of painting over your current grade.
- **Honest Before & Auto light:** Holding **Before** uses the exact same tiled display path so you can compare default development vs. your grade at 100% zoom with the same stale-result protection. **Auto light** measures the 1600px preview for speed — zoom in and refine sliders if full-res highlights disagree.
- **Full resolution on output:** Neither **Export** (JPEG/PNG/TIFF, crop and rotation included) nor **Place in Design** (8-bit layer) inherits the 1600px preview cap; both develop at full resolution in the background, and **Save settings** writes tiny `.omaphoto` numbers without saving tiles.

## Where

Tiled previewing runs automatically inside the **Photo** persona whenever you open a RAW or high-res image, keeping the UI thread free for panning, zooming, and slider adjustments.

## When

1. Drop a heavy RAF or DNG into Photo and grade Exposure and Temperature immediately on the live 1600px fit view (`Ctrl+0`).
2. Press `Ctrl+1` on an eye, fabric weave, or distant sign to pull full-resolution tiles for the visible viewport while continuing to pan freely.
3. Adjust Highlights right at 100% — see the immediate preview direction while stale tiles drop and fresh full-res tiles catch up behind it.
4. Step to the next frame in the library without waiting for the previous photo's worker, then **Export** or **Place in Design** knowing full developed resolution is always used.

## Why

Blocking the pointer on a full-sensor GPU upload makes photo grading miserable on everyday hardware, while letting late worker jobs paint over a new slider position makes the preview lie. Capping initial display at 1600px, streaming only visible tiles off the UI thread, and discarding stale finishes keeps the studio fast and truthful at every zoom level.

When you check sharpness on a RAW shoot, do you inspect at `Ctrl+1` on every keeper or only after roughing in exposure on the fit view?
