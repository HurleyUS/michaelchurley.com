---
id: T090
title: Project library files
slug: omadesign-0-5-8-project-library-files
excerpt: Project kits sit beside the work as .omacolors, .omatype, and .omabrand/. A saved document uses the nearest enclosing folder that has any of them, or starts beside the document.
tags: [omadesign, 0.5.8, palettes]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-project-library-files/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-project-library-files/og.png
---

## Who

I built project library files for operators and freelancers who want a client folder to be the complete source of truth — not a cloud account you have to sign into on every machine. Creative Cloud Libraries trained people to leave swatches and logos "in the cloud" while the local document acts like a guest, and even file-first workflows still devolve into emailing PNG packs alongside a screenshot of hex codes because nobody agreed on where the kit lives.

If you want to copy one folder, open a poster next month, and have the sidebar automatically bound to that client's colors, type roles, and marks without a login prompt, this is how I wired Omadesign.

## What

Omadesign keeps each project kit in three sibling files right beside your `.oma` artwork:

- **`.omacolors`** holds palettes in readable JSON. One file can store multiple named palettes with hex colors, including eight-digit hex values (`#RRGGBBAA`) for transparency. You can export and import it from the **Palettes** tab or edit it by hand as a full collection, a single palette object, or a bare array of hex strings. Older saves using RGBA objects still load and convert to this portable shape on save.
- **`.omatype`** defines named font roles (like Heading or Body) with paths relative to `.omabrand/`, pointing to TTF or OTF files in `.omabrand/fonts/`. No absolute paths are stored, so moving the folder keeps every pointer valid.
- **`.omabrand/`** holds logos, images, SVGs, other `.oma` artwork, nested subfolders, and font files. An optional `.omabrand/brand.json` sets the bank's display name (without it, the project folder name is used), and it never stores absolute paths.

A saved document walks up its enclosing directories and automatically binds to the nearest enclosing folder containing any one of those three entries. If none exist on the walk up, the kit starts beside the document.

Unsaved documents have no path yet, so they cannot walk directories. Use **Choose a project** to pick the folder explicitly, or use the **folder button** anytime you want to override discovery and edit a different library on purpose.

## Where

On disk, a typical client layout looks like this:

```
client/.omacolors
client/.omatype
client/.omabrand/
client/.omabrand/fonts/
client/.omabrand/brand.json
client/poster.oma
```

The Welcome screen uses the same local convention: **Projects → recent** scans under your home directory for folders containing `.omabrand`, no account required. Clicking a folder card browses subprojects first, then documents. The built-in **Fieldwork** example ships as a portable reference with palettes, SVG marks, and hidden sidecars so you can copy them beside a job or point the sidebar straight at it.

## When

Use this structure from the first file you save for a client:

1. Save `poster.oma` inside `client/`, or drop it inside a nested subfolder like `client/posters/april/poster.oma`. As long as `posters/` has no kit of its own, discovery walks up and binds to `client/`.
2. When a subproject genuinely needs its own colors or marks, place a `.omacolors`, `.omatype`, or `.omabrand/` inside that tighter folder and the nearest enclosing folder wins automatically — no buried preference dialog.
3. For a brand-new unsaved tab, click **Choose a project** and pick `client`, then save the `.oma` into `client` so future opens bind automatically.
4. Before copying a project folder to another machine by hand, turn on hidden files in your file manager so `.omacolors`, `.omatype`, and `.omabrand/` travel with the `.oma`.

## Why

Embedding every logo, font weight, and swatch into every `.oma` bloats individual documents and breaks reuse across a job, while burying project paths in app preferences fails the moment you move a directory to another Linux box. Putting dotfiles beside the work keeps casual directory listings clean while making the folder itself portable.

The edges are deliberate: discovery refuses a farther ancestor once a nearer folder has any of the three kit entries, refuses to invent a kit path for an unsaved document until you use **Choose a project**, and refuses absolute paths in `.omatype` and `brand.json`.

Do you prefer keeping brand assets as dotfiles inside each client repo, or do you still track them in a separate shared folder?
