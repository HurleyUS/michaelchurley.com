---
id: T015
title: Photo persona tools
slug: omadesign-0-5-8-photo-persona-tools
excerpt: "Photo grades the capture with Crop C and the develop sliders, then Place in Design. Settings sit in a .omaphoto file. The camera original is never rewritten."
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-photo-persona-tools/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-photo-persona-tools/og.png
---

## Who

I want to open a camera folder, grade a RAW without booting a second app or touching a catalog database, and drop the result straight into a layout—knowing with 100% certainty that the original `.NEF`, `.CR3`, or `.DNG` on disk will never be rewritten. Photo persona is built for Linux operators moving off Lightroom, Capture One, Camera Raw, or Affinity Photo who guard their camera originals like gold.

## What

Photo runs inside the single glibc 2.35 Omadesign binary with a bundled RAW decoder (no separate converter install, and intentionally no RAW writer):

- **Opening and browsing:** Open via **+ Photo**, the welcome folder/image icons, `File → Open`, drag-and-drop, or load samples. Folder scans and imports run in the background, displaying camera metadata when present. Initial previews cap at **1600 pixels** on the long edge while zoomed full-resolution tiles render asynchronously (discarding stale jobs when you switch photos or move sliders).
- **Develop tools and Crop (`C`):** Press `C` to drag a crop (`Enter` applies; `Esc` cancels mid-drag without a held mouse button silently restarting the crop) and rotate if needed. Navigation uses `Space`/Hand to pan, `Ctrl+0` to fit, `Ctrl+1` for 100%, and pinch / `Ctrl+scroll` / `Alt+scroll` to zoom. Sliders organize cleanly into **Light**, **Color**, and **Detail** (expanding Tone curve, color mixer, and color grading on demand). **Before** compares against default camera-balanced development (excluding the embedded JPEG), **Auto light** balances exposure and contrast, and RAW exposure and white balance compute on the **16-bit linear source**. Copy/paste looks across frames with `Ctrl+Shift+C` and `Ctrl+Shift+V` (crop and rotation off unless enabled).
- **Non-destructive sidecars and Design handoff:** `Ctrl+S` (**Save settings**) writes `photo.png.omaphoto` or `DSC_0001.NEF.omaphoto` beside the untouched original (reopen either half via `File → Open`, drop, or `Photo → Library → ··· → Open photo or settings…`). Failed saves preserve edits for retry, and edits made while a save finishes stay marked unsaved. Photo keeps its own undo stack, and quit prompts **Save all**, **Discard**, or **Cancel** for unsaved photo settings before palettes and artwork. **Place in Design** inserts an undoable **8-bit** developed pixel layer into your `.oma` (never embedding the RAW or settings inside `.oma`), while background Export writes full-resolution **16-bit** PNG/TIFF from RAWs or **8-bit** JPEG without sensor mosaics or camera history.
- **Explicit decoder limits and guardrails:** Recognizes families including DNG, CR2, CR3, NEF, NRW, ARW, RAF, ORF, RW2, and PEF (an extension names a family, not every camera or compression mode). Outside this build: JPEG XL-compressed DNG, GPR, EIP packages, and R3D video. Multi-image RAWs develop only the first image with a conversion note; images above **64 megapixels** and inputs over **512 MiB** are rejected. Lens corrections, proprietary camera looks, and unsupported DNG opcodes are not recreated, and rendering does not attempt to mimic Lightroom, Capture One, or in-camera JPEGs. Opening a sidecar with a missing, modified, or invalid original reports the error without replacing your active photo; opening an original with an unusable sidecar loads default development plus a note.

## Where

Launch `omadesign`, switch to **Photo**, and open a folder or drop a RAW right onto the window:

```sh
omadesign
```

Crop with `C`, grade in **Light / Color / Detail**, and write the sidecar next to the original:

```text
C
Ctrl+S
```

Then click **Place in Design** to land an 8-bit layer into your `.oma`, or export full-resolution PNG, TIFF, or JPEG to a new path.

## When

Use Photo right off the memory card before touching Design layers. Grade with `C` and the sliders, hit `Ctrl+S` to persist the `.omaphoto` sidecar, then click **Place in Design** (reversible with `Ctrl+Z` inside Design). Next week, reopen the RAW or `.omaphoto`, adjust Exposure, save settings again, and re-place if the layout needs the updated grade.

## Why

Embedding raw sensor data inside `.oma` documents would turn every poster into a bloated archive, and mutating a camera file destroys the only negative you have. Splitting non-destructive `.omaphoto` sidecars from undoable 8-bit Design placements—and stating every decoder limit up front—keeps Photo fast, transparent, and safe for real shoots.

What matters more to you in a Linux RAW developer—exact visual parity with your camera's in-body JPEG, or a clean 16-bit linear starting point you control from scratch?
