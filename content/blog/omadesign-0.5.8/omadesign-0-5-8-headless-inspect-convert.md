---
id: T111
title: Headless inspect convert
slug: omadesign-0-5-8-headless-inspect-convert
excerpt: omadesign --inspect reports a PSD, Affinity file, XCF, NEF, or .omaphoto as JSON. --convert writes .oma, SVG, PNG, JPEG, PSD, PSB, PDF, or OpenRaster. The CLI uses the desktop readers. Converting a file onto itself is refused.
tags: [omadesign, 0.5.8, cli]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-headless-inspect-convert/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-headless-inspect-convert/og.png
---

Batch scripting shouldn't require a second "server edition" binary or a flaky headless codec that drifts from what opens in the desktop window. In Omadesign 0.5.8, the exact same `omadesign` binary on your `PATH` (installed under `~/.local`) handles `--inspect` JSON dry runs and `--convert` file output—and hard-refuses converting any file onto itself.

## Who

I built the headless CLI for Linux operators, build-pipeline engineers, and studio teams running shell loops over PSD, Affinity, XCF, camera RAW, `.omaphoto`, and `.oma` assets who want machine-readable JSON inspection, stderr conversion logs, and hard safety caps instead of silent clobbers or hung GUI dialogs.

## What

The CLI shares the desktop's exact readers and writers—no drift between terminal and canvas, and no extra writers the desktop lacks (still no `.ai`, `.af`, or `.xcf` writers):

- **`--inspect` (JSON on stdout)**: Reports canvas dimensions, pages, layer metadata, and import notes (identical to `View → Document conversion notes`) across supported inputs including PSD, Affinity files (requires running `./scripts/setup-affinity-import.sh` first—the CLI never auto-downloads the bridge), XCF, NEF/RAW (including camera metadata, source dimensions, precision, and matching `.omaphoto` development settings), and `.omaphoto` sidecars.
- **`--convert <in> --output <out>`**: Writes `.oma`, `.svg`, `.png`, `.jpg`/`.jpeg`, `.psd`, `.psb`, `.pdf`, and `.ora` for documents, plus the RAW photo pipeline (16-bit TIFF or PNG, 8-bit JPEG, or an 8-bit pixel layer when converting RAW to a document format, automatically applying matching `.omaphoto` sidecars without ever modifying the camera original). Conversion notes print to `stderr` so batch logs can grep them.
- **Same-file overwrite refusal**: Converting onto the same input path—including relative vs. absolute paths resolving to the same inode—is unconditionally refused (`omadesign --convert artwork.psd --output artwork.psd` will not run).
- **Shared resource guardrails**: General source cap is `512 MiB`, layered on top of per-reader ceilings: PSD stops at `64 megapixels`, `512 MiB` decoded working set, `8,192` layers, and `64` group levels; OpenRaster enforces archive and canvas budgets; RAW caps at `64 megapixels`, `512 MiB` input, and a `120` second cooperative cancel inside the decoder so bad files fail fast instead of hanging a batch.
- **Separate plugin runner**: Installed plugin batches use `--plugin` with `--command`, `--input`, and `--output` (enforcing the same no-overwrite-existing-output rule); you do not need a plugin for codec inspection or conversion.

## Where

Run directly from your shell anywhere `omadesign` is on `PATH`:

```sh
omadesign --inspect artwork.afdesign
omadesign --inspect artwork.psd
omadesign --inspect artwork.xcf
omadesign --inspect photograph.NEF
omadesign --inspect photograph.NEF.omaphoto
```

And convert to a distinct destination path:

```sh
omadesign --convert artwork.afphoto --output artwork.oma
omadesign --convert artwork.oma --output artwork.psd
omadesign --convert artwork.oma --output artwork.pdf
omadesign --convert artwork.oma --output artwork.ora
omadesign --convert photograph.NEF.omaphoto --output developed.tif
omadesign --convert photograph.dng --output photograph.tif
```

## When

Use `--inspect` as a dry run before spending CPU on bulk conversions:

1. Run `omadesign --inspect artwork.psd` to verify dimensions, layer names, and import notes match what `Ctrl+O` shows in the window (for Affinity files, run `./scripts/setup-affinity-import.sh` first if inspect fails).
2. Convert to a fresh path and inspect `stderr` for fallbacks (if a note says Photoshop text came in as pixels, the `.oma` holds pixels—same as the GUI):

```sh
omadesign --convert artwork.psd --output artwork.oma
```

3. Open `artwork.oma` and check `View → Document conversion notes` to confirm notes match `stderr`; `artwork.psd` stays untouched.
4. For camera RAWs, `--inspect` the NEF first, then `--convert` to `.tif` for 16-bit output—the original NEF checksum remains identical before and after.

## Why

A script bug at two in the morning should fail cleanly on stderr, not silently overwrite a client's source PSD with a half-written file or hang an unattended loop. Using one compiled binary with shared codecs, structured JSON inspection, inode-aware same-file refusal, and explicit memory/pixel/time ceilings makes headless asset pipelines safe to automate.

What batch conversion or asset-audit step in your build pipeline would you hand to `omadesign --inspect` and `--convert` first?
