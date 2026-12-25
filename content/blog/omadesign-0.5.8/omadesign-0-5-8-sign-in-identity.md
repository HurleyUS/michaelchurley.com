---
id: T114
title: Sign in identity
slug: omadesign-0-5-8-sign-in-identity
excerpt: File → Sign in… opens a browser device code. Approve only the code the desktop is showing. The site account holds the name and email. A name in a file does not, by itself, grant cloud access.
tags: [omadesign, 0.5.8, cloud]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-sign-in-identity/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-sign-in-identity/og.png
---

## Who

I built opt-in device-code sign-in for local-first designers who want a clear answer to three security questions before ever logging into a desktop tool: where does the session live, how long does it last, and what actually grants access to a shared project. If you never want cloud collaboration, Omadesign runs completely signed out — `Ctrl+S`, Brand panels, and Photo `.omaphoto` sidecars never ask for an account.

## What

**File → Sign in…** uses a browser-approved device-code flow backed by Clerk (production issuer `https://clerk.omadesign.app`, distinct from development keys; later desktop calls use `/api/cloud`):

- **Device-code verification:** The desktop displays a device code and opens your browser. You sign in with a verified email through Clerk and approve **only the exact code your desktop is displaying** (never a code from an unsolicited email or another machine).
- **Local session record vs. server authority:** Approving writes `~/.config/omadesign/cloud-identity.json` (or under `XDG_CONFIG_HOME`) with owner-only permissions, while the site account at `/account` stores your name and email. **A name or email in `cloud-identity.json` never grants cloud access by itself** — editing it by hand does not impersonate anyone or bypass server checks.
- **Email matching for invites:** Project owners invite a verified email address as an editor or reviewer via Resend; invitations expire after **7 days** and must be accepted in the workspace while signed in under that exact invited email address (signing in with another inbox you own will not match).
- **30-day expiry & instant revocation:** Desktop credentials expire automatically after **30 days**. You can disconnect locally inside the app or revoke a desktop credential immediately from `/account` if a laptop leaves your hands. Revocation blocks future requests (and private downloads recheck membership on every request), though files already downloaded stay on whatever disk holds them.
- **Session is permission, not an upload:** Signing in never uploads your open `.oma` and never publishes anything. Uploading requires **Push project + review export**, and publishing requires **Publish selected export**.
- **Clean signed-out Welcome screen:** **Team** appears on the Welcome screen only while you are signed in and shared team projects actually exist; **Your Work** continues listing local `.oma` files regardless.

## Where

- Desktop menu: **File → Sign in…**
- Local session file: `~/.config/omadesign/cloud-identity.json` (respects `XDG_CONFIG_HOME`, owner-only permissions)
- Web account & revocation controls: `/account`
- Desktop cloud transport: `/api/cloud` via production Clerk issuer `https://clerk.omadesign.app`

## When

1. Confirm local saving works signed out if you want to verify cloud is strictly opt-in, then choose **File → Sign in…** when you actually need shared projects.
2. Sign into the browser with the verified email you will use for invitations, compare the device code character for character against the desktop window, and approve only that pair.
3. When accepting a collaborator invite, verify your signed-in address matches the invited address before the 7-day window expires.
4. Before handing off or retiring a machine, disconnect in Omadesign and revoke that desktop credential from `/account` rather than waiting out the 30-day expiry.

## Why

Identity proof belongs in the browser with explicit device-code confirmation, not in a plaintext email typed into a local config file. Separating local-first work from opt-in cloud identity, capping desktop credentials at 30 days, and rechecking membership on every private download keeps the security boundary honest and easy to audit.

How strictly do you separate personal email addresses from studio collaborator accounts when accepting project invites?
