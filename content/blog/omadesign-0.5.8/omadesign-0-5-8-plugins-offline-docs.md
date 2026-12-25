---
id: T136
title: Plugins offline docs
slug: omadesign-0-5-8-plugins-offline-docs
excerpt: The 0.5.8 package carries Lua, the manual, the plugin guide, the creation skill, Studio starter, and the licenses. Author from the files on disk. The in-app Docs item still opens the website.
tags: [omadesign, 0.5.8, docs]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-plugins-offline-docs/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-plugins-offline-docs/og.png
---

## Who

Writing a plugin should not require live Wi-Fi or praying that a web forum post matches the exact version installed on your laptop. I ship Omadesign's documentation, starter source, agent skill, and third-party licenses right beside the binary so developers on planes, trains, or air-gapped Linux workstations can build against the exact API 1 compiled into 0.5.8.

## What

Both the ARM64 and x86_64 0.5.8 tarballs embed **Lua 5.4.9** (built from `lua-src` through `mlua`, MIT) inside the executable and bundle the full offline reference set, `install.sh`, desktop entry, icon, MIME XML, README, app license, `plugins/studio-starter`, 52 offline vector templates, and full license texts (`LICENSE-Phosphor` for Phosphor Light chrome icons, LibRaw's license and pinned source notice, Lua notices, and native toolchain notices)—never just URLs in a README.

A standard home-directory install (or `XDG_DATA_HOME`, never writing `/usr`) populates:

```text
~/.local/share/omadesign/docs/
~/.local/share/omadesign/skills/omadesign-create/SKILL.md
~/.local/share/omadesign/plugin-examples/studio-starter/
~/.local/share/omadesign/licenses/lua/
~/.local/share/omadesign/licenses/libraw/
~/.local/share/omadesign/licenses/native-notices/
```

Inside `docs/` you get `MANUAL.md`, `layout.md`, `format-support.md`, `cloud.md`, `plugins.md`, `CONTRIBUTING.md` (the PR checklist: `main.lua`, README, license, sample `.oma`, and undo/cancel verification), and `llms.txt`. Updates keep any live edits you made inside `plugins/org.omadesign.studio-starter` untouched while refreshing `plugin-examples/studio-starter/`.

Because docs are also compiled directly into the executable, you can print exact version-matched Markdown straight from the binary even if you scribbled personal notes into `~/.local/share/omadesign/docs/`:

```sh
omadesign --agent-docs plugins
omadesign --agent-docs manual
omadesign --agent-docs layout
omadesign --agent-docs formats
omadesign --agent-docs index
omadesign --agent-skill
```

Passing an unknown topic lists the five valid names (`index`, `manual`, `layout`, `formats`, `plugins`). On the welcome screen, **Learn with AI** can fetch `https://omadesign.app/llms.txt` online while instructing the agent to use `--agent-docs` for the version-matched offline copy, and **Create with agent** points at the skill file on disk falling back to `--agent-skill` (launching Omarchy's default agent if configured; Omadesign never picks an agent for you).

One clear boundary: the title-bar **omadesign → Docs** menu item opens `https://omadesign.app/docs/` and the plugin manager's **Authoring guide** opens `https://omadesign.app/docs/plugins`—both are web links, not the local share folder. And there is still no remote marketplace fetching docs or bundles.

## Where

Inspect your local reference files or pipe compiled-in docs straight from the binary in any terminal:

```sh
ls ~/.local/share/omadesign/docs
sed -n '1,40p' ~/.local/share/omadesign/docs/plugins.md
omadesign --agent-docs plugins | head
ls ~/.local/share/omadesign/plugin-examples/studio-starter
```

## When

Read `~/.local/share/omadesign/docs/plugins.md` alongside `plugin-examples/studio-starter` whenever you author a new Lua plugin—confirming `api = 1`, `oma` host calls, the 15-second cap, `.omaplug` packaging, and CLI batch usage without opening a browser. Run `omadesign --agent-docs plugins` anytime you want guaranteed build-exact reference output or need to feed docs to a local coding agent.

## Why

Shipping an embedded Lua runtime without shipping matching offline docs and licenses leaves half the local-first promise unfinished. Packing Markdown docs into both `~/.local/share/omadesign/docs/` and `--agent-docs` guarantees the reference you read is always the exact API your binary executes.

When writing scripts or plugins for desktop apps, do you read local Markdown and CLI `--docs` output directly in your editor, or jump straight to a browser?
