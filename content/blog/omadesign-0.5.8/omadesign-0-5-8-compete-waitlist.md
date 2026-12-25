---
id: T118
title: Compete waitlist
slug: omadesign-0-5-8-compete-waitlist
excerpt: /compete lists competitions, public entries, and withdrawal. A competition stays unpublished until it has a real brief and dates. Enter with a public showcase work. /account is identity. /api/cloud is the desktop transport.
tags: [omadesign, 0.5.8, cloud]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-compete-waitlist/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-compete-waitlist/og.png
---

## Who

I am writing this clarification for Omadesign users who remember the older cloud-waitlist copy around `omadesign.app/compete` and want the exact, current rules on how competitions, showcase entries, accounts, and desktop sync actually work today.

## What

The 0.5.4 site update replaced the outdated cloud-waitlist pitch with live competition and collaboration workflows. Where an older short claim conflicts with the current cloud guide, the current guide governs:

- **Competitions at `https://omadesign.app/compete`:** Lists published competitions, public entries, and self-service withdrawal controls for entries you own. Competitions stay unpublished until an operator configures a title, description, opening and closing timestamps, and active flag internally (there is no public admin endpoint and no substitute side form when no contest is open).
- **Entry rules:** You can only enter an open competition using an **owned public showcase work**—meaning you already ran **Publish selected export** (on desktop or web) so the flat image lives at `/showcase/:id` (never the `.oma` source). Duplicate submissions of the same work are rejected (do not republish under a second ID to bypass the check), and the server strictly enforces closing dates regardless of your local clock.
- **Withdraw vs. Unpublish vs. Archive:** Withdrawing on `/compete` removes your competition entry while leaving the public showcase image up. **Unpublish** removes the public image from `/showcase`, competition displays, and the image endpoint. **Archive** hides the project from collaborators too. None of those actions modify your local `.oma`, camera files, or brand folder on disk.
- **Identity (`/account`) and transport (`/api/cloud`):** `/account` manages your sign-in name, email (match the email used in desktop sign-in), and desktop credential revocation. `/api/cloud` is the desktop transport for sync, publish, and cloud calls. The document model is **versioned additive pushes**—every push adds files, local edits never overwrite another designer's version, and comments stay on the snapshot written on. The older "last write wins" phrase is obsolete, and there is no CRDT or live shared canvas.
- **Retained historical waitlist records:** Legacy waitlist signups remain stored in Convex as `waitlistSignups` (indexed by list and normalized email, keeping cloud and competition audiences separate). There is no public lookup or signup-list endpoint, and that older signup never sent confirmation email—current project invitations are sent explicitly via Resend to verified emails and expire in 7 days. Operator review, export, or removal of retained waitlist addresses is strictly internal.

## Where

Competitions and withdrawal live at `https://omadesign.app/compete`, public images live at `/showcase/:id`, identity and token revocation live at `/account`, and desktop transport runs through `/api/cloud`. Files existing only in `~/.local/share/omadesign/cloud-store.json` (when `OMADESIGN_CLOUD_URL` is unset) are purely local desktop state and never constitute a competition entry.

## When

Day-one use of Omadesign never requires entering a competition—the binary, `.oma` files, local saves, and private pushes all work with `/compete` untouched. When you do want to enter, confirm your email on `/account`, check `/compete` for an active brief and dates, publish your flat export to `/showcase/:id` first, submit that owned public work before the server closing date, and use the `/compete` withdrawal control if you need to pull it back.

## Why

Keeping an old waitlist signup separate from live submissions—and requiring an explicit public showcase export before entering—prevents rough drafts from slipping into contests by accident and ensures every deadline, duplicate check, and withdrawal is enforced cleanly on the server.

When a design tool runs community briefs or showcases, what rules matter most to you—keeping source files private, strict server deadlines, or one-click withdrawal?
