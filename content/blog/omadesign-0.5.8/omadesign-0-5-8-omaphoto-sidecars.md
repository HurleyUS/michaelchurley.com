---
id: T069
title: omaphoto sidecars
slug: omadesign-0-5-8-omaphoto-sidecars
excerpt: Save settings writes photo.png.omaphoto beside the original. Open either file to resume. The pair is name, size, and modification time. The camera file is never rewritten.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-omaphoto-sidecars/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-omaphoto-sidecars/og.png
---

## Who

I shoot and develop photos on Linux, and I have been burned enough times by fragile photo catalogs disagreeing with the actual folder on disk. If you trusted XMP sidecars in Lightroom because the camera original stayed untouched and the grade lived right beside it as a small disposable file, `.omaphoto` is built for that exact workflow.

## What

`.omaphoto` is Omadesign's settings-only sidecar file. It never embeds pixels and never modifies your camera original. The naming contract appends `.omaphoto` directly to the full original filename, extension included:

```text
photo.png
photo.png.omaphoto
```

For a Nikon RAW, `DSC_0001.NEF` pairs with `DSC_0001.NEF.omaphoto`. Do not strip the original extension and do not rename only one half of the pair (`photo-edit.png` will not read `photo.png.omaphoto`). Saving again updates the exact sidecar you opened, including uppercase extensions.

Pairing checks three metadata fields: filename, source file size, and source modification time. Be clear on the caveat: that is a metadata match, not a cryptographic hash. Rewriting the original with identical byte size and timestamp can still pass the check—checksum your RAW files yourself when byte-level verification matters. What Omadesign guarantees strictly is that it never rewrites the original file.

Failure and dirty-state handling stay explicit:

- **Explicit sidecar open** (`File → Open`, drag-and-drop, or `Photo → Library → ··· → Open photo or settings…`): if the original is missing, modified externally, or the settings are invalid, the open fails cleanly and refuses to replace whatever photo you currently have on screen.
- **Opening the original directly** when its sidecar is unusable loads the default development with a clear note telling you the grade did not load.
- **Dirty state and failed saves:** A single dirty photo with a disk path shows `Save settings •`; multiple selected photos with originals show `Save N selected settings`. While writing, the button disables and shows `Saving…`. Edits made while a save is in flight stay marked dirty so nothing is silently lost, and failed saves keep your edits in the session for retry. Samples and pasted images have no original on disk, so the button stays disabled with a hint to open a photo from disk.

## Where

Sidecars sit right next to your originals on local disk, completely separate from Design `.oma` files (a `.oma` does not store RAWs or Photo settings, and Photo settings do not live inside Design `.oma.swp` recovery swaps). The 0.5.8 desktop entry registers Omadesign as the handler for both `.oma` and `.omaphoto`, so Open With launches the same studio binary.

Reopen either half of the pair from the desktop:

```text
File → Open
drop the photo or the .omaphoto
Library → ··· → Open photo or settings…
```

Or drive the exact same pairing from the CLI—`--inspect` prints metadata, dimensions, precision, and saved development, and `--convert` applies the sidecar automatically into a new output file:

```sh
omadesign --inspect photograph.NEF.omaphoto
omadesign --convert photograph.NEF.omaphoto --output developed.tif
```

Same-file conversion is refused so you can never overwrite the source RAW.

## When

Press `Ctrl+S` or click **Save settings** at the bottom of Develop whenever a grade matters. Unsaved grades live only in the active Photo session—if your machine crashes before you save, disk holds only the last successful `.omaphoto` write. When you reopen either the RAW or the `.omaphoto` days later, Omadesign restores full RAW precision along with your crop, rotation, and develop values.

## Why

A sidecar that secretly bundles pixels is just a bloated duplicate TIFF, and a database catalog that drifts out of sync with your folders turns file management into a chore. Keeping settings small, separate, and strictly paired next to untouched originals gives you durable develop memory that works identically in the GUI, in your file manager, and in headless batch CLI runs.

Do you keep your photo edits in sidecars right beside the RAWs, or do you still rely on a central catalog database?
