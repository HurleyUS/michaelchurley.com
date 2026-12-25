---
id: T078
title: Photo navigation
slug: omadesign-0-5-8-photo-navigation
excerpt: In Photo, hold Space or use Hand to drag. Middle-drag and two-finger scroll pan. Pinch, Ctrl+scroll, and Alt+scroll zoom. Ctrl+0 fits. Ctrl+1 is 100%.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-photo-navigation/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-photo-navigation/og.png
---

## Who

I built Photo navigation for anyone who refuses to judge focus, sharpening, or noise reduction from a thumbnail. I bounce between a desktop mouse and a laptop trackpad all week carrying muscle memory from Photoshop, Lightroom, and Affinity Photo, so I wired Photo to honor all of those gestures without freezing on big RAWs.

## What

Photo shares the studio's unified zoom chords (documented under `F1` and tracked by the Shortcut HUD) while adapting `Space` cleanly to image inspection:

```text
Ctrl+0    fit the photo
Ctrl+1    100%
```

Complete navigation and tool bindings in Photo:

- **Pan:** Hold `Space` and drag (releasing `Space` returns immediately to your previous tool), press `H` to latch the Hand tool, middle-drag with the scroll wheel button, or use two-finger scroll on a trackpad. (Because Photo has no timeline, `Space` always drags the frame here; `Space` plays only in Motion.)
- **Zoom:** Pinch on a trackpad, hold `Ctrl+scroll`, hold `Alt+scroll` (supporting both desktop wheel conventions), or step with keyboard chords `Ctrl++` and `Ctrl+-`.
- **Instant view resets:** `Ctrl+0` fits the entire photograph and clears pan offset; `Ctrl+1` jumps straight to 100% actual pixels centered with pan cleared.
- **Photo tool keys:** `H` Hand, `Z` Zoom, `C` Crop (`Enter` commits, `Esc` cancels with a cancelled status message), and `I` Eyedropper.
- **Responsive tiled detail:** Initial display opens a fast preview capped at **1600 pixels** on the long edge. Zooming in prepares full-resolution tiles in the background and streams them in visibly as they land—your pan and zoom never stall waiting for a full-sensor bitmap.
- **Strictly read-only:** Panning, zooming, fitting, and jumping to 100% never dirty `.omaphoto`, never trigger a crop, never touch the camera file, and never clutter the Photo undo stack.

## Where

Every chord runs directly inside the Photo persona viewer on your open frame—completely independent of any Design tab open in the same window. Hit `Ctrl+0` to frame the shot:

```text
Ctrl+0
```

Then jump to actual pixels before trusting Detail sliders:

```text
Ctrl+1
```

## When

Start every RAW grade at `Ctrl+0` to judge overall exposure and composition, then punch in with `Ctrl+1` (or `Ctrl+scroll` / `Alt+scroll` / pinch) and drag with `Space`, middle-drag, or two-finger scroll across eyes, typography, or product edges before dialing sharpening and noise reduction. Pop back out to `Ctrl+0` for a final sanity check before committing a crop (`C` → `Enter`) or saving `.omaphoto`.

## Why

A photo editor that forces a different zoom keymap than its own vector persona—or freezes my cursor while preparing full-resolution pixels—breaks inspection rhythm right when details matter most. I kept `Ctrl+0` and `Ctrl+1` universal, accepted both `Ctrl+scroll` and `Alt+scroll`, streamed full-res tiles asynchronously, and kept view changes off the undo stack so I can inspect full pixels fast without touching the negative.

Which zoom gesture does your hand reach for automatically on Linux—`Ctrl+scroll`, `Alt+scroll`, or trackpad pinch?
