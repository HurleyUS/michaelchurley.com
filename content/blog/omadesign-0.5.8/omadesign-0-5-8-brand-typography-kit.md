---
id: T097
title: Brand typography kit
slug: omadesign-0-5-8-brand-typography-kit
excerpt: Add fonts… copies TTF and OTF files into the project. Name the kit, save roles such as Heading and Body, and Apply them to text. The faces work inside Omadesign with no system install.
tags: [omadesign, 0.5.8, typography]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-brand-typography-kit/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-brand-typography-kit/og.png
---

## Who

I built this typography-kit workflow for designers who move `.oma` files between Linux machines and are tired of opening a finished layout only to hit a missing-font warning, a broken line wrap, or a forced system-wide font installation.

## What

Under **Brand → Typography**, you bundle project-specific TTF and OTF files right inside your project folder and map them to named roles without touching OS fontconfig or signing into an account:

- **Copy-in font storage:** **Add fonts…** copies TTF or OTF files into `.omabrand/fonts/` with stable filenames while leaving your original files untouched. Omadesign shapes text directly from that project copy; other apps on the system keep their existing font lists.
- **Readable `.omatype` manifest:** Role names live in `.omatype` JSON with paths relative to `.omabrand/` (never absolute paths):

```json
{
  "version": 1,
  "name": "Fieldwork typography",
  "roles": [
    { "name": "Heading", "font": "fonts/Display.ttf" },
    { "name": "Body", "font": "fonts/Reading.otf" }
  ]
}
```

- **Unified kit save and filtering:** Type the kit name and click **Save name**, or select a font row, enter a role like `Heading`, `Body`, or `Caption`, and click **Save role**. Either save button persists both pending edits together so neither draft gets dropped. Larger kits can be filtered by role, family, or filename.
- **Apply and Character panel integration:** Clicking **Apply** beside a role styles selected text—or sets the face for the next text you create if nothing is selected. The **Character** panel font picker also lists **Project fonts**. Applying a face to artwork supports `Ctrl+Z` Undo, while kit names and files maintain their own explicit save state separate from artboard history.
- **Background refresh and conflict safety:** Font files dropped externally into `.omabrand/fonts/` show up automatically in the background (existing text keeps its face until you click **Apply** again). If `.omatype` changes on disk while you have an unsaved name draft, the panel keeps your draft and warns you—use **Typography → ··· → Reload typography** to discard your draft and load the saved file.

## Where

`.omatype` and `.omabrand/fonts/` live right beside your project's `.oma` files. A saved document uses the nearest enclosing folder containing `.omacolors`, `.omatype`, or `.omabrand/` (otherwise it starts beside the document). Unsaved documents prompt you to choose a project, and the folder button lets you switch project libraries—unlike Personal palettes, project fonts follow the project folder rather than a global font chest.

## When

Set up the kit as soon as you open a project folder:

1. Open the right sidebar, click **Brand**, then **Typography**.
2. Click **Add fonts…** and pick your TTF or OTF files (copied into `.omabrand/fonts/`).
3. Enter the kit name and click **Save name**.
4. Select your display face, type `Heading`, and click **Save role**; repeat for `Body` and `Caption`.
5. Press `T`, select or draw text, and click **Apply** on the matching role (or pick it from **Project fonts** in **Character**).

Keep the `.omabrand/fonts/` folder with the `.oma` when handing off—another machine cannot invent glyphs from a family name alone—and share font files only under their foundry license terms.

## Why

Relying on system-installed fonts or account-synced font services breaks portability the moment a project folder moves to another workstation. Keeping TTF/OTF bytes inside `.omabrand/fonts/`, mapping human role names in `.omatype`, and separating library saves from artboard undo gives you clean, reproducible typography across machines without cluttering OS font directories.

Do you bundle licensed project fonts directly inside each client folder today, or still manage them globally through your OS font manager?
