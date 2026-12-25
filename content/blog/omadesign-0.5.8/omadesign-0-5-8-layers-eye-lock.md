---
id: T045
title: Layers eye lock
slug: omadesign-0-5-8-layers-eye-lock
excerpt: Layers expand to the objects on them. The eye and the lock work per object. Click a name to select it on the canvas. A group expands, renames, hides, locks, and reorders as one unit.
tags: [omadesign, 0.5.8, layers]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-layers-eye-lock/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-layers-eye-lock/og.png
---

An eye icon that lets a hidden scrap sneak into `Select → Same Fill`, or a lock that lets Flip mirror your background grid, is decorative chrome—not a real guardrail. In Omadesign 0.5.8, layers expand to individual objects, eye and lock operate per object, clicking a name selects straight on the canvas, and every selection and flip command actually enforces both states.

## Who

I built this layer tree for designers managing dense posters, icons, and nested layouts who need to target buried objects cleanly from the list, treat groups as first-class units, and trust that hidden or locked objects stay untouched during bulk edits.

## What

One shared layer tree inside `.oma` maps directly to your canvas selection with zero split-brain between list highlights and page selections:

```text
Click the name              Select it on the canvas
Eye                         Hide or show that object
Lock                        Locked objects stay put
Ctrl+G                      Group, as a row you can expand
Ctrl+[   Ctrl+]             Backward / forward on a layer row
Ctrl+Shift+[  Ctrl+Shift+]  Back / front of the group
Click the canvas            Brackets return to object stacking
Ctrl+Z                      One reorder
```

- **Per-object disclosure, eye, and lock**: Twirl open any layer to see every object row underneath. Clicking a name selects that object on canvas immediately (ready for Move, Fill, FX, or Pathfinder). Closing the eye hides that object (distinct from opacity fading); toggling the lock freezes it.
- **Strictly enforced boundaries**: Hidden and locked objects are excluded from **Select → All**, **None**, **Invert**, **Same Fill**, **Same Stroke**, **Same Effects**, and their **With / Without** variants, and **Flip** ignores locked and hidden objects completely. (Guide locking stays separate under `View → Guides`—locking an object never locks ruler guides and vice versa.)
- **Groups as real units**: `Ctrl+G` creates an expandable group row you can rename, hide, lock, duplicate, align, or reorder as one unit while its children stay attached. Double-click a child on canvas to isolate and edit it until you click empty canvas or another object. `Ctrl+Shift+G` ungroups without merging paths (compound paths live separately on `Ctrl+8` and appear as compound objects in the tree).
- **Keyboard and drag reordering**: Drag a row name onto an **insertion line** to reorder, or onto the **center** of a group or Layout frame to nest (`Shift`-click rows to multi-select, with lock and cycle validation guarding invalid parents). With a layer row selected, `Ctrl+[` / `Ctrl+]` step backward/forward and `Ctrl+Shift+[` / `Ctrl+Shift+]` jump to the back or front of the group. Clicking an object on the canvas returns those exact same bracket chords to canvas object stacking. Every reorder or nest is one `Ctrl+Z` undo.

## Where

Everything runs in the **Layers** studio beside the canvas and persists inside your `.oma` file—eyes, locks, custom names, group hierarchy, and stacking order all reopen identically tomorrow.

## When

Put the tree to work as soon as a layout gets crowded:

1. Draw three shapes, expand the layer in Layers, click the middle name to select it, close its eye, and run `Select → All`—verify the hidden shape stays excluded, then open the eye to bring it back.
2. Lock the bottom shape, select the top two on canvas, and right-click **Flip horizontal**—the locked shape never moves.
3. Select all three and press `Ctrl+G`, rename the group row, drag it onto an insertion line above another layer to move the entire unit, or expand it and drag a child inside (`Ctrl+Z` reverts one reorder cleanly).
4. Double-click a child on canvas to nudge it in isolation, then click empty canvas to leave isolation. Save with `Ctrl+S` so every hidden scrap stays hidden on next open.

## Why

The moment a bulk selection or mirror command ignores a lock or closed eye, you stop trusting the Layers panel and start scattering pieces onto throwaway artboards. Making object-level eye and lock hard rules across Select and Flip—and keeping group drag/bracket reordering atomic in `Ctrl+Z`—lets you keep messy drafts and locked grids in the same `.oma` without accidents.

Do you keep rough draft variants hidden inside the same layer tree, or move them off the artboard onto the pasteboard?
