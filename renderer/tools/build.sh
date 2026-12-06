#!/usr/bin/env bash
# Full film build for a product: frames -> scene files -> joined video -> music and effects -> narration -> final mp4,
# then a smaller web copy and a poster frame into the product's media/ folder.
#   tools/build.sh ../cnc/film.js                 portrait, 1080 x 1920  -> ../cnc/media/film.mp4, poster.jpg
#   tools/build.sh ../cnc/film.js --format land   landscape, 1920 x 1080 -> ../cnc/media/film-land.mp4, poster-land.jpg
# Narration is recorded when the product's pack.js exports `narration` and KOKORO_DIR points at the voice model
# (see tools/narrate.py). Without it the film has music and effects only.
set -euo pipefail
FILM="$(realpath "${1:-$(dirname "$0")/../../cnc/film.js}")"
cd "$(dirname "$0")/.."
PRODUCT="$(dirname "$FILM")"; NAME="$(basename "$PRODUCT")"; SUFFIX=""
[[ " $* " == *" --format land "* ]] && SUFFIX="-land"
OUT="out/$NAME$SUFFIX"
node tools/render.mjs "$FILM" "${@:2}"
python3 tools/audio.py "$OUT/events.json" "$OUT/audio.wav"
SOUND="$OUT/audio.wav"
node -e "import('$PRODUCT/pack.js').then(p=>{ if (p.narration) require('fs').writeFileSync('$OUT/lines.json', JSON.stringify(p.narration)); })" 2>/dev/null || true
if [[ -f "$OUT/lines.json" && -n "${KOKORO_DIR:-}" ]]; then
  python3 tools/narrate.py "$OUT/lines.json" "$OUT/voice.wav" --models "$KOKORO_DIR"
  # the music drops under the voice and comes back between lines
  ffmpeg -v error -y -i "$OUT/audio.wav" -i "$OUT/voice.wav" -filter_complex "[1:a]aresample=48000,volume=1.8,asplit[v][sc];[0:a]aresample=48000,volume=0.6[m];[m][sc]sidechaincompress=threshold=0.015:ratio=10:attack=15:release=450[md];[md][v]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]" -map "[a]" -ar 48000 "$OUT/mix.wav"
  SOUND="$OUT/mix.wav"
else echo "no narration recorded (set KOKORO_DIR to the voice model folder to add it)"; fi
ffmpeg -v error -y -i "$OUT/video.mp4" -i "$SOUND" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT/$NAME$SUFFIX.mp4"
mkdir -p "$PRODUCT/media"
ffmpeg -v error -y -i "$OUT/$NAME$SUFFIX.mp4" -c:v libx264 -crf 24 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$PRODUCT/media/film$SUFFIX.mp4"
ffmpeg -v error -y -ss 46 -i "$OUT/$NAME$SUFFIX.mp4" -frames:v 1 -q:v 3 "$PRODUCT/media/poster$SUFFIX.jpg"
echo "final: $OUT/$NAME$SUFFIX.mp4   web copy: $PRODUCT/media/film$SUFFIX.mp4"
