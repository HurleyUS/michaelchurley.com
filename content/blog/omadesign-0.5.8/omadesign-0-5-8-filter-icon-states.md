---
id: T007
title: Filter icon states
slug: omadesign-0-5-8-filter-icon-states
excerpt: "The 0.5.8 welcome filter icon has no button background. Hover turns it blue. An active filter turns it red, so you can see the funnel is on."
tags: [omadesign, 0.5.8, welcome]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-filter-icon-states/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-filter-icon-states/og.png
---

A hidden active filter makes you swear a project vanished from disk. In Omadesign 0.5.8, I stripped the button plate off the welcome screen's filter funnel so three states read at a glance: plain at rest, blue on hover, red when active.

## Who

I made this change for anyone scanning a busy local file tree in **Your Work → recent**—where Omadesign discovers every `.oma` file at any depth under your home directory, newest modification first, in three masonry columns at natural aspect ratio with filenames shown on hover. If you jump between Vector, Raster, Layout, Photo, and Motion projects all week, you should never waste two minutes wondering where a poster went just because the funnel was still locked to Photo.

## What

In 0.5.8, the Phosphor funnel icon renders with no filled button plate, chip, or toolbar border:

- **Rest**: Plain funnel icon sitting directly on the dark welcome chrome and panel gradient.
- **Hover**: Turns **blue** under the pointer to show interactivity without implying a filter is turned on.
- **Active**: Turns **red** whenever the recent list is narrowed to a specific mode.

The funnel narrows **Your Work → recent** across the exact five studio modes:

- **Vector**
- **Raster**
- **Layout**
- **Photo**
- **Motion**

Choosing **All modes** clears the filter and clears the red state. The funnel never modifies, moves, deletes, or tags `.oma` files on disk, and it never writes a sidecar to remember mode—mode is already a property of the saved `.oma`.

Multi-select sits cleanly beside it: **Shift-click** a thumbnail to start selecting, click more thumbnails to add or remove, use **Open selected** (or **Recover selected** on the Recovered tab), and press **Clear** or `Escape` to exit selection. **Refresh** reruns local disk discovery after you add or move files outside Omadesign while preserving the active filter state (red stays red until you pick **All modes**). Startup Config can remember your welcome tab without replacing the funnel.

## Where

The filter funnel lives in the local welcome browser inside `omadesign`, specifically on **Your Work → recent**. It stays strictly separate from two neighboring tabs and browsers:

- **Recovered** holds crash leftovers (`.oma.swp` snapshots) on its own tab—saving a document deletes its swap, and recovered snapshots never mix into the mode funnel.
- **Projects** discovers directories containing `.omabrand`, which are brand project folders rather than `.oma` document modes.

Local discovery itself enforces a harder boundary than the funnel: hidden directories, Trash, and symlinks are always skipped—even when the funnel is set to **All modes** and after clicking **Refresh**.

## When

Launch the app from a terminal or launcher:

```sh
omadesign
```

Open **Your Work → recent** and check the funnel before blaming your filesystem:

1. Hover the funnel—it turns blue while pointed at, then returns to idle when you move off.
2. Pick **Vector**, **Raster**, **Layout**, **Photo**, or **Motion**—the icon turns red and the masonry trims down to matching documents.
3. Shift-click across a filtered subset and click **Open selected** when you want to open a batch of one mode.
4. If you moved a new `.oma` under your home directory from a file manager, hit **Refresh**; if the funnel is red and the new file is another mode, pick **All modes** so the full recent list returns.

## Why

A filled button plate makes rest, hover, and active look nearly identical—especially across variable Omarchy color palettes on a dark welcome ground. Separating meaning cleanly into two signals—color for whether the list is narrowed (red vs. idle, blue for hover) and the menu for which persona mode is active—removes the false "missing file" panic without adding extra chrome or clutter. If your build still shows a filled chip behind the funnel, you are running an older release.

What is the smallest UI state cue in your daily creative tools that saves you from chasing phantom missing files?
