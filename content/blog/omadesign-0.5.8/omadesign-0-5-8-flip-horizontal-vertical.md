---
id: T026
title: Flip horizontal vertical
slug: omadesign-0-5-8-flip-horizontal-vertical
excerpt: Flip horizontal and Flip vertical mirror across the canvas axes you can see, rotation included. Undo restores the art. Live text needs Convert to path first.
tags: [omadesign, 0.5.8, vectors]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-flip-horizontal-vertical/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-flip-horizontal-vertical/og.png
---

Mirroring a rotated shape should flip across the page axes you are actually looking at, not an invisible local box that leaves your angle inverted and your gradient sliding off the stroke. In Omadesign 0.5.8, Flip horizontal and Flip vertical mirror across visible canvas axes—and refuse to silently outline live text behind your back.

## Who

I built this behavior for logo designers, icon builders, and layout operators who regularly mirror rotated marks, cards, gradients, and dashed borders without wanting to redraw geometry or accidentally destroy editable headlines.

## What

Flip horizontal mirrors left-to-right on the visible canvas; Flip vertical mirrors top-to-bottom on the visible canvas. Everything visible stays honest in one undo step (`Ctrl+Z`):

- **Rotation stays on canvas axes**: A card tilted 15 degrees mirrors across the page axes you see—no hidden unrotated shadow orientation that breaks undo.
- **Linear gradients, dashes, and individual corners follow**: Linear gradients trade light and dark ends across the page axis while staying locked to the object. Dashed strokes mirror cleanly, and individual rectangle corner radii mirror so the heavy corner lands on the matching visual edge.
- **Dashed parameter shapes**: Dashed rectangles and dashed ellipses convert to paths during a flip so the dash pattern lands accurately along the mirrored outline, and `Ctrl+Z` restores the original parameterized shape (dash and all) in one step.
- **Multi-selection awareness**: Right-clicking another object targets that object; right-clicking any member inside an active multi-selection flips the entire selection without dropping it.
- **Safety boundaries**: Locked and hidden objects are never touched. Live text does not flip in place—you explicitly run `Object → Convert to path` first (preserving letter counters/holes in `a`, `e`, `o`, and `8`; `Ctrl+Z` restores editable text), and then mirror the resulting paths with counters intact.

## Where

All three entry points execute the exact same flip operation:

- Right-click the artwork on the canvas (`Flip horizontal` or `Flip vertical`).
- Right-click the object row in the layer list.
- Use the `Object` menu or the right-hand inspector (`Arrange`, `Align`, `Flip H`, `Flip V`).

## When

Run through a mirror cleanly in four steps:

```text
V                              Select
Object → Convert to path       Live text, before a flip
Right-click → Flip horizontal  Left / right on the canvas
Right-click → Flip vertical    Top / bottom on the canvas
Ctrl+Z                         Restore
```

1. Select with `V`. If you need a mirrored foil-stamp outline of a headline, run `Object → Convert to path` first (check a counter like `o` to verify the hole stayed open, or `Ctrl+Z` if you converted too early).
2. Right-click the path on canvas, right-click its row in Layers, or click `Flip H` / `Flip V` in the inspector.
3. For a multi-selection, `Shift`-click several icons and right-click any one of them to mirror the group together; click empty canvas to isolate a single object.
4. Press `Ctrl+Z` if you mirrored on the wrong axis—geometry, rotation, gradients, and original shape parameters restore in one step.

## Why

Silent conversion is how live headlines turn into uneditable outlines two weeks before a press run. By mirroring strictly on visible canvas axes, preserving gradients and uneven corner radii, leaving locked and hidden layers alone, and gating live-text flips behind an explicit `Object → Convert to path` step with full undo, you get predictable mirrors without sacrificing your `.oma` source of truth.

Have you ever lost a live headline to an app that silently outlined text during a transform, or do you always duplicate text layers before mirroring?
