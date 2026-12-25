---
id: T020
title: Theme fallback chain
slug: omadesign-0-5-8-theme-fallback-chain
excerpt: "On launch, Omadesign reads the current Omarchy colors.toml, then the named theme file, then stock Catppuccin. The first file that is there wins."
tags: [omadesign, 0.5.8, theme]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-theme-fallback-chain/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-theme-fallback-chain/og.png
---

## Who

I built the deterministic theme fallback chain for Omarchy, Arch, and Linux desktop operators who are tired of creative apps inventing their own charcoal skin or silently drifting one crust shade away from their terminal. When you switch themes in Omarchy, `colors.toml` is a real file you own — and you should be able to verify which exact file Omadesign will load with one `ls` command before ever filing a bug.

## What

On launch, Omadesign resolves UI chrome colors through an explicit three-stop ladder — **stopping at the first file that exists** (never merging stops):

1. `~/.local/state/omarchy/current/theme/colors.toml`
2. `~/.config/omarchy/themes/<current>/colors.toml` (where `<current>` is the active Omarchy theme name)
3. **Stock Omarchy Catppuccin** compiled into the binary (reached only when both files above are absent, such as on standard Ubuntu or non-Omarchy Arch machines)

What the resolved palette drives — and what stays strictly separate:

- **Chrome only:** Persona tabs, tools, the Shortcut HUD, the wordmark menu, and 0.5.8's welcome browser panels (which fade from the resolved theme's lighter color into the dark welcome ground, with Phosphor Light icons and blue-hover / red-active filter states on top).
- **Separate typography chain:** UI fonts follow their own ladder (`omarchy font current` → fontconfig `sans-serif` → `OMADESIGN_FONT` override), and UI font/size preferences under `~/.config/omadesign` (alongside startup, rulers, hints, guides, photo keys, and opt-in usage under **Config**) are never step four of the color chain.
- **Launch-time read:** Colors load on launch with no background filesystem watcher polling your home directory during the canvas frame loop; switch themes in Omarchy and relaunch `omadesign` to pick up the new palette.
- **Zero document or plugin bleed:** Theme chrome never writes into `.oma` files, recovery swaps, templates, `.omacolors`, `.omabrand`, cloud sign-in, or Lua plugin capabilities — switching desktop themes never alters your poster's colors.

## Where

Check the exact paths on your machine before launching:

```sh
ls -l ~/.local/state/omarchy/current/theme/colors.toml
ls ~/.config/omarchy/themes
omarchy font current
omadesign
```

Verify you are running the expected binary with `~/.local/bin/omadesign --version` (should report `0.5.8`).

## When

1. Run `ls -l ~/.local/state/omarchy/current/theme/colors.toml` — if it exists, step one wins and drives the studio chrome on launch.
2. If the state path is absent, step two reads `~/.config/omarchy/themes/<current>/colors.toml`.
3. On a fresh machine without Omarchy theme files, step three falls back cleanly to stock Omarchy Catppuccin so the studio opens ready to draw; add an Omarchy theme later and relaunch to switch automatically.
4. Whenever you change your Omarchy theme, relaunch `omadesign` — there is no redundant in-app light/dark toggle fighting `colors.toml`.

## Why

A second in-app theme toggle creates a split source of truth and lets the studio drift away from your desktop. A short, inspectable three-stop read order honors Omarchy's state directory first, config themes second, and stock Catppuccin as an honest floor — keeping desktop chrome aligned with your machine while leaving artwork colors completely untouched.

Which Omarchy `colors.toml` palette are you running on your daily Linux box right now?
