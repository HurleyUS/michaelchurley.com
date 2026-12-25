---
id: T144
title: Linux first creative suite
slug: omadesign-0-5-8-linux-first-creative-suite
excerpt: curl installs omadesign into ~/.local/bin and writes nothing to /usr. Omarchy colors, Phosphor icons, ARM64 and x86_64, offline templates, and Lua inside the 0.5.8 package.
tags: [omadesign, 0.5.8, linux]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-linux-first-creative-suite/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-linux-first-creative-suite/og.png
---

Running a serious creative suite on Linux shouldn't require a Windows VM, a browser subscription, or polluting `/usr` on an immutable distro. Omadesign 0.5.8 installs cleanly into `~/.local` with one `curl` command, reads your desktop colors and fonts automatically, and bundles all five studios, offline templates, RAW decoding, and Lua 5.4.9 in one binary.

## Who

I built Omadesign for Linux builders, designers, photographers, and operators on Arch, Ubuntu 22.04+, Asahi Omarchy, Silverblue, Bazzite, NixOS, and SteamOS desktop who want Adobe-familiar muscle memory (`V`, `P`, `T`, `B`, `F1`) in a local-first native binary that respects home-directory installs and works offline.

## What

The 0.5.8 release packages ship for both **ARM64** and **x86_64** with a **glibc 2.35** ceiling (honest validation note: the x86_64 binary was verified via QEMU against Ubuntu 22.04's glibc 2.35 rather than across every physical x86_64 GPU; machines below glibc 2.35 cannot run it):

- **Home-only install (`~/.local`)**: The public installer and `scripts/install.sh` place the binary in `~/.local/bin`, the single `omadesign.desktop` launcher and MIME XML (for `.oma` and `.omaphoto`) under `~/.local/share`, and offline docs, creation skill, Lua/Phosphor licenses, and plugin examples under `~/.local/share/omadesign` (`$XDG_DATA_HOME` overrides `~/.local/share`; preferences live in `~/.config/omadesign` or `$XDG_CONFIG_HOME`; recovery swaps live in `~/.local/share/omadesign`; an isolated prefix option exists for packagers). **Zero files are written to `/usr`.**
- **Self-contained runtime**: Lua 5.4.9, RAW decoding, JPEG, and C++ runtime components ship inside the archive alongside all 52 vector templates, Layout starters, and the `studio-starter` plugin—nothing phones home to a CDN or asks you to `apt-get` an interpreter. Reinstalling preserves any edits you made under `plugins/org.omadesign.studio-starter`.
- **Native desktop chrome**: Reads colors in order from `~/.local/state/omarchy/current/theme/colors.toml`, then `~/.config/omarchy/themes/<current>/colors.toml`, falling back to the stock Omarchy palette—with no separate in-app light/dark toggle fighting your system. UI font resolves from `omarchy font current`, then fontconfig `sans-serif`, overridable via `OMADESIGN_FONT=/path/to/font.ttf`. Icons use Phosphor Light.
- **Five personas & local brand kits**: Design, Layout, Pixel, Photo (non-destructive `.omaphoto` sidecars beside camera RAWs), and Motion share one binary, with project brand kits stored locally as `.omacolors`, `.omatype`, and `.omabrand/`. Cloud sign-in is strictly optional.
- **Title bar & self-update**: The persistent **omadesign** title-bar menu exposes **Config**, **Update**, **About** (`0.5.8`), and **Docs** (opens the website online while offline docs stay in `~/.local/share/omadesign/docs` and `--agent-docs`). Confirmed updates run the official installer, wait for in-flight work, write a local recovery snapshot, and restart restoring your open documents and photo adjustments.

## Where

Install directly into your home directory and launch:

```sh
curl -fsSL https://omadesign.app/install | sh
~/.local/bin/omadesign
```

Add `~/.local/bin` to your `PATH` if it is not already there. From the shell (even offline on a train), inspect version, bundled docs, and plugins headlessly:

```sh
omadesign --version
omadesign --agent-docs manual
omadesign --agent-docs plugins
omadesign --list-plugins
```

Release archives and checksums for both architectures are also published if you want to inspect before installing.

## When

Go from a fresh Linux machine to working files in under two minutes:

1. Run `curl -fsSL https://omadesign.app/install | sh` and launch `~/.local/bin/omadesign`.
2. Click **+ Vector** and draw with `R`, `P`, and `T` on chrome that already matches your Omarchy theme.
3. Click **+ Photo**, open a RAW file, grade it, press `Ctrl+S` to write `.omaphoto` beside the untouched original, and place into your `.oma` poster when ready.
4. Open **Plugins → Manage plugins** to test Studio starter (`Ctrl+Z` undoes actions cleanly), and later use **omadesign → Update** when a newer build drops without losing open documents or customized plugins.

## Why

A creative suite that demands root writes to `/usr`, breaks on system Lua upgrades, or refuses to open templates without Wi-Fi fails the core promise of Linux ownership. Bundling Lua, RAW codecs, offline docs, and templates into a single `~/.local` glibc-2.35 package puts the whole studio cleanly inside your home directory where you control it.

Which Linux distro and window manager are you running your creative tools on right now, and has immutable `/usr` ever blocked an app you wanted to install?
