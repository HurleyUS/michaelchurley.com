---
id: T018
title: HUD modifiers while drawing
slug: omadesign-0-5-8-hud-modifiers-while-drawing
excerpt: "The Shortcut HUD keeps a constant height when modifiers change, so a drag does not jump. Hover + more for overflow. Hints never take the keyboard. F1 is the full list."
tags: [omadesign, 0.5.8, shortcuts]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-hud-modifiers-while-drawing/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-hud-modifiers-while-drawing/og.png
---

Holding `Shift` mid-stroke should constrain your line, never wrap a bottom hint bar onto a second row and shove the canvas out from under your cursor. In Omadesign 0.5.8, the Shortcut HUD reserves a fixed height across every modifier state, tucks narrow-window overflow behind a hover-only `+ more`, and never steals keyboard focus.

## Who

I built this behavior for illustrators, pen-tool users, and laptop operators working in compact windows who rely on `Shift`, `Alt`, and `Ctrl` mid-drag and want modifier hints visible without layout jitter or focus bugs.

## What

The Shortcut HUD sits at the bottom strip—upper row for active tool gestures, lower row for letter keys—with strict stability and focus guarantees verified across window sizes (including `960 × 640` and `1600 × 1000`, hints on and off):

- **Constant height**: Height is reserved up front. Holding `Shift` (45-degree pen/handle constraints, straight pencil/brush segments, constrained moves), `Alt` (`Alt`-drag cloning in Move), or `Ctrl` (temporarily reversing your current `Ctrl+Shift+;` snap toggle for the duration of a drag) swaps the hint text in place without reflowing or bumping the canvas.
- **Hover-only `+ more` overflow**: When a narrow window cannot fit every keycap in the reserved row, `+ more` reveals the remaining hints on hover only—it never grows the strip, never reflows the canvas, and never clicks or applies anything.
- **Zero keyboard focus**: Hints are strictly informational. Text edits, focused inspector fields, dialogs, menus, and active canvas drags keep 100% of keyboard ownership; the HUD never intercepts Tab or fires a command in the background.
- **Complete reference on `F1`**: When you want the full shortcut list (including commands the compact strip omits, like `Ctrl+G` Group or `Ctrl+T` Free transform), press `F1`. Dismissing `F1` hands focus straight back to your drawing.
- **Show/hide without affecting modifiers**: Toggle the strip anytime with `Ctrl+/` or `View → Shortcut HUD` (with your default preference stored under `~/.config/omadesign`). Hiding the strip only reclaims screen pixels—`Shift`, `Alt`, and `Ctrl` modifiers keep working identically either way.

## Where

The fixed-height strip runs along the bottom edge of the workspace across Design, Pixel, Layout, and Motion, backed by `Ctrl+/` (in-session toggle), `View → Shortcut HUD`, `~/.config/omadesign` (saved preference), and `F1` (full modal list).

## When

Verify the stability right in the middle of a live path or brush stroke:

1. Press `P` and start an open path, then hold `Shift` halfway to the next anchor—the upper row swaps in `Shift` constraint hints (including 45-degree lock) while the placed point and canvas edge stay dead still. Release `Shift` and continue with zero kink.
2. Hold `Ctrl` mid-drag to invert your `Ctrl+Shift+;` snap setting temporarily—the HUD updates to `Ctrl` commands at the exact same height and restores snapping on release.
3. Press `V` and `Alt`-drag an object—the HUD highlights cloning without shifting the artboard.
4. Switch to Pixel, press `B`, and hold `Shift` mid-stroke—same fixed height, brush anchor stays put.
5. Shrink the window until `+ more` appears, hover it to read overflow hints, or press `F1` to look up a chord like `Ctrl+G` or `Ctrl+T`, close `F1`, and fire the chord yourself. Toggle `Ctrl+/` mid-path anytime without breaking your active stroke.

## Why

UI chrome has one job while you are drawing: stay out of the way. Any toolbar or hint strip that resizes on modifier hold corrupts precision pen and brush input, and any focusable tooltip breaks muscle memory. Locking the HUD to a constant height, making overflow hover-only, and offloading the full dictionary to `F1` gives you discoverability with zero layout shift.

Do you keep shortcut HUDs visible while learning a new tool, or turn them off immediately with `Ctrl+/` and rely on `F1` only when you forget a chord?
