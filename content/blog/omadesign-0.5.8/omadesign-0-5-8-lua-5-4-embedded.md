---
id: T119
title: Lua 5.4 embedded
slug: omadesign-0-5-8-lua-5-4-embedded
excerpt: Omadesign 0.5.8 embeds Lua 5.4.9 and plugin API 1 inside the Linux packages. There is no separate runtime to install. An update leaves the plugins you already installed in place.
tags: [omadesign, 0.5.8, plugins]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-lua-5-4-embedded/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-lua-5-4-embedded/og.png
---

External scripting runtimes break across machines—one teammate has Lua 5.3, another has nothing on `PATH`, and a distro upgrade snaps a C module overnight. In Omadesign 0.5.8, Lua 5.4.9 and Plugin API 1 ship embedded straight inside the ARM64 and x86_64 Linux packages—sandboxed, offline-documented, and preserved across app updates.

## Who

I embedded Lua directly for Linux designers, toolmakers, and studio teams who want deterministic plugins that run identically on every workstation without `apt-get`ing a separate interpreter, fighting distro mismatches, or losing customized plugins during an upgrade.

## What

Both 0.5.8 Linux archives (ARM64 verified natively and x86_64 verified via QEMU against Ubuntu 22.04's **glibc 2.35** ceiling—testing document inspection/rendering, live-text transforms, alpha-preserving custom pixel filters, and two-file batches) compile **Lua 5.4.9** and **Plugin API 1** directly into the binary:

```lua
return {
  api = 1,
  id = "org.example.color-dots",
  name = "Color dots",
  version = "1.0.0",
  description = "A small editable pattern generator.",
  actions = { -- ...
  },
}
```

- **Versioned contract**: Manifests declare `api = 1` (reported via `ctx.api`), a stable `id` (letters, digits, dots, hyphens, underscores, no leading dot), unique action IDs, and the plugin's own independent `version`. Unknown parameters are rejected across both desktop and CLI runs.
- **Strict in-process sandbox**: Each run executes on a background worker inside a **fresh Lua VM** (globals never persist across clicks; store persistent artwork in `.oma` and presets in the plugin). Only `table`, `string`, `math`, `utf8`, and basic functions exist—`io`, `os`, `package`, `debug`, `require`, file loaders, binary chunks, `pcall`, `xpcall`, and coroutines are removed. Plugins cannot run shell commands, open network sockets, or read arbitrary paths like `~/.ssh`; disk reads are restricted solely to UTF-8 files inside the plugin's own folder via `oma.read_asset`. `oma` is unavailable during manifest discovery.
- **Local resource caps & atomic safety**: Host limits enforce `15` seconds per run, `64 MiB` Lua heap, `20,000` document edits, `256 MiB` queued edit data, `128 MiB` raster input, `2 MiB` source, `4 MiB` per asset or geometry, `128` actions, `24` parameters per action, and installed bundles up to `512` entries / `64 MiB` total. Because execution runs on a background worker inside the host process, cancellations, errors, or stale results after editing or switching documents discard cleanly without applying partial changes—and completed document edits commit as one `Ctrl+Z` undo.
- **Update-safe plugins & offline docs**: First install provisions the 12-action `studio-starter` (covering filters, effects, icons, brushes, tools, behaviors, batch, patterns, gradients, and swatches) at `~/.local/share/omadesign/plugins/org.omadesign.studio-starter`, while pristine reference source stays separate at `~/.local/share/omadesign/plugin-examples/studio-starter` (plus downloadable `.omaplug`). Future Omadesign updates leave customized installed plugins untouched. There is no remote marketplace in 0.5.8; offline plugin docs and Lua/Phosphor licenses ship inside the package.

## Where

Install plugins locally via **Plugins → Manage plugins** (accepting `.lua`, a folder with `main.lua`, or `.omaplug`), inspect pristine examples under `~/.local/share/omadesign/plugin-examples/studio-starter`, or verify the embedded runtime headlessly without a window:

```sh
omadesign --list-plugins
```

## When

Put the embedded runtime to work immediately after installing 0.5.8 into your home directory:

1. Launch Omadesign (no external `/usr/bin/lua` needed) and open **Plugins → Manage plugins** to enable and run any `studio-starter` action (`Ctrl+Z` reverses document edits in one step).
2. Customize your installed copy under `~/.local/share/omadesign/plugins/org.omadesign.studio-starter` knowing app updates will preserve your edits while `~/.local/share/omadesign/plugin-examples/studio-starter` stays clean for comparison.
3. Drop in your own API 1 `.lua`, folder, or `.omaplug` via Manage plugins—any forbidden network or out-of-folder file attempt fails cleanly without touching the open `.oma`.
4. Run `omadesign --list-plugins` in a shell anytime to verify registered plugins against the exact same embedded host.

## Why

Putting Lua 5.4.9 inside the same binary as the canvas solves distribution, security, and transactional undo all at once. An external process with raw filesystem access could never guarantee zero partial edits on cancel, zero network access, or identical behavior across distros—an embedded sandboxed VM guarantees all three by construction.

Does embedding a sandboxed Lua 5.4 VM directly in the binary make you more likely to install third-party creative plugins—or write your own?
