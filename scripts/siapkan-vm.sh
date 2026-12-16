#!/bin/sh
# siapkan-vm.sh — siapkan VM Freebuff baru supaya bisa membuat video Nyasar Lab.
# Pakai dari root repo:  sh scripts/siapkan-vm.sh
# Aman dijalankan berulang: bagian yang sudah ada dilewati.
# Tidak menyentuh kunci-lab.txt dan tidak mengunggah apa pun.
set -e
R=$(cd "$(dirname "$0")/.." && pwd)
L="$R/lemo"
PYLIBS=${PYLIBS:-/tmp/pylibs}
CHLIBS=${CHLIBS:-/tmp/chlibs}
DEBS=${DEBS:-/tmp/debs}
FFMPEG_PIP=imageio-ffmpeg==0.8.2
cd "$R"

echo "== 1/8 cek alat dasar"
command -v node >/dev/null || { echo "X  node tidak ada"; exit 1; }
command -v npm >/dev/null || { echo "X  npm tidak ada"; exit 1; }
command -v python3 >/dev/null || { echo "X  python3 tidak ada"; exit 1; }
node -e 'const [a,b]=process.versions.node.split(".").map(Number); if (a<20) { console.error("X  node perlu 20+, ada "+process.versions.node); process.exit(1); }'
echo "   node $(node -v), npm $(npm -v), python $(python3 --version | cut -d" " -f2)"

echo "== 2/8 paket root (Remotion: ffprobe + Chrome headless)"
if [ ! -d "$R/node_modules/@remotion/compositor-linux-x64-gnu" ]; then
  npm ci
else
  echo "   sudah ada, lewati"
fi

echo "== 3/8 Chrome headless"
CH=$(ls -d "$R"/node_modules/.remotion/chrome-headless-shell/*/linux64/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1 || true)
if [ -z "$CH" ]; then
  npx --no-install remotion browser ensure
  CH=$(ls -d "$R"/node_modules/.remotion/chrome-headless-shell/*/linux64/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1 || true)
fi
[ -n "$CH" ] || { echo "X  Chrome headless tidak ditemukan setelah remotion browser ensure"; exit 1; }
echo "   $CH"

echo "== 4/8 paket Lemo (playwright-core + three)"
if [ ! -d "$L/node_modules/playwright-core" ] || [ ! -d "$L/node_modules/three" ]; then
  (cd "$L" && npm ci)
else
  echo "   sudah ada, lewati"
fi

echo "== 5/8 Python: numpy + ffmpeg (imageio-ffmpeg)"
if ! python3 -c "import numpy" 2>/dev/null; then
  python3 -m pip install --user --break-system-packages numpy || python3 -m pip install --user numpy
fi
python3 -c "import numpy; print('   numpy', numpy.__version__)"
FF=$(ls "$PYLIBS"/imageio_ffmpeg/binaries/ffmpeg-linux-* 2>/dev/null | head -1 || true)
if [ -z "$FF" ]; then
  python3 -m pip install --quiet --target "$PYLIBS" "$FFMPEG_PIP"
  FF=$(ls "$PYLIBS"/imageio_ffmpeg/binaries/ffmpeg-linux-* 2>/dev/null | head -1 || true)
fi
[ -n "$FF" ] || { echo "X  biner ffmpeg tidak ditemukan"; exit 1; }
echo "   $FF"

echo "== 6/8 pustaka sistem untuk Chrome (libnspr4, libnss3)"
if [ ! -f "$CHLIBS/usr/lib/x86_64-linux-gnu/libnss3.so" ]; then
  mkdir -p "$DEBS" "$CHLIBS"
  curl -fsSL -o "$DEBS/libnspr4.deb" https://deb.debian.org/debian/pool/main/n/nspr/libnspr4_4.35-1_amd64.deb
  curl -fsSL -o "$DEBS/libnss3.deb" https://deb.debian.org/debian/pool/main/n/nss/libnss3_3.87.1-1+deb12u2_amd64.deb
  dpkg-deb -x "$DEBS/libnspr4.deb" "$CHLIBS"
  dpkg-deb -x "$DEBS/libnss3.deb" "$CHLIBS"
else
  echo "   sudah ada, lewati"
fi
export LD_LIBRARY_PATH="$CHLIBS/usr/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"

# Chrome headless butuh fontconfig. VM kosong kadang tidak punya /etc/fonts,
# jadi buat konfigurasi kecil dari font film di repo.
EKSPOR_FONT=""
if [ ! -f /etc/fonts/fonts.conf ]; then
  mkdir -p /tmp/fontdir /tmp/fontcache
  for f in "$R"/films/*/fonts/*.ttf; do
    [ -f "$f" ] && cp -n "$f" /tmp/fontdir/ 2>/dev/null || true
  done
  {
    echo '<?xml version="1.0"?>'
    echo '<!DOCTYPE fontconfig SYSTEM "fonts.dtd">'
    echo '<fontconfig>'
    [ -d /usr/share/fonts ] && echo '  <dir>/usr/share/fonts</dir>'
    echo '  <dir>/tmp/fontdir</dir>'
    echo '  <cachedir>/tmp/fontcache</cachedir>'
    echo '</fontconfig>'
  } > /tmp/fonts.conf
  EKSPOR_FONT='export FONTCONFIG_FILE="/tmp/fonts.conf"'
  echo "   /etc/fonts tidak ada, fonts.conf dibuat di /tmp/fonts.conf"
else
  echo "   /etc/fonts ada, pakai bawaan sistem"
fi

echo "== 7/8 sambungkan ffmpeg/ffprobe ke lemo/.bin"
mkdir -p "$L/.bin"
ln -sf "$FF" "$L/.bin/ffmpeg"
ln -sf "$R/node_modules/@remotion/compositor-linux-x64-gnu/ffprobe" "$L/.bin/ffprobe"
export PATH="$L/.bin:$PATH"

echo "== 8/8 periksa hasil"
"$L/.bin/ffmpeg" -version | head -1
"$L/.bin/ffprobe" -version | head -1
"$CH" --version
python3 -c "import numpy"

if [ ! -s "$R/kunci-lab.txt" ]; then
  echo "!  kunci-lab.txt belum ada/kosong. Isi sendiri sebelum mengunggah video (jangan di-commit)."
else
  echo "   kunci-lab.txt ada"
fi

cat <<EOF

Siap. Untuk sesi terminal ini, jalankan dulu:
  export PLAYWRIGHT_CHROME="$CH"
export LD_LIBRARY_PATH="$CHLIBS/usr/lib/x86_64-linux-gnu"
${EKSPOR_FONT:+$EKSPOR_FONT
}export PATH="$L/.bin:\$PATH"
File build.sh film sudah mencari Chrome dan ffmpeg sendiri, jadi cukup lemo/.bin yang dibuat skrip ini.
EOF
