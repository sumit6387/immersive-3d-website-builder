#!/usr/bin/env bash
# Turns a reference video into images Claude can inspect with the Read tool.
# Usage: [SCENE=0.1] bash extract-frames.sh <video> [outdir] [crop]
#   crop (optional) = ffmpeg crop "w:h:x:y", e.g. to cut a laptop screen out of a phone recording.
# Output: overview.jpg (12-frame contact sheet), scene-NNN.jpg (frames at visual cuts/transitions),
#         sec-NNN.jpg (one frame per second, or every 2 s for videos over 60 s).
set -euo pipefail
in="${1:?usage: extract-frames.sh <video> [outdir] [crop w:h:x:y]}"
out="${2:-reference-frames}"
crop="${3:-}"
command -v ffmpeg >/dev/null || { echo "ffmpeg not installed"; exit 2; }
mkdir -p "$out"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in")
size=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$in" | head -1 | sed 's/x*$//')
scene="${SCENE:-0.1}"   # scene-change threshold; smooth camera flights rarely exceed it, which is fine: sec-*.jpg covers them
pre="${crop:+crop=$crop,}"
post=",format=yuvj420p"   # full-range output; mjpeg rejects limited-range YUV from phone videos
sheet_fps=$(awk -v d="$dur" 'BEGIN{ printf "%.5f", 12 / (d > 0 ? d : 1) }')
sec_fps=$(awk -v d="$dur" 'BEGIN{ print (d > 60 ? 0.5 : 1) }')

ffmpeg -v error -y -i "$in" -vf "${pre}fps=${sheet_fps},scale=640:-2,tile=3x4${post}" -frames:v 1 "$out/overview.jpg"
ffmpeg -v error -y -i "$in" -vf "${pre}select='gt(scene,${scene})',scale=1280:-2${post}" -fps_mode vfr "$out/scene-%03d.jpg"
ffmpeg -v error -y -i "$in" -vf "${pre}fps=${sec_fps},scale=1280:-2${post}" "$out/sec-%03d.jpg"

echo "video: ${size}, ${dur}s"
echo "overview: $out/overview.jpg"
echo "scene-change frames: $(ls "$out"/scene-*.jpg 2>/dev/null | wc -l | tr -d ' ')"
echo "per-second frames:   $(ls "$out"/sec-*.jpg 2>/dev/null | wc -l | tr -d ' ')"
echo "Next: Read overview.jpg first; if the UI is small (e.g. a filmed screen), re-run with a crop."
