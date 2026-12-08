#!/usr/bin/env bash
# Render ketiga video penuh, satu per satu (src/current/Video.tsx hanya bisa berisi satu video).
set -u
cd "$(dirname "$0")/.."
export LD_LIBRARY_PATH=/tmp/chlibs/usr/lib/x86_64-linux-gnu:/tmp/chlibs/lib/x86_64-linux-gnu
for slug in ke-mana-isi-klosetmu-pergi kenapa-bawang-bikin-nangis contoh-gelitik; do
  bash scripts/render-penuh.sh "$slug" "${1:-100}"
done
echo "[$(date +%H:%M:%S)] SEMUA SELESAI" | tee -a out/render-semua.log
