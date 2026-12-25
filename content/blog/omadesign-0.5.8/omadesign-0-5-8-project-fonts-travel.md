---
id: T099
title: Project fonts travel
slug: omadesign-0-5-8-project-fonts-travel
excerpt: Move the project and native .oma text stays editable, including new characters. Saving into another folder copies the faces that artwork uses. SVG export outlines project-font text. The .oma keeps the live text.
tags: [omadesign, 0.5.8, typography]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-project-fonts-travel/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-project-fonts-travel/og.png
---

## Who

I built this for anyone who moves design folders across Linux laptops, servers, USB sticks, or client delivery drives and is tired of watching headlines turn into missing-font boxes. If you have ever used Illustrator's Package step, flattened a PSD so the type would survive, or relied on Affinity packages just to hand a working directory to another machine, you know the exact headache I wanted gone.

When I work out of Western NC across multiple local-first Linux machines, I do not want a font cloud sitting between my directory and my headline. I want two outcomes that never fight each other: the working `.oma` stays live and editable after the folder moves, and the file I hand to someone who will never open Omadesign still renders the exact letterforms I set.

## What

In Omadesign 0.5.8, native `.oma` text stays editable after you move the project directory — including typing brand-new characters that were never in the original line. It is not a baked preview that lets you nudge a box while locking out the cursor.

Here is how the mechanics work:

- **Portable font identities:** `.omatype` names the font roles and points at relative paths under `.omabrand/`, while `.omabrand/fonts/` holds the actual TTF and OTF files. Nothing calls a remote font service on open.
- **Kit resolution before shaping:** When you open a moved project, Omadesign resolves the kit from that directory before shaping text. Press `T`, click inside the headline, and type a new character — it uses the project face.
- **Background refresh without surprise restyles:** If new font files land in `.omabrand/fonts/` while you work, background refresh makes them available without rewriting font choices already applied to existing text. A set line keeps its face until you click **Apply**.
- **Save As and cross-folder saves:** Saving artwork into another folder automatically copies the font faces that artwork actually uses into the destination folder's `.omabrand/fonts/` (creating the brand folder if needed). Save As, native brand assets, and recovery snapshots all carry the faces their text relies on. Faces listed in the kit that the artwork never used stay out of that path; use **Save copy…** on the Typography tab when you want the whole kit.
- **Safe writes and recovery:** Failed writes preserve the existing artwork. If the destination runs out of space or hits a permissions error during the font copy, your source folder, `.oma`, and active font faces remain intact. Recovery snapshots containing text carry their used faces too, so recovering a crash never turns into a system-wide font reinstall puzzle.
- **SVG export outlines project-font text:** Browsers, slide decks, printer RIPs, and external editors do not read `.omatype` or `.omabrand/`. Exporting SVG converts project-font text into vector outlines so the letterforms hold everywhere, while the `.oma` stays the editable source.

## Where

Everything stays local inside the project directory you already own:

- The artwork lives in the `.oma` file.
- The role map lives in `.omatype`.
- The font files live in `.omabrand/fonts/`.

Move the directory with `rsync`, a USB drive, a tarball, or a file manager with hidden files turned on. Because `.omatype` and `.omabrand/` are dotfiles, a file manager that hides dotfiles will copy the `.oma` and leave the kit behind. Show hidden files first, copy the whole folder, and the text travels cleanly to any machine — even one that has never had that font installed system-wide.

## When

Use this flow every time a job leaves its original folder or machine:

1. Set your headline with a project role (apply **Heading** or pick the face under **Project fonts**) and save with `Ctrl+S`.
2. When moving the whole project, turn on hidden files and copy the `.oma`, `.omatype`, and `.omabrand/fonts/` together. Open the `.oma` on the target machine, click into the headline, and type a new character to confirm the project face resolves.
3. When saving a single piece into a different folder that does not have the brand kit yet, use **Save As** and verify the used faces landed in the destination `.omabrand/fonts/`.
4. When delivering to a browser or anyone outside Omadesign, export SVG for outlined curves and keep the `.oma` beside `.omabrand/fonts/` whenever words need edits later.
5. If a write fails, go back to the source folder, fix permissions or disk space, and save again instead of retyping anything.

## Why

Packaging should not be an afterthought you pray you remembered at the end of a deadline. Keeping live text in the `.oma`, carrying used faces automatically on cross-folder saves and recovery snapshots, and outlining project-font text on SVG export gives each file one clear job.

The edge is honest and simple: an SVG carries the appearance as vector paths, not live text, role names, or TTF bytes. Anyone who needs to edit the copy needs the `.oma` plus `.omabrand/fonts/`, and moving a bare `.oma` without `.omabrand/fonts/` is not a completed move.

How many times has a missing-font box forced you to track down a font folder right before a client handoff?
