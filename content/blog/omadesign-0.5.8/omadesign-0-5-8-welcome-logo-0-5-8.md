---
id: T004
title: Welcome logo 0.5.8
slug: omadesign-0-5-8-welcome-logo-0-5-8
excerpt: "The 0.5.8 welcome screen uses the corrected transparent logo, 25% larger, on a dark ground. Panels fade from the lighter theme color into that chrome."
tags: [omadesign, 0.5.8, welcome]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-welcome-logo-0-5-8/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-welcome-logo-0-5-8/og.png
---

## Who

I fixed the Welcome screen logo and chrome surface in 0.5.8 for Omarchy and Linux desktop users who judge an app in the very first second it opens. Nothing screams sloppy packaging faster than a logo sitting inside an opaque white rectangle on a dark ground, or a splash screen wearing a hardcoded charcoal skin that clashes with the `colors.toml` theme you just loaded in your terminal.

## What

Omadesign 0.5.8 ships four tightly coupled Welcome visual fixes (verified against native welcome screenshots, alongside transparent branding on the public site):

- **Corrected transparent SVG mark, 25% larger:** The supplied transparent logo, wordmark, and project-folder SVGs stay preserved as crisp vector assets (never flattened into an opaque bitmap box), rendered **25% larger** on a dark welcome ground so the open areas of the SVG show the dark background cleanly.
- **Theme-driven panel fade:** Browser panels and creation buttons fade from your active Omarchy theme's **lighter color** into the dark welcome chrome — turning the header, browsers, and actions into one unified surface with zero hardcoded light/dark toggle fighting your desktop theme. (Stock Catppuccin remains only the final fallback when Omarchy theme files are absent.)
- **Consistent desktop typography and icons:** UI labels and body text follow `omarchy font current` → fontconfig (or a one-shot `OMADESIGN_FONT` `.ttf` override), while the SVG wordmark geometry stays untouched by UI font overrides and icons stay **Phosphor Light**.
- **Same local-first front door:** The larger mark sits cleanly above the existing local browser layout — **Your Work → recent** (local `.oma` files under your home folder), **Recovered** (recovery snapshots), **Projects → recent** (folders containing `.omabrand`), up to three-column masonry thumbnails, and center creation controls (**+ Vector**, Vector file icon, **+ Raster**, **+ Layout**, Layout file icon, **+ Photo**, Photo folder/image icons, **+ Project**). **About** under the **omadesign** title-bar wordmark shows the same refined transparent logo alongside the branded and semantic `0.5.8` version text.

## Where

```sh
omadesign
```

The logo and fade live directly inside the native binary's Welcome screen and **omadesign → About** dialog — no downloaded splash skin and no account gate (even though **Sign up for cloud** sits optionally in the column).

## When

1. Launch `omadesign` and inspect the Welcome header before opening a document — confirm clean vector edges over the dark ground with zero white box behind the mark.
2. Click **+ Vector** to verify the creation surface shares the same lighter-theme-to-dark fade, then open a recent `.oma` thumbnail and check **omadesign → About** for the `0.5.8` version next to the refined mark.
3. Switch your Omarchy `colors.toml` theme (even to a light Catppuccin variant) and relaunch `omadesign` — the panels pick up the new lighter theme color while the transparent logo stays grounded cleanly on dark chrome.
4. Test `OMADESIGN_FONT=/path/to/face.ttf omadesign` to confirm UI text switches faces without distorting the supplied SVG wordmark.

## Why

A local Linux studio should look like it actually lives inside your desktop rather than pasting a sticker on top of it. Preserving the transparent SVGs, enlarging the Welcome mark by 25% without bloating the creation buttons or masonry grid, and blending panels straight from your `colors.toml` palette fixes first-second visual polish without inventing a second theme system.

When you launch a native Linux tool, what breaks visual trust faster — a non-transparent logo box or chrome that ignores your desktop theme?
