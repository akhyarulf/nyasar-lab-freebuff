# Panduan Bikin Video — Akun Freebuff Baru

Langkah dari VM kosong sampai video terunggah. Aturan lengkap ada di `ATURAN-CHANNEL.md`; daftar gaya ada di `GAYA-RUJUKAN.md`.

## 1. Ambil repo

Di terminal VM Freebuff baru:

```sh
git clone https://github.com/akhyarulf/nyasar-lab-freebuff.git
cd nyasar-lab-freebuff
```

## 2. Siapkan VM

```sh
sh scripts/siapkan-vm.sh
```

Skrip ini memasang: paket root (Remotion), Chrome headless, paket Lemo (`playwright-core`, `three`), numpy, ffmpeg (`imageio-ffmpeg`), pustaka Chrome (`libnspr4`, `libnss3`), lalu membuat `lemo/.bin/ffmpeg` dan `lemo/.bin/ffprobe`. Aman dijalankan ulang; yang sudah ada dilewati.

Di akhir skrip ada beberapa baris `export ...`. Jalankan di terminal sesi itu juga (tidak wajib untuk `build.sh`, karena `build.sh` mencari Chrome, `LD_LIBRARY_PATH`, dan `FONTCONFIG_FILE` sendiri; berguna untuk perintah lain):

```sh
export PLAYWRIGHT_CHROME="<path chrome-headless-shell dari output>"
export LD_LIBRARY_PATH="/tmp/chlibs/usr/lib/x86_64-linux-gnu"
export FONTCONFIG_FILE="/tmp/fonts.conf"   # hanya kalau tanda tangan skrip mencetaknya
export PATH="$PWD/lemo/.bin:$PATH"
```

## 3. Siapkan kunci (hanya perlu saat mau unggah)

Dua kunci, keduanya disimpan di Settings → Project settings → Secrets pada Freebuff, tidak pernah di-commit dan tidak pernah ditempel di chat:

- `KUNCI_LAB` — kunci situs untuk menulis katalog. Nilainya sama dengan `env.KUNCI_LAB` di situs. Skrip membacanya langsung dari Secret; tidak perlu menulis berkas.
- `GH_TOKEN` — token GitHub (fine-grained atau classic) dengan izin **Contents: read & write** pada repo ini, untuk mengunggah berkas ke GitHub Releases. Opsional: `GH_REPO` kalau reponya lain.

Kalau hanya membuat video dan belum mau unggah, lewati langkah ini.

## 4. Pilih gaya

- Lihat gambar `lemo/styles/<nama>/poster.jpg` lalu baca `STYLE.md` gaya yang cocok dengan topik.
- Aturan gaya: `lemo/styles/<nama>/STYLE.md`. `DEMO.md` dan `demo/` dibaca setelah treatment selesai, hanya untuk belajar teknik.
- Gaya bertanda ✦ (pakai pembuat gambar AI) dilewati.

## 5. Buat dua folder

Ganti `<slug>` dengan nama pendek tanpa spasi, misalnya `kenapa-itu-biru`.

```sh
mkdir -p videos/<slug> films/<slug>
```

Isi `videos/<slug>/`:

| Berkas | Isi |
|---|---|
| `naskah.txt` | Naskah voice over |
| `voiceover.mp3` | VO manual dari ElevenLabs (nama lain boleh, asal satu-satunya `.mp3` di folder) |
| `timeline.mjs` | Satu sumber data: durasi, teks, kamera, skor, foley, subtitle |

Isi `films/<slug>/` (salin pola dari `films/ke-mana-isi-klosetmu-pergi/`):

| Berkas | Isi |
|---|---|
| `index.html` | Halaman film, memuat `lemo/core/lib.js` dan sesuai gaya |
| `main.js` | Kode gambar sesuai `STYLE.md`; set `window.READY`, `window.DUR`, `window.render(t)`, `window.EV`, `window.TEXTS` |
| `timeline.mjs` | Salinan yang sama dengan `videos/<slug>/timeline.mjs` |
| `mix.py` | Pemanggil mixer `scripts/campur.py` untuk slug ini |
| `build.sh` | Urutan build: events → readcheck → mix → render → mux |
| `CREDITS.md` | Kredit Lemo-Opuscar + perubahan gaya |
| `fonts/`, `assets/` | Font (OFL) dan bahan gaya |

Jebakan:

- `timeline.mjs` ada di dua tempat dan isinya harus sama. Setelah mengubah, salin ulang: `cp videos/<slug>/timeline.mjs films/<slug>/timeline.mjs`.
- `scripts/campur.py` membaca `videos/<slug>/voiceover.mp3`; kalau tidak ada, ia memakai satu-satunya `.mp3` di folder itu, jadi nama unduhan ElevenLabs tidak perlu diganti. `mix.py` di film harus memakai slug yang sama.
- **Dorong ke GitHub tiap video**: begitu `videos/<slug>/` (`naskah.txt`, `FACTS.md`, `TREATMENT.md`) dan `films/<slug>/assets/catatan-vo.txt` jadi, langsung `git add` berkas itu, commit, lalu `sh scripts/dorong.sh`. Jangan tunggu VO atau render. Dorong lagi setelah film dan render selesai. Tiap video baru wajib ada di GitHub.
- Format nama berkas di situs: `<nama-dasar>.mp4` dan poster `.png`.

