#!/bin/sh
# Regenerates public/cine from the Vault Sesh reel. The source file is not in git;
# the encoded frames and clips are committed so Cloudflare Workers Builds can ship them.
# Cuts, measured on the 24 fps reel:
#   12.0–21.0  vault door opening (90 WebP frames at 10 fps) — hero scrub
#   22.0–28.0  DNA hub
#   29.0–35.4  Smoke Sesh lounge
#   36.0–43.4  Tech Sesh server room
#   44.0–51.6  Streetz Sesh court
#   0–12 and 52–end are not used (glasses HUD, then slides with baked-in text)
set -e
if [ -z "$SOURCE" ]; then
  echo "Set SOURCE to the reel mp4" >&2
  exit 1
fi
ROOT="$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)/public/cine"
mkdir -p "$ROOT/door"
ffmpeg -y -ss 12 -t 9 -i "$SOURCE" -vf "fps=10,scale=960:-2:flags=lanczos" -start_number 0 -c:v libwebp -quality 80 -compression_level 6 "$ROOT/door/%03d.webp"
ffmpeg -y -ss 22 -t 6 -i "$SOURCE" -an -vf "scale=960:-2:flags=lanczos" -c:v libx264 -preset fast -crf 25 -movflags +faststart -pix_fmt yuv420p "$ROOT/hub.mp4"
ffmpeg -y -ss 29 -t 6.4 -i "$SOURCE" -an -vf "scale=960:-2:flags=lanczos" -c:v libx264 -preset fast -crf 25 -movflags +faststart -pix_fmt yuv420p "$ROOT/smoke.mp4"
ffmpeg -y -ss 36 -t 7.4 -i "$SOURCE" -an -vf "scale=960:-2:flags=lanczos" -c:v libx264 -preset fast -crf 25 -movflags +faststart -pix_fmt yuv420p "$ROOT/tech.mp4"
ffmpeg -y -ss 44 -t 7.6 -i "$SOURCE" -an -vf "scale=960:-2:flags=lanczos" -c:v libx264 -preset fast -crf 25 -movflags +faststart -pix_fmt yuv420p "$ROOT/street.mp4"
ffmpeg -y -ss 24 -i "$SOURCE" -frames:v 1 -vf "scale=960:-2:flags=lanczos" -c:v libwebp -quality 80 "$ROOT/hub.webp"
ffmpeg -y -ss 34 -i "$SOURCE" -frames:v 1 -vf "scale=960:-2:flags=lanczos" -c:v libwebp -quality 80 "$ROOT/smoke.webp"
ffmpeg -y -ss 42 -i "$SOURCE" -frames:v 1 -vf "scale=960:-2:flags=lanczos" -c:v libwebp -quality 80 "$ROOT/tech.webp"
ffmpeg -y -ss 50 -i "$SOURCE" -frames:v 1 -vf "scale=960:-2:flags=lanczos" -c:v libwebp -quality 80 "$ROOT/street.webp"
