#!/usr/bin/env bash
# Render semua video di videos/, satu per satu (src/current/Video.tsx hanya bisa berisi satu video).
# Pakai: bash scripts/render-semua.sh [frame-per-potongan]
set -u
cd "$(dirname "$0")/.."
export LD_LIBRARY_PATH=/tmp/chlibs/usr/lib/x86_64-linux-gnu:/tmp/chlibs/lib/x86_64-linux-gnu

found=0
for dir in videos/*/; do
  [ -d "$dir" ] || continue
  slug=$(basename "$dir")
  found=1
  bash scripts/render-penuh.sh "$slug" "${1:-100}"
done

if [ "$found" -eq 0 ]; then
  echo "Tidak ada video di videos/. Tambah videos/<slug>/ dulu."
  exit 1
fi

echo "[$(date +%H:%M:%S)] SEMUA SELESAI" | tee -a out/render-semua.log
