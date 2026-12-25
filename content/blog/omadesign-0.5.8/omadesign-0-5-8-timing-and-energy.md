---
id: T081
title: Timing and energy
slug: omadesign-0-5-8-timing-and-energy
excerpt: Duration sits above the motion presets. Timing & energy sets delay, stagger, intensity, and start-at-playhead. Each apply is its own Undo and only rewrites the channels it owns.
tags: [omadesign, 0.5.8, motion]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-timing-and-energy/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-timing-and-energy/og.png
---

## Who

I built **Timing & energy** for designers who want five objects to stagger onto a poster 80 milliseconds apart — or a second-act fade to begin right where the playhead sits — without writing After Effects expressions, dragging five sets of diamonds by hand, or watching a preset wipe out the position animation they already dialed in.

## What

In the **Motion** persona, **Duration** sits right above the preset list (**Draw stroke**, **Pop in**, **Slam**, **Slide up**, **Fade in**, and the rest) because choosing whether a move takes a third of a second or three seconds comes before clicking the move. Directly beneath it, **Timing & energy** exposes four controls:

```
Timing & energy
delay · stagger · intensity · start-at-playhead
```

- **Delay:** Shifts the preset's keys later off the start point.
- **Stagger:** Fans a multi-object selection sequentially so objects enter in order instead of all on the same frame.
- **Intensity:** Scales how strong the motion is (turn a heavy slam into a subtle slam, or shorten a slide) without inventing extra tracks.
- **Start-at-playhead:** Anchors the preset at your current playhead position instead of zero — ideal for building a second act onto an existing clip.
- **Ordinary editable keys:** Applying a preset writes standard keyframe diamonds onto the existing `.oma` tracks (`X`, `Y`, `rotation`, `scale`, `opacity`, `stroke reveal`, `fill reveal`) with no opaque "stagger object" trapping your edits. Drag diamonds, delete individual keys, or cycle easing afterward directly on the timeline.
- **Scoped channel writes & auto-extend:** Each apply replaces **only the channels that preset owns inside its own interval** — keys outside that interval and unrelated channels stay untouched (adding **Fade in** touches opacity without touching earlier `X`/`Y` slide keys). If the timed move runs past the current clip length, the clip extends automatically instead of clipping keys off the end, while leaving the artboard's rest pose untouched.
- **One Undo per apply:** Every preset application is its own `Ctrl+Z` step, never fused with an earlier move.

## Where

Find **Duration** and **Timing & energy** in the Motion inspector right above the motion presets; all generated keys save inside your `.oma` document and preview immediately with `Space`.

## When

1. Switch to **Motion**, select three headline lines or four mark shapes, and set **Duration** first.
2. Open **Timing & energy** to set **delay**, **stagger**, and **intensity** (and park the playhead + check **start-at-playhead** if this is a later entrance).
3. Apply **Slide up**, **Fade in**, or **Pop in**, then press `Space` to watch the cadence.
4. If the timing is right but you want a different move, press `Ctrl+Z` to remove only that apply and pick another preset with your timing settings still dialed in.
5. Drag any individual diamond afterward if one layer needs a slight manual nudge, and scrub the end to verify the clip auto-extended cleanly.

## Why

Motion presets only earn their keep when they stay composable and non-destructive. Scoping rewrites strictly to the preset's owned channels and time window, auto-extending the clip when needed, and outputting plain editable diamonds keeps your rest pose safe and your timeline fast to refine.

When you animate a multi-line headline, do you prefer staggering a tight **Slide up** or layering a delayed **Fade in** on top of position keys?
