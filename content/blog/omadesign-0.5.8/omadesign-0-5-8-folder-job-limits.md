---
id: T077
title: Folder job limits
slug: omadesign-0-5-8-folder-job-limits
excerpt: A folder job stops at 10,000 photos and 32 MiB of settings history. Cancel leaves finished files undoable, and a sidecar edited outside the job is kept on Undo.
tags: [omadesign, 0.5.8, photo]
video: /blog/omadesign-0-5-8/omadesign-0-5-8-folder-job-limits/film.mp4
coverImage: /blog/omadesign-0-5-8/omadesign-0-5-8-folder-job-limits/og.png
---

Pointing a batch grade at an unbounded directory is how laptops spin up to jet-engine volume and leave you with half a shoot graded and no clean way back. In Omadesign 0.5.8, whole-folder photo jobs enforce hard pre-flight ceilings—10,000 photos and 32 MiB of settings history—before writing a single byte.

## Who

I built these limits for photographers and operators batch-grading shoots on local disks who want fast `.omaphoto` sidecar writes, a real cancel button, one-step batch undo, and zero risk of clobbering external edits or camera originals.

## What

Whole-folder apply writes `.omaphoto` sidecars beside your photos without rewriting camera originals and without loading the entire shoot into memory. Because one-step undo must restore previous settings, Omadesign checks before the first write that the rollback history fits inside two hard per-job ceilings:

- **10,000 photos** maximum per job (counting only supported photo filenames directly in the browsed folder—subfolders are excluded and run as separate jobs with their own ceilings).
- **32 MiB of settings history** maximum per job.

If either ceiling is exceeded, the job refuses to start up front—there is no override flag for an oversized run, so you split the directory into smaller folders instead of crashing mid-roll.

Under the ceiling, `Write settings for N photos` runs in the background with clear rules:

- **Visible progress and named errors**: Failing files are named inline; invalid or mismatched pre-existing sidecars are reported honestly rather than smoothed over, while the rest of the job continues.
- **Clean cancel with batch Undo/Redo**: Cancelling stops all remaining work immediately. Untouched files stay untouched, completed files stay written, and a single Undo restores the completed slice as one batch (Redo reapplies that slice).
- **External edit protection**: If another tool, sync job, or window edits a `.omaphoto` sidecar while the batch is running or before you undo/redo, Omadesign preserves the outside edit and reports it instead of overwriting it with cached bytes.
- **Direct disk writes**: Folder writes land on disk as they succeed (unlike pasting onto a loaded Library selection, which still waits for `Ctrl+S`), and Export still targets only the active photo—never a hidden batch JPEG pass.

## Where

Folder job controls live in the **Photo** persona when browsing a local folder with **Whole folder** selected. Because filename recognition alone does not guarantee every camera file will decode, open one representative RAW from that folder inside Photo first so you verify the grade visually before writing sidecars.

## When

Use this sequence whenever you apply copied adjustments or a preset across a shoot:

1. Browse the folder in Photo, open one real RAW to confirm decode and look, and copy adjustments or select your preset.
2. Choose **Whole folder** and inspect the photo count `N`. If `N` exceeds 10,000 or settings history exceeds 32 MiB, split the directory into smaller folders first.
3. Run:

```text
Write settings for N photos
```

4. Watch progress and note any named file errors. If the grade looks wrong, click **Cancel**—unreached files remain unchanged—and press Undo to roll back the finished slice in one step (reviewing any report of externally modified sidecars that were preserved).
5. If the grade is right, you are already done: those `.omaphoto` files are saved on disk and need no extra `Ctrl+S` before quitting.

## Why

Honest failure before the first write beats a half-finished batch and a broken undo stack every single time. Capping folder jobs at 10,000 photos and 32 MiB of history, keeping camera originals untouched, preserving outside sidecar edits on undo/redo, and letting you cancel cleanly turns bulk sidecar updates into a boring, reversible local operation instead of a gamble.

How large are the biggest photo folders you batch-grade at once, and do you split shoots by day or keep an entire event in one directory?
