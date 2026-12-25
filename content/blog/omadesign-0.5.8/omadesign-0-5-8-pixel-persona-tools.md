---
id: T014
title: Pixel persona tools
slug: omadesign-0-5-8-pixel-persona-tools
excerpt: "Pixel is for painting and retouching. Brush B, Eraser E, Clone J, and Wand W work on a pixel layer inside the same .oma as the vectors."
tags: [omadesign, 0.5.8, pixel]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-pixel-persona-tools/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-pixel-persona-tools/og.png
---

## Who

I built Pixel persona for designers whose left hand already expects `B` for brush, `E` for eraser, `J` for clone/heal, and `W` for wand from Photoshop or Affinity Photo—and who are tired of flattening live typography into a TIFF just to clean up a blemish on a poster. I put those exact retouching tools onto an explicit pixel layer inside the same vector `.oma` file.

## What

Start from **+ Raster** on the welcome screen for a blank raster document, or add a pixel layer from **Layers** inside any existing vector `.oma` (the brush never flattens your paths into a bitmap). Pixel owns its persona keybindings cleanly—for example, `K` is Fill here rather than Motion's keyframe shortcut, and `B` never triggers an accidental flatten inside Design:

- **Brush (`B`):** `[` and `]` step brush size; `Shift+[` and `Shift+]` adjust hardness.
- **Eraser (`E`):** Erases pixels on an image layer and hides on a layer mask.
- **Clone (`J`):** `Alt-click` to set the source, then paint the destination (`Ctrl+Z` undoes the stroke).
- **Healing brush (`Shift+J`):** `Alt-click` clean texture on the active image and paint over the blemish; blends sampled texture with destination local color while preserving transparency, keeps the source fixed for that stroke, and undoes the entire stroke in one `Ctrl+Z`.
- **Fill (`K`), Smudge (`M`), and Eyedropper (`I`):** Direct raster fill, smudge, and sidebar color sampling.
- **Selections — Wand (`W`, tolerance in Brush), Marquee (`Shift+M`), Elliptical marquee (`Shift+O`), Lasso (`Q`):** `Shift` adds to selection; `Esc` or `Ctrl+D` clears marching ants (note: `Ctrl+D` deselects pixels here while `Super+D` duplicates objects). Selections strictly confine Brush, Fill, Clone, Healing brush, and Smudge inside the ants. `Delete` clears only the selected pixels without deleting the layer (use **Delete layer/object** in the layer menu to remove the layer).
- **Non-destructive masks and committed filters:** Add a layer mask via the layer context menu's **Mask** submenu or **Add layer mask** (reveal all, hide all, or from current pixel selection). Toggle **Pixels** vs **Mask** in the inspector (select **Pixels** before using Clone or Healing brush on the image). Black hides, white reveals, Eraser hides; **Invert** flips; **Remove** restores the untouched layer; **Apply to Pixels** bakes cleanly with one `Ctrl+Z` restoring both mask and pixels. Raster studio filters and effects run full-resolution in the background: **Apply** commits as one undo step (duplicate the layer first if keeping an unfiltered copy) and **Cancel** leaves the document untouched.

## Where

Launch `omadesign`, open your poster `.oma` (or click **+ Raster**), switch to **Pixel**, select an unlocked pixel layer, and drive everything from the keyboard:

```text
B         Brush ([ / ] size, Shift+[ / Shift+] hardness)
W         Wand (Esc or Ctrl+D clears ants)
J         Clone (Alt-click source)
Shift+J   Healing brush (Alt-click clean texture)
```

Switch straight back to **Design** (`T`, `P`, `V`) whenever you need to edit live headlines, then hit `Ctrl+S` to save both vectors and pixel layers inside one `.oma`.

## When

Drop into Pixel whenever a layout needs spot removal with `Shift+J`, area cleanup with `J`, hard-edged cutouts (`Shift+M` → `Delete`), masked reveals (`Add layer mask` hiding all, then `B` with white), or background Raster studio filters—all without exporting a side-trip PNG or flattening your poster.

## Why

A retouching tool that ignores marching ants, splinters a single heal stroke into fifty micro-undos, or forces a file conversion to paint behind live type slows real design work to a crawl. I bound familiar Pixel keys to explicit pixel layers, enforced selection bounds across every brush including Heal, and kept masks and filters single-step undoable so I can retouch directly inside `.oma` without exporting a flattened copy.

Which pixel retouching tool do you miss most inside vector-first apps—a proper healing brush, selection-constrained painting, or non-destructive layer masks?
