---
id: T019
title: Omarchy theme chrome
slug: omadesign-0-5-8-omarchy-theme-chrome
excerpt: "Studio chrome follows Omarchy theme colors and the desktop font. Icons are Phosphor Light. Point OMADESIGN_FONT at a .ttf when you want a different UI face."
tags: [omadesign, 0.5.8, theme]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-omarchy-theme-chrome/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-omarchy-theme-chrome/og.png
---

## Who

I run Omarchy Linux daily, and nothing breaks desktop flow faster than theming your terminal and window manager once, only to watch every creative app fight back with its own private gray skin and outdated toolkit font. If you already picked your palette in `colors.toml` and your face in `omarchy font current`, Omadesign respects that choice out of the box—while still running cleanly on Ubuntu and Arch.

## What

Omadesign 0.5.8 pulls its window chrome directly from your desktop environment and keeps that chrome strictly separate from your artwork:

- **Theme colors:** Read on launch from Omarchy—first the current-theme `colors.toml`, then the theme directory's file, falling back to stock Omarchy Catppuccin when neither exists. There is intentionally no separate in-app light/dark toggle on the welcome screen to fight `colors.toml`.
- **Welcome and persona chrome:** The 0.5.8 welcome screen pairs a dark ground, the supplied transparent SVG logo/wordmark, and panels fading from your theme's lighter color. Mode tabs (Design, Pixel, Layout, Photo, Motion), utility links, and tool icons all render from the bundled **Phosphor Light** icon font (with its license shipped in the package—no separate system icon install needed). The filter funnel uses blue hover and red active state colors on that same Phosphor glyph.
- **UI typography:** Defaults to `omarchy font current`, falling back to fontconfig `sans-serif`. You can override it per session with an environment variable pointing at a `.ttf` file, or store a persistent UI font and size in `omadesign → Config` (alongside startup mode, welcome tab, rulers, shortcut hints, guide locking—which starts locked in 0.5.8—photo provider keys, and the opt-in anonymous usage toggle).
- **Strict artwork boundary:** Nothing in the theme pipeline ever writes into a `.oma` file. Your fills, swatches, `.omacolors` palettes, `.omabrand` kits, and project fonts stay independent of your desktop theme.

## Where

Launch straight from your themed desktop:

```sh
omadesign
```

Override the UI face for a single session (for a talk, demo, or high-DPI screenshot) without touching your desktop font or rebuilding:

```sh
OMADESIGN_FONT=/path/to/font.ttf omadesign
```

Persistent UI preferences live under `~/.config/omadesign` (or `XDG_CONFIG_HOME`) via:

```text
omadesign → Config
```

Note what `OMADESIGN_FONT` does and does not touch: it swaps UI labels and menus, not the transparent SVG wordmark or logo (including the refined About mark next to the 0.5.8 version string), not your document typography, and not your `.omabrand` project font list.

## When

Theme colors and desktop fonts are read at launch. Switch your Omarchy theme (say from Mocha to Latte), relaunch `omadesign`, and the welcome screen, persona tabs, HUD, and panels follow immediately while the rectangle you drew with `R` and saved keeps its exact original fill. Use `OMADESIGN_FONT` whenever you need a temporary session-only UI face, and clear it to drop straight back to `omarchy font current` and fontconfig `sans-serif`.

## Why

An application is a guest on your Linux desktop, not a competing operating system. Shipping a second light/dark switch would only create ambiguity over which setting wins, and coupling desktop themes to document colors would corrupt client work every time you switched palettes. Following `colors.toml` for chrome, bundling Phosphor Light for consistent icons, and keeping document color explicit in `.oma`, `.omacolors`, and `.omabrand` keeps both worlds clean—with zero accounts and zero theme sync.

Do you prefer creative apps to inherit your system desktop theme automatically, or do you still keep a separate neutral gray skin for color work?
