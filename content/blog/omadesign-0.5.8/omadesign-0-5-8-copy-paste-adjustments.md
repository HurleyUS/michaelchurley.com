---
id: T073
title: Copy paste adjustments
slug: omadesign-0-5-8-copy-paste-adjustments
excerpt: Copy a developed look with Ctrl+Shift+C and paste it onto a Library selection with Ctrl+Shift+V. Crop and rotation stay off unless you turn them on.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-copy-paste-adjustments/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-copy-paste-adjustments/og.png
---

## Who

I built my batch photo-grading flow around selective copy and paste because when you shoot a product set or a room under consistent light, you want the hero grade copied across the whole roll—without accidentally pasting the hero's horizontal crop onto every vertical frame.

## What

In the **Photo** persona, two chords copy a frozen snapshot of your current grade and selectively paste it onto any Library selection:

```
Ctrl+Shift+C   Copy adjustments (frozen snapshot at press time)
Ctrl+Shift+V   Paste… (opens category checkboxes)
```

Here is how the mechanics stay safe and predictable:

- **Frozen snapshot:** **Copy adjustments** (`Ctrl+Shift+C`) captures the hero's settings at that exact press—tweaking the hero afterward does not mutate the copied snapshot until you copy again.
- **Viewer vs. Library batch selection:** In the Library, `Ctrl`-click toggles individual frames, `Shift`-click selects a range, and `Ctrl+A` selects every loaded photo. The active viewer can stay on your reference hero while the selection count shows exactly how many photos will receive the paste.
- **Selective categories with Crop and Rotation OFF by default:** **Paste…** (`Ctrl+Shift+V`) lets you pick **Light / tone**, **Tone curve**, **Color**, **Effects** (the **Detail** group from the Develop panel—clarity, dehaze, grain, vignette), **Color mixer**, **Color grading**, **Crop**, and **Rotation**. **Crop** and **Rotation** start unchecked (and status confirms they are excluded) so each frame keeps its own framing unless you explicitly opt in.
- **Single-step Undo and Photo-scoped clipboard:** Pasting onto the entire selection creates a single Undo step, and re-applying identical values adds no duplicate undo entry. The chord runs exclusively inside Photo—it works even when the system clipboard is empty, leaves copied Design logos or text on your system clipboard untouched, and never reaches into Design artwork on another tab (typing inside text fields still uses normal copy/paste).
- **Non-destructive session vs. sidecar save:** Paste applies settings in Photo's session history without rewriting camera originals (`table.RAF` stays untouched) and without auto-saving sidecars. When photos have originals on disk, pressing `Ctrl+S` writes `.omaphoto` sidecars beside each selected file (`photo.png` and `photo.png.omaphoto`). Samples or pasted images without an original file on disk can wear adjustments in-session, though they cannot write a sidecar.

## Where

Everything happens inside the **Photo** persona of the single Omadesign binary—using the **Develop** panel (where **Before** shows default development, **Auto light** offers a quick initial balance, and RAW exposure and white balance run on the 16-bit linear source) alongside the **Library** filmstrip.

## When

Drop a folder of images (imports run in the background so you can grade immediately), finish your hero frame, press `Ctrl+Shift+C`, select the matching frames in the Library (`Shift`-click or `Ctrl`-click to skip frames you graded by hand), confirm the selection count, press `Ctrl+Shift+V`, leave **Crop** and **Rotation** unchecked (and uncheck **Effects** or **Color mixer** if noise floors or specific hue shifts don't match), apply, and press `Ctrl+S` once you are ready to write `.omaphoto` sidecars to disk.

## Why

Bundling framing into a tone-and-color paste ruins half a shoot in one click, and writing one undo entry per frame makes reversing a bad batch paste miserable. Keeping the copied look frozen, defaulting Crop and Rotation off, preserving your system clipboard, and grouping the entire paste into one undo step lets you grade rolls fast with zero collateral damage.

Which develop category do you exclude most often when syncing a grade across a shoot—Crop, Effects/Detail, or Color mixer?
