---
id: T117
title: Collaborator project view
slug: omadesign-0-5-8-collaborator-project-view
excerpt: /project/:id opens the signed-in workspace for that project. Pin, reply, and resolve on a flat export. Layout pins on the canvas stay with the frame. Without OMADESIGN_CLOUD_URL the desktop keeps ~/.local/share/omadesign/cloud-store.json.
tags: [omadesign, 0.5.8, cloud]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-collaborator-project-view/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-collaborator-project-view/og.png
---

## Who

I built my review habits around keeping two worlds cleanly labeled: my own work-in-progress notes pinned inside a live Layout frame, and the version-locked pins a client or teammate drops on a pushed flat export in `/project/:id`.

## What

Opening `/project/:id` redirects to the signed-in web workspace for that project, where collaborators review immutable flat exports while the desktop app stays the authoring tool (browser authoring, live multi-user editing, and presence are outside scope):

- **Snapshot review actions:** Pick an export version, click a point to pin a comment or drag a rectangular annotation around a region, post the thread, reply, and resolve or reopen. Pin and rectangle coordinates scale proportionally with the image so a mark dropped on a desktop monitor lands at the exact same relative spot on a phone.
- **Role permissions:**

| Role | Review |
| --- | --- |
| Owner | Uploads, review, team, archive, publishing |
| Editor | Source and assets, uploads, comments, replies, resolve |
| Reviewer | Flat exports, pins, rectangular annotations, comments, replies. Resolve their own threads. |

- **Strict membership checks:** Reviewers work on flat exports rather than receiving the `.oma` authoring file through that role. Private downloads recheck membership on every request—removing a member or revoking a desktop blocks the next request, though files already downloaded to their disk remain on their disk.
- **Desktop sync of threads vs. Layout canvas pins:** In Omadesign desktop, **Review annotations…** loads the exact same versioned exports and cloud threads for replying, resolving, or reopening. Separately, **Layout** canvas comments live inside the `.oma` (Format 5 stores layout plus opt-in cloud metadata) and match the open pin counts shown in the Layout inspector. Resolving a local Layout pin updates only your document, not a cloud thread on `/project/:id`.
- **Local fallback store vs. production backend:** When `OMADESIGN_CLOUD_URL` is unset, the desktop app stores local cloud state at `~/.local/share/omadesign/cloud-store.json` (useful for local development/testing, not read by `omadesign.app`, and not a sync of every `.oma` on disk). Production `omadesign.app` uses Clerk for identity and Convex for data and threads, with no browser-local substitute.

## Where

Web review happens at `/project/:id` inside the authenticated `omadesign.app` workspace; desktop review of those same threads happens in **Review annotations…**; and private frame notes live in the **Layout** persona and inspector inside your `.oma`.

## When

Push a version containing the flat export you want reviewed, then have invited collaborators sign in with their invited email and open `/project/:id` to drop pins or rectangular annotations on that specific version. Read and resolve those threads in **Review annotations…**, fix the layout in your local `.oma`, and push a fresh export version. Tell the reviewer which version to check next—old threads stay anchored to the old snapshot rather than drifting onto shifted pixels.

## Why

Automatically dragging old review pins onto a newer layout export creates misleading feedback the instant typography or spacing moves, and conflating internal canvas notes with external review threads leads to resolving the wrong list. Keeping local frame pins in the `.oma`, locking cloud threads to immutable export versions, and rechecking membership per request keeps collaboration clear for both builders and reviewers.

When you ship a revised design round to a client, do you prefer locking old review pins to the prior snapshot or carrying unresolved items forward manually?
