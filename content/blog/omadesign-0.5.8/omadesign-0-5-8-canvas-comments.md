---
id: T059
title: Canvas comments
slug: omadesign-0-5-8-canvas-comments
excerpt: Write a note, pin it on the canvas, and resolve it. The pin is stored in the .oma. The inspector shows how many are still open on the frame.
tags: [omadesign, 0.5.8, layout]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-canvas-comments/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-canvas-comments/og.png
---

## Who

I use canvas comments whenever I am iterating on UI frames or client layouts and want to pin self-review notes ("this tracks too tight") right onto the problem area inside the `.oma`—without dropping magenta temporary text boxes that accidentally ship in exports or spinning up an external comment database.

## What

Canvas comments are numbered document pins stored directly inside `.oma` Format 5 (the same format version that added frames):

- **Pin data model:** Each pin stores document coordinates (stable across zoom and pan), author (your local identity name, or `"You"` if unset—no cloud sign-in required), message body, resolved flag, optional frame ID, and reply thread.
- **Pinning and validation:** Type your note in the comment draft and click the canvas. The status line confirms `"Comment pinned"`, clears the draft, and places a numbered orange mark starting at `1`. Clicking with an empty draft is refused with `"Type a comment first."` and leaves the document untouched.
- **Frame attachment and open count:** A new pin links to the selected frame if one is selected, or otherwise to the frame containing the click. The inspector shows the open count of unresolved pins on that frame (hiding artwork does not change the count). Pins are studio marks, not layer rows—they are not grouped by `Ctrl+G` and do not act as snap targets.
- **Resolve, Reply, and Undo:** Resolving flips the pin to green and drops the frame's open count without deleting the pin. Replying appends to the thread and automatically reopens the pin (blank replies are ignored). Creating, resolving, and replying are all single-step `Ctrl+Z` document commands.
- **Clean export and cloud boundaries:** **File → Export frame** (PNG, SVG, or HTML) strips canvas comments from the exported snapshot while keeping them intact in your `.oma`. Separate from local pins, optional cloud review (**File → Sign in** → approve desktop code → **File → Push project + review export**) uploads a versioned `.oma` plus flat snapshot; browser reviewers mark that frozen snapshot, and desktop **Review annotations** reads those threads with **Resolve** / **Reopen** (`"Thread updated. Refresh to load the latest review."`). Later pushes do not auto-migrate cloud threads onto new pixels, canvas pins never automatically turn into cloud threads, resolving one never resolves the other, and publishing to the showcase is a separate owner action that sends a flat export and title with private pins excluded.

## Where

Local pins live inside your `.oma` file alongside your frames and round-trip whenever you save (`Ctrl+S`) or copy the project folder—even completely offline. Cloud review threads live separately on pushed version snapshots only when you explicitly sign in and push.

## When

Use local pins while the screen is still moving:

```
Write the note
Click the canvas to pin it
Resolve when the frame is done
```

Check the frame's open count in the inspector before exporting so no unresolved questions slip past you. Export the PNG, SVG, or HTML knowing the orange marks stay strictly in the `.oma`. When you are ready to freeze a version for an outside reviewer, push a review export and track their feedback in **Review annotations**.

## Why

Mixing live local work-in-progress pins with external review threads on frozen client exports is how resolved feedback resurrects on the wrong revision. Keeping local pins inside the `.oma` with single-step undo, stripping them cleanly on frame export, and isolating cloud review to explicit versioned snapshots keeps both workflows predictable.

Do you keep your own review checklist pinned directly on layout frames, or track visual polish notes in a separate task list?
