---
id: T130
title: Starter source path
slug: omadesign-0-5-8-starter-source-path
excerpt: After install, the clean Studio starter tree is at ~/.local/share/omadesign/plugin-examples/studio-starter. Fork the repo, add a folder under plugins/, and open a pull request with the proof.
tags: [omadesign, 0.5.8, plugins]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-starter-source-path/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-starter-source-path/og.png
---

## Who

I set up the separate starter-source tree for Linux builders and Lua scripters who learn a plugin API by `cd`-ing into real working code — not by hunting down a year-locked SDK zip on a developer portal. If you want a clean MIT-licensed reference right on disk after install, plus a straightforward upstream pull-request path when your own plugin is ready to share, this is the exact layout.

## What

Omadesign intentionally separates the **clean starter reference** from the **live running plugin directory** so app updates can refresh the reference without ever clobbering your installed or modified copy of `org.omadesign.studio-starter`:

- **Clean reference path:**
```text
~/.local/share/omadesign/plugin-examples/studio-starter
```
(`XDG_DATA_HOME` replaces `~/.local/share` when set.) Contains `main.lua` (all twelve starter actions), the Orbit SVG, a README, and its MIT license. Editing files here never alters the running plugin.
- **Live plugin root:** `~/.local/share/omadesign/plugins` (also holds `disabled.json` and `behaviors.json`). Install via **Plugins → Manage plugins → Install folder** or CLI:
```sh
omadesign --install-plugin /path/to/studio-starter
```
Editing the live `main.lua` takes effect after clicking **Reload** in the manager (or starting a fresh CLI process). Reinstalling from the examples path backs up the previous live folder into a hidden backup before replacing it.
- **Starter preconditions documented in its README:** Select objects before Effects, Gradients, and Batch; pick a pixel layer before Filters and Brushes; activate Ribbon then drag; Patterns and Icons create native objects; Swatches persist in the personal palette library; Behaviors run only when enabled.
- **Documented host API contract only:** Plugins must stick strictly to the published host API table (`add`, `translate`, `geometry`, `remove`, `fill`, `gradient`, `effects`, `color`, `brush`, `palette`, `asset`, `svg`, `pixel`, `map`, `message`) — unexposed internals are off-limits and blocked by the sandbox. Read offline docs at `~/.local/share/omadesign/docs/plugins.md` (with `CONTRIBUTING.md` beside it) or run `omadesign --agent-docs plugins` for the exact copy compiled into your binary.
- **Upstream contribution path:** The starter lives upstream at `plugins/studio-starter` with host tests in `src/plugins/tests.rs`. Fork [https://github.com/michaelmonetized/omadesign](https://github.com/michaelmonetized/omadesign), add a uniquely named folder under `plugins/`, and open a PR including: `main.lua`, a README stating inputs, outputs, and supported app/API versions, a license, original or properly licensed/attributed assets, a small `.oma` sample or reproducible steps, and an output screenshot.

## Where

- Clean starter reference: `~/.local/share/omadesign/plugin-examples/studio-starter`
- Live installed plugins: `~/.local/share/omadesign/plugins`
- Offline plugin guide & contribution rules: `~/.local/share/omadesign/docs/plugins.md` and `CONTRIBUTING.md`
- Upstream repo: `plugins/` in `michaelmonetized/omadesign`

## When

1. Inspect the clean starter tree and copy it to your own dev folder with a fresh manifest `id` so it never collides with `org.omadesign.studio-starter`:

```sh
ls ~/.local/share/omadesign/plugin-examples/studio-starter
omadesign --install-plugin ~/src/my-starter
omadesign --list-plugins
```

2. Verify the three mandatory resilience behaviors before opening an upstream PR:
   - Intentionally break `run` (or cancel mid-run) and verify the input document stays untouched.
   - Save and reopen the output `.oma`.
   - Confirm document edits undo cleanly in one `Ctrl+Z` step, test any batch action into a brand-new output folder (never onto inputs), and keep manifest discovery fast and side-effect-free (`oma` is not yet available when the host enumerates actions).
3. If you need a host capability not listed in the API table, open an issue or include the proposal in your PR rather than probing internals.

## Why

Keeping the example tree read-fresh and separate from `~/.local/share/omadesign/plugins` lets you hack freely on live plugins while always having a clean reference to diff against or reinstall from. Enforcing a clear API boundary and undo/cancel proof keeps upstream community plugins safe for every local-first user.

Which of the twelve starter actions in `main.lua` would you fork first as the skeleton for your own studio tool?
