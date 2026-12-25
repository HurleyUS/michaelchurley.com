---
id: T037
title: Select same properties
slug: omadesign-0-5-8-select-same-properties
excerpt: Select gathers All, None, Invert, Same Fill, Same Stroke, Same Effects, and objects with or without those properties. A match is the whole property. Hidden and locked objects stay out.
tags: [omadesign, 0.5.8, selection]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-select-same-properties/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-select-same-properties/og.png
---

## Who

I built the Select property grid for designers managing dense icon sheets, posters, and multi-artboard `.oma` files who need to isolate six off-brand shapes without dragging a locked template layer or half a gradient library into the selection. If you have ever used Illustrator's Select Same or Affinity's Select Same and been burned by loose matches that ignored locks, this tighter contract is for you.

## What

The **Select** menu gathers exact property matching and presence queries in one built-in grid — no plugins or extensions required:

```
Select → All
Select → None
Select → Invert
Select → Same Fill
Select → Same Stroke
Select → Same Effects
Select → With Fill      Without Fill
Select → With Stroke    Without Stroke
Select → With Effects   Without Effects
```

Here is how the matching rules behave:

- **Whole-property matching:**
  - **Same Fill** compares the complete fill — solid, linear, radial, shape, or conic, including stops, alpha, and stop positions. Two gradients with identical endpoint hex values but different stop placements (e.g., `0 / 40 / 100` vs. `0 / 100`) do **not** match.
  - **Same Stroke** compares the complete stroke settings as a unit, not just a matching stroke color.
  - **Same Effects** compares the complete SVG filter stack (including entries and stack order), so an object with blur plus drop shadow does not match an object with blur alone.
- **Presence queries:** **With/Without Fill**, **With/Without Stroke**, and **With/Without Effects** let you hunt down invisible unfilled hit areas, stray hairlines on fill-only shapes, or lingering drop shadows before handing clean vectors to a vendor.
- **Strict safety boundaries:** **Hidden objects, locked objects, and canvas paper stay out** of every command — including All (`Ctrl+A`), Invert, and Same Fill. Inverting a selection never drags in a locked logo, and selecting white fills never selects white canvas paper.
- **Normal selection editing:** Once aimed, edit the resulting selection with `V`, Color studio, Appearance, `X` (swap fill/stroke), `I` (eyedropper), or opacity and blend mode in the transform inspector. The edit you make afterward (such as a batch recolor or stroke change) is one `Ctrl+Z` step.

## Where

Every command lives directly under the **Select** menu inside Omadesign, running against the properties already stored in your `.oma` across vectors, type, placed images, and multiple artboards.

## When

1. Click one reference object (an icon with the target fill, a rule with the target stroke/dash, or a badge with the target shadow stack) and run **Select → Same Fill**, **Same Stroke**, or **Same Effects**.
2. Glance at the layer list to verify locked duplicates and hidden scrap versions stayed unselected; if a similar gradient stayed out, compare stop positions in Appearance.
3. Run **Select → Without Fill**, **Without Stroke**, or **With Effects** during preflight cleanup to catch stray invisible boxes, hairlines, or filter stacks before export.
4. Use `Ctrl+A`, **None**, or **Invert** to refine the set before applying a single undoable edit.

## Why

A loose "contains this color somewhere" match grabs half the poster every time you reuse a brand accent, and a select command that ignores locks makes locking pointless. Requiring full-property equality and keeping hidden items, locked layers, and canvas paper strictly off-limits lets you batch-edit complex files with confidence.

Which cleanup query saves you more time right before shipping a vector file — **Without Fill**, **Without Stroke**, or **With Effects**?