### Mengirim VO dari HP ke akun Freebuff lain

Chat Freebuff hanya menerima teks. Untuk mp3:

1. Buat VO di ElevenLabs dari naskah, unduh mp3-nya.
2. Di GitHub (web/HP), buka `videos/<slug>/` → **Add file → Upload files** → unggah mp3 dengan nama apa saja → Commit. Kalau foldernya belum ada, buat lewat **Add file → Create new file** dengan path `videos/<slug>/naskah.txt`.
3. Di terminal akun Freebuff: `git pull`. `mix.py`/`scripts/campur.py` otomatis memakai `.mp3` itu.

Kalau agen perlu push (misalnya supaya folder `videos/<slug>/` dan `naskah.txt` muncul di GitHub tanpa koneksi GitHub Freebuff), pakai token yang sama:

```sh
sh scripts/dorong.sh
```

Skrip itu memakai `GH_TOKEN` untuk autentikasi HTTPS tanpa menulis token ke URL atau berkas.

## 6. Periksa bahan

```sh
node scripts/ekspor-timeline.mjs <slug>   # out/timeline-<slug>.json + out/<slug>.srt
node scripts/cek-timeline.mjs <slug>      # cek teks, subtitle, skor, foley
```

Perbaiki semua yang bertanda `BAD` sebelum render.

## 7. Build film

```sh
sh films/<slug>/build.sh
```

Urutannya: `events.mjs` → `readcheck.mjs` → `mix.py` → `video.mjs` (render) → `mux.sh` (mux, loudnorm −14 LUFS, grain). Hasil: `films/<slug>/out/final.mp4`.

Kalau perlu, atur worker: `WORKERS=2 sh films/<slug>/build.sh`. Gaya 3D/WebGL di VM tanpa GPU bisa sangat lambat (software rendering) atau gagal.

Cek hasil sebelum unggah:

```sh
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate -show_entries format=duration -of default=nw=1 films/<slug>/out/final.mp4
```

## 8. Buat poster dan unggah

Poster diambil dari frame film (pakai `still.mjs` Lemo), simpan sebagai PNG.

```sh
python3 scripts/unggah-baru.py films/<slug>/out/final.mp4 poster.png <nama-dasar> "<Judul>" "<Ringkasan>" "<tag1,tag2>"
```

Yang dilakukan skrip:

1. Memeriksa mp4 dengan ffprobe: harus h264, 1080×1920, 30 fps, audio aac. Durasi diambil otomatis.
2. Menolak kalau judul atau slug sudah ada di katalog.
3. Membuat rilis GitHub dengan tag `video/<nama-dasar>`, lalu mengunggah `<nama-dasar>.mp4` dan `<nama-dasar>-poster.png` ke Releases (batas 2 GiB per berkas).
4. Mendaftarkan entri baru di katalog situs dengan tautan video dan poster dari Releases.
5. Memastikan entri masuk dan jumlah katalog bertambah satu.

Situs (`nyasar-lab-video-pt0bm7.freebuff.site`) memutar video dari tautan GitHub Releases lewat rute `/putar?u=...` di worker (supaya iPhone bisa memutar; GitHub mengirim video sebagai `application/octet-stream`). Katalog tetap di situs Freebuff. Setelah push perubahan situs (`situs/`), situs perlu di-deploy ulang (Publish/Deploy) dari panel Freebuff.

Aturan unggah:

- Selalu pakai `unggah-baru.py` untuk video baru. Jangan pakai skrip pengganti entri (`unggah-katalog.py`); jangan hapus video lain.
- Video lama yang sudah ada di R2 Freebuff tetap diputar seperti biasa.
- Aman diulang: kalau katalog sempat gagal, jalankan lagi perintah yang sama; rilis dan lampiran yang sudah ada dipakai ulang.
- Cek hasil: buka `https://nyasar-lab-video-pt0bm7.freebuff.site`, pastikan video baru muncul, bisa diputar, dan video lama tetap ada.

## Masalah yang sering muncul

| Gejala | Perbaikan |
|---|---|
| Chrome gagal start / pustaka tidak ketemu | Jalankan ulang `sh scripts/siapkan-vm.sh`; pastikan `LD_LIBRARY_PATH=/tmp/chlibs/usr/lib/x86_64-linux-gnu` |
| Chrome mati dengan pesan `SkFontMgr_FontConfigInterface ... Not implemented` | Sistem tidak punya `/etc/fonts`. Skrip `siapkan-vm.sh` versi baru membuat `/tmp/fonts.conf`; jalankan ulang lalu `export FONTCONFIG_FILE=/tmp/fonts.conf` |
| `lemo/.bin/ffmpeg` tidak ada | `sh scripts/siapkan-vm.sh` |
| `voiceover ... lebih panjang dari DUR` | Perpanjang `DUR` di `timeline.mjs` |
| Onggah ditolak 401 | Pastikan Secret `KUNCI_LAB` berisi kunci yang benar dan sama dengan situs |
| `GH_TOKEN belum diisi` | Simpan token GitHub di Secrets dengan nama `GH_TOKEN` (izin Contents: read & write) |
| `judul sudah ada di katalog` | Pakai judul lain; jangan menimpa video lama |
| Layar render kosong di gaya WebGL | Coba tanpa gaya WebGL, atau set `LEMO_ANGLE=default`; VM ini tanpa GPU |
