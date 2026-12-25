---
id: T070
title: Photo undo history
slug: omadesign-0-5-8-photo-undo-history
excerpt: Photo has its own Undo and Redo, on the selected photo. Quit asks Save all, Discard, or Cancel for unsaved photo settings before palettes and artwork, and it waits for the writes.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-photo-undo-history/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-photo-undo-history/og.png
---

## Who

If I am grading a RAW in Photo and hit `Ctrl+Z`, I want Temperature or Exposure to step back on *that* photograph—never to move a headline on a Design tab sitting next door. And when I quit with unsaved grades, I want the app to ask me straight up and wait until every `.omaphoto` sidecar finishes writing instead of slamming the window shut mid-write.

## What

Photo maintains its own per-photo Undo and Redo history completely decoupled from Design's `.oma` undo stack:

```text
Ctrl+Z         undo the selected photo
Ctrl+Shift+Z   redo the selected photo
```

Exact rules across editing, shortcuts, and quitting:

- **Per-photo develop history:** `Ctrl+Z` and `Ctrl+Shift+Z` step the history of whichever photograph is active in the viewer. Switch to another frame in the library and you walk that photo's history while the first frame keeps its own. Slider moves, crop, rotation, **Reset** (returns to defaults, marks dirty, undoable), **Auto light** (writes Exposure, Blacks, and Whites as one undo step), and batch paste (`Ctrl+Shift+C` / `Ctrl+Shift+V` as one step; re-pasting identical values adds no duplicate entry) all record here. **Before** only previews default development and pushes zero history entries.
- **Strict persona isolation:** While Photo is active, Design shortcuts that reorder layers, delete objects, or paste shapes stay blocked from touching a hidden Design document. Numeric slider text fields keep their own local clipboard and undo without leaking into canvas history.
- **Independent persistence:** Saving a Design `.oma` with `Ctrl+S` never embeds the RAW, never writes `.omaphoto`, and never clears Photo's dirty dot on **Save settings**. Unsaved photo tweaks live solely in the active Photo session—there is no `.oma.swp` idle swap for photos (only `.omaphoto` sidecars persist grades across crashes).
- **Ordered, blocking Quit safety:** Quitting with unsaved photo edits prompts **Save all**, **Discard**, or **Cancel** for Photo settings **first**, before dirty palettes and before `.oma` artwork. **Save all** writes every dirty `.omaphoto` sidecar and waits for disk I/O to finish—if a disk error hits, your edits stay intact to retry (fix permissions, save, quit again) instead of exiting over a failed write. **Discard** drops only unsaved session tweaks while keeping the RAW and any previously saved sidecar untouched. **Cancel** keeps you inside the studio with nothing lost.

## Where

Every Photo undo/redo runs right inside the Photo persona viewer while you grade, and every durable write lands in the paired `.omaphoto` sidecar beside the untouched camera original on local disk.

## When

Grade freely—hit **Reset**, test **Auto light**, toggle **Before** without cluttering history, and walk back Exposure or Temperature with `Ctrl+Z` and `Ctrl+Shift+Z`. Hit **Save settings** (`Ctrl+S` in Photo) whenever a grade matters so it survives a power loss, or rely on the strict Quit sequence (Photo settings → Palettes → Artwork) to settle every dirty file in order before closing.

## Why

Sharing one undo stack across two unrelated file models (.oma documents and `.omaphoto` sidecars) guarantees nasty surprises, and closing an app before sidecar writes flush corrupts the only file allowed to change. Separating per-photo undo histories and waiting on sidecar writes at Quit keeps both your design layers and your photo grades safe—while the camera original stays read-only forever.

When you quit a multi-mode studio with unsaved photos, palettes, and layouts, do you prefer separate ordered save prompts per file type or one combined checklist dialog?
