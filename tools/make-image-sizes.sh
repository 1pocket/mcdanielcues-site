#!/usr/bin/env bash
# Create web-sized copies of photographs for the site.
#
#   tools/make-image-sizes.sh path/to/photo.jpg [more.jpg ...]
#
# For each photo it writes, next to the original:
#   photo-400.jpg   400 px wide   (thumbnails, phones)
#   photo-800.jpg   800 px wide   (grids, cards, most page images)
#   photo-lg.jpg    fits inside 1600 x 1600 (full-screen viewer) - only made
#                   when the original is larger than that
#
# The original file is never modified. Copies are resized and compressed only:
# no cropping, colour, or retouching changes, so they show the cues exactly as
# photographed. Requires ImageMagick (macOS: `brew install imagemagick`).

set -euo pipefail

if ! command -v convert >/dev/null 2>&1; then
  echo "ImageMagick is required (the 'convert' command was not found)." >&2
  exit 1
fi

if [ "$#" -eq 0 ]; then
  sed -n '2,15p' "$0"
  exit 1
fi

QUALITY=80

for src in "$@"; do
  case "$src" in
    *-400.jpg|*-800.jpg|*-lg.jpg) echo "skip (already a web copy): $src"; continue ;;
  esac
  [ -f "$src" ] || { echo "not found: $src" >&2; continue; }

  base="${src%.*}"
  width=$(identify -format '%w' "$src[0]")
  height=$(identify -format '%h' "$src[0]")

  for w in 400 800; do
    out="$base-$w.jpg"
    if [ "$width" -gt "$w" ]; then
      convert "$src[0]" -auto-orient -colorspace sRGB -resize "${w}x" \
        -strip -interlace Plane -sampling-factor 4:2:0 -quality "$QUALITY" "$out"
    else
      convert "$src[0]" -auto-orient -colorspace sRGB \
        -strip -interlace Plane -sampling-factor 4:2:0 -quality "$QUALITY" "$out"
    fi
    echo "wrote $out"
  done

  if [ "$width" -gt 1600 ] || [ "$height" -gt 1600 ]; then
    out="$base-lg.jpg"
    convert "$src[0]" -auto-orient -colorspace sRGB -resize '1600x1600>' \
      -strip -interlace Plane -sampling-factor 4:2:0 -quality 82 "$out"
    echo "wrote $out"
  fi
done
