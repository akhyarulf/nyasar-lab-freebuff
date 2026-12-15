#!/usr/bin/env bash
# build.sh — bangun video Blueprint "Ke Mana Isi Klosetmu Pergi?" dari nol sampai file siap unggah.
# Urutan: cek timeline (cuecheck + readcheck) -> ekspor timeline -> render gambar -> campur suara -> mux + butir + loudnorm -14 LUFS.
# Pakai: bash videos/uji-blueprint-kloset/build.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
SLUG=uji-blueprint-kloset
FF=${FF:-/tmp/pylibs/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2}
if [ ! -x "$FF" ]; then
  FF=$(python3 -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
fi
export LD_LIBRARY_PATH="/tmp/chlibs/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"

echo "== 1/5 cek timeline"
node scripts/cek-timeline.mjs "$SLUG"
echo "== 2/5 ekspor timeline"
node scripts/ekspor-timeline.mjs "$SLUG"
echo "== 3/5 render gambar (potong kecil; mesin 4 GB: Chrome kehabisan memori di shot lebar kalau tidak dipotong)"
node scripts/render.mjs "$SLUG" --check
rm -f out/chunk-*.mp4 out/chunk-list.txt
# Shot dekat (zoom >= 1.1): 338 frame sekali jalan, 2 tab. Shot lebar (z < 1.1): 8 frame per proses, 1 tab.
render_range() { # s e conc
  local s=$1 e=$2 c=$3
  npx remotion render src/index.ts NyasarVideo "out/chunk-$s.mp4" --frames="$s-$e" --concurrency="$c" --gl=swangle --log=error >/dev/null 2>&1 \
    && echo "OK $s-$e" || { echo "ulang kecil $s-$e"; for ((h=s; h<=e; h+=8)); do he=$((h+7)); [ $he -gt $e ] && he=$e; npx remotion render src/index.ts NyasarVideo "out/chunk-$h.mp4" --frames="$h-$he" --concurrency=1 --gl=swangle --log=error >/dev/null 2>&1 && echo "  OK $h-$he" || echo "  GAGAL $h-$he"; done; }
}
rm -f out/chunk-*.mp4
render_range 0 337 2
render_range 338 675 2
for ((s=676; s<=1013; s+=8)); do e=$((s+7)); [ $e -gt 1013 ] && e=1013; npx remotion render src/index.ts NyasarVideo "out/chunk-$s.mp4" --frames="$s-$e" --concurrency=1 --gl=swangle --log=error >/dev/null 2>&1 && echo "OK $s-$e" || echo "GAGAL $s-$e"; done
render_range 1014 1182 2
for ((s=1183; s<=1350; s+=8)); do e=$((s+7)); [ $e -gt 1350 ] && e=1350; npx remotion render src/index.ts NyasarVideo "out/chunk-$s.mp4" --frames="$s-$e" --concurrency=1 --gl=swangle --log=error >/dev/null 2>&1 && echo "OK $s-$e" || echo "GAGAL $s-$e"; done
# susun ulang daftar tanpa tumpang tindih memakai jumlah frame tiap potong
python3 - <<'PY' > out/chunk-list.txt
import re, glob, subprocess, os
ff = os.environ.get('FF', 'ffmpeg')
def cnt(f):
    r = subprocess.run([ff, '-i', f, '-map', '0:v:0', '-vf', 'scale=16:28', '-f', 'null', '-'], capture_output=True, text=True)
    m = re.findall(r'frame=\s*(\d+)', r.stderr)
    return int(m[-1]) if m else -1
segs = sorted((int(re.search(r'chunk-(\d+)\.mp4', f).group(1)), f) for f in glob.glob('out/chunk-*.mp4'))
exp = 0
for s, f in segs:
    if s < exp: continue
    if s > exp: break
    c = cnt(f)
    print(f"file '{f.replace('out/', '')}'")
    exp = s + c
PY
"$FF" -y -v error -f concat -safe 0 -i out/chunk-list.txt -c copy "out/$SLUG.mp4"
echo "== 4/5 campur suara"
python3 scripts/campur.py "$SLUG"
echo "== 5/5 mux + butir + loudnorm 2 tahap"
J=$(mktemp)
"$FF" -hide_banner -nostats -i "out/mix-$SLUG.wav" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>"$J" || true
read -r M_I M_TP M_LRA M_TH < <(python3 - "$J" <<'PY'
import json, re, sys
s = open(sys.argv[1]).read()
m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", s, re.S)
d = json.loads(m.group(0))
print(d["input_i"], d["input_tp"], d["input_lra"], d["input_thresh"])
PY
)
echo "   ukur: I=$M_I TP=$M_TP LRA=$M_LRA thresh=$M_TH"
AF="loudnorm=I=-14:TP=-1:LRA=11:measured_I=$M_I:measured_TP=$M_TP:measured_LRA=$M_LRA:measured_thresh=$M_TH:linear=true,aresample=48000"
# Video hasil render bertahap yang disambung punya timestamp tidak rata (VFR: 29,5 fps, mulai 0,04 dtk).
# Kalau video itu langsung dimux dengan audio, ffmpeg meregangkan audio mengikuti video (VO jadi melar dan tidak sinkron).
# Jadi video diratakan dulu ke 30 fps CFR dengan nomor frame urut (setpts=N/30/TB), baru audio dimux terpisah.
"$FF" -y -v error -i "out/$SLUG.mp4" -an \
  -vf "setpts=N/30/TB,noise=alls=4:allf=t+u" \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -fps_mode cfr \
  -movflags +faststart "out/$SLUG-cfr.mp4"
"$FF" -y -v error -i "out/$SLUG-cfr.mp4" -i "out/mix-$SLUG.wav" \
  -map 0:v:0 -map 1:a:0 -c:v copy \
  -af "$AF" -c:a aac -b:a 192k -ar 48000 \
  -movflags +faststart -shortest "out/$SLUG-final.mp4"
rm -f "$J" "out/$SLUG-cfr.mp4"
# cek: panjang audio final harus sama dengan mix (selisih < 0,05 dtk); kalau tidak, audio melar.
L1=$("$FF" -v error -i "out/$SLUG-final.mp4" -vn -f f32le -ac 1 -ar 48000 - | wc -c)
L2=$("$FF" -v error -i "out/mix-$SLUG.wav" -f f32le -ac 1 -ar 48000 - | wc -c)
python3 - "$L1" "$L2" <<'PY'
import sys
a, b = int(sys.argv[1]) / 4 / 48000, int(sys.argv[2]) / 4 / 48000
print(f"   audio final {a:.2f} dtk vs mix {b:.2f} dtk")
if abs(a - b) > 0.05:
    sys.exit("GAGAL: panjang audio final tidak sama dengan mix (audio melar)")
PY
echo "selesai: out/$SLUG-final.mp4"
