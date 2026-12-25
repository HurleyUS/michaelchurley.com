---
id: T122
title: Plugin undo safety
slug: omadesign-0-5-8-plugin-undo-safety
excerpt: A plugin runs off the UI thread. A finished document action is one Undo step. Errors, Cancel, and a document you edited mid-run leave the artwork untouched.
tags: [omadesign, 0.5.8, undo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-plugin-undo-safety/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-plugin-undo-safety/og.png
---

## Who

Every designer who has trusted third-party scripts knows the nightmare: a script crashes on shape three of twenty leaving two mutated layers behind, a cancelled filter leaves half a stripe baked onto a raster layer, or switching tabs mid-run dumps edits onto the wrong poster. I built Omadesign's plugin execution pipeline so every document action commits atomically as one `Ctrl+Z`—or commits nothing at all.

## What

Plugins execute off the UI thread in a fresh Lua VM per invocation (no leftover globals from prior runs, and no host API exposed during manifest loading). While a worker runs, **Plugins → Manage plugins** displays **Running plugin…** with a spinner and **Cancel run** button (attempting a second Run returns **`A plugin is already running`**).

Instead of mutating your canvas live as Lua loops, the worker reads a snapshot of your document, selection, and active layer, queues edits, and hands the finished batch back to the studio. Four checks must all pass before a single byte touches your `.oma`:

1. The run was not cancelled via **Cancel run**.
2. The result still belongs to the active document tab.
3. You are not mid-drag or inside another operation.
4. Both your selection and the document's fingerprint still match the starting snapshot.

Exact outcomes:

- **All four pass:** Edits commit atomically as one `Cmd` batch on the standard document undo stack—`Ctrl+Z` reverses the entire plugin run (whether three shadows from *Effects · Soft offset shadow*, an entire grid from *Patterns · Dot field*, or every RGBA pixel from *Filters · Midnight duotone*) and `Ctrl+Shift+Z` / `Ctrl+Y` redoes it. Status updates to **`Plugin completed · Undo restores document edits`** (or the plugin's `oma.message`).
- **Any check fails—or Lua hits `assert`/`error`, Cancel, 15s timeout, 64 MiB heap, or 20,000-edit cap:** Zero edits apply. Status reports **`Plugin result discarded because the document or selection changed, or the run was cancelled`**, and your `.oma` and undo history stay untouched (no `pcall` exists to swallow errors and keep writing, and hidden/locked/guide objects are never partially mutated).
- **Explicit studio-settings exception:** `oma.brush` (switches to Pixel, loads preset, selects Brush) and `oma.palette` (saves into the Personal palette library, such as *Swatches · Night studio swatches*) modify studio settings outside document Undo—pressing `Ctrl+Z` on the artboard steps artwork back while keeping the loaded brush or personal palette (remove palettes from the Palettes tab when unwanted).

## Where

Run any document plugin from **Plugins → Manage plugins** on your active tab. Watch **Running plugin…** and **Cancel run** in the manager, read the confirmation or discard notice on the studio status line, and use standard `Ctrl+Z` / `Ctrl+Shift+Z` / `Ctrl+Y` right on the canvas.

## When

Test a heavy effect or pattern freely: select three rectangles, run **Effects · Soft offset shadow**, and tap `Ctrl+Z` once to pull all three back together. If a run takes longer than expected—or you realize you clicked the wrong tab or nudged a shape while **Batch · Translate selection** was working—hit **Cancel run** or let the fingerprint guard discard the stale result automatically without corrupting either tab.

## Why

A plugin that drips twenty separate undo entries into history or writes partial geometry before crashing forces manual cleanup after every failure. Running off the UI thread against an immutable snapshot, enforcing tab and fingerprint guards at commit time, and wrapping every document mutation in one `Cmd` batch makes running Lua scripts as safe as running a built-in Pathfinder op.

Have you ever had a long-running script or filter crash halfway through a file and force you to manually hunt down the clean step in History?
