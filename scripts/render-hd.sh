#!/bin/bash
# Render HD bertahap (CRF 14, 1080x1920) dengan kemampuan melanjutkan.
# Pakai: bash scripts/render-hd.sh <slug> <jumlah-frame>
# Potongan disimpan di out/<slug>-part-00000.mp4 dst. Potongan yang sudah ada dilewati.
slug=$1
total=$2
step=${3:-400}
cd "$(dirname "$0")/.." || exit 1
export LD_LIBRARY_PATH=${LD_LIBRARY_PATH:-/tmp/libs/root/usr/lib/x86_64-linux-gnu}
node scripts/render.mjs "$slug" --check > "out/prep-$slug.log" 2>&1 || { echo PREP_FAIL; exit 1; }
rm -f "out/$slug-list.txt"
for ((s = 0; s < total; s += step)); do
  e=$((s + step - 1))
  [ $e -ge $total ] && e=$((total - 1))
  part=$(printf "out/%s-part-%05d.mp4" "$slug" "$s")
  if [ -s "$part" ]; then
    echo "skip $s"
    continue
  fi
  echo "chunk $s-$e $(date +%H:%M:%S)"
  npx --no-install remotion render src/index.ts NyasarVideo "$part" --frames=$s-$e --crf=14 --gl=swangle --concurrency=2 --timeout=120000 --log=error || { echo "FAIL $s"; exit 1; }
  echo "ok $s $(date +%H:%M:%S)"
  # Buang sisa Chromium supaya potongan berikutnya tidak melambat atau macet.
  pkill -9 -f "[c]hrome-headless" 2>/dev/null
  sleep 2
done
for f in $(ls "out/$slug-part-"*.mp4 | sort); do echo "file '$PWD/$f'"; done > "out/$slug-list.txt"
npx --no-install remotion ffmpeg -y -f concat -safe 0 -i "out/$slug-list.txt" -c copy "out/$slug-hd.mp4"
echo "DONE $(date +%H:%M:%S)"
