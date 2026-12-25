---
id: T002
title: Portable ARM64 and x86_64
slug: omadesign-0-5-8-portable-arm64-and-x86-64
excerpt: "Omadesign 0.5.8 ships native ARM64 and x86_64 tarballs built for glibc 2.35. Same studio on Asahi, Ubuntu 22.04+, and current Arch."
tags: [omadesign, 0.5.8, binaries]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-portable-arm64-and-x86-64/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-portable-arm64-and-x86-64/og.png
---

## Who

I bounce between an ARM64 Asahi Omarchy laptop and x86_64 Linux workstations running Ubuntu 22.04+, Arch, and immutable desktop images. If you refuse to boot a bloated Electron browser just to draw a rectangle—and want the exact same native binary and `.oma` document format on both architectures without fighting system libraries—Omadesign 0.5.8 ships straight for your desks.

## What

Omadesign 0.5.8 delivers two native Rust (`eframe`/`egui`) portable tarballs—**ARM64** and **x86_64**—both built against a hard **glibc 2.35** ceiling (no Electron wrapper, no second updater, and zero writes to `/usr`):

- **Broad Linux reach with one clear floor:** Runs on Asahi Omarchy (ARM64), Ubuntu 22.04 and newer, current Arch, and immutable distros. Machines running glibc older than 2.35 (such as pre-22.04 Ubuntu releases) are explicitly outside the floor—no private glibc shim is bundled.
- **Self-contained native dependencies:** Lua, the RAW decoder, and required JPEG and C++ components ship inside the archive—no extra `apt` stack needed to develop a `.NEF` or run Lua plugins.
- **Architecture-neutral files:** One `.oma` opens identically across ARM64 and x86_64 with zero architecture tags or cloud round-trips, and `.omaphoto` sidecars leave camera originals untouched on both chips.
- **What was verified—stated plainly:** Both archives report `0.5.8` via `omadesign --version` (or `-V`), match published SHA-256 checksums (missing, malformed, or mismatched checksums halt install), inspect and render native documents, run live-text transforms, execute an alpha-preserving custom pixel filter, complete a two-file batch refusing existing outputs, install starter plugins/docs/licenses (preserving user edits to installed plugins on reinstall), and match all 39 packaged source files against their originals. The ARM64 build was installed and verified directly on local ARM64 hardware via the public installer; the x86_64 binary was verified against Ubuntu 22.04 / glibc 2.35 through **QEMU**—not a physical x86_64 GPU pass.

## Where

Let the official script auto-select your architecture, verify the SHA-256 checksum, install `~/.local/bin/omadesign`, and register one `omadesign.desktop` entry for `.oma` and `.omaphoto`:

```sh
curl -fsSL https://omadesign.app/install | sh
~/.local/bin/omadesign --version
```

Or download the ARM64 or x86_64 release tarball manually, verify the published SHA-256 checksum yourself, unpack it in your user directory, and launch:

```sh
~/.local/bin/omadesign
```

Mixing architectures fails cleanly at ELF load time, so check the archive filename and checksum before unpacking.

## When

Grab the ARM64 archive on Asahi Omarchy and ARM Linux laptops, or the x86_64 archive on ThinkPads, Frameworks, and standard x86 desktops running glibc 2.35+. Run `~/.local/bin/omadesign --version` immediately after unpacking to verify `0.5.8` without opening a window, then open any `.oma` saved on the opposite architecture directly in a tab.

## Why

Hiding Linux architecture differences behind an Electron wrapper wastes gigabytes of RAM, while building against bleeding-edge rolling glibc locks out stable Ubuntu 22.04 workstations. Pinning both native Rust builds to glibc 2.35, bundling Lua and LibRaw, verifying SHA-256 checksums strictly, and being upfront about QEMU vs bare-metal GPU testing keeps the portable story honest.

Are you running Linux creative tools primarily on x86_64 hardware today, or have you moved daily design work onto ARM64 like Asahi?
