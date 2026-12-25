---
id: T080
title: Motion presets
slug: omadesign-0-5-8-motion-presets
excerpt: Select vectors and apply Draw stroke, Pop in, Slam, Shake, Fill up, the four Slides, Fly, Zoom, Buzz, or Fade in. Locked, hidden, and guide objects are skipped.
tags: [omadesign, 0.5.8, motion]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-motion-presets/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-motion-presets/og.png
---

Black-box animation presets with hidden sliders are dead ends the moment you need to tweak one beat or ease one key. In Omadesign 0.5.8, 13 built-in Motion presets compile immediately into ordinary editable keyframes on real timeline tracks—skipping locked, hidden, guide, and incompatible objects automatically.

## Who

I built these 13 local presets for designers and builders who want fast, named animation starts for marks, rules, and icons—with zero network packs, zero black-box effects, and clean behavior on mixed selections.

## What

The Motion inspector opens directly on **Duration** and the 13 local starts (with appearance and manual key controls tucked out of the way until needed):

- **All 13 presets**: `Draw stroke`, `Pop in`, `Slam`, `Shake`, `Fill up`, `Slide up`, `Slide down`, `Slide left`, `Slide right`, `Fly`, `Zoom`, `Buzz`, and `Fade in`.
- **Built solely from native tracks**: Every preset writes ordinary keyframes onto the seven native clip channels—`X`, `Y`, `rotation`, `scale`, `opacity`, `stroke reveal`, and `fill reveal`—so your drawn rest pose never flattens or turns into an opaque movie clip, and native canvas, animated SVG, and Lottie all understand the channels.
  - **Draw stroke** actually traces the path on the `stroke reveal` track (requires a visible stroke).
  - **Fill up** reveals the interior rising from the bottom on the `fill reveal` track (requires a closed shape with a fill).
- **Zero black-box lock-in**: Once applied, a preset ceases to be a "preset"—you see regular timeline diamonds you can drag to retime, delete, or adjust with **Cycle ease**.
- **Surgical channel replacement & single undo**: Each application is one `Ctrl+Z` undo (try **Slam**, undo, try **Pop in**—they never stack into mystery goo). Applying a preset replaces only the channels it owns inside its time interval, extending the clip if needed while leaving unrelated channels untouched (for example, adding **Fade in** to a mark that already has a position move preserves the position move).
- **Safe skipping on mixed selections**: Locked objects, hidden objects, and guides are skipped quietly without unlocking, showing, or rewriting them. **Draw stroke** skips objects with no visible stroke; **Fill up** skips open paths without a closed fill—while all eligible objects in your selection receive keys cleanly.

## Where

Switch to the **Motion** persona in any `.oma` and pick presets straight from the right-hand **Motion** inspector (with **Duration** above the list and **Timing & energy** underneath for delay, stagger, and start-at-playhead).

## When

Block out an entrance in under ten seconds:

1. Select your wordmark, rule, and accent dot—leaving guides or locked captions in the marquee if you want; Omadesign skips them automatically.
2. Set **Duration** above the preset list (and open **Timing & energy** first if you want delay or stagger across the selection).
3. Click a preset:

```text
Fade in
```

   (or **Draw stroke** for stroked paths, or **Fill up** for closed filled shapes), then press `Space` to preview.
4. Press `Ctrl+Z` if you want to audition a different start cleanly without leftovers, or drag the resulting timeline diamonds to dial in timing by eye.

## Why

A preset should save you the boilerplate of setting initial keys without taking away your timeline. Generating plain diamonds on real tracks, skipping ineligible or protected objects instead of breaking mixed selections, and isolating each apply into one `Ctrl+Z` lets you audition motion ideas rapidly while keeping full manual control afterward.

After applying a preset like **Pop in** or **Slide up**, do you usually leave the default timing alone or immediately slide diamonds and stagger elements by hand?
