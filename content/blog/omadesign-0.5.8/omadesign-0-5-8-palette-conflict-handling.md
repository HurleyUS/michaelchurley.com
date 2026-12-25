---
id: T093
title: Palette conflict handling
slug: omadesign-0-5-8-palette-conflict-handling
excerpt: Palette files refresh about every three seconds. Unsaved edits stay put and Save blocks if the file changed underneath. Export a copy or Reload saved colors. Quit asks before it leaves.
tags: [omadesign, 0.5.8, palettes]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-palette-conflict-handling/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-palette-conflict-handling/og.png
---

## Who

If you have ever edited a `.omacolors` JSON file in a text editor—or had a sync tool or second studio window write to a shared brand palette while your panel still held unsaved chips—you know how quickly silent overwrites eat work. I built strict palette conflict handling for operators who treat color books as plain files on disk and refuse to let a background refresh or a careless Save clobber either side.

## What

Both personal and project palette books follow one simple, deterministic dirty-flag rule backed by a background refresh timer:

- **Automatic refresh when clean (~3 seconds):** The sidebar polls the bound `.omacolors` file roughly every three seconds—fast enough that outside hex edits appear without a restart, slow enough to avoid busy-looping the disk. If your panel has no unsaved edits, it loads the updated file automatically.
- **Blocked Save when dirty and changed underneath:** If the file on disk changes while you have unsaved chips, renames, or removals in the panel, your edits stay intact on screen and **Save** locks out. There is no "save anyway" clobber and no automatic background merge (merging only happens explicitly via **Load palettes…**, with suffixes on name clashes, and waits for Save).
- **Two explicit exits:** Keep your version by exporting a JSON copy (`··· → Export collection…` or exporting the selected palette) without touching the newer disk file—or discard your panel edits and take disk via **Reload saved colors**.
- **Ordered Quit safety:** Quitting with unsaved palettes opens a dedicated prompt—**Save all · Discard · Cancel**—and waits for the library write to complete. If a write fails or hits a conflict, you stay in the app. Quit always asks in strict sequence: dirty Photo sidecars first, then palettes, then `.oma` artwork. No save piggybacks on another.

## Where

Conflict handling runs directly in the **Palettes** sidebar for whichever personal or project `.omacolors` book is active. When `Save` blocks:

```text
Save
```

Use **··· → Export collection…** (or export the selected palette) to write your unsaved state to a safe JSON path, or pick **Reload saved colors** to drop panel changes and match disk. When quitting with dirty palettes, handle the prompt right there before the artwork prompt appears:

```text
Save all · Discard · Cancel
```

## When

Expect clean reloads roughly three seconds after you edit `.omacolors` in an external editor or pull changes from Git. Whenever you hit a conflict mid-session, export your version first if you want to preserve those chips, then either **Reload saved colors** (and merge your export later via Load palettes…) or resolve the external file conflict outside the app before clicking Save. If you hit quit while a conflict is open, choose **Cancel** to stay in your document until the palette is settled.

## Why

A panel that blindly auto-reloads wipes out unsaved chips, and a Save button that ignores disk changes silently destroys a teammate's (or your own text editor's) hex fix. Blocking Save, refusing silent merges, offering an export escape hatch, and enforcing strict Photo → Palette → Artwork quit order guarantees neither version disappears behind your back.

Have you ever lost a palette or swatch book to an external file sync or a two-window edit collision?
