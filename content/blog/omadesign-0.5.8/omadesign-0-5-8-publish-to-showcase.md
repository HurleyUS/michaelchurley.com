---
id: T116
title: Publish to showcase
slug: omadesign-0-5-8-publish-to-showcase
excerpt: Publish selected export is a separate owner step. /showcase lists public flat images. /showcase/:id shows one. Source files, assets, and private review threads stay out. Unpublished and private ids stay off the gallery.
tags: [omadesign, 0.5.8, showcase]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-publish-to-showcase/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-publish-to-showcase/og.png
---

## Who

I built this separation for designers who have been burned by cloud tools that blur client review links and public galleries. One inherited checkbox or default share toggle should never leak a draft containing a client's legal name, hidden layers, or a frank review thread onto a public page.

When you finish a piece and decide it is ready for public eyes, publishing should be a deliberate second act owned strictly by you.

## What

Omadesign separates three distinct stages: your local `.oma`, pushing a private snapshot for project members, and publishing a flat image to the public showcase.

- **Explicit owner action:** **Publish selected export** (also referenced in the short claim as `File → Publish to showcase…`) is a separate opt-in available in the desktop app or web workspace. Only the owner can trigger it.
- **Flat image only:** You pick an existing rendered flat export — PNG, JPEG, or WebP up to **20 MB** — attach a title and description, and publish that image alone. Source uploads use a separate **100 MB** pipe and never sneak into the public gallery.
- **Private work stays private:** Source `.oma` files, `.omabrand/` fonts and assets, hidden layers, and private review threads never appear on the public page. Project members keep whatever role access they already had, and viewers on `/showcase/:id` get no button to download your `.oma`, fonts, or comments.
- **Early showcase baseline:** The gallery's initial public works were the 0.5.0 Layout starters so the shelf did not launch empty; any publish you run uploads one finished flat export with your title and description, never your `.oma` or starter source.
- **Competitions stay separate:** Entering `/compete` requires an owned public showcase work, so publishing makes an entry possible without entering any competition automatically (and a competition still requires a real brief and open dates).
- **Unpublish vs. Archive:** **Unpublish** removes the entry from `/showcase`, competition displays, and the image endpoint while leaving the private project intact for members. **Archive** from the web workspace hides the project from collaborators and unpublishes its public work in one owner action, and can be restored later.

## Where

- Public gallery index: `/showcase`
- Single published work: `/showcase/:id` (displays the complete flat image without an unrequested crop or layer stack)
- Competitions: `/compete`
- Optional cloud intro film: `/#cloud` (introduces the workspace without auto-opening on every visit or publishing anything)

Private and unpublished project IDs stay dark — guessing an ID never reveals an unpublished file.

## When

Follow this sequence whenever a finished piece is ready for public display:

1. Finish the artwork in your `.oma` and export the flat PNG (for crisp edges) or JPEG/WebP you actually want public.
2. Push the project first if that export needs to live as a project snapshot for reviewers.
3. Select that finished flat export, write the exact title and description you want listed, and click **Publish selected export**.
4. Verify `/showcase` and `/showcase/:id` show only the flat image and text — no `.oma`, no unused project assets, and no private client comments.
5. Check `/showcase` in a private browser window whenever you push a private draft without publishing to confirm it stays absent.
6. Use **Unpublish** to pull the public page while keeping collaborator access, or **Archive** when both public display and member access need to stop.

## Why

A flat export pipe and a separate owner opt-in keep accidents out of public view. Pushing for client review should never quietly flip a piece into a public gallery.

One honest boundary applies everywhere on the web: unpublishing kills `/showcase`, competition displays, and the image endpoint, but it cannot recall copies a viewer already saved to their own disk. Decide before you hit publish, not after.

What is your personal checklist before you promote a client piece from private review to a public portfolio page?
