---
id: T011
title: Five personas one document
slug: omadesign-0-5-8-five-personas-one-document
excerpt: "Design, Layout, Pixel, Photo, and Motion share one Linux binary, one .oma, and one layer stack. You change the tool well, not the file."
tags: [omadesign, 0.5.8, personas]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-five-personas-one-document/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-five-personas-one-document/og.png
---

Bouncing one piece of work between Illustrator, Photoshop, and After Effects is how linked files go stale, color shifts creep in, and somebody outlines live headlines "just for the render" until the outlines become the only copy left. In Omadesign 0.5.8, all five personas share one native Linux binary, one `.oma` file, and one layer stack—you switch the tool well, not the file.

## Who

I built this single-document model for builders and designers working on Linux who wear multiple hats on the same deliverable—marks, UI screens, pixel retouching, photo grading, and motion clips—and do not want three disconnected binaries, Flatpak portal headaches, or brittle export-import loops between rooms.

## What

Five personas sit on top of one shared document and one undo stack in the focused tab:

| Persona | You are… | First tools |
| --- | --- | --- |
| **Design** | a mark, a poster, a layout | Move `V`, Pen `P`, Rectangle `R`, Type `T` |
| **Layout** | a screen, a landing, a dashboard | Frame `F`, Rectangle `R`, Type `T` |
| **Pixel** | painting or retouching | Brush `B`, Eraser `E`, Clone `J`, Wand `W` |
| **Photo** | grading a photograph | Crop `C`, develop sliders, Place in Design |
| **Motion** | animating the artboard | Space play, `K` key, File → Lottie |

Switching personas never forks the `.oma` and never requires an internal handoff format:

- **Shared layer stack**: Eye and lock work per object. Pixel layers, layout frames, vector shapes, and groups live in the same stack. Vector opacity and blend live in the transform inspector, placed images use the layer opacity and blend controls above the Layers tree, a frame's opacity applies to its entire subtree, and group pass-through controls whether child blends reach the backdrop.
- **Scoped tool keys**: Keys only fire in the persona they belong to—`B` paints in Pixel, while Design starts on `V`, `P`, `R`, and `T`—so one process stays focused instead of dumping every tool shortcut on the keyboard at once.
- **Honest Photo boundary**: Photo grades camera originals on disk and writes `.omaphoto` sidecars beside the capture. **Place in Design** drops a developed 8-bit pixel layer into your `.oma` (with undo), without swallowing the RAW into the `.oma` or letting Design rewrite the camera file.
- **Honest Motion boundary**: Motion keys reference your existing artboard as the rest pose; deleting the animation leaves your drawing untouched. Static PNG, JPEG, and SVG export the rest pose while the clip stays inside `.oma`. **File → Export Lottie…** errors clearly if the composition contains pixel layers, layer masks, or effects Lottie cannot represent, while **File → Export animated SVG…** retains masks and effects instead of silently dropping them.

## Where

Mode tabs sit right in the title bar with Phosphor icons (curve, brush, layout, images, running figure) and hover labels, collapsing cleanly into a persona picker on compact windows. On the welcome screen, **+ Vector** opens Design, **Raster** opens Pixel, **+ Layout** opens Layout frames, and **+ Photo** opens the Photo workspace (a folder or file). Motion has no empty-workspace welcome button because you animate an artboard you already drew. You can also configure startup mode behavior under **omadesign → Config** (always show welcome or remember your last mode). Optional doors like plugins, `File → Sign in` for review uploads, and exports (PNG, JPEG, SVG, animated SVG, Lottie, PSD, PDF, OpenRaster) never get in the way of switching personas.

## When

Run through a full multi-discipline piece in a single file:

```sh
omadesign
```

1. Open **+ Vector** in **Design**, press `T` for a headline and `R` for a background block.
2. Switch to **Layout**, press `F`, and drag nested frames in the exact same `.oma`—no PDF export needed.
3. Switch to **Pixel**, add a pixel layer in Layers if needed, and press `B` to paint while your type and shapes remain live vectors.
4. Open **Photo**, crop with `C`, dial Light/Color/Detail, click **Save settings** to write `.omaphoto` beside the original, and click **Place in Design** to drop the developed 8-bit layer onto your board.
5. Switch to **Motion**, press `Space` to play and `K` to key position, rotation, and scale, then export with **File → Export Lottie…** or **File → Export animated SVG…**.
6. Save once:

```text
Ctrl+S
```

When you reopen that `.oma`, your vectors, pixel layers, nested frames, and motion keys all come back together, while Photo's RAW development stays cleanly backed by the `.omaphoto` beside your camera original.

## Why

Export formats should be for shipping finished deliverables, not for talking to yourself halfway through a project. Putting all five personas in one native binary over one `.oma`—while refusing to blur the two boundaries that actually matter (keeping RAW captures external via `.omaphoto` and keeping Motion clips non-destructive over the rest pose)—eliminates stale links, outlined-too-early headlines, and multi-app overhead without hiding any format limits.

Which handoff between design, raster retouching, photo grading, and motion causes the most rework in your current stack?
