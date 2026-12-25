---
id: T113
title: Cloud opt-in
slug: omadesign-0-5-8-cloud-opt-in
excerpt: Cloud stays off until you opt in. The .oma remains on disk. File → Sign in is the browser approval. Push project + review export is the upload. Unpublished work stays out of the gallery.
tags: [omadesign, 0.5.8, cloud]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-cloud-opt-in/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-cloud-opt-in/og.png
---

## Who

I built my local-first workflow around this boundary because a design app should never hold your brushes hostage behind an account login or quietly drain `~/Projects` into a sync bucket the moment you hit `Ctrl+S`.

## What

Omadesign 0.5.8 runs completely offline by default—one binary, one `.oma` on disk, with Welcome browsing local files and `.omabrand` project folders without an account (**Sign up for cloud** on Welcome opens registration at `https://omadesign.app/cloud` but never gates local editing).

When you deliberately opt into the collaboration layer (originally introduced in 0.5.4 and still strictly opt-in in 0.5.8), here are the real commands replacing the older "Enable cloud sync" wording:

- **File → Sign in:** Opens secure browser approval.
- **Push project + review export:** Explicitly uploads a versioned `.oma` and a flat PNG snapshot of the current document, including project font assets (raster pixels stay embedded in the `.oma`). **Upload project asset…** adds extra project files. Every push adds new files—it never overwrites another designer's version, and comments stay attached to the snapshot they were written on. Save your local `.oma` after the first push so the cloud link stays recorded in the file.
- **Cloud projects → Pull & open:** Opens the latest source in a separate document and downloads shared assets into a new folder under the app's cloud-downloads directory so your active local tab is never clobbered.
- **Review annotations…:** Loads versioned exports and comment threads so you can reply and resolve while continuing to draw locally.
- **Service limits:** `100 MB` per source or asset file, `20 MB` per flat PNG, JPEG, or WebP export, `200` files per project, `100` projects starting per account, and `100` members per project.
- **Publish and Archive boundaries:** Pushing does not publish to `/showcase`—publishing a finished flat export (excluding source files and private threads) and entering a competition are separate owner actions. **Archive** on the web workspace hides a project from collaborators and unpublishes its public work (the owner can restore it).

## Where

Your editable file remains on your local disk (`Ctrl+S` writes it, `Ctrl+Shift+S` names it), and if the desktop has no cloud URL configured it keeps operating against a local store. Production identity and shared project data live on `https://omadesign.app/cloud`, with `/showcase` listing only explicitly published public pieces. The browser is strictly for sharing and snapshot review—live multi-user canvas editing, presence, and browser authoring are outside scope.

## When

Draw and save locally with `Ctrl+S` all day without ever signing in; other open documents and folders on your disk stay untouched. When a specific project needs outside feedback, sign in via **File → Sign in**, run **Push project + review export**, save the local `.oma` once to keep the link, and keep making local edits until you intentionally push the next version. Only run the separate publish action when one finished flat export belongs in `/showcase`.

## Why

Default-on sync folders blur the line between a rough local draft, a private client review, and a public portfolio gallery. Keeping every transfer explicit, additive, and versioned—and keeping unpublished work completely off `/showcase`—means the file on your drive is always the source of truth whether or not you ever create an account.

Do you prefer explicit versioned pushes when sharing client drafts, or have you been burned by background cloud sync uploading unfinished work?
