---
id: T008
title: Template chooser width
slug: omadesign-0-5-8-template-chooser-width
excerpt: "The 0.5.8 template chooser opens at its final width and stays there as the pointer moves in. The 52 starters do not jump under the cursor."
tags: [omadesign, 0.5.8, templates]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-template-chooser-width/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-template-chooser-width/og.png
---

## Who

I fixed the template chooser width in 0.5.8 for every designer who has ever lost a click to a gallery sheet that animates or resizes the split second a scrollbar appears or the cursor crosses its edge. On a 52-card starter grid, a width jump is a mis-click machine that trains you to pause before clicking — and waiting out UI chrome is a bug I will not ship.

## What

In Omadesign 0.5.8, the template chooser opens immediately at its **final stable width** and holds that exact width as the pointer enters and moves across the grid — verified with welcome screenshots and a multi-frame pointer-entry regression check covering both **Vector** and **Layout**:

- **Zero network reflow:** All **52 editable vector templates** (13 artwork families, 52 distinct compositions) and all **Layout starters** ship locally inside the binary using local fonts. Nothing phones home for thumbnails or forces a late layout pass after open.
- **Two entry points, one stable sheet:**
  - **+ Vector** on Welcome (or **File → Template library** inside an active document) opens the 52 starters with live search, **9 category filters** (events, food, culture, community, editorial, branding, education, wellness, products), and built-in or custom width/height/DPI controls.
  - **+ Layout** on Welcome (or **File → Template library → Layout starters**) opens frame starters: **Fieldwork responsive prototype**, **mobile screen**, **landing hero**, **dashboard**, and **card stack**.
  - (**+ Raster** opens a size chooser, not the 52-card gallery.)
- **Proportional compositions, stable outer frame:** Portrait, square, and wide sizes swap to distinct adapted compositions (very small custom sizes omit unreadable secondary copy) while the chooser's outer width stays locked in place. Hover highlights cards without changing columns.
- **Full local set, zero timer gates:** All 52 starters are unlocked immediately offline; the weekly drop plan is strictly a reading list and remix prompt, never a release gate.
- **Non-destructive tab creation:** Clicking **Use this template** or double-clicking a card opens a fresh **unsaved** document in Design (editable with `R`, `P`, `T`, saved via `Ctrl+S`) or Layout (`F`, `R`, `T`), while leaving existing document tabs and the visible title-bar thumbnails completely undisturbed (and never discarding dirty work without the tab's Save / Discard / Cancel prompt).

## Where

```sh
omadesign
```

Open it from the Welcome screen (**+ Vector** / **+ Layout**) or anytime mid-session from **File → Template library** inside the single studio window.

## When

1. Launch `omadesign` and click **+ Vector** (or **+ Layout**).
2. Move your pointer slowly from outside the sheet across the first row of cards — confirm the columns stay locked and zero reflow occurs.
3. Filter by category, type into Search, and change document proportions or custom width/height/DPI; the card previews adapt cleanly inside the same fixed outer width.
4. Double-click a card (or click **Use this template**) to spawn an unsaved tab alongside any open job without disturbing your existing work.

## Why

A local desktop studio already knows every starter card before frame one renders, so there is zero excuse for a shifting chooser width. Keeping the outer frame steady — while still letting search, categories, and page proportions update previews inside it — protects the first click and keeps the 0.5.8 title bar calm.

What small UI glitch annoys you faster in a creative app — a panel resizing under your cursor, or a modal stealing focus?
