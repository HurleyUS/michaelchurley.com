---
id: T120
title: Manage plugins
slug: omadesign-0-5-8-manage-plugins
excerpt: Plugins → Manage plugins installs a .lua file, a folder with main.lua, or an .omaplug bundle. Each plugin has an Enable checkbox. An update keeps a hidden backup of the previous folder. Reload after you edit.
tags: [omadesign, 0.5.8, plugins]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-manage-plugins/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-manage-plugins/og.png
---

You shouldn't have to restart your design app every time you drop a script in a folder—or watch a plugin update overwrite your only working copy without keeping a backup. In Omadesign 0.5.8, **Plugins → Manage plugins** handles local installation, per-plugin enable toggles, parameter forms, safe backups on update, and explicit reloads from one window.

## Who

I built Manage plugins for plugin authors, studio teams, and local-first Linux designers who install local `.lua` scripts, folders, and `.omaplug` archives without signing into a remote marketplace or chasing fragile hot-reload bugs.

## What

Backed by embedded Lua 5.4.9 and Plugin API 1 (no remote marketplace in 0.5.8), Manage plugins installs, validates, and runs local plugins safely:

- **Three accepted bundle shapes**: Install a standalone `.lua` file, a folder containing `main.lua`, or an `.omaplug` ZIP archive with `main.lua` at the **archive root** (nesting `main.lua` inside an extra parent folder fails validation).
- **Archive & sandbox guardrails**: Path traversal (`..`) and symlinks inside archives are rejected before install so nothing can write outside the plugin directory (such as `../../.ssh`). Installed bundles are capped at `512` entries and `64 MiB` total, and plugin file access stays inside the bundle. Plugin IDs must be stable and unique (letters, digits, dots, hyphens, underscores, no leading dot); action IDs must be unique inside each plugin; your plugin's `version` moves independently of `0.5.8` while declaring `api = 1`.
- **Enable checkbox & Behaviors gate**: Each installed plugin has a per-plugin **Enable** checkbox—turn it off to keep it installed but out of the way without restarting. Event-listening **Behaviors** only see enabled plugins and stay off until their own opt-in checkbox is enabled.
- **Categories & validated parameter forms**: Built-in categories are `Filters`, `Effects`, `Icons`, `Brushes`, `Tools`, `Behaviors`, `Batch`, `Patterns`, `Gradients`, and `Swatches` (custom category names appear under **All categories**). The 12-action `studio-starter` (installed on first launch at `~/.local/share/omadesign/plugins/org.omadesign.studio-starter`, with pristine source at `~/.local/share/omadesign/plugin-examples/studio-starter` and downloadable `studio-starter-1.0.0.omaplug`) is managed right alongside your own plugins. Parameter forms render typed fields for `number` (default kind, with optional `min`/`max`), `text`, `color` (`#RRGGBB` or `#RRGGBBAA`), and `boolean`, each requiring `id`, `label`, and matching `default`; unknown parameters are rejected before execution.
- **Explicit `Reload` & hidden update backups**: Saving an edited `main.lua` on disk never silently hot-swaps a running VM mid-session—click **Reload** so the manager re-reads manifests without running `run` (`oma` is unavailable during manifest discovery). Installing a newer bundle over an existing plugin ID keeps a **hidden backup** of the previous installed folder on disk (distinct from Omadesign app updates, which preserve customized installed plugins outright).

## Where

Open **Plugins → Manage plugins** in the desktop studio, or use the exact same installer from a terminal without opening a window:

```sh
omadesign --install-plugin ./my-plugin
omadesign --list-plugins
```

Package a plugin for another 0.5.8 workstation from inside its folder so `main.lua` sits at the archive root:

```sh
# from inside the plugin folder, so main.lua is at the archive root
zip -r ../your-plugin.omaplug main.lua
```

## When

Follow the clean edit-and-ship loop:

1. Put `main.lua` (`api = 1` plus at least one action) in a folder, open **Plugins → Manage plugins**, install the folder, and check **Enable**.
2. Pick an action, fill its typed parameter form, and click **Run**.
3. Edit `main.lua` inside the installed folder, return to the manager, click **Reload**, and click **Run** again to execute your updated code.
4. When shipping an update, zip from inside the folder (`main.lua` at root, no symlinks or `..` paths) into `your-plugin.omaplug`, install it over the old version, and know the manager kept a hidden backup of the prior folder if you need to roll back.

## Why

Explicit **Reload** prevents half-saved scripts from corrupting live canvas sessions, hidden update backups prevent accidental loss when iterating on plugins, and strict archive validation blocks path traversal before a single line of Lua ever executes. Everything runs locally on files you own, with zero store account required.

Do you prefer iterating on plugins directly inside the installed plugin folder with **Reload**, or packaging versioned `.omaplug` bundles from a separate git repo?
