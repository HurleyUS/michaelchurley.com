---
id: T135
title: Native dialogs context
slug: omadesign-0-5-8-native-dialogs-context
excerpt: Open, save, place, and export use the desktop file dialog. Right-click the canvas for Place, Trace, and the same edits. The status bar reports copy, cut, and paste.
tags: [omadesign, 0.5.8, shortcuts]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-native-dialogs-context/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-native-dialogs-context/og.png
---

A native Linux creative tool shouldn't boot a slow embedded web picker when your desktop already has a fast file dialog with your bookmarks and recent folders—and it shouldn't leak a `Ctrl+Z` behind a modal window while you are naming a file. In Omadesign 0.5.8, every file operation opens your native desktop dialog, canvas input locks cleanly until it closes, right-click mirrors the real key table, and the status bar prints exact clipboard counts.

## Who

I built this integration for Linux desktop users who want their familiar system file chooser, truthful right-click shortcuts, zero phantom modal key leaks, and clear status-bar feedback instead of noisy pop-up toasts.

## What

One native binary drives all desktop dialogs, context actions, and clipboard reporting consistently:

- **Native desktop dialogs everywhere**: Open (`Ctrl+O`), Save (`Ctrl+S`), Save As, Place, Export (`Ctrl+E`), palette load/export, font and brand pickers, plugin **Install plugin…** / **Install folder…** (filtered to `lua`, `omaplug`, `zip`), and Photo open (**Open a photo or saved settings**, listing RAW extensions in both uppercase and lowercase because desktop portal filters are case-sensitive) all call your system file picker.
  - **Filters**: Save defaults to `.oma`; Open filters by `All supported`, `omadesign`, `Photo settings`, `Camera RAW`, `Layered documents`, `Images`, and `Vector`; Place filters by `Place`, `Camera RAW`, `Images`, and `Vector`; Export suggests `export` plus the active suffix.
  - **Modal input lock**: While any file dialog is pending, studio UI input disables and canvas shortcuts do not fire—preventing stray `Ctrl+Z` or tool letters from mutating your document behind the dialog. Finishing or cancelling restores keys immediately.
- **Right-click canvas context menu**: Right-clicking an unselected shape selects it first so commands apply to what you actually pointed at (right-clicking empty canvas still exposes Place and Trace). Every label matches the real key table:
  - `Cut` (`Ctrl+X`), `Copy` (`Ctrl+C`), `Paste` (`Ctrl+V`—still inserts into text during live text editing), `Duplicate` (`Super+D`), `Delete`
  - `Make guides` / `Release guides` (enabled when valid), `Flip horizontal`, `Flip vertical`, `Bring to front`, `Send to back`
  - `Group` (`Ctrl+G`), `Ungroup` (`Ctrl+Shift+G`), `Compound shape` (`Ctrl+8`—disabled unless two or more objects are selected)
  - `Place…` (opens file dialog, then click/drag on canvas, `Enter` for center, `Escape` to cancel) and `Trace to vector` (runs on the active raster layer, identical to `U` and `Object → Trace to vector` with threshold, color count, and smoothness controls in one undo step).
- **Drag-and-drop alternative**: Dropping files directly onto the canvas or welcome screen follows suffix rules—layered documents and `.oma` open, ordinary images place, and Lottie `.json` imports.
- **Status bar as clipboard receipt**: Reports `copied N object` / `copied N objects`, `cut` (after copy succeeds), `pasted` plus selection count, `Could not copy: <reason>` on failure, `style copied`, Photo adjustment copy notes (crop and rotation excluded), and plugin `oma.message` output—no extra clipboard popup or toast UI needed.

## Where

Every file picker opens through your Linux desktop's native portal/file dialog (`Ctrl+O`, `Ctrl+S`, `Ctrl+E`, or manager buttons); canvas actions open on right-click anywhere in the viewport; receipts print along the bottom status strip.

## When

Verify modal safety, context selection, and status feedback in one quick pass:

1. Press `Ctrl+O`, confirm the desktop dialog opens and blocks background canvas keys, then click **Cancel** and press `V` to confirm keys resume immediately.
2. Press `Ctrl+S` on an unsaved document to name your `.oma` in the native dialog.
3. Select two shapes and right-click one—confirm `Group` (`Ctrl+G`) and `Compound shape` (`Ctrl+8`) are live (`Ctrl+Z` undoes either cleanly). Notice how right-clicking a third unselected shape shifts selection to it before drawing the menu.
4. Right-click empty canvas, choose **Place…**, pick a PNG, click or drag to drop it, then test `Ctrl+C` (`copied 1 object`), `Ctrl+X` (`cut`), and `Ctrl+V` (`pasted`) while reading the status bar.
5. On a raster layer, right-click **Trace to vector** (or press `U`) to trace in one undoable step, or open **Install plugin…** to see the same modal lock on `lua`/`omaplug`/`zip` filtering.

## Why

Respecting desktop portals, freezing canvas shortcuts while a modal dialog owns focus, keeping right-click labels locked to the real keymap, and printing concrete clipboard receipts in the status bar eliminates the death-by-a-thousand-cuts friction that makes ported creative apps feel alien on Linux.

Do you reach for `Ctrl+O` and your native file chooser bookmarks first, or drag files straight from your file manager onto the canvas?
