---
id: T115
title: Enable sync invite
slug: omadesign-0-5-8-enable-sync-invite
excerpt: Push project + review export uploads a versioned .oma and a flat PNG, then you save so the cloud link stays in the file. Owners invite a verified email as editor or reviewer. Other drafts on disk stay local.
tags: [omadesign, 0.5.8, cloud]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-enable-sync-invite/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-enable-sync-invite/og.png
---

## Who

I designed my client-sharing routine around sharing one document with one explicit email and role—never turning an entire local directory of unfinished work and scratch exports into a live shared folder.

## What

Replacing older shorthand like `File → Enable cloud sync` and `File → Invite collaborator…`, the current Omadesign commands keep every upload and access grant explicit and versioned:

- **Explicit push (`File → Push project + review export`):** Uploads a versioned `.oma` and a flat PNG snapshot of the current document (project fonts included, raster pixels embedded). **Upload project asset…** adds extra references or supporting files. Every later push adds new files—local edits never auto-upload or overwrite another designer's version, and comments remain anchored to the snapshot they were written on.
- **Save after the first push (`Ctrl+S`):** Saving your local `.oma` right after the first push is essential—that save records the cloud link inside the document so subsequent pushes attach to the same remote project.
- **Pull without clobbering (`Cloud projects → Pull & open`):** Opens the latest remote source as a separate document and downloads shared assets into a new folder under the app's cloud-downloads directory without overwriting any tab you already have open.
- **Verified email invites and roles:** Owners invite a verified email as **editor** or **reviewer** via Resend. Invites expire after **7 days** (capped at **20 invitations per account per hour**). Access is never granted just by storing an email string in a file—the invitee must sign in with that exact email and accept inside the workspace. Owners can change roles, remove access, or cancel pending invites (revoking access blocks the next download, though files already downloaded remain on their disk):

| Role | What they can do |
| --- | --- |
| Owner | Project files, uploads, review, team management, archive, publishing |
| Editor | Download source and assets, upload, comment, reply, resolve threads |
| Reviewer | Flat exports, pins, rectangular annotations, comments, replies. They can resolve their own threads. |

- **Service bounds and Archive:** Source and asset files cap at `100 MB` each, flat PNG/JPEG/WebP exports at `20 MB`, `200` files per project, `100` projects per account initially, and `100` members per project. **Archive** on the web workspace hides the project from collaborators and unpublishes public work (restorable by the owner; never deletes your local `.oma`).

## Where

Authoring stays in the native desktop app on your local `.oma`. The web workspace hosts shared versions, assets, and snapshot review—there is no live browser canvas editor and no simultaneous multi-cursor painting on one artboard. Every other `.oma` and private draft on your disk stays strictly local and off `/showcase`.

## When

Sign in first, open the single `.oma` you want to share, press `Ctrl+S` so disk matches canvas, run **File → Push project + review export**, and press `Ctrl+S` again as soon as the upload finishes so the cloud link sticks. Invite the collaborator's verified email as **editor** (needs source and uploads) or **reviewer** (flat exports and review annotations) so they accept within seven days. Keep iterating locally and push a new version only when a snapshot is ready for review.

## Why

Folder-wide cloud sync leaks stray drafts, and unverified share links blur who actually holds source files. Scoping transfers to one pushed document, recording the link cleanly on local save, enforcing 7-day verified email invites with explicit role bounds, and keeping other drafts untouched on disk makes collaboration safe without giving up local ownership.

When bringing an outside stakeholder into a project, do you default everyone to flat-export reviewer access until someone truly needs the source `.oma`?
