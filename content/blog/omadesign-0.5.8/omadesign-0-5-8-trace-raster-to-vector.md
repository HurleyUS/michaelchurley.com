---
id: T035
title: Trace raster to vector
slug: omadesign-0-5-8-trace-raster-to-vector
excerpt: Trace is U. It turns the active pixel layer into vectors, with threshold, color count, and smoothness in the Trace studio. Object → Trace to vector runs the same command without switching tools.
tags: [omadesign, 0.5.8, trace]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-trace-raster-to-vector/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-trace-raster-to-vector/og.png
---

## Who

I built Trace inside Omadesign for operators handed a decade-old rasterized PDF logo, a flatbed stamp scan, a signature JPEG, or a PNG-only client icon who need editable vector paths without bouncing files between Photoshop and Illustrator. You want the three real controls — ink threshold, color count, and curve smoothness — right beside a strict rule about which exact layer gets traced.

## What

Three entry points run the exact same raster-to-vector conversion against the **active pixel layer**:

```
Ctrl+Shift+P                 Place the raster
Layers                       Make the pixel layer active
Trace                        Threshold, color count, smoothness
U                            Trace tool
Object → Trace to vector     Same trace, current tool stays
Ctrl+Z                       Walk a bad result off
A                            Clean the points
```

- **Three controls in the Trace studio:**
  - **Threshold:** Sets the ink-vs.-paper cutoff for single-color marks and scans.
  - **Color count:** Sets how many paint colors survive on multi-color badges.
  - **Smoothness:** Controls how aggressively curves simplify (higher smooths noisy jaggies; lower preserves tight recognizable notches).
- **Three doors, one operation:** Press `U` when running multiple traces, choose **Object → Trace to vector** when you want your left hand to stay on Move (`V`), or right-click the canvas and choose **Trace**.
- **Strict active-pixel-layer contract:** Trace reads **only** the active pixel layer (from a placed image via `File → Place…` / `Ctrl+Shift+P` / drop, a pasted raster, or paint on an added pixel layer). It refuses vector shapes, text objects, hidden non-active layers, and never invents a raster from existing vector paths — and it never rewrites a camera RAW (develop in Photo and **Place in Design** first).
- **Native vectors + single Undo:** Resulting paths land directly inside your `.oma` ready for Node (`A`), Pen (`P`), fills, and strokes, and any bad pass walks straight off with one `Ctrl+Z`.

## Where

Trace controls live in the **Trace** studio inside your `.oma` workspace alongside the **Layers** studio so you can verify the active pixel layer (eye open, correct row selected) before every pass.

## When

1. Drop or place (`Ctrl+Shift+P`) your PNG/JPEG mark into the document (or clean it up in **Pixel** first) and click its row in **Layers** to confirm it is the active pixel layer.
2. Open **Trace**, dial **threshold** (for black-on-white marks) or **color count** (for multi-color badges), and run `U` or **Object → Trace to vector**.
3. Inspect the traced paths at real viewing zoom — if counters filled in, ease threshold; if a badge collapsed colors, raise color count; if notches rounded off, lower smoothness — hitting `Ctrl+Z` between passes.
4. Press `A` to delete speck paths or sharpen corners by hand, then save the `.oma`.

## Why

Nothing wastes time faster than tracing the wrong layer or fighting a hidden modal after paths are created. Locking Trace strictly to the active pixel layer, exposing threshold/color count/smoothness in one persistent studio, and keeping vectors and rasters in a single undoable `.oma` cuts out the entire cross-app round trip.

What kind of legacy raster assets do you end up tracing most often — scanned ink marks, client PNG logos, or hand-drawn textures?
