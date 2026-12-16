#!/bin/sh
# build.sh — bangun film Blueprint "Ke Mana Isi Klosetmu Pergi?" dengan mesin Lemo (folder film mandiri).
# Urutan: events -> readcheck -> mix -> render (Canvas 2D + Playwright, worker paralel) -> mux (-14 LUFS, grain Lemo).
# Pakai dari mana saja:  sh films/ke-mana-isi-klosetmu-pergi/build.sh
# VO tetap buatan kita (ElevenLabs, assets/voiceover.mp3); suara dicampur scripts/campur.py (tidak berubah dari versi Remotion).
set -e
D=$(cd "$(dirname "$0")" && pwd)
R=$(cd "$D/../.." && pwd)
L="$R/lemo"
SIZE=1080x1920
FPS=30
WORKERS=${WORKERS:-3}

# Lingkungan VM: Chrome diambil dari Remotion; ffmpeg/ffprobe lewat lemo/.bin (disiapkan scripts/siapkan-vm.sh).
if [ -z "$PLAYWRIGHT_CHROME" ]; then
  for f in "$R"/node_modules/.remotion/chrome-headless-shell/*/linux64/chrome-headless-shell-linux64/chrome-headless-shell; do
    [ -x "$f" ] && PLAYWRIGHT_CHROME=$f && break
  done
fi
export PLAYWRIGHT_CHROME=${PLAYWRIGHT_CHROME:-}
export LD_LIBRARY_PATH=${LD_LIBRARY_PATH:-/tmp/chlibs/usr/lib/x86_64-linux-gnu}
# Chrome di VM tanpa /etc/fonts butuh fonts.conf dari scripts/siapkan-vm.sh.
if [ -z "$FONTCONFIG_FILE" ] && [ -f /tmp/fonts.conf ]; then export FONTCONFIG_FILE=/tmp/fonts.conf; fi
if [ ! -x "$L/.bin/ffmpeg" ] || [ ! -x "$L/.bin/ffprobe" ]; then
  echo "X  lemo/.bin/ffmpeg atau ffprobe belum ada. Jalankan dulu: sh scripts/siapkan-vm.sh" >&2
  exit 1
fi
export PATH="$L/.bin:$PATH"

cd "$R"
echo "== 1/5 events"
node "$L/core/render/events.mjs" "$D" --size $SIZE --out "$D/events.json"
echo "== 2/5 readcheck (teks lembar = anotasi pass; subtitle dicek cek-timeline/srt)"
node "$L/core/render/readcheck.mjs" "$D" --step 0.04 --size $SIZE
echo "== 3/5 mix (mixer kita scripts/campur.py)"
python3 "$D/mix.py"
echo "== 4/5 render Canvas 2D (Lemo core/render/video.mjs)"
node "$L/core/render/video.mjs" "$D" --size $SIZE --fps $FPS --workers $WORKERS --out "$D/out/video-raw.mp4"
echo "== 5/5 mux + loudnorm Lemo"
sh "$L/core/render/mux.sh" "$D/out/video-raw.mp4" "$D/mix.wav" "$D/out/final.mp4" $FPS 2
echo "selesai: $D/out/final.mp4"
