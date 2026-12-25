---
id: T006
title: Persistent title bar
slug: omadesign-0-5-8-persistent-title-bar
excerpt: "0.5.8 keeps the title bar visible so open-document thumbnails stay put. The menu is the Omadesign wordmark, without a second Open or Preferences link."
tags: [omadesign, 0.5.8, chrome]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-persistent-title-bar/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-persistent-title-bar/og.png
---

## Who

I work on tiling Linux window managers with zero server-side decorations, and nothing grates on me faster than splash screens that hide the window chrome, jump every document thumbnail around when you open a file, and scatter duplicate "Open" and "Preferences" links across both a billboard and a menu. If you want your studio chrome to stay anchored from launch to canvas, this 0.5.8 change is for you.

## What

Omadesign 0.5.8 keeps the in-window title bar permanently visible on the Welcome screen and consolidates the app menu under the transparent SVG **omadesign** wordmark:

```text
omadesign → Config | Update | About | Docs
```

Exact layout and menu behavior in 0.5.8:

- **Stable thumbnails and centered personas:** Even though the welcome logo grew 25% on the dark 0.5.8 ground, the title bar stays put—so open-document thumbnails never jump or reflow when moving between Welcome and the canvas. Persona mode tabs (Phosphor icons with hover labels) stay centered in that same strip.
- **Zero duplicate Open or Preferences links:** Redundant welcome links are gone. Open is strictly `Ctrl+O`, `File → Open` (reading `.oma`, PSD, PSB, XCF, PDF, SVG, OpenRaster, and bridged Affinity files at original dimensions into unsaved tabs), or clicking a Welcome thumbnail. Preferences live solely in **Config**.
- **Four focused menu entries under the wordmark:**
  - **Config:** UI font and size, startup mode, welcome tab (such as Recent or Recovered), rulers, shortcut hints, guide locking, photo provider keys, and opt-in anonymous usage (off by default), saved under `~/.config/omadesign` (`XDG_CONFIG_HOME`).
  - **Update:** Checks the release channel; if a newer compatible package exists, runs the official installer, waits for ongoing work, writes a full local recovery snapshot, and restarts with open documents and photo adjustments intact. (Welcome's update column surfaces the exact same update details before install-and-restart when an update is available.)
  - **About:** Displays the refined logo, branded version, and full semantic version (`0.5.8`).
  - **Docs:** Opens [omadesign.app/docs](https://omadesign.app/docs/).
- **Document tabs stay independent:** Once drawing, document tabs sit above the canvas (`Ctrl+N` opens a new tab, `Ctrl+O` opens a file, and closing an unsaved tab prompts Save, Discard, or Cancel—separate from the wordmark menu).

## Where

Launch `omadesign` and look straight at the top strip of the single studio window:

```sh
omadesign
```

Both on Welcome and while editing any `.oma` tab, the transparent SVG wordmark sits at the top edge as your single app menu—especially handy on tiling compositors that draw no window border of their own.

## When

Click the **omadesign** wordmark whenever you want to adjust **Config**, check **About** for `0.5.8`, open **Docs**, or trigger an **Update**. Use `Ctrl+O` or Welcome thumbnails (or **+ Vector** → **Use this template**) when opening or starting work, watching your open-document thumbnails remain anchored instead of shifting out from under your cursor.

## Why

Hiding the title bar for a marketing splash makes a native studio behave like a web modal, and duplicating Open or Preferences across two places trains people to click the wrong target. Keeping one persistent title bar and one wordmark menu cuts visual churn and keeps your cursor memory intact across sessions.

On a tiling window manager, do you prefer an app to draw its own slim persistent title bar with tabs and menus, or strip every pixel of chrome until you hit a shortcut?
