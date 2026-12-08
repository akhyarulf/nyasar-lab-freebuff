#!/usr/bin/env bash
# Render SATU video penuh 1080p 3D dengan memecah rentang frame, lalu menyambungnya.
# Dipakai karena render 3D ±1,4 detik/frame di mesin 2 core: satu perintah panjang
# akan kena batas waktu 5 menit, jadi dipecah per potongan frame.
#
# Pakai: bash scripts/render-penuh.sh <slug> [frame-per-potongan]
# Hasil: out/<slug>.mp4  (potongan disimpan di out/seg-<slug>-*.mp4)
set -u
cd "$(dirname "$0")/.."
export LD_LIBRARY_PATH=/tmp/chlibs/usr/lib/x86_64-linux-gnu:/tmp/chlibs/lib/x86_64-linux-gnu

slug="${1:?slug wajib}"
chunk="${2:-100}"
log="out/render-$slug.log"
mkdir -p out

say() { echo "[$(date +%H:%M:%S)] $*" | tee -a "$log"; }

say "=== $slug: cek berkas ==="
node scripts/render.mjs "$slug" --check >/dev/null 2>&1 || { say "cek gagal, berhenti"; exit 1; }

total=$(npx remotion compositions src/index.ts 2>/dev/null | awk '$1=="NyasarVideo"{print $4; exit}')
case "$total" in ''|*[!0-9]*) say "tidak bisa membaca jumlah frame"; exit 1;; esac
say "total $total frame (~$((total / 30)) detik) — potongan $chunk frame"

rm -f out/seg-"$slug"-*.mp4
start=0
i=0
while [ "$start" -lt "$total" ]; do
  end=$((start + chunk - 1))
  [ "$end" -ge "$total" ] && end=$((total - 1))
  seg=$(printf 'out/seg-%s-%03d.mp4' "$slug" "$i")
  say "potongan $i: frame $start-$end"
  npx remotion render src/index.ts NyasarVideo "$seg" --frames="$start-$end" --concurrency=2 --log=error >>"$log" 2>&1
  if [ ! -s "$seg" ]; then say "potongan $i GAGAL"; exit 1; fi
  start=$((end + 1))
  i=$((i + 1))
done

say "menyambung $i potongan"
: > out/list-"$slug".txt
for f in out/seg-"$slug"-*.mp4; do echo "file '$(basename "$f")'" >> out/list-"$slug".txt; done
npx remotion ffmpeg -y -f concat -safe 0 -i out/list-"$slug".txt -c copy "out/$slug.mp4" >>"$log" 2>&1
if [ ! -s "out/$slug.mp4" ]; then say "penyambungan GAGAL"; exit 1; fi
rm -f out/seg-"$slug"-*.mp4 out/list-"$slug".txt
say "SELESAI: out/$slug.mp4 ($(du -h "out/$slug.mp4" | cut -f1))"
