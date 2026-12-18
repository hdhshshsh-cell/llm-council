#!/usr/bin/env bash
# Full render after approval: frames -> encode with mix -> burn captions -> QA. Run from the episode folder.
set -euo pipefail
BROWSER="${BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}"
SKILL=../../.claude/skills/roblox-reels
rm -rf out/frames; mkdir -p out/final out/qa
npx remotion render src/index.ts Episode out/frames --sequence --image-format=jpeg --jpeg-quality=93 --gl=swangle --concurrency "${CONC:-4}" --timeout 240000 --browser-executable="$BROWSER"
ffmpeg -y -v error -framerate 30 -i out/frames/element-%04d.jpeg -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/final/clean.mp4
ffmpeg -y -v error -i out/final/clean.mp4 -i out/captions/captions_alpha.mov -filter_complex "[0:v][1:v]overlay=format=auto" -map 0:a:0 -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart out/final/captioned.mp4
python3 $SKILL/scripts/short_qa.py out/final/captioned.mp4 out/qa out/shots.json | head -6
