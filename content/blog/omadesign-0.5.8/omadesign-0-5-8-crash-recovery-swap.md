---
id: T009
title: Crash recovery swap
slug: omadesign-0-5-8-crash-recovery-swap
excerpt: "Idle a second and Omadesign writes ~/.local/share/omadesign/<id>.oma.swp. Save deletes it. The Recovered tab lists the leftovers. Recents lists files you opened."
tags: [omadesign, 0.5.8, recovery]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-crash-recovery-swap/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-crash-recovery-swap/og.png
---

## Who

I built my recovery workflow around standard Linux swap files rather than cluttering client project folders with `filename (recovered)` copies or stray `~` backup files that accidentally get zipped into a deliverable or synced via `rsync`.

## What

Pause for about a second while a document has unsaved edits and Omadesign writes a recovery snapshot outside your project folder:

```text
~/.local/share/omadesign/<id>.oma.swp
```

Here is how the swap machinery and Welcome lists stay cleanly separated in 0.5.8:

- **Idle write and clean delete:** `<id>` is the document ID, and the swap uses the same `.oma` format with background compression. Pressing `Ctrl+S` saves your `.oma` and deletes the swap immediately—a clean save never lingers as a crash leftover. Stale background results are rejected so a late write can never roll a good save backwards, and dirty-state tracking handles save, undo, live type, and closing inactive tabs cleanly.
- **Three distinct Welcome lists:**
  - **Recovered:** Lists leftover `.oma.swp` files from crashes or kills. `Shift`-click to start multi-select, click more items to toggle, click **Recover selected** (parallel to **Open selected** on the ordinary browser), or press **Clear** / `Escape` to drop selection.
  - **Your Work → recent:** Discovers every `.oma` under your home directory at any depth sorted newest-modified first, intentionally skipping hidden directories, Trash, and symlinks (which is why `.oma.swp` under `~/.local/share/omadesign/` stays in **Recovered**, not in Your Work). **Refresh** picks up externally moved `.oma` files; if Your Work looks short, check for a red mode-filter icon and clear it with **All modes**.
  - **Recents:** Lists `.oma` files you actually opened.
- **Startup tab config:** Configure your default landing tab under:

```text
omadesign → Config → welcome tab → Recovered
```

  Options are **New**, **Templates**, **Recent**, and **Recovered**, plus remember-last-tab.
- **Photo settings boundary:** Unsaved Photo adjustments are `.omaphoto` sidecars beside camera originals, not `.oma.swp` swaps. Quitting with unsaved Photo settings prompts **Save all**, **Discard**, or **Cancel** (and waits for writes) before palette and artwork prompts. Design saves never store RAW files.

## Where

Active swaps live per-user under `~/.local/share/omadesign/<id>.oma.swp`—strictly out of your project directories—and surface exclusively in the Welcome screen's **Recovered** tab.

## When

Run `omadesign`, draw a shape with `R`, stop moving the pointer for a second so the swap writes quietly in the background, and press `Ctrl+S` when you want the real `.oma` saved and the swap deleted. If a compositor kill or power drop ends a session before you save, reopen Welcome, switch to **Recovered**, click **Recover selected**, verify the snapshot, and hit `Ctrl+S` to save it to a real path and clear the leftover swap.

## Why

Writing autosaves on every mouse move lags brushes and pens, while dropping recovery copies inside client directories pollutes deliverables and `rsync` targets. Writing a compressed `.oma.swp` after one second of idle under `~/.local/share/omadesign/`, deleting it on clean save, and rejecting stale snapshots protects your morning's work without ever muddying your project folders.

Have you ever accidentally shipped a stray `~` backup or `(recovered)` duplicate inside a client delivery zip?
