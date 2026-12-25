---
id: T127
title: Plugin CLI batch
slug: omadesign-0-5-8-plugin-cli-batch
excerpt: omadesign --plugin and --batch walk every immediate .oma in filename order, write new files, keep the inputs, and refuse a path that already exists.
tags: [omadesign, 0.5.8, plugins]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-plugin-cli-batch/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-plugin-cli-batch/og.png
---

## Who

When you have fifty posters in a folder and every single lockup needs a 20-pixel nudge or a batch recolor, opening fifty GUI tabs or clicking a manual Affinity macro fifty times is wasted life. I built headless plugin batching for operators who want one shell command they can drop into a Makefile or nightly script—leaving every source `.oma` untouched and refusing to clobber existing outputs.

## What

The same Omadesign binary, Lua plugin engine, command IDs, and parameter validator run completely headless with no display required:

- **Single file or flat directory batch:** Pass `--plugin` (either a `main.lua` file or a folder containing one), `--command` (the action ID such as `duotone`, `soft-shadow`, `icon-orbit`, `dot-field`, `aurora`, or `nudge`—not the display name), and optional JSON `--params` (omitted defaults to `{}` with action defaults; unknown keys or bad types like `{"dx":"nope"}` fail validation before a single write occurs).
- **Predictable non-recursive walk:** `--batch` reads only the immediate `.oma` files in the target directory—never recursing into old `_export` subfolders—sorted in filename order. An empty directory fails cleanly with **`Batch folder has no .oma documents`**.
- **Strict non-destructive I/O and fault isolation:** `--batch` requires `--output-dir` (created if missing) and writes new files using each input's filename. Source `.oma` files are read-only. If an output path already exists, that file fails with **`Output exists; choose a new path:`** (same existence check on single-file `--output`), the source stays put, and the loop continues. If one file errors (for instance, hitting **`Select one or more vector objects first`**), the rest still process; a clean run prints `input → output` per file and exits `0`, while any failure reports the broken paths and exits nonzero so Makefiles never get a false green.
- **Headless selection and output formats:** Without a mouse, the CLI selects every visible, unlocked, non-guide vector shape on editable layers and makes the first editable layer active. Besides `.oma`, headless output writers also support `.png`, `.svg`, `.jpg`, `.jpeg`, `.psd`, `.psb`, `.pdf`, and `.ora` (refusing same-file conversion). Edits written to a new `.oma` remain standard document commands—open the output in desktop Omadesign and `Ctrl+Z` steps them back once.
- **Desktop-only refusals:** Brush presets and palette actions fail with **`Brush and palette actions run in the desktop Plugins menu; batch commands must edit documents`**, and canvas tools fail because the shell supplies no pointer gesture.

## Where

Run a single document from your terminal:

```sh
omadesign --plugin ./my-plugin --command dots \
  --input input.oma --output output.oma \
  --params '{"count":12,"color":"#A6E3A1"}'
```

Or walk a flat folder of posters (`a.oma`, `b.oma`, `c.oma`) into a fresh output directory using Studio starter's `nudge`:

```sh
omadesign --plugin ~/.local/share/omadesign/plugins/org.omadesign.studio-starter \
  --command nudge --batch ./input --output-dir ./output \
  --params '{"dx":20,"dy":0}'
```

## When

Use single-file `--input`/`--output` while testing a new Lua script in the shell, and switch to `--batch` with a clean `--output-dir` whenever you are processing a folder of campaign deliverables or CI-generated graphics. If you re-run against an existing `--output-dir`, expect an intentional refusal and nonzero exit until you point at a fresh directory or clear the previous outputs.

## Why

A batch runner that silently overwrites input files, recurses into stray export folders, or aborts a fifty-file run on file seven turns automation into babysitting. Keeping batch execution non-recursive, sorted, read-only on inputs, strict on existing outputs, and honest with nonzero exit codes makes headless design pipelines safe to script.

What repetitive multi-file artwork edit would you automate first from the shell if your design tool ran headless?
