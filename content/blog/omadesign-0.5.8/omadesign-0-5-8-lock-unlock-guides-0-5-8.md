---
id: T050
title: Lock unlock guides 0.5.8
slug: omadesign-0-5-8-lock-unlock-guides-0-5-8
excerpt: 0.5.8 puts Lock all guides and Unlock all guides on View → Guides as two commands. Guides start locked so type work does not nudge a rail.
tags: [omadesign, 0.5.8, guides]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-lock-unlock-guides-0-5-8/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-lock-unlock-guides-0-5-8/og.png
---

A single toggling menu item that flips between "Lock" and "Unlock" is how you accidentally unlock your grid from muscle memory and drag a margin three pixels left mid-headline. In Omadesign 0.5.8, `View → Guides` splits locking into two unmistakable commands—and starts documents with guides locked by default so type work stays rock solid.

## Who

I built this change for layout designers and typographers who set up grids first and then spend hours dragging type frames near hairlines without wanting to guess whether guides are locked or accidentally nudge a rail out of place.

## What

Omadesign 0.5.8 adds explicit dual commands under `View → Guides` while keeping existing single-label context controls intact:

```text
View → Guides → Lock all guides
View → Guides → Unlock all guides
```

- **Two clear items in `View → Guides`**: Both commands are visible at once, and whichever one does not apply to the current state is disabled—you read the menu and immediately know the board's state. (Legacy single flipping labels still exist on `Object → Guides` alongside `Clear all guides`, `Convert selection to guides`, and `Release guides to artwork`, and on the ruler right-click menu alongside units and `Reset ruler zero`.)
- **Starts locked by default**: New and newly opened documents inherit the startup **guide locking** preference from **omadesign → Config** (stored locally in `~/.config/omadesign` or `$XDG_CONFIG_HOME/omadesign` with font, startup mode, rulers, and shortcut hints—no account needed). Changing the Config default affects future documents without rewriting guide lock state already saved inside an open `.oma`.
- **Covers both ruler and object guides**: Locking applies to both ruler guides and converted object guides (`Object → Guides → Convert selection to guides`). Status reports `"All guides locked"` or `"All guides unlocked"`. When locking, any currently selected guides and contour node selections are immediately dropped so you never hold a live selection on a frozen rail.
- **Clicks pass through, snapping still works**: Locked guides are skipped by hit testing and marquees so clicks fall straight through to underlying artwork, while **View → Snap to guides** stays independently controllable—giving you the exact typesetting posture: visible rails you can snap to and never accidentally drag.
- **Distinct from Hide and Clear**: Lock is document state saved with ruler settings in `.oma` and undoable in one `Ctrl+Z`. It never hides rails (`Ctrl+;` toggles visibility and disables snapping while hidden) and never deletes them (`Object → Guides → Clear all guides` or ruler menu clears both ruler and object guides with `"All guides cleared · Undo restores them"`, and `View → Clear ruler guides` clears ruler guides). Lock is strictly a menu command—not a chord competing with typing—leaving `F1` and the `Ctrl+/` Shortcut HUD untouched.

## Where

Control guide locks explicitly from `View → Guides → Lock all guides` and `View → Guides → Unlock all guides`, or via the single-item toggle on `Object → Guides` and right-clicking the top or left ruler. Change the new-document default anytime under **omadesign → Config**.

## When

Run the grid-then-type cycle without second-guessing your board:

1. On a fresh document (which starts locked), open `View → Guides → Unlock all guides` (status confirms `"All guides unlocked"`).
2. Drag horizontal and vertical rails from the rulers or convert a curve via `Object → Guides → Convert selection to guides`, nudging measures into place (`Ctrl+Z` undoes any stray nudge).
3. Before clicking into your first text box, run `View → Guides → Lock all guides`—confirm `Lock all guides` grays out while `Unlock all guides` stays active.
4. Leave guides visible and **View → Snap to guides** enabled so text frames snap cleanly to margins while every click passes straight through to artwork.
5. Unlock only when you deliberately need to move a rail, then re-lock before returning to tracking and leading, and save with `Ctrl+S` to persist the lock state in `.oma`.

## Why

Idempotent commands beat ambiguous toggles whenever precision matters. Showing both **Lock all guides** and **Unlock all guides** in `View → Guides`, starting fresh files locked for safe typesetting, and separating lock from visibility (`Ctrl+;`) and snapping keeps your margins anchored through long editorial sessions.

Do you prefer new documents starting with guides locked by default, or unlocked until you finish building your baseline grid?
