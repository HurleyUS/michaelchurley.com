---
id: T005
title: Welcome segmented buttons
slug: omadesign-0-5-8-welcome-segmented-buttons
excerpt: "0.5.8 welcome controls use gradient segments, Phosphor utility icons, and squarer rounded project folders. The screen is the studio's front door."
tags: [omadesign, 0.5.8, welcome]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-welcome-segmented-buttons/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-welcome-segmented-buttons/og.png
---

## Who

I polished the Welcome screen controls in 0.5.8 for operators who use Welcome as their daily local file browser and want the front door to match the exact icon language and theme palette they get once a document opens. Fixed gray hairline dividers break across desktop themes, underlined text links make a native studio look like a website, and generic cards make you read every label just to tell a project folder apart from a loose `.oma` file.

## What

Three concrete UI updates landed on the 0.5.8 Welcome screen (reviewed against native welcome screenshots):

1. **Gradient segmented controls:** Hard hairline dividers are gone; segments now meet through a smooth theme-derived gradient matching the fade from your lighter Omarchy theme color into the dark chrome, grouping related creation doors without merging separate clicks.
2. **Phosphor Light utility icons:** The utility column (**Join the conversation** → Discord, **Sign up for cloud**, release notes, docs, contribution guidance, bug reports, and update details before any install-and-restart action) now uses the same **Phosphor Light** icon set as the running studio's mode tabs and toolbar.
3. **Squarer rounded project folder silhouettes:** Project cards preserve the shipped project-folder SVG with a squarer, rounded outline and stacked asset previews so folders stand out immediately from loose `.oma` thumbnails inside the up-to-three-column natural-aspect masonry grid (names appear on hover).

The center creation controls stay explicit and distinct:

| Center action | What opens |
| --- | --- |
| **+ Vector** | 52 editable vector templates |
| Vector file icon | Blank document size chooser |
| **+ Raster** | Blank raster size chooser |
| **+ Layout** | Layout starters with frames and prototypes |
| Layout file icon | Blank Layout size chooser |
| **+ Photo** | Photo workspace |
| Photo folder icon | Folder chooser |
| Photo image icon | Image chooser |
| **+ Project** | Project brand editor |

Vector and Raster lead into Design and Pixel; **Motion** intentionally has no empty-workspace creation button because Motion starts once a canvas holds artwork to animate.

## Where

```sh
omadesign
```

Everything runs locally inside the native binary's Welcome screen: **Your Work** and **Projects → recent** scan directories containing `.omabrand` under your home folder with zero login required (**Team** stays hidden unless you are signed into cloud and shared projects exist).

## When

1. Launch `omadesign` and scan the segmented creation bar: use **+ Vector** for the 52 templates, or the adjacent Vector file icon for a blank size chooser.
2. Scan the utility column to distinguish Phosphor-marked utility actions from document cards.
3. Open **Projects → recent**, spot the squarer rounded folder cards, click one to browse subprojects first and descendant `.oma` files newest-first, use **Edit brand…** for the project's local palettes/assets, and return via **← Projects**.
4. Switch your Omarchy theme and relaunch — the gradient segments adapt automatically while Phosphor icons, folder silhouettes, and all your actual `.oma` / `.omabrand` files remain untouched.

## Why

The front door of a local-first studio should feel cohesive with the canvas behind it without sneaking in an account wall or inventing meaningless buttons like an empty Motion starter. Replacing brittle dividers with theme gradients, unifying utility icons on Phosphor Light, and giving project folders an unmistakable silhouette cuts scan time every morning you open the app.

When you open Welcome on a busy week, do you jump straight into **Projects → recent** or start from **+ Vector** and **+ Layout**?
