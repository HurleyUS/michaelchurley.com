---
id: T112
title: RAW headless develop
slug: omadesign-0-5-8-raw-headless-develop
excerpt: omadesign --convert photograph.dng --output photograph.tif develops a full-resolution 16-bit file through the Photo pipeline. JPEG is 8-bit. A matching .omaphoto is applied on its own. The camera file is never overwritten.
tags: [omadesign, 0.5.8, raw]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-raw-headless-develop/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-raw-headless-develop/og.png
---

## Who

I built headless RAW develop for Linux photographers and builders who run batch scripts with `dcraw`, `darktable-cli`, or RawTherapee and check source checksums afterward because they have been burned before. If you want the exact same Photo studio pipeline from your terminal — honoring your saved `.omaphoto` sidecar and refusing to ever overwrite the camera file — this command is for you.

## What

Omadesign bundles **LibRaw 0.22.2** directly inside the single binary (source and license ship with the packages), so no external converter or download is needed. Full-resolution sensor data is read with black levels subtracted, supported Bayer and X-Trans sensors demosaiced, camera white balance and color matrix applied, orientation honored, and decoded to **16-bit linear sRGB** with automatic brightness disabled. DNG baseline exposure plus Photo exposure and white-balance adjustments run before the display transfer.

Here are the headless commands:

```sh
omadesign --convert photograph.dng --output photograph.tif
omadesign --convert photograph.NEF --output photograph.jpg
omadesign --convert photograph.NEF.omaphoto --output developed.tif
omadesign --inspect photograph.NEF
omadesign --inspect photograph.NEF.omaphoto
```

Key output and safety rules:

- **Bit depth by format:** PNG and TIFF keep **16-bit** developed display sRGB channels. JPEG writes an **8-bit** delivery file at the same developed dimensions. Converting to a document format (`--convert photograph.dng --output photograph.oma`) or using **Place in Design** produces an **8-bit** pixel layer, not a 16-bit Photo master.
- **Automatic sidecar pickup:** A matching sibling sidecar like `DSC_0001.NEF.omaphoto` next to `DSC_0001.NEF` applies automatically (exposure, crop, rotation, saved grade). The sidecar stores settings only — no pixels — and binds to the source file's size and modification time (not a cryptographic hash, just enough to block a stale sidecar from silently grading a replaced frame).
- **Camera file is never overwritten:** There is no RAW writer at all, and `--convert` refuses any `--output` resolving to the same path as the input.
- **Supported families and limits:** Recognizes DNG, CR2, CR3, NEF, NRW, ARW, RAF, ORF, RW2, PEF, and the format guide's range from `.3fr` through `.x3f`. An extension names a family, not a guarantee for every body or compression mode. JPEG XL compressed DNG, GPR, EIP packages, and R3D video are not supported. Multi-image RAWs develop only the first image with a conversion note.
- **Resource bounds:** Rejects images over **64 megapixels** and inputs over **512 MiB**, limits LibRaw unpacking buffers, and requests cooperative cancellation via the progress callback after **120 seconds** (not a hard process kill).
- **Verified reference checks:** Tested on an iPhone 16 Pro Max ProRAW DNG (3024×4032), a compressed Canon EOS R6 CR3 (3407×2271), and a compressed Fujifilm X-T30 II X-Trans RAF (6246×4170). Decoded 16-bit RGB and full-resolution PNG exports matched independent LibRaw and sRGB references pixel for pixel; a sidecar round trip restored exposure, rotation, and crop to a 3024×1512 16-bit TIFF matching an independent reference, JPEG kept dimensions, and source SHA-256 values stayed identical.

## Where

Run `omadesign --inspect` and `omadesign --convert` right in your shell alongside the studio window. Both paths share the exact same Photo pipeline:

- In the GUI: `File → Open`, Photo library, folder browse, Open With, or drag-and-drop; **Save settings** writes `.omaphoto`; **Before** shows the default camera-balanced develop (not the embedded JPEG); `Ctrl+E` exports the developed PNG.
- In scripts: point `--output` at a separate output directory so batch runs stay clean and never collide with input paths.

## When

Use headless develop whenever you want repeatable CLI exports after grading in Photo:

1. Grade the photo in Photo and click **Save settings** so `photograph.dng.omaphoto` lands beside `photograph.dng` (unsaved slider moves live only in the active Photo session and are not stored in `.oma`; failed GUI saves preserve unsaved edits for retry).
2. Run `omadesign --inspect photograph.dng` to verify camera metadata, dimensions, precision, and saved development.
3. Run `omadesign --convert photograph.dng --output photograph.tif` for a full-resolution 16-bit archival TIFF, or `--output photograph.jpg` for an 8-bit contact proof.
4. If the RAW was replaced or resized after the sidecar was written, explicitly opening the stale `.omaphoto` fails without replacing the current photo, and opening the RAW falls back to default development with a note.

## Why

Overwriting a camera RAW with an 8-bit render destroys sensor mosaic data you can never get back. Refusing same-file outputs and shipping zero RAW writer makes source preservation structural rather than polite.

Keep the caveats straight: exported files are display sRGB and do not keep the sensor mosaic, camera edit history, or every source metadata tag. Lens corrections, proprietary camera looks, full Adobe camera profiles, some DNG opcodes, and multi-frame computational rendering are not recreated, rendering does not aim to mimic Lightroom, Capture One, or in-camera JPEGs, and clipped sensor channels cannot be recovered later.

What camera RAW formats do you script through your Linux batch pipelines most often?
