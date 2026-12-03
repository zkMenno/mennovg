#!/usr/bin/env python3
"""
Assemble CDP screencast frames from /tmp/clips/<name>/ into a compact looping MP4
and WebP poster in src/assets/videos/.

Usage:
  python3 scripts/record-demos/encode.py <clip-name> [--out <output-stem>] [--max-kb 300] [--stills /tmp/stills]

Encoding spec:
  - Keep frames between marks['start'] and marks['end']
  - ffmpeg concat list using exact inter-frame timestamp gaps
  - scale=<width>:-2:flags=lanczos, fps=30, format=yuv420p
  - libx264 -preset veryslow -crf 35 (auto-bumped by +2 if > 300 KB)
  - -profile:v high -level 4.0 -movflags +faststart -an
  - First frame exported as WebP poster (quality 80)
"""
import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = REPO_ROOT / "src" / "assets" / "videos"


def encode_mp4(list_path: Path, out_mp4: Path, width: int, crf: int) -> int:
    vf = f"scale={width}:-2:flags=lanczos,fps=30,format=yuv420p"
    cmd = [
        "ffmpeg", "-v", "error", "-y",
        "-f", "concat", "-safe", "0", "-i", str(list_path),
        "-vf", vf,
        "-an",
        "-c:v", "libx264",
        "-preset", "veryslow",
        "-crf", str(crf),
        "-profile:v", "high",
        "-level", "4.0",
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    subprocess.run(cmd, check=True)
    return out_mp4.stat().st_size


def probe_video(mp4_path: Path) -> tuple[int, int, float]:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-select_streams", "v:0",
            "-show_entries", "stream=width,height:format=duration",
            "-of", "json",
            str(mp4_path),
        ],
        text=True,
    )
    data = json.loads(out)
    stream = data["streams"][0]
    dur = float(data["format"]["duration"])
    return int(stream["width"]), int(stream["height"]), dur


def extract_stills(mp4_path: Path, duration: float, stills_dir: Path, stem: str) -> None:
    stills_dir.mkdir(parents=True, exist_ok=True)
    points = [
        ("start", 0.05),
        ("mid", max(0.1, duration * 0.5)),
        ("end", max(0.1, duration - 0.15)),
    ]
    for label, ts in points:
        out_jpg = stills_dir / f"{stem}-{label}.jpg"
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y",
                "-ss", f"{ts:.3f}",
                "-i", str(mp4_path),
                "-frames:v", "1",
                "-q:v", "2",
                str(out_jpg),
            ],
            check=True,
        )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("clip", help="Clip folder name under /tmp/clips/")
    parser.add_argument("--out", help="Output filename stem (default: same as clip)")
    parser.add_argument("--width", type=int, help="Override target width (default: from frames.json)")
    parser.add_argument("--max-kb", type=int, default=300, help="Target max MP4 size in KB (default: 300)")
    parser.add_argument("--max-gap", type=float, default=2.0, help="Cap frozen inter-frame gaps in seconds (default: 2.0)")
    parser.add_argument("--stills", help="Optional directory to extract start/mid/end verification stills")
    args = parser.parse_args()

    clip_dir = Path("/tmp/clips") / args.clip
    meta_path = clip_dir / "frames.json"
    if not meta_path.exists():
        sys.exit(f"Missing {meta_path}")

    meta = json.loads(meta_path.read_text())
    frames = meta["frames"]
    marks = meta["marks"]
    width = args.width or int(meta.get("width", 544))
    start_t = float(marks["start"])
    end_t = float(marks["end"])

    kept = [f for f in frames if start_t - 0.2 <= f[1] <= end_t + 0.05]
    if len(kept) < 2:
        sys.exit(f"Not enough frames between marks ({len(kept)} kept out of {len(frames)})")

    list_path = clip_dir / "list.txt"
    with list_path.open("w") as f:
        for (fname, t1), (_, t2) in zip(kept, kept[1:] + [(None, end_t)]):
            dur = min(max(t2 - t1, 0.001), args.max_gap)
            f.write(f"file '{fname}'\n")
            f.write(f"duration {dur:.4f}\n")
        f.write(f"file '{kept[-1][0]}'\n")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    stem = args.out or args.clip
    out_mp4 = OUT_DIR / f"{stem}.mp4"
    out_webp = OUT_DIR / f"{stem}.webp"

    max_bytes = args.max_kb * 1024
    crf = 35
    size = encode_mp4(list_path, out_mp4, width, crf)
    while size > max_bytes and crf < 47:
        crf += 2
        size = encode_mp4(list_path, out_mp4, width, crf)

    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y",
            "-i", str(out_mp4),
            "-frames:v", "1",
            "-c:v", "libwebp",
            "-quality", "80",
            str(out_webp),
        ],
        check=True,
    )

    w, h, dur = probe_video(out_mp4)
    webp_kb = out_webp.stat().st_size / 1024
    mp4_kb = size / 1024
    print(
        f"{stem}: {w}x{h}, {dur:.2f}s, {len(kept)} frames, CRF {crf}, "
        f"MP4 {mp4_kb:.1f} KB, poster {webp_kb:.1f} KB"
    )

    if args.stills:
        extract_stills(out_mp4, dur, Path(args.stills), stem)


if __name__ == "__main__":
    main()
