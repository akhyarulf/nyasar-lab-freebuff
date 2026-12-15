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

Di akhir skrip ada tiga baris `export ...`. Jalankan di terminal sesi itu juga (tidak wajib untuk `build.sh`, tapi berguna untuk perintah lain):

```sh
export PLAYWRIGHT_CHROME="<path chrome-headless-shell dari output>"
export LD_LIBRARY_PATH="/tmp/chlibs/usr/lib/x86_64-linux-gnu"
export PATH="$PWD/lemo/.bin:$PATH"
```

## 3. Siapkan kunci lab

`kunci-lab.txt` tidak ikut git. Ambil kuncinya dari penyimpanan pribadi kamu (atau Secrets Freebuff), lalu tulis ke file:

```sh
printf '%s\n' 'ISI-KUNCI' > kunci-lab.txt
```

File ini sudah masuk `.gitignore`. Jangan pernah di-commit dan jangan ditempel di chat.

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
| `voiceover.mp3` | VO manual dari ElevenLabs |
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
- `scripts/campur.py` membaca `videos/<slug>/voiceover.mp3`; `mix.py` di film harus memakai slug yang sama.
- Format nama berkas di situs: `<nama-dasar>.mp4` dan poster `.png`.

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
python3 scripts/unggah-baru.py films/<slug>/out/final.mp4 poster.png <nama-dasar> "<Judul>" "<Ringkasan>" "<tag1,tag2>" <durasi-detik>
```

Aturan unggah:

- Selalu pakai `unggah-baru.py` untuk video baru. Jangan pakai skrip pengganti entri; jangan hapus video lain.
- Cek hasil: buka `https://nyasar-lab-video-pt0bm7.freebuff.site`, pastikan video baru muncul dan video lama tetap ada.

## Masalah yang sering muncul

| Gejala | Perbaikan |
|---|---|
| Chrome gagal start / pustaka tidak ketemu | Jalankan ulang `sh scripts/siapkan-vm.sh`; pastikan `LD_LIBRARY_PATH=/tmp/chlibs/usr/lib/x86_64-linux-gnu` |
| `lemo/.bin/ffmpeg` tidak ada | `sh scripts/siapkan-vm.sh` |
| `voiceover ... lebih panjang dari DUR` | Perpanjang `DUR` di `timeline.mjs` |
| Onggah ditolak 401 | Isi `kunci-lab.txt` dengan kunci yang benar |
| Layar render kosong di gaya WebGL | Coba tanpa gaya WebGL, atau set `LEMO_ANGLE=default`; VM ini tanpa GPU |
