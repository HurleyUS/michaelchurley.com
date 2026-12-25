---
id: T066
title: Open photos folder
slug: omadesign-0-5-8-open-photos-folder
excerpt: Open a photo, browse a folder, drop files, or load samples. The library shows camera metadata when the file has it. Imports run in the background while you grade.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-open-photos-folder/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-open-photos-folder/og.png
---

## Who

If you have ever waited on Lightroom or Capture One to build a catalog just so you could look at a folder of shots off a memory card, you know why I built Photo around plain folders. This is for Linux photographers and designers who want to point at a directory, click a frame, start grading immediately, and keep every camera original right where they put it.

## What

Photo runs as a persona inside the same Omadesign binary (`omadesign.desktop`), not a second app or catalog database. Four entry doors bring images into the session library:

```text
+ Photo
folder icon     browse a folder
image icon      one file
drop            queue the files
```

Key behaviors in 0.5.8:

- **Background imports and full drop queues:** Folder scans and image decodes run on background workers so a heavy RAW never freezes the develop sliders on the frame you are grading. The old two-file drop limit is gone—dropping a batch queues all of them cleanly while you keep editing.
- **Honest metadata and notes:** When a RAW or photo contains camera metadata, the develop header shows `RAW`, make, and model, followed by ISO, aperture, and shutter, with lens and focal length on hover. JPEGs or TIFFs without camera blocks simply omit that line—nothing is invented. Any partial-read warnings sit in a collapsible Photo notes section without blocking the sliders.
- **Memory discipline and fast previews:** Small folder thumbnails stay available as you scroll without holding every full decoded roll in RAM. The first view loads a display preview (max edge 1600 pixels); zoom in when you need 1:1 pixel inspection.
- **Zero-mutation guarantee and sample rules:** Camera files are strictly read-only—metadata is read, never written back, and the RAW checksum never changes. Unsaved edits live per photo in the session (quitting with unsaved edits prompts later) until you save an `.omaphoto` sidecar. Samples and pasted images let you practice on curves and sliders, but **Save settings** stays disabled with the hint: *"Open a photo from disk before saving settings. Samples and pasted images have no original file."*

## Where

From the welcome screen, click **+ Photo** for the workspace, the **folder icon** to browse a directory, or the **image icon** for a single file. Inside Photo, open directories via `Library → … → Browse folder…`, single files or `.omaphoto` sidecars via `File → Open`, or trigger Omadesign from your file manager's Open With menu. With no photo selected, the empty Develop panel intentionally stays unbound ("A little light. A little color." / "Open a photo to make it yours.").

While inspecting a frame in Photo, navigation stays scoped to the photograph—not any open Design tab:

- Hold `Space` (or pick Hand) and drag, middle-drag, or two-finger scroll to pan.
- Pinch, `Ctrl+scroll`, or `Alt+scroll` to zoom.
- `Ctrl+0` fits the frame; `Ctrl+1` jumps to 100% actual pixels.

## When

Point at a copied card folder right after a shoot, click your first frame, and start moving Exposure while the rest of the roll finishes scanning in the background. Drop extra files onto the window mid-grade without losing your place. Load a built-in sample when you want to learn the Tone curve without risking a client folder. Saving a Design tab with `Ctrl+S` writes only that `.oma`—your photo roll stays in its folder on disk, ready for `.omaphoto` sidecars whenever you click **Save settings**.

## Why

A modal progress bar that locks your sliders while twelve other files decode wastes time, and a catalog database that owns your folder structure turns file backups into a headache. Reading folders directly, decoding on background workers, never touching camera bytes, and keeping samples honest about having no disk path makes grading fast and predictable.

When you pull a card off your camera, do you still import into a managed catalog, or do you organize straight by folders on disk?
