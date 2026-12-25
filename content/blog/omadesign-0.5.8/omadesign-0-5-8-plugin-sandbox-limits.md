---
id: T129
title: Plugin sandbox limits
slug: omadesign-0-5-8-plugin-sandbox-limits
excerpt: A plugin cannot run programs, open the network, or read arbitrary files. The caps are 15 seconds, 64 MiB of Lua heap, and 20,000 edits. This release has no plugin marketplace.
tags: [omadesign, 0.5.8, plugins]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-plugin-sandbox-limits/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-plugin-sandbox-limits/og.png
---

## Who

I have seen enough ExtendScript snippets using `File.execute` and third-party panels quietly phoning home to know that unrestricted desktop plugins are a security liability. If you want inspectable, git-diffable Lua scripts that can transform your artwork without reading `~/.ssh`, opening network sockets, or hanging your entire studio, Omadesign's sandbox enforces those boundaries in code rather than politeness.

## What

Omadesign 0.5.8 embeds Lua 5.4 inside a locked-down VM with hard runtime, memory, size, and archive limits:

- **No OS, network, or arbitrary filesystem access:** Plugins receive only `table`, `string`, `math`, `utf8`, and basic functions. `io`, `os`, `package`, `require`, `debug`, binary chunks, file loaders, `pcall`, `xpcall`, and coroutines are completely removed (`assert` and `error` halt execution cleanly, and scripts cannot catch an abort to keep mutating state). The sole file API is `oma.read_asset("orbit.svg")`, reading UTF-8 files strictly inside the installed plugin folder (`..` cannot escape). Hidden, locked, and guide shapes cannot be modified from either desktop or CLI.
- **Hard execution and payload ceilings:**
  - **15 seconds** wall time, **64 MiB** Lua heap, **20,000** document edits per run.
  - **256 MiB** queued edit data, **128 MiB** raster input, **2 MiB** Lua source, **4 MiB** per asset or geometry blob.
  - **128** actions max per plugin, **24** parameters max per action, **512** entries and **64 MiB** total per installed bundle.
  - Native effect stack limits: **32** effects max, blur **512**, morphology radius **64**, offsets and displacement **4096**, turbulence **8** octaves and base frequency ≤ **1**.
  - Commits are strictly atomic—tripping any timeout, heap cap, or forbidden call applies zero partial edits to `.oma`, and the next run boots a fresh VM.
- **Safe local `.omaplug` packaging and zero remote store:** There is **no plugin marketplace** in 0.5.8—nothing browses a catalog, fetches URLs, or auto-updates plugins remotely. Distribution is a plain ZIP archive named `your-plugin.omaplug` with `main.lua` at the archive root alongside assets, `README.md`, and `LICENSE`. Installer extraction rejects symlinks and path traversal, and backs up any existing plugin ID to a hidden `.backup-…` directory before replacing—restoring the previous version automatically if the new bundle fails to land.

## Where

Package and install a plugin directly from your terminal:

```sh
cd my-plugin && zip -r ../my-plugin.omaplug main.lua README.md LICENSE orbit.svg
omadesign --install-plugin ../my-plugin.omaplug
omadesign --list-plugins
```

On the desktop, open **Plugins → Manage plugins** and use **Install plugin…** (accepting `.lua`, `.omaplug`, and `.zip`) or **Install folder…** for a local directory—both install into the same local plugin root.

## When

Author `main.lua` well inside the 2 MiB source ceiling, bundle helper SVGs via `oma.read_asset`, and zip the folder contents into an `.omaplug` whenever you hand a plugin to a teammate. If an expensive pixel pass approaches the 15-second limit, shrink the input or run it per document in a CLI batch where one file's failure never rolls back earlier outputs.

## Why

A sandbox described only in documentation is just wishful thinking. Stripping `io`/`os`/`pcall`, bounding CPU and memory tightly, refusing archive symlinks, backing up before overwrite, and shipping zero remote marketplace machinery ensures a buggy or untrusted plugin fails as a clean error line—never as a frozen window or a compromised home directory.

Would you rather install creative plugins strictly from inspectable local `.omaplug` archives, or do you prefer an in-app marketplace with remote updates?
