---
id: T001
title: One-line install
slug: omadesign-0-5-8-one-line-install
excerpt: "One command installs omadesign to ~/.local/bin and a desktop entry under your home directory. Nothing is written to /usr."
tags: [omadesign, 0.5.8, install]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-one-line-install/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-one-line-install/og.png
---

## Who

I run Linux desktops where touching system directories is either annoying or outright forbidden—Omarchy, Asahi, Silverblue, Bazzite, NixOS, SteamOS desktop, plus standard Ubuntu and Arch boxes. If you are tired of Creative Cloud managers sitting between you and an executable, chasing loose AppImages across Downloads, or layering packages onto an immutable image with `sudo`, this installer was built for your terminal.

## What

One unprivileged shell command puts Omadesign 0.5.8 onto your machine with zero root writes and zero `/usr` mutations:

```sh
curl -fsSL https://omadesign.app/install | sh
```

Here is everything the script does and ships:

- Resolves the latest release, picks the matching **ARM64** or **x86_64** archive (linked against **glibc 2.35**, compatible with Asahi Omarchy, Ubuntu 22.04+, and current Arch), and verifies the checksum before extraction. A missing, malformed, or mismatched checksum is a hard stop—nothing unpacks.
- Backs up any previous binary, icon, and launcher before replacing them, and leaves existing preferences under `~/.config/omadesign` (or `XDG_CONFIG_HOME`) untouched.
- Installs the native binary to `~/.local/bin/omadesign` and writes one `omadesign.desktop` launcher under your home directory with file associations pointing both `.oma` and `.omaphoto` at it.
- Bundles Lua, the RAW decoder, installed branding, plugin source, and offline plugin docs inside the package—no separate runtime install required. Reinstalling preserves any edits you made to an installed plugin copy.

## Where

Everything lands strictly inside your user home directory—nothing touches `/usr`, no distro package, no Flatpak portal, and no root-owned service. Run the command in your own user session without `sudo`, then launch via your app menu or terminal:

```sh
omadesign
```

If `~/.local/bin` is not in your `PATH`, add it or invoke the binary directly—and confirm the installed build anytime without opening a window:

```sh
~/.local/bin/omadesign
~/.local/bin/omadesign --version
```

The welcome screen also displays `0.5.8` alongside `Your Work` (`.oma` files) and `Projects` (folders containing `.omabrand`). Double-clicking `.oma` or `.omaphoto` files in your file manager launches that same home-directory binary. If your security policy prohibits piping `curl` to `sh`, grab the ARM64 or x86_64 release tarball directly and unpack it yourself.

## When

Run the one-liner on initial setup or anytime you want to refresh to a new release from the terminal. When future updates arrive inside the studio, triggering the in-app update from the wordmark menu runs this exact same official installer—waiting for active work to finish, writing a recovery snapshot, and restarting with your open documents and photo adjustments intact.

## Why

An installer that demands `sudo` breaks on immutable Linux desktops and behaves differently from distro to distro. Keeping the executable in `~/.local/bin`, the launcher in your home directory, the checksum check mandatory, and the runtime self-contained gives me one repeatable install story across every Linux machine I own—no account, no cloud session, and no system tree mess.

Do you prefer self-contained `~/.local/bin` installs on Linux, or do you wait for a distro package or Flatpak before trying a native studio app?
