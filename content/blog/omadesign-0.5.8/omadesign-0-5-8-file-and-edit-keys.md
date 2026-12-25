---
id: T132
title: File and edit keys
slug: omadesign-0-5-8-file-and-edit-keys
excerpt: Undo is Ctrl+Z. Redo is Ctrl+Shift+Z, and Ctrl+Y also redos. Save, open, new, place, and export sit on the usual chords. Pixel Ctrl+D clears a selection. Super+D duplicates.
tags: [omadesign, 0.5.8, shortcuts]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-file-and-edit-keys/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-file-and-edit-keys/og.png
---

Muscle memory is expensive to fight. Every designer carries both vector habits and Photoshop habits in the same hand—especially around `Ctrl+D`—so Omadesign 0.5.8 maps file and edit chords to one predictable key table and states the one Pixel exception out loud.

## Who

I built this keymap for people coming off Illustrator, Photoshop, and Affinity onto a Linux desktop who want `Ctrl+Z`, `Ctrl+S`, `Ctrl+C`, `Ctrl+V`, and `Ctrl+E` to behave without surprises, while keeping Photoshop's pixel-deselect reflex intact when marching ants are live.

## What

One unified key-dispatch function handles file and edit shortcuts across the studio, with `Ctrl` (or the command modifier) as prefix and `Shift` picking the alternate on the same letter:

- **Undo / Redo**: `Ctrl+Z` undoes; both `Ctrl+Shift+Z` and `Ctrl+Y` redo (the manual lists `Ctrl+Shift+Z`, and the key table accepts both).
- **Save / Save As**: `Ctrl+S` saves; `Ctrl+Shift+S` opens Save As in the native desktop dialog filtered to `.oma` with the document name pre-filled. In Photo, `Ctrl+S` writes `.omaphoto` sidecars instead of a design `.oma`.
- **Open / New / Place / Export**: `Ctrl+O` opens via the native dialog (filters: All supported, omadesign, Photo settings, Camera RAW, Layered documents, Images, Vector). `Ctrl+N` opens a new tab. `Ctrl+Shift+P` loads a file in the background for placement—click or drag to place, `Enter` places at center, `Escape` cancels, nested layers and masks travel together, and `Ctrl+Z` removes the placement in one step. `Ctrl+E` opens the export dialog defaulting to `export` plus the target suffix.
- **Select / Clipboard / Style**: `Ctrl+A` selects all objects (in Photo, it selects all loaded photos in the library for adjustment pasting). `Ctrl+C` copies (`copied N object` / `copied N objects` in the status bar) and preserves original coordinates when pasting inside Omadesign, including onto another artboard. `Ctrl+X` copies then deletes (`cut` on success). `Ctrl+V` pastes (`pasted` plus count) and also accepts screenshots, browser-copied images, copied image files (pixel layers), plain text (editable text layer), and SVG source or SVG files (vectors), landing centered on the visible canvas. `Command+V` works through Omarchy's universal paste, and `Shift+Insert` from the `Alt+V` clipboard-history picker pastes too. `Ctrl+Alt+C` copies style (`style copied`) and `Ctrl+Alt+V` pastes style (fill, stroke, and supported effects without altering geometry). `Alt`-drag clones under the pointer.
- **Duplicate vs. Pixel deselect**: `Super+D` always duplicates in place across every persona—even in Pixel while marching ants are active—and matches the canvas menu's **Duplicate** label. In Design, Layout, and Motion (and in Pixel when no selection is active), `Ctrl+D` also duplicates. In Pixel with an active marquee, lasso, or wand selection, `Ctrl+D` clears the marching ants without cloning.
- **Photo adjustment chords**: Photo disables object copy/cut/paste/duplicate and enables `Ctrl+Shift+C` (copy adjustments, noting in the status bar that crop and rotation are excluded) and `Ctrl+Shift+V` (paste adjustments onto selected thumbnails).

## Where

File chords (`Ctrl+S`, `Ctrl+Shift+S`, `Ctrl+O`, `Ctrl+N`, `Ctrl+Shift+P`, `Ctrl+E`) stay global and still fire even when an inspector field is focused. Edit chords stay scoped to the active canvas context: when a text layer or inspector input is focused, typing and `Ctrl+V` stay inside that text box until you press `Escape` to leave text edit mode.

## When

Use these chords continuously throughout a working session:

1. Select shapes with `Ctrl+A`, copy with `Ctrl+C`, open a new tab with `Ctrl+N`, and paste at matching coordinates with `Ctrl+V` (or `Ctrl+Z` to drop them in one step).
2. Lift fill, stroke, and effects from one object to another with `Ctrl+Alt+C` and `Ctrl+Alt+V`.
3. Place external PNGs or SVGs with `Ctrl+Shift+P` (`Enter` for center, `Escape` to abort).
4. In Pixel with active ants, hit `Ctrl+D` to clear the selection without changing layer count, or `Super+D` to clone in place anyway.
5. In Photo, grade one frame, hit `Ctrl+Shift+C`, select target thumbnails (or `Ctrl+A`), hit `Ctrl+Shift+V`, and save `.omaphoto` sidecars with `Ctrl+S`.

## Why

A silent keymap clash costs real focus—cloning a layer when you meant to drop a selection, or losing a marquee when you meant to duplicate. Keeping one clean key table, documenting the single Pixel `Ctrl+D` gate openly, supporting both `Ctrl+Shift+Z` and `Ctrl+Y`, and wiring desktop-native dialogs plus Omarchy clipboard paste means your hands move at full speed without relearning basic muscle memory.

Which shortcut conflict between vector tools and pixel editors trips your muscle memory most often?
