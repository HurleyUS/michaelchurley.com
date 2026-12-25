---
id: T010
title: Document tabs
slug: omadesign-0-5-8-document-tabs
excerpt: "Document tabs sit above the canvas. Ctrl+N starts a tab, Ctrl+O opens another, and a close on unsaved work asks Save, Discard, or Cancel."
tags: [omadesign, 0.5.8, tabs]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-document-tabs/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-document-tabs/og.png
---

## Who

I almost always work with a reference document, a brand sheet, or an imported client file open right beside my active canvas—and I want clean, lightweight document tabs inside one native Linux window without risking one tab's undo stack or dirty state bleeding into another.

## What

Document tabs sit directly **above the canvas**, with the title bar kept visible so open-document thumbnails never jump when leaving Welcome. Each tab owns one complete `.oma` document (vector layers, pixel layers, layout frames, and motion clip), its own independent `Ctrl+Z` undo stack, its own dirty flag, and its own 1-second idle crash swap at `~/.local/share/omadesign/<id>.oma.swp`.

Core tab controls and prompts:

- **Open and create:** `Ctrl+N` opens a blank tab; `Ctrl+O` opens another `.oma` or foreign file into a new tab; `Ctrl+S` saves; `Ctrl+Shift+S` runs **Save as**. Picking one of the **52 templates** from **+ Vector → Use this template** opens a fresh unsaved tab without disturbing existing tabs.
- **Close with explicit confirmation:** Close via the tab's close button or right-click menu (note: `Ctrl+W` is not the manual's tab-close chord). Closing a tab with unsaved changes presents the plain three-button prompt:

```text
Save    Discard    Cancel
```

  **Cancel** leaves the tab open untouched; **Discard** is the only path that throws unsaved edits away; **Save** writes `.oma` and deletes that document's `.oma.swp`. Closing the last tab does not secretly quit the whole studio.
- **Open vs. Place vs. Personas:** **File → Open** imports `PSD`, `PSB`, `XCF`, `PDF`, `SVG`, `OpenRaster`, and supported `Affinity` files into their own tabs at original dimensions while leaving source files untouched on disk (Save writes `.oma`, and **View → Document conversion notes** persists any import losses). Dropping a layered document or `.oma` onto the canvas or welcome screen opens a new tab; dropping a plain image or pressing `Ctrl+Shift+P` places into the active tab; Lottie imports. Switching personas (**Design**, **Layout**, **Pixel**, **Photo**, **Motion**) stays in the same tab.
- **Performance and state isolation:** The tab strip frame loop avoids copying whole documents, undo histories, or raster buffers just to paint thumbnails, stale recovery writes are rejected, and inactive-tab close dirty-state bugs stay squashed.

## Where

Tabs live across the top strip above the canvas inside a single Omadesign process. Quitting with unsaved Photo `.omaphoto` settings remains a separate path (**Save all**, **Discard**, or **Cancel** before palette and artwork prompts, waiting for writes), and Design tabs never overwrite camera RAW files or original imported PSDs.

## When

Launch `omadesign`, press `Ctrl+N` for a new canvas, press `Ctrl+O` to open a reference `.oma`, PSD, or SVG right beside it, and switch personas inside a tab whenever a layout needs pixel paint or motion tracks. When closing an experimental template tab, hit **Discard**; when closing a real draft, hit **Cancel** if you clicked early or **Save** to write `.oma` and clear its swap.

## Why

Spawning a second process splits undo expectations, while heavy thumbnail copying makes you afraid to keep reference files open. Keeping one lightweight `.oma` per tab with isolated undo, non-jumping chrome, source-preserving imports, and an unambiguous `Save / Discard / Cancel` close prompt makes multi-document work calm and predictable.

How many reference tabs do you normally keep open side by side when building a campaign or UI system?
