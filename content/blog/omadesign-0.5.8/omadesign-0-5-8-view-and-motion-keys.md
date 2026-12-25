---
id: T134
title: View and motion keys
slug: omadesign-0-5-8-view-and-motion-keys
excerpt: Ctrl+0 fits, Ctrl+1 is 100%, and Ctrl plus or minus zooms. Hold Space to pan. In Motion, Space plays, K sets keys, and Delete removes a key or the animation.
tags: [omadesign, 0.5.8, shortcuts]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-view-and-motion-keys/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-view-and-motion-keys/og.png
---

## Who

I built one shared view-and-motion keymap for designers coming from Photoshop and After Effects who already expect `Ctrl+0` to fit, `Ctrl+1` for 100%, `Space` to pan on a still canvas, and `Space` to play once a timeline is open. If you have ever pressed `Delete` on a timeline intending to remove one bad keyframe and accidentally wiped out your entire vector logo, this staged `Delete` order was built specifically to stop that.

## What

One global keymap handles canvas navigation everywhere and hands playback cleanly to **Motion**:

- **Canvas zoom (never scales UI panels/chrome):**
  - `Ctrl+0` fits the artboard (or photo in Photo); `Ctrl+1` jumps to 100%.
  - `Ctrl++` zooms in (accepts `=` without Shift on US layouts as well as shifted `+`); `Ctrl+-` zooms out.
  - Trackpad pinch, `Ctrl+scroll`, and `Alt+scroll` zoom the canvas directly.
  - **Zoom tool (`Z`):** drag a box to zoom to that region, click to step in, `Alt-click` to step out, `Ctrl-click` to fit the artboard, `Ctrl+Shift-click` to fit the selection (or every object when nothing is selected), and two-finger scroll zooms while `Z` is active.
- **Pan vs. Motion play:**
  - `H` selects Hand. Holding `Space` temporarily pans without dropping your current tool (`V`, `P`, `T`, etc.) in **Design**, **Layout**, **Pixel**, and **Photo** (whenever not editing text; Photo also pans via middle-drag and two-finger scroll).
  - In **Motion**, `Space` toggles playback (status line shows `play` or `pause`) rather than panning — use `H` if you want to pan while animating.
- **Motion keying, transport, and staged `Delete`:**
  - `K` writes `X`, `Y`, `rotation`, and `scale` keys on the selection with ease-in-out; dragging a shape at a playhead past zero automatically plants the rest pose at `0` so animation starts from where you drew it. Drag diamonds to retime.
  - `Home` jumps to `0` and stops; `End` jumps to clip duration and stops; looping uses the repeat icon rather than a key.
  - **Three-stage `Delete`:** (1) with a diamond selected, removes only that key (status: `key removed`); (2) with no diamond selected on an animated object, removes the animation while preserving the rest-pose drawing (status: `animation removed`); (3) pressing `Delete` again on the now-static object removes the object itself. `Ctrl+Z` walks back one decision at a time.
  - Presets (**Draw stroke**, **Pop in**, **Slam**, **Shake**, **Fill up**, slides, **Fly**, **Zoom**, **Buzz**, **Fade in**) become editable keys with individual Undo steps, skipping incompatible, locked, hidden, or guide objects (`Draw stroke` requires a visible stroke; `Fill up` requires a closed filled shape).
- **Exports match capabilities:** Static PNG, JPEG, and SVG always export the rest pose. **File → Export animated SVG…** carries transforms plus stroke/fill reveals (and keeps pixel layers, masks, and effects). **File → Export Lottie…** writes Bodymovin 5 shape animation and fails with a clear error on pixel layers, layer masks, or effects (**Import Lottie…** loads a basic shape-layer subset onto the timeline while `.oma` stays the full master).

## Where

Every view chord works across **Design**, **Layout**, **Pixel**, **Photo**, and **Motion** inside the single Omadesign window, zooming only the canvas while panels keep your configured UI scale.

## When

1. In **Design**, test `Ctrl+0`, `Ctrl+1`, `Ctrl++`, `Ctrl+-`, hold `Space` to pan without losing your active tool, and use `Z` (box drag, `Alt-click`, `Ctrl-click`) to inspect tight geometry.
2. Switch to **Motion**, select a shape, press `K`, scrub forward and drag the shape to write a second pose, press `Space` to toggle `play` / `pause`, and tap `Home` or `End` to jump cleanly.
3. Click one diamond and press `Delete` (`key removed`), clear diamond selection and press `Delete` (`animation removed` — drawing intact), then press `Delete` a third time only if you truly want the shape gone (`Ctrl+Z` steps back cleanly).
4. Apply **Fade in** or **Draw stroke**, preview with `Space`, and export Lottie for pure vectors or Animated SVG when pixel layers, masks, or effects are involved.

## Why

Overloading `Space` across drawing and timeline modes works cleanly only when the persona boundary is crystal clear, and overloading `Delete` on a timeline is only safe when it peels keys before animation before geometry. Keeping zoom locked strictly to the canvas guarantees you never warp your own panels while framing a detail.

Does three-stage `Delete` (key → animation → object) match how you wish every timeline editor behaved?
