---
id: T098
title: Typography load save copy
slug: omadesign-0-5-8-typography-load-save-copy
excerpt: Load kit… merges another .omatype and copies its fonts. Save copy… writes the kit and the faces into another project. Remove a role and the font file stays for artwork that already uses it.
tags: [omadesign, 0.5.8, typography]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-typography-load-save-copy/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-typography-load-save-copy/og.png
---

## Who

I built these three Typography kit operations for studio operators running multiple jobs for the same client who need to move `.omatype` role kits cleanly between folders without installing system fonts or accidentally breaking old headlines when cleaning up a role list. You want three plain commands with zero mystery: bring a kit in, send a kit out, and remove an old role safely.

## What

Under **Brand → Typography → ···**, Omadesign gives you explicit kit management backed by `.omatype` and `.omabrand/fonts/` (where paths in `.omatype` are relative to `.omabrand/`, such as `fonts/Display.ttf`):

- **Load kit… (merge + copy):** Merges another project's `.omatype` into your open project and copies its referenced TTF/OTF files into your project's `.omabrand/fonts/`. Existing saved roles stay intact (just like merging palettes). Keep the source `.omabrand/` beside the source `.omatype` — Load kit… refuses to invent font bytes from a family name if `.omabrand/` is missing. Save the typography kit afterward (separate from `Ctrl+S` on the artwork) once the merge looks right.
- **Save copy… (export kit + faces):** Writes the **saved** `.omatype` and its `fonts/` directory into another project folder so both Typography roles and **Project fonts** in the Character panel work there without any system-wide font installation. **Save pending name edits first:** click **Save name** or **Save role** before **Save copy…** (clicking either saves both pending kit name and role edits to disk), otherwise Save copy… writes the previously saved state and leaves unsaved drafts behind.
- **Safe role removal:** Removing a role drops the name from the Typography list while **keeping the underlying TTF/OTF file in `.omabrand/fonts/`** so existing headlines continue shaping cleanly until you deliberately apply another role (applying a new role is an undoable artwork edit via `Ctrl+Z`, whereas removing a role is a library edit and never deletes bytes out from under existing art).
- **Conflict protection & Reload typography:** External font additions refresh in the background without restyling existing text until you click **Apply**. If `.omatype` changes on disk while you hold an unsaved name draft, the panel keeps your draft and flags the conflict; **··· → Reload typography** discards the draft and reloads disk state (also useful to abandon an unsaved load).

## Where

All controls live under **Brand → Typography → ···** in the right sidebar, reading and writing `.omatype` and `.omabrand/fonts/` directly inside local project folders.

## When

1. In your source project, open **Brand → Typography**, click **Save name** or **Save role** if any label edits are pending, and confirm `.omatype` and `.omabrand/` sit side by side.
2. To push the kit to another project, open **··· → Save copy…** and choose the destination project folder.
3. To pull a kit into an existing project without losing current roles, open **··· → Load kit…**, select the source `.omatype` (with its sibling `.omabrand/` intact), verify the merged rows, and save the kit.
4. To tidy up an unused role, remove it from the list knowing its font file remains in `.omabrand/fonts/` until you manually delete it yourself.

## Why

Deleting a font file as a side effect of cleaning up a menu silently breaks older artwork, and shipping a bare `.omatype` JSON without `.omabrand/fonts/` produces a list of dead relative paths. Merging non-destructively, requiring explicit saves before copying out, and preserving font bytes on role removal keeps multi-project typography reliable on Linux.

How many typography roles do you typically standardize across a client kit before the menu starts feeling cluttered?
