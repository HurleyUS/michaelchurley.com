---
id: T067
title: Camera RAW decoder
slug: omadesign-0-5-8-camera-raw-decoder
excerpt: LibRaw 0.22.2 is in the binary. DNG, CR2, CR3, NEF, ARW, RAF, ORF, RW2, and the rest of the recognized families decode to 16-bit linear sRGB. No converter download. The camera file stays put.
tags: [omadesign, 0.5.8, raw]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-camera-raw-decoder/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-camera-raw-decoder/og.png
---

## Who

I built my Linux photo workflow around this bundled decoder because copying a camera card should not require chaining external RAW converters, shipping intermediate TIFFs across apps, or worrying whether a catalog import touched my original camera files.

## What

Omadesign 0.5.8 bundles pinned **LibRaw 0.22.2** (source and license included) directly inside the single binary—no runtime converter downloads and no shelling out to system libraries.

Here is what the decoder does and where its hard limits sit:

- **16-bit linear sRGB pipeline:** Removes black levels, demosaics supported Bayer and X-Trans sensors, applies camera white balance and color matrix, honors orientation, applies DNG baseline exposure, and leaves **automatic brightness off** so nothing stretches the image before you touch a slider. **Exposure**, **Temperature**, and **Tint** run directly on the 16-bit linear sensor data before the display transfer curve.
- **Recognized extensions (families, not a blanket guarantee for every body/compression mode):** `.3fr`, `.arw`, `.bay`, `.cap`, `.cr2`, `.cr3`, `.crw`, `.dcr`, `.dcs`, `.dng`, `.drf`, `.erf`, `.fff`, `.iiq`, `.k25`, `.kdc`, `.mdc`, `.mef`, `.mos`, `.mrw`, `.nef`, `.nrw`, `.orf`, `.pef`, `.ptx`, `.pxn`, `.raf`, `.raw`, `.rw2`, `.rwl`, `.rwz`, `.sr2`, `.srf`, `.srw`, `.sti`, and `.x3f`.
- **Not supported in this build:** **JPEG XL-compressed DNG**, **GPR**, **EIP** packages, and **R3D** video. Multi-image RAW containers develop the first image only and emit a conversion note.
- **Resource caps and background workers:** Decodes run on background workers, delivering a `1600`-pixel preview first and filling full-resolution tiles as you zoom, while keeping linear pixels separate from develop settings and preview. Inputs over **64 megapixels** or **512 MiB** are rejected, LibRaw unpacking buffers are bounded, and a cooperative progress callback requests cancellation after **120 seconds** (cooperative, not a hard kill at `120.000`).
- **Validated fixtures and honest rendering scope:** Three real files matched an independent LibRaw + sRGB transfer pixel-for-pixel on the validated native build: an iPhone 16 Pro Max ProRAW DNG (`3024 × 4032`, including a sidecar round trip restoring exposure, rotation, and crop), a compressed Canon EOS R6 CR3 (`3407 × 2271`), and a compressed Fujifilm X-T30 II X-Trans RAF (`6246 × 4170`). That does not certify every body in the extension list or guarantee bit-identical output across every architecture. Proprietary looks, full Adobe camera profiles, automatic lens correction, some DNG opcodes, and multi-frame computational stacks are not implemented—and clipped sensor channels stay clipped.
- **Headless CLI:**

```
omadesign --inspect photograph.NEF
omadesign --convert photograph.dng --output photograph.tif
```

`--inspect` prints camera metadata, dimensions, precision, and saved develop settings when a sidecar is present. `--convert` writes a new file and refuses same-file conversion.

## Where

Open camera files straight from a folder on disk through **File → Open**, the **Photo** library, folder browse, **Open With**, or drag-and-drop—no catalog import required. The header displays `RAW`, make, model, ISO, aperture, and shutter (with lens and focal length on hover). Your original NEF, CR3, or DNG is never modified (there is no RAW writer): **Save settings** writes an `.omaphoto` sidecar beside the camera file, **Export** writes a new JPEG, PNG, or TIFF (keeping 16-bit on TIFF/PNG), and **Place in Design** drops an 8-bit pixel layer into a layout without embedding the RAW in the `.oma`.

## When

Copy your card to a working folder and grade directly from the sensor:

```
drop the .NEF
Exposure, Temperature, Tint
Before
```

Toggle **Before** to compare your grade against the default camera-balanced linear develop—not the camera's embedded LCD JPEG. If an unfamiliar camera body opens with a note, read the note to see what was simplified, and keep the original RAW file intact.

## Why

A local-first photo editor has to guarantee two things: the camera file's checksum matches the card after you close the app, and the decoder tells the truth about what it supports instead of silently falling back to an embedded thumbnail or an unpredictable system library. Bundling LibRaw 0.22.2 with explicit megapixel, byte, and timeout caps keeps grading honest and safe.

Which camera RAW format or body gives you the biggest headache on Linux today—compressed CR3, X-Trans RAF, or phone ProRAW DNGs?
