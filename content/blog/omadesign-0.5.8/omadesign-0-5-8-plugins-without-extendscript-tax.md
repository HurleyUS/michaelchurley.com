---
id: T141
title: Plugins without ExtendScript tax
slug: omadesign-0-5-8-plugins-without-extendscript-tax
excerpt: 0.5.8 runs Lua plugins inside the binary. Filters, effects, icons, brushes, tools, patterns, gradients, swatches, and a batch command. One undo. No separate runtime.
tags: [omadesign, 0.5.8, plugins]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-plugins-without-extendscript-tax/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-plugins-without-extendscript-tax/og.png
---

## Who

ExtendScript gave Adobe real scripting power, but the tax around it wore everyone down: matching application years, shifting Presets folders, broken runtimes between releases, UXP splits, and scripts with full `File` access to your home directory. Affinity macros stay tight, but you cannot diff a pixel kernel or batch a folder in Git. I built Omadesign's Lua plugin system for operators who want real programmable artwork automation inside one Linux binary with zero external runtimes.

## What

Omadesign 0.5.8 embeds **Lua 5.4.9** and **plugin API 1** directly in the binary—running every plugin in a fresh sandboxed VM on a background worker with zero `io`, `os`, `require`, network, or process exec, capped at **15 seconds**, **64 MiB Lua heap**, and **20,000 edits**, with no remote marketplace.

- **Clean install and reload:** **Plugins → Manage plugins** installs a `.lua` file, a folder containing `main.lua`, or a `something.omaplug` ZIP, with per-plugin enable checkboxes, **Reload** for edits, and hidden-backup rollback if a replacement fails. Ten fixed categories organize actions (**Filters**, **Effects**, **Icons**, **Brushes**, **Tools**, **Behaviors**, **Batch**, **Patterns**, **Gradients**, **Swatches**; other names show under **All categories**). Hidden, locked, and guide objects are never editable targets.
- **Twelve live examples out of the box (`org.omadesign.studio-starter`, installed on first launch):**
  - *Filters · Midnight duotone* (maps pixels preserving alpha), *Effects · Soft offset shadow* (native editable shadow stack), *Icons · Orbit icon* (places SVG paths), *Brushes · Soft ink* & *Dry marker* (loads Pixel brush presets and switches to Pixel), *Tools · Ribbon path* (**Activate tool**, live preview line, editable path named `Ribbon` with `A`, `Esc` cancels cleanly), *Patterns · Dot field* (adds ellipses), *Gradients · Aurora gradient* (native three-stop fill), *Swatches · Night studio swatches* (saves personal palette), *Batch · Translate selection* (command ID `nudge`), and *Behaviors · Selection count* & *Document dimensions* (stay silent until **Run enabled plugins’ document and selection behaviors** is enabled and saved in `behaviors.json`, with anti-recursion).
- **Atomic Undo and clear settings boundary:** Every finished document action commits as one `Ctrl+Z` (`Plugin completed · Undo restores document edits`); errors, **Cancel run**, or mid-run document/selection changes discard cleanly leaving `.oma` untouched. Brush presets and personal palette saves sit outside document Undo as studio settings.
- **Headless CLI parity:** Batch walks immediate `.oma` files in filename order, writes new files, refuses existing outputs, continues past bad files, and exits nonzero if any failed—while refusing desktop-only brush, palette, and canvas-tool actions.

## Where

Run desktop actions inside **Plugins → Manage plugins**, or drive installation, listing, and batching from the exact same binary in your shell:

```sh
omadesign --install-plugin ./my-plugin
omadesign --list-plugins
omadesign --plugin ~/.local/share/omadesign/plugins/org.omadesign.studio-starter \
  --command nudge --batch ./input --output-dir ./output \
  --params '{"dx":20,"dy":0}'
```

Author locally from `~/.local/share/omadesign/docs/plugins.md` (or `omadesign --agent-docs plugins`) and start from the clean template at `~/.local/share/omadesign/plugin-examples/studio-starter`. Package your finished plugin as a `something.omaplug` ZIP—or fork and add a folder under `plugins/` with README, license, sample `.oma`, and cancel/undo checks for upstream contributions.

## When

Launch **Plugins → Manage plugins** and run **Effects · Soft offset shadow** or **Patterns · Dot field**, then hit `Ctrl+Z` once to verify atomic rollback. Switch to a raster layer for **Filters · Midnight duotone** and **Brushes · Soft ink**, opt into behaviors only when you want status counts, and reach for `--batch` whenever a folder of `.oma` files needs `nudge` without opening a window. When writing your own plugin, copy the starter example, change its ID, install the folder, and intentionally break `run` once to watch your `.oma` stay untouched.

## Why

Scripting should not require installing a separate language toolchain, surrendering your filesystem to untrusted scripts, or undoing forty generated circles one click at a time. Embedding Lua 5.4.9 with a compact, memorable host API, strict sandboxing, one-step undo, and headless CLI batching removes the ExtendScript tax while keeping real programmatic control.

Have you ever avoided scripting a repetitive design task purely because setting up and maintaining the app's scripting runtime was more work than doing it by hand?
