---
id: T143
title: Cloud optional showcase explicit
slug: omadesign-0-5-8-cloud-optional-showcase-explicit
excerpt: File → Sign in is optional. Push uploads a version when you ask. Publish to the showcase is a second step by the owner. Unpublished work stays off the public gallery. The .oma remains local.
tags: [omadesign, 0.5.8, cloud]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-cloud-optional-showcase-explicit/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-cloud-optional-showcase-explicit/og.png
---

## Who

I rely on this strict separation between local files, private review, and public showcase publishing because client links and public galleries should never share the same switch—and opening yesterday's poster on my own Linux machine should never require a sign-in.

## What

Omadesign 0.5.8 keeps four acts completely distinct: local saving, cloud sign-in, versioned project push, and owner-only showcase publishing.

- **Local default:** Your `.oma` stays on disk, brand kits stay as dotfiles in the project folder, Welcome browses your home directory without an account (**Sign up for cloud** never gates recents, and **Team** only appears while signed in with a shared project), local edits never auto-upload, and anonymous usage statistics sit on a separate toggle that starts off.
- **Opt-in device-code sign-in:** **File → Sign in…** opens `https://omadesign.app/cloud` in the browser to approve the device code shown by the desktop (a name or email alone grants no access). Desktop credentials expire after **30 days**, can be revoked from `/account` or disconnected inside the app without touching local files, and store the local identity file owner-only on disk.
- **Explicit push, pull, and role invites:** **File → Push project + review export** uploads a versioned `.oma` and flat PNG (with project fonts included and raster pixels embedded); save the local `.oma` after the first push so the cloud link persists. **Upload project asset…** adds extra files, and **Cloud projects… → Pull & open** opens the latest source as a separate document while downloading shared assets into a new folder under cloud-downloads. Owners invite verified emails as **editor** or **reviewer** (mail invites expire after **7 days**; owners can change roles, remove access, or cancel invites):
  - **Owner:** Files, uploads, review, team, archive, and publishing.
  - **Editor:** Download source and assets, upload, comment, reply, and resolve threads.
  - **Reviewer:** Flat exports, pins, rectangular annotations, comments, replies, and resolving their own threads (pins scale with the image, including on phones; desktop **Review annotations…** loads the same versioned exports and threads).
- **Service limits and archive:** `100 MB` per source/asset file, `20 MB` per flat PNG/JPEG/WebP export, `200` files per project, `100` projects per account, and `100` members per project. **Archive** hides a project from collaborators and unpublishes public work (owner can restore).
- **Explicit showcase and competitions:** **Publish selected export** (in desktop or web) publishes one chosen flat export with a title and description to `/showcase` and `/showcase/:id`—leaving source files, assets, and private review threads private. Unpublishing removes it from `/showcase`, competition displays, and the image endpoint (it cannot recall copies viewers already saved). `/compete` entries require an owned public showcase work against an open brief (duplicate entries are rejected, closing dates are enforced, and competitions stay unpublished until real briefs and dates exist).

## Where

Authoring happens in the native app on local `.oma` files. Collaboration (shipped since 0.5.4) lives at `https://omadesign.app/cloud` for sharing files, assets, and immutable flat snapshots—live multi-user canvas editing, presence, and browser authoring are intentionally outside scope.

## When

Work locally with `Ctrl+S` as long as a job is solo. When a reviewer needs to mark up a PNG, sign in via **File → Sign in…**, approve the device code, run **Push project + review export**, invite their email, and track their notes in **Review annotations…** (pushing a new version later leaves old comments on the old snapshot). Only click **Publish selected export** when a finished flat image belongs on `/showcase`, and disconnect your laptop credential whenever a machine should stop holding access.

## Why

Tools that blur "save", "share with client", and "post to gallery" create constant anxiety over leaking drafts or losing offline ownership. Keeping every stage an explicit operator action guarantees that private `.oma` files and review threads stay off `/showcase` and that your disk remains usable with zero cloud dependency.

Where do you draw the line in your own studio between private client review links and work you are willing to publish publicly?
