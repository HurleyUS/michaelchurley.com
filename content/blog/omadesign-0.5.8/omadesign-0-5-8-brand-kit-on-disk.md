---
id: T139
title: Brand kit on disk
slug: omadesign-0-5-8-brand-kit-on-disk
excerpt: Palettes live in .omacolors, font roles in .omatype, and logos in .omabrand/. Copy the project folder. No account is required to open the kit on another machine.
tags: [omadesign, 0.5.8, brand]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-brand-kit-on-disk/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-brand-kit-on-disk/og.png
---

## Who

I built my brand-kit workflow around plain files in a project folder because I refuse to be locked out of a client's colors, logos, or fonts just because a second Linux machine is offline or not signed into a cloud library.

## What

A complete Omadesign brand kit consists of three dot-prefixed entries sitting beside your `.oma` work—exposed through the **Inspect**, **Palettes**, and **Brand** tabs in the right sidebar:

- **`.omacolors` (Palettes):** Supports **Personal** palettes (available across all projects, and where plugin calls like `oma.palette` write, such as Night studio) and **Project** palettes stored in `.omacolors`. You can click **+ Palette**, **Rename**, add the current color, pull fill and stroke **From selection**, or enter hex (including `#RRGGBBAA` with alpha) and press **+**. Choose Fill or Stroke and click a swatch; the swatch menu replaces, copies hex, or removes. `.omacolors` is JSON supporting multiple named palettes, a single palette object, or a bare array of hex strings (older RGBA objects load and convert to the portable format on the next save). **Load palettes…** merges with suffixed conflict names; **Export selected palette…** and **Export collection…** write standalone files. Palette **Save** is separate from artwork `Ctrl+S`—quitting prompts unsaved palettes before unsaved artwork, and an external disk edit while you have unsaved changes blocks Save until you export a copy or click **Reload saved colors**.
- **`.omabrand/` (Brand assets and font bytes):** **Brand → Load bank…** or **Create bank** copies PNG, JPEG, WebP, TIFF, BMP, GIF, SVG, and `.oma` assets into `.omabrand/` while leaving originals untouched. Drag tiles onto the canvas or double-click to center on the selected artboard (`Ctrl+Z` undoes; double-clicking in Photo places into Design). Optional `brand.json` sets the display name instead of the folder name. **Save bank copy…** copies the bank, typography kit, and fonts into another project folder.
- **`.omatype` (Typography roles):** **Typography → Add fonts…** copies TTF or OTF files into `.omabrand/fonts/` so Omadesign uses them without a system-wide install. Name roles like Heading, Body, or Caption, click **Save role**, and click **Apply** to style selected text or the next text created (artwork changes undo normally; the **Character** panel also lists **Project fonts**). `.omatype` stores relative paths under `fonts/`, keeps its own save state, supports **Load kit…** (merging roles and copying font files) and **Save copy…**, and keeps font files on disk when a role is removed if text still uses them. SVG export outlines project-font text so exports survive anywhere, while `.oma` keeps text editable across moves and new characters; saving artwork into another folder copies the faces that artwork uses into that folder's `.omabrand/fonts/`. Share fonts only under their licenses.

## Where

Every piece lives on local disk beside your project—the Fieldwork example in the repo demonstrates the exact layout. A saved document automatically picks up the nearest enclosing folder containing `.omacolors`, `.omatype`, or `.omabrand/` (or starts beside the document if none exist). Unsaved documents prompt **Choose a project**, and the folder button lets you point at another library deliberately. On the Welcome screen, **Projects → recent** discovers project folders by `.omabrand` anywhere under your home folder (including subprojects and descendant `.oma` files), with **Edit brand…** and **+ Project**. **Team** appears only when you opt into cloud sign-in and have a shared project.

## When

Create a job folder, save your `.oma` inside it (or **Choose a project**), add your Project swatches and hit **Save**, create your `.omabrand/` bank and add marks, and add project TTF/OTF faces with saved roles. When moving to another Linux machine (with Omadesign installed in `~/.local/bin`), turn hidden files on in your file manager and copy the entire project folder—`.omacolors`, `.omatype`, and `.omabrand/` included—or use **Save bank copy…** plus **Export collection…** when seeding a new project. Open the `.oma` on the second box with zero login prompt.

## Why

Storing a brand kit solely inside an account breaks offline handoffs, while stuffing it only inside a single `.oma` breaks reuse across the next file in the same campaign. Splitting the kit into three predictable dotfiles beside the artwork—with explicit saves, conflict protection, and zero required sign-in—means any folder copy is a complete, portable studio handoff.

Have you ever been burned by a file manager skipping hidden dotfiles during a project handoff, and how do you verify your local brand folders stay complete?
