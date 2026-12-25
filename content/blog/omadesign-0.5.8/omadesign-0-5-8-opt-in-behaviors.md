---
id: T125
title: Opt-in behaviors
slug: omadesign-0-5-8-opt-in-behaviors
excerpt: Document and selection behaviors ship off. One checkbox opts in, remembers the choice, and a behavior’s own output does not fire itself again.
tags: [omadesign, 0.5.8, plugins]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-opt-in-behaviors/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-opt-in-behaviors/og.png
---

## Who

If you have ever forgotten an Illustrator startup script or Photoshop event action until it started spamming your status line—or worse, duplicating layers every time you clicked—you know why automatic event hooks need a hard off switch. I designed Omadesign's plugin behaviors for builders who want reactive helpers when they ask for them and complete silence on a deadline.

## What

In plugin API 1, a behavior is a Lua action with `event` set to one of exactly two supported strings: `selection_changed` or `document_opened`. Any other event value fails inspection with **`Supported events: selection_changed, document_opened`**. Normal manual actions leave `event` unset (triggered via **Run**), and interactive tools leave it unset with `tool = true`. There are no timers, no pointer-move streams, and no "every edit" hooks.

Studio starter ships two quiet example behaviors out of the box:

- **Behaviors · Selection count** (`selection_changed`): sends `oma.message` with the vector count in `ctx.selection` (for example, `3 vector objects selected`).
- **Behaviors · Document dimensions** (`document_opened`): sends the document name and pixel dimensions (such as `Poster · 1920 × 1080`).

Both ship silent because enabling a plugin is **not** the opt-in. A single dedicated master switch controls event dispatch, with strict execution guardrails:

- **Off by default and persistent:** The checkbox **Run enabled plugins’ document and selection behaviors** starts unchecked. Flipping it writes `true` or `false` to `~/.local/share/omadesign/plugins/behaviors.json` (a missing file counts as off).
- **Safe queueing and gating:** Events never fire on the welcome screen, during an active drag or pen gesture (which also clears queued events), or for disabled plugins. The queue holds up to **128** pending events and runs them sequentially on a background worker with the standard 15-second cap; overlapping runs are refused with **`A plugin is already running`**.
- **Anti-recursion and atomic undo:** Canceling a run, switching tabs, moving the selection, or changing the document fingerprint discards the pending worker result. When a behavior commits geometry edits, they land as one Undo batch (`Ctrl+Z`), and the studio immediately updates its remembered baseline selection and document ID before the next check—so a behavior never triggers itself into an infinite loop. Calling `oma.message` alone updates the status line without dirtying the `.oma` or growing Undo history.

## Where

Open **Plugins → Manage plugins** (**Lua plugins**) to verify Studio starter is checked, inspect its behavior rows, and toggle **Run enabled plugins’ document and selection behaviors**. Your choice lives in `~/.local/share/omadesign/plugins/behaviors.json` right beside your installed Lua plugins. Status-line output from `oma.message` appears directly in the studio window without touching your document file.

## When

Leave the behavior checkbox off when you want zero background reactions—clicking objects or opening tabs stays completely quiet. Turn it on when you actively want live selection counts, tab-switch dimension readouts (`Ctrl+O` or tab switches), or custom geometry behaviors reacting to deliberate selection changes. Turn it back off before a tight sprint and restart confident it stayed off.

## Why

Automatic scripts that enable themselves on install—or fire recursively on their own mutations—turn plugin ecosystems into a liability. Separating plugin enablement from a persistent global behavior gate, capping the API to two clean lifecycle events, and resetting the baseline right after every commit keeps automation predictable and reversible in a single `Ctrl+Z`.

Do you actually use selection-change or document-open plugin hooks in your daily workflow, or do you keep every script strictly manual?
