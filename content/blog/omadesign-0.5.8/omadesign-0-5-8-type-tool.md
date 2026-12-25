---
id: T032
title: Type tool
slug: omadesign-0-5-8-type-tool
excerpt: Type is T. Click, and the first keystroke replaces the word Type. Enter starts a new line. Esc or a click away finishes. Double-click comes back to edit.
tags: [omadesign, 0.5.8, type]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-type-tool/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-type-tool/og.png
---

## Who

I built the Type tool for poster, brand, and layout designers who are sick of hitting `Ctrl+A` + `Delete` on every single new text object just to clear out "Lorem ipsum" before typing a headline. If you want click-and-type point text that stays live across moves, free transforms, and project moves — with honest paste rules and real OpenType controls right beside it — this is the loop.

## What

```
T            Type
Click        Place, placeholder "Type"
First key    Replaces the placeholder
Enter        New line
Esc          Finish
Click away   Finish
Double-click Edit again
Ctrl+V       Insert if the caret is up
```

Key mechanics across **Design** and **Layout**:

- **Clean first keystroke:** Press `T` and click the canvas; a text object appears with the placeholder `Type`, and your **very first keystroke replaces it completely** instead of appending to it (so `Ctrl+Z` never leaves the word `Type` glued onto your headline). Press `Enter` for a new line, `Esc` or click empty canvas to finish, and double-click anytime to return the caret.
- **Unambiguous paste behavior:** When the text caret is active, `Ctrl+V` inserts clipboard text directly into the object. When you are **not** editing text, `Ctrl+V` of plain text from outside Omadesign creates a new editable text layer centered in the visible canvas (just as pasted images become pixel layers and pasted SVG becomes vectors).
- **Character studio & OpenType:** Inspect **font** (including **Project fonts** from **Brand → Typography**), **size**, **tracking**, **leading**, and the four-item **OpenType** row: **kerning**, **ligatures**, **tabular figures**, and **small caps** (applied whenever the chosen typeface supports them).
- **Live type through transforms:** Move (`V` — drag, `Shift` to constrain, eight scale handles, top rotation handle) and Free transform (`Ctrl+T`) keep text live and editable.
- **Explicit path conversion & portable exports:** **Object → Convert to path** replaces live type with vector letter outlines and preserved inner holes (`Ctrl+Z` restores live text; Flip requires converting first, and Reshape converts on the first moved handle with full undo). Project-font text stays editable in `.oma` after moving folders, while SVG export outlines project-font text so appearance survives everywhere.
- **Point type by design:** `T` is click-to-place point type with manual `Enter` breaks — not a hidden auto-wrapping area-text box pretending to be something else.

## Where

Press `T` in **Design** (one of the four primary tools alongside Move, Pen, and Rectangle) or on frames in **Layout**; type properties sit in **Character studio** in the right column, and every text object saves live inside your `.oma`.

## When

1. Press `T`, click under your poster title, and immediately type the real headline (`Enter` for line two, `Esc` to finish).
2. Reposition with `V` (holding `Shift` to lock horizontal moves) and double-click anytime to fix a typo.
3. Open **Character studio** to dial size, tracking, leading, and OpenType switches (tabular figures for aligned numbers, ligatures for `fi`/`fl` pairs, small caps for short labels, kerning for colliding pairs).
4. Paste copy from a brief either inside an active caret to insert inline, or after pressing `Esc` / clicking away to spawn a brand-new centered text object, then save with `Ctrl+S`.

## Why

Appending to placeholder text and guessing whether `Ctrl+V` inserts or spawns a layer are tiny papercuts that ruin typing rhythm dozens of times a day. Replacing `Type` on key one, tying paste strictly to caret state, and keeping live type intact until you deliberately convert to paths keeps typography fast and predictable.

Which OpenType control do you turn on most often in poster and UI work — tabular figures, ligatures, or small caps?
