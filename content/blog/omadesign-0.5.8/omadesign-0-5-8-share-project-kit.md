---
id: T100
title: Share project kit
slug: omadesign-0-5-8-share-project-kit
excerpt: A project kit is .omacolors, .omatype, and the whole .omabrand folder beside the work. They are dotfiles. Show hidden files before you copy by hand. Fieldwork ships as a portable reference.
tags: [omadesign, 0.5.8, project-kit]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-share-project-kit/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-share-project-kit/og.png
---

## Who

I built portable project kits for teams, freelancers, and local-first builders who want to share a brand kit by copying a folder — in git, over `rsync`, or on a drive — instead of emailing invites into an account-locked cloud library. If you have ever copied a directory in a file manager only to realize dotfiles got skipped and the receiving machine opened the artwork without its colors, fonts, or logos, this guide lays out the exact layout and both ways to move it.

## What

A complete Omadesign project kit consists of three plain-file dotfiles sitting right beside your `.oma` work (zero account required, zero absolute paths):

1. **`.omacolors`** — readable JSON holding one or more named palettes (including `#RRGGBBAA` eight-digit hex swatches for alpha):

```json
{
  "version": 1,
  "palettes": [
    { "name": "Fieldwork", "colors": ["#173F35", "#F5EBDC", "#D97C5B80"] },
    { "name": "Ink", "colors": ["#202420", "#FFFFFF"] }
  ]
}
```

A handwritten `.omacolors` can also be a single palette (`{ "name": "Ink", "colors": ["#202420", "#FFFFFF"] }`) or a bare array of hex strings, and older RGBA-object palettes load and upgrade to this portable form on save.

2. **`.omabrand/`** — holds assets, nested folders, `fonts/`, and an optional `.omabrand/brand.json` display name (without it, the project folder name is used):

```json
{ "version": 1, "name": "Fieldwork" }
```

3. **`.omatype`** — maps typography role names to paths relative to `.omabrand/`:

```json
{
  "version": 1,
  "name": "Fieldwork typography",
  "roles": [
    { "name": "Heading", "font": "fonts/Display.ttf" },
    { "name": "Body", "font": "fonts/Reading.otf" }
  ]
}
```

Two ways to move a kit:

- **Direct folder copy:** Turn on hidden files in your file manager and copy `.omacolors`, `.omatype`, and the entire `.omabrand/` directory along with your `.oma` files.
- **In-app two-step copy:** Because the bank and palette file are separate files with independent saves, copy the bank via **Brand → ··· → Save bank copy…** (copies bank name, nested folders, assets, typography kit, and fonts) and export the palette collection via **Palettes → ··· → Export collection…** (or **Export selected palette…** for one palette) into the same destination folder. On the receiving side, **Load palettes…** merges incoming palettes without erasing existing colors, assigns numbered suffixes to conflicting names, and requires **Save** afterward to keep the import.

The built-in **Fieldwork** example ships as a live portable reference containing curated palettes and original SVG marks, illustrations, and patterns.

## Where

Every kit sits beside your `.oma` files in the project directory. A saved document automatically uses the nearest enclosing folder containing any of the three kit entries, and the Welcome screen's **Projects** list scans under your home directory for folders containing `.omabrand` (with **Edit brand…** opening that project's brand editor). Libraries auto-refresh in the background roughly every **three seconds**; if external `.omacolors` edits arrive while you have unsaved palette changes, your panel draft is preserved and **Save** is blocked until you export your copy or choose **Reload saved colors**.

## When

1. **Manual handoff:** Enable hidden files in your file manager, confirm `.omacolors`, `.omatype`, and `.omabrand/` are visible alongside your `.oma` files, and copy all of them into one directory on the target machine.
2. **In-app duplication to a new project:** Run **Brand → ··· → Save bank copy…** to the destination folder, then run **Palettes → ··· → Export collection…** to write `.omacolors` into that same destination, and open a document inside it to verify **Project swatches** and **Project fonts**.
3. **Testing the format first:** Point the sidebar at **Fieldwork** (or copy its dotfiles into a scratch folder) and edit a hex code in `.omacolors` with a text editor to watch the three-second background refresh pick it up.

## Why

Keeping brand kits as ordinary, human-readable dotfiles with relative paths lets any copy tool, backup drive, or git repository move the whole brand cleanly without cloud lock-in.

Respect three practical edges: skipping hidden files drops the entire kit; **Save bank copy…** intentionally leaves `.omacolors` for its own palette export; fonts added via the panel get stable filenames (keep `.omatype` matched to actual files in `fonts/` and only share fonts under their license terms); and SVG bank assets follow the same supported SVG import subset as placing tiles, so complex SVG features may not carry over.

Do you version your client `.omacolors` and `.omabrand/` kits in Git alongside your project files, or sync them across drives?
