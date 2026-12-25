---
id: T128
title: Install list plugins CLI
slug: omadesign-0-5-8-install-list-plugins-cli
excerpt: omadesign --install-plugin and --list-plugins run without a window. Brush, palette, and canvas tools still belong to the desktop. Document commands batch from the shell.
tags: [omadesign, 0.5.8, plugins]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-install-list-plugins-cli/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-install-list-plugins-cli/og.png
---

Setting up plugins over SSH or inside a headless CI box shouldn't force you to open a GUI just to click an install button or guess an action ID. In Omadesign 0.5.8, `--install-plugin` and `--list-plugins` run straight from the same binary with no display required, reading and writing the exact same plugin catalog as the desktop manager.

## Who

I built these CLI flags for Linux operators, plugin authors, and automation builders who deploy Lua plugins via dotfiles, scripts, or headless machines and want exact command IDs for `--command` batch runs without guessing UI labels.

## What

The CLI shares one binary and one plugin root with the desktop app (`~/.local/share/omadesign/plugins`, or `$XDG_DATA_HOME/omadesign/plugins` when set, with enable/disable state tracked in `disabled.json`):

- **`--install-plugin <path>`**: Accepts the exact same three bundle forms as the desktop manager's **Install plugin…** and **Install folder…**—a single `.lua` file, a folder containing `main.lua`, or an `.omaplug` ZIP with `main.lua` at the archive root. Prints `Installed NAME VERSION at PATH` (pointing at the installed `main.lua` under the plugin ID). Reinstalling an existing ID safely renames the previous tree to `.backup-<id>-<n>` before moving the new tree in, rolling the backup back if the move fails. Calling `--install-plugin` without a path fails cleanly with `Use --install-plugin FILE_OR_FOLDER` (never opens a GUI picker).
- **`--list-plugins`**: Scans directories in the plugin root (skipping dot-prefixed entries like `.backup-*`, loading `main.lua`, skipping duplicate IDs with an error on `stderr`), prints `id version enabled` or `id version disabled` per plugin, and prints each action indented as `id · category · name`. Does not open a window, does not execute plugins, and does not toggle enable state (toggle that checkbox in **Plugins → Manage plugins**, which updates `disabled.json`).
- **Studio starter example**: After a normal install, `org.omadesign.studio-starter` `1.0.0` `enabled` lists `duotone`, `soft-shadow`, `icon-orbit`, `soft-ink`, `dry-marker`, `ribbon`, `dot-field`, `aurora`, `night-palette`, `nudge`, `selection-info`, and `welcome-document`.
- **Honest desktop vs. shell boundary**: Document commands like `nudge` batch headlessly via `--plugin`, `--command`, `--input`, `--output`, and `--params`. Brush and palette actions (`soft-ink`, `dry-marker`, `night-palette` using `oma.brush` / `oma.palette`) refuse to run in the shell with `"Brush and palette actions run in the desktop Plugins menu; batch commands must edit documents"`, and canvas tools like `ribbon` require a pointer gesture via **Activate tool** in the desktop manager.

## Where

Run directly in any shell—local terminal, SSH session, or headless container:

```sh
omadesign --install-plugin ./my-plugin
omadesign --list-plugins
```

And run document-editing actions against `.oma` files without overwriting inputs:

```sh
omadesign --plugin ~/.local/share/omadesign/plugins/org.omadesign.studio-starter \
  --command nudge --input poster.oma --output poster-nudged.oma \
  --params '{"dx":16,"dy":0}'
```

## When

Use this loop whenever authoring, updating, or automating plugins:

1. Run `omadesign --install-plugin ./my-plugin` and `omadesign --list-plugins` with no studio open, then copy the exact indented action ID into `--command`.
2. Batch-run a document action into a fresh `--output` path, open the result in the desktop studio, and verify the edits are native and reversible in one `Ctrl+Z`.
3. Open **Plugins → Manage plugins** when you want to toggle enable state, press **Reload** after editing an installed `main.lua` live (the manager does not watch files automatically, whereas every shell invocation reads disk fresh), run **Brushes · Soft ink brush** to paint with `B`, or press **Activate tool** on `ribbon`.
4. Reinstall updated versions over the same plugin ID from the shell anytime—`--list-plugins` confirms the new manifest version while ignoring the hidden `.backup-<id>-<n>` folder automatically.

## Why

One binary and one shared plugin root mean zero drift between what your dotfiles install and what appears in the desktop manager. Printing exact action IDs alongside categories, safely backing up replaced folders, and failing loudly when someone points `--command` at an interactive brush or canvas tool keeps plugin scripting predictable.

Do you manage your creative plugins and presets through versioned dotfiles and shell scripts, or install them manually per machine?
