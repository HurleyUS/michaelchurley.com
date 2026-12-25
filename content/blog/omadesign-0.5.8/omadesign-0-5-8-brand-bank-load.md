---
id: T094
title: Brand bank load
slug: omadesign-0-5-8-brand-bank-load
excerpt: Brand → Load bank… opens a project folder or its .omabrand directory. Create bank, name it, and Save. Add assets… copies files in. The originals stay where they were.
tags: [omadesign, 0.5.8, brand]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-brand-bank-load/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-brand-bank-load/og.png
---

## Who

I designed this local bank workflow for operators working out of real project folders—not cloud-locked library accounts—who need to pull clean logos, lockups, and references out of a messy client dump without moving or breaking the original files on disk.

## What

The Brand sidebar gives you three direct commands over native Linux file dialogs, with zero account uploaders:

- **Load an existing bank (`Brand → Load bank…`):** Point the native dialog at either the project folder or the `.omabrand` folder inside it. The display name loads from `.omabrand/brand.json` if present, or falls back to the project folder name:

```json
{ "version": 1, "name": "Fieldwork" }
```

- **Create a new bank (`Choose a project → Create bank`):** An unsaved document has no folder yet, so pick the project directory first, create `.omabrand/`, type the real client brand name (without renaming the directory other tools or build scripts depend on), and click **Save**.
- **Copy assets in (`··· → Add assets…`):** Copies selected files and nested folders into `.omabrand/` while leaving every original file untouched in Downloads, on a camera card, or on a studio share. Nested folder structure (`logos/marks/lockups`) stays intact for path filtering later. If a filename collides with an existing file in the bank, the new copy automatically gets a distinct name instead of overwriting the first file. Copies are standalone bytes—not live links back to the source folder.
- **Async load and cancel safety:** Directory scans and thumbnail decodes run in the background without blocking the canvas. Pressing `Escape` cancels an in-flight load, switching tabs never lets a late worker deliver client A's bank into client B's document, and external file changes refresh on a timer or immediately via **··· → Refresh now**.

## Where

Every bank lives inside `.omabrand/` right inside your project directory alongside your `.oma` files. Once a document is saved inside that project tree, the nearest enclosing `.omabrand` resolves automatically on next open, while **Load bank…** lets you point explicitly at any other bank whenever needed.

## When

When starting work for an existing client folder, run:

```
Load bank…
```

For a new project, run:

```
Choose a project → Create bank
```

Name the bank, press **Save**, and then populate it with:

```
··· → Add assets…
```

If you accidentally click the wrong directory while a large scan is running, hit `Escape` immediately to cancel and pick the right folder.

## Why

Moving files out of Downloads breaks paths for other tools, overwriting a second `logo.png` destroys history, and flattening nested folders ruins searchability in big kits. Copying bytes into `.omabrand/` with preserved nesting, collision-safe naming, tab-scoped background loads, and optional `brand.json` display names keeps the client dump untouched and your active project self-contained on disk.

How do you keep your client asset folders organized so "final-v2" logos never collide with active production marks?
