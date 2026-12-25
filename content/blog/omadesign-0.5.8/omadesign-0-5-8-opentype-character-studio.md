---
id: T033
title: OpenType character studio
slug: omadesign-0-5-8-opentype-character-studio
excerpt: Character studio sets kerning, ligatures, tabular figures, and small caps on the text you already have. Project fonts from Brand → Typography show up in the font picker without a system install.
tags: [omadesign, 0.5.8, type]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-opentype-character-studio/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-opentype-character-studio/og.png
---

## Who

Nothing kills a brand handoff faster than opening a `.ai` or Affinity file on a second laptop and watching the client's headline collapse into a fallback system font. If you set serious headlines, price tables, or eyebrows—and want OpenType controls right beside project-local brand fonts that travel with the folder—this is built for how I actually manage client type kits.

## What

Omadesign pairs the **Character studio** inspector with a project-scoped **Brand → Typography** kit so both live type controls and font storage stay inside one binary and one shareable folder:

```text
Brand → Typography → Add fonts…    TTF or OTF into the project
Save role                          Heading, Body, Caption
Apply                              Selected text, or the next text
Character studio                   Font, size, tracking, leading
OpenType                           Kerning, ligatures, tabular figures, small caps
```

- **OpenType row in Character studio:** Beside font, size, tracking, and leading, you get four OpenType switches honored whenever the face includes those glyphs—**kerning** for tight pair fixes, **ligatures** (`fi`/`fl` and custom pairs), **tabular figures** so numeric columns align, and **small caps** for crisp eyebrows and labels.
- **Project fonts without system installs:** Adding TTF or OTF files via `Brand → Typography → Add fonts…` copies them into `.omabrand/fonts/` while leaving your originals alone. They appear under **Project fonts** right next to system faces inside Character studio's font picker, never polluting your OS font directory or requiring elevated privileges.
- **Roles and portable paths:** `.omatype` stores named roles (`Heading`, `Body`, `Caption`, etc.) using relative paths to `.omabrand/`—zero hardcoded absolute paths. Copying the project folder (including dot-prefixed `.omatype`, `.omabrand/fonts/`, and `.omacolors`) to another Linux machine keeps text live and editable. Saving artwork into another folder automatically copies the project fonts that text uses into the target folder's `.omabrand/fonts/`.
- **Clean boundaries:** Applying a role (`Apply`) affects selected text (or sets the face for your next `T` text object) and is undoable via `Ctrl+Z`, independent from kit save controls (`Save name` and `Save role`, both of which save pending name and role edits together). Removing a role drops the label but keeps the underlying font bytes so existing headlines never go blank; click `Apply` again only if an updated font file on disk should replace existing text. SVG export converts project-font text to vector outlines so recipients see the right shapes without needing the font kit, while `.oma` keeps the words editable. Remember: Omadesign copies files you add, so respecting font licenses remains your responsibility.

## Where

Build and maintain the cupboard in **Brand → Typography** (filter long lists by role, family, or filename). External changes to the kit refresh in the background; if a file changes on disk while you have unsaved name edits, Omadesign preserves your draft and flags the conflict—use `Typography → ··· → Reload typography` to discard your draft and pull the saved kit. Merge another kit via `Load kit…` (keeping its `.omabrand/` beside the `.omatype` source) or copy a saved kit elsewhere with `Save copy…` (save pending name edits first). Set live typography directly in the **Character studio** inspector on the canvas.

## When

At project kickoff, drop the client's licensed TTF/OTF files into `Brand → Typography`, name the kit, and map roles like `Heading` and `Body`. While laying out a poster, press `T`, pick the role or select it under Project fonts in Character studio, dial in tracking/leading, and flip on ligatures, tabular figures, small caps, or pair kerning as needed. When sending a finished graphic out to someone without the kit, export SVG (outlined); when archiving or collaborating, move the `.oma` alongside `.omatype` and `.omabrand/fonts/`.

## Why

System font folders are the wrong place to hoard client licenses, and outlining text just to survive a machine transfer destroys editability. Storing relative-path font kits beside the `.oma` and surfacing OpenType switches straight inside Character studio keeps headlines sharp and portable across Linux workstations without a cloud font sync daemon.

How do you keep client fonts portable across machines today—project-local folders, a font manager, or outlining everything before handoff?
