---
id: T040
title: Combine and release
slug: omadesign-0-5-8-combine-and-release
excerpt: Group is Ctrl+G. Ungroup is Ctrl+Shift+G, and it does not fuse paths. Combine into a compound is Ctrl+8. Release compound is Ctrl+Shift+8. Artwork and guides do not mix in one combine.
tags: [omadesign, 0.5.8, compounds]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-combine-and-release/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-combine-and-release/og.png
---

## Who

I keep these chords strictly separated in my head and in my studio because grouping objects to move together and combining contours into a single compound path with holes are fundamentally different vector operations—and any shortcut sheet that conflates them causes broken marks.

## What

Omadesign 0.5.8 assigns distinct keys to groups, compounds, and Pathfinder booleans:

```
Ctrl+G          Group. Paths stay paths.
Ctrl+Shift+G    Ungroup. Does not combine paths.
Ctrl+8          Combine into a compound.
Ctrl+Shift+8    Release compound.
Ctrl+Z          One step, endpoints and rotation included.
```

Here is what each operation does and preserves:

- **Groups (`Ctrl+G` / `Ctrl+Shift+G`):** Creates an editable layer group in the layer tree that you can rename, hide, lock, move, duplicate, align, and reorder as a unit (drag objects onto the center of a group or Layout frame to nest them, `Shift`-click rows to multi-select, and reorder with insertion lines or `Ctrl+[` / `Ctrl+]`). Double-click an item to edit inside the group until you click away. `Ctrl+Shift+G` ungroups without ever fusing or combining paths.
- **Combine and Release (`Ctrl+8` / `Ctrl+Shift+8`):** Combines selected vectors into one compound path carrying contours and holes, and releases them back into separate contours—preserving **guide state, rotation, stacking order, and linear gradient endpoints** in a single `Ctrl+Z` undo step.
- **Gradient behavior:** Linear gradients keep their exact endpoints through Combine and Release, and shape gradients follow the resulting silhouette (holes included). Radial fills stay radial, and on Release each separated object takes its own bounds rather than stretching one shared radial center across disconnected pieces (plan to reset a radial if you wanted one shared center). Editing an older two-color radial in **Appearance** upgrades it to multi-stop stops.
- **Pathfinder booleans (`Object → Pathfinder`):** Separate menu commands—**Union**, **Subtract**, **Intersect**, **XOR**, and **Divide**. In 0.5.8, repeated unions and subtractions produce editable compounds with holes intact that you can double-click into.
- **Artwork vs. Guides refusal:** Both Combine (`Ctrl+8`) and Pathfinder require either all artwork or all guides—selecting a mix of ink and a non-printing guide (such as a rectangle converted via **Object → Guides → Convert selection to guides**) is refused cleanly.

## Where

These operations run inside your `.oma` document across vector personas, with group nesting visible in the **Layers** tree, gradient upgrades in **Appearance**, and booleans under **Object → Pathfinder**. Saved groups and compounds reopen intact.

## When

Select strokes and shapes that should travel together while staying independent paths and press `Ctrl+G` (double-click to nudge a child, `Ctrl+Shift+G` when done). When overlapping contours need to behave as one compound path—or after punching a hole with **Object → Pathfinder → Subtract**—use `Ctrl+8` to combine and `Ctrl+Shift+8` to release, trusting `Ctrl+Z` to restore stacking, rotation, and linear gradient endpoints in one step.

## Why

Treating `Ctrl+G` as a compound shortcut ruins muscle memory built across decades of Illustrator and Affinity work, and allowing a boolean or combine to weld construction guides into real artwork corrupts production files. Keeping `G` for groups, `8` for compounds, **Object → Pathfinder** for booleans, and rejecting mixed guide/artwork selections keeps vector geometry clean under pressure.

Have you ever accidentally ungrouped a complex logo when you actually meant to release a compound path, or welded a stray guide into live artwork?
