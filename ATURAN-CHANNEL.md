# Aturan Channel Nyasar Lab — mesin Lemo

Berlaku untuk semua video baru. Aturan lama (diorama 3D dengan Remotion dan rujukan skill) sudah tidak dipakai.

Mesin gambar, render, dan mux memakai pustaka **Lemo-Opuscar** di folder `lemo/`. Yang tetap milik kita: naskah, fakta, voice over manual, campuran suara, dan semua keputusan kreatif.

---

## 1. Identitas channel

Nyasar Lab membuat video penjelasan pendek: sains, sejarah, atau fakta lain. Satu pertanyaan, satu gaya gambar dari pustaka Lemo-Opuscar, satu jawaban yang terlihat.

Tiga pengenal yang harus ada di tiap video:

1. **Logo lama** Nyasar Lab (`nyasarlab-logo.png`) di penutup.
2. **Naskah bahasa Indonesia ngobrol**, dibuka dengan pertanyaan.
3. **Kredit Lemo-Opuscar** di `CREDITS.md` film. Sudah disebut di deskripsi akun, jadi tidak perlu ditulis di video atau di caption.

---

## 2. Yang tetap (tidak boleh berubah)

- Tanpa API AI.
- Voice over manual dari ElevenLabs, bukan TTS otomatis.
- Caption tanpa tautan.
- Angka di naskah dan subtitle ditulis dengan huruf.
- Kata "lho" dilarang.
- Kunci lab tidak pernah muncul di chat, di berkas, atau di video.
- Logo lama tetap `nyasarlab-logo.png`.
- Unggah tidak menghapus video lain.

---

## 3. Format teknis

- Vertikal **1080×1920**, **30 fps**.
- Durasi **60–120 detik** (target sekitar 90 detik; boleh ada ekor hening setelah VO selesai).
- Video H.264, 30 fps tetap (format piksel mengikuti keluaran Lemo, bawaan `yuvj420p`).
- Audio AAC 48 kHz; target **−14 LUFS**, LRA ≤ 11, true peak ≤ −1 dBTP (diatur oleh `lemo/core/render/mux.sh`).
- Font dan gambar yang dipakai ada di folder film, bukan tautan internet saat render.

---

## 4. Gaya

- Satu video satu gaya dari pustaka Lemo (`lemo/styles/`).
- Baca `STYLE.md` gaya itu **sebelum** menulis treatment.
- Tulis treatment dulu: tiga calon struktur, pilih satu, logline, shot list, beat sheet, desain bunyi, subtitle. Baru buka `DEMO.md` untuk belajar teknik, bukan untuk meniru isi demo.
- Catat semua adaptasi gaya di `CREDITS.md` film.
- Kredit: dokumen dan gaya Lemo-Opuscar berlisensi **CC BY-NC 4.0**; kode **MIT**. Kredit sudah ada di deskripsi akun; catat Lemo-Opuscar dan perubahan yang dilakukan di `CREDITS.md`. Tidak perlu baris kredit di layar maupun di caption.
- Gaya yang tersedia: 99 gaya di `lemo/styles/` (pustaka Lemo-Opuscar lengkap), lihat `GAYA-RUJUKAN.md`. Belum ada gaya yang dikunci; boleh eksplor.

---

## 5. Alur satu video (full Lemo)

1. **Topik dan naskah** — tulis `naskah.txt`, cek klaim, catat sumber di `FACTS.md`.
2. **VO** — buat manual di ElevenLabs, simpan ke `films/<slug>/assets/voiceover.mp3`.
3. **Treatment** — tulis di `TREATMENT.md`: struktur, logline, benchmark, shot list, beat sheet, bunyi, judul dan subtitle.
   - **Dorong ke GitHub segera**: begitu folder `videos/<slug>/` (`naskah.txt`, `FACTS.md`, `TREATMENT.md`) dan `films/<slug>/assets/catatan-vo.txt` jadi, commit lalu push dengan `sh scripts/dorong.sh` — jangan tunggu VO atau render. Tiap video baru harus langsung ada di GitHub. Dorong lagi setelah film dan render selesai.
4. **Film** — folder `films/<slug>/` berisi:
   - `index.html` dan `main.js` — halaman gambar Canvas 2D dengan kontrak halaman Lemo.
   - `timeline.mjs` — satu sumber semua waktu, kamera, cue, teks, label, skor, event, ambience.
   - `fonts/`, `assets/`, `CREDITS.md`, `build.sh`, `mix.py`.
5. **Periksa sebelum render**:
   - `node lemo/core/render/events.mjs films/<slug> --size 1080x1920 --out films/<slug>/events.json`
   - `node lemo/core/render/readcheck.mjs films/<slug> --step 0.04 --size 1080x1920`
   - `node scripts/cek-timeline.mjs <slug>` (bila naskah dan SRT dicek dari timeline)
   - `node lemo/core/render/still.mjs films/<slug> 2 10 20 42.7 --out <folder>` untuk still di beberapa detik; lihat sendiri, cocokkan dengan treatment.
6. **Suara** — campur skor, foley, ambience, dan VO lewat `mix.py` film menjadi `mix.wav` (VO di tempat yang sama dengan timeline; musik dan foley di bawah VO).
7. **Render gambar** —
   `node lemo/core/render/video.mjs films/<slug> --size 1080x1920 --fps 30 --workers 3 --out films/<slug>/out/video-raw.mp4`
8. **Mux** —
   `sh lemo/core/render/mux.sh films/<slug>/out/video-raw.mp4 films/<slug>/mix.wav films/<slug>/out/final.mp4 30 2`
9. **Unggah** — entri baru: `python3 scripts/unggah-baru.py <mp4> <poster.png> <nama-dasar> "<Judul>" "<Ringkasan>" "<tag1,tag2>"`. Video dan poster masuk ke GitHub Releases; katalog tetap di situs Freebuff. Jangan menghapus entri lain. Skrip pengganti entri hanya untuk darurat oleh pemilik.

Semua langkah 5–8 bisa dijalankan sekaligus dengan `sh films/<slug>/build.sh` (dari root repo).

---

## 6. Kontrak halaman film (Lemo)

- Halaman menyediakan `window.READY`, `window.render(t)` (harus deterministik untuk tiap t), `window.DUR`, `window.EV`, dan `window.TEXTS(t)`.
- Semua waktu, teks, kamera, label, skor, dan event ada di `timeline.mjs`. Halaman hanya menggambar keadaan pada detik `t`.
- Aset dan font dimuat dari folder film sendiri. Tidak ada permintaan jaringan atau API saat render.
- Ukuran kanvas mengikuti ukuran layar yang diminta mesin render.

---

## 7. Naskah dan subtitle

- Panjang **60–120 detik**, sekitar **150–280 kata**.
- Kalimat pertama pertanyaan. Bahasa ngobrol: "kamu", "nih", "ternyata". Tanpa "lho".
- Angka dan satuan ditulis dengan huruf di naskah dan subtitle.
- Subtitle mengikuti ucapan VO; teks pada gambar mengikuti kaidah gaya (angka notasi gambar boleh dipakai di lembar/gambar, tidak dibacakan).
- Caption unggahan: judul, ringkasan satu sampai dua kalimat, tiga sampai enam tag, tanpa tautan. Tidak perlu kredit Lemo-Opuscar (sudah di deskripsi akun).

---

## 8. Suara

- VO manual, ditaruh di tempat yang sama dengan timeline.
- Skor, foley, dan ambience dibuat sendiri oleh film (saat ini lewat `mix.py` film → `scripts/campur.py`). Alat audio Lemo (`lemo/core/audio/`: `sfx.py`, `sampler.py`, `pluck.py`) boleh dipakai bila cocok.
- Musik dan foley diturunkan di bawah VO.
- Target akhir di mux: −14 LUFS, LRA ≤ 11, puncak ≤ −1 dBTP.

---

## 9. Larangan

- Jangan memakai API AI.
- Jangan menaruh tautan di caption.
- Jangan memakai kata "lho".
- Jangan menghapus video lain saat unggah.
- Jangan memakai gaya Lemo-Opuscar tanpa kredit dan tanpa catatan perubahan.
- Jangan memakai aset (font, gambar, suara) tanpa lisensi yang jelas; catat semua di `CREDITS.md`.
- Jangan mengubah logo lama.

---

## 10. Aturan unggah dan simpan berkas

- **Video dan poster** disimpan di GitHub Releases repo ini (satu rilis per video, tag `video/<nama-dasar>`). Batas per berkas di bawah 2 GiB; ukuran video tidak perlu dikecilkan demi kuota.
- **Katalog dan situs** tetap di Freebuff (`nyasar-lab-video-pt0bm7.freebuff.site`, berkas `situs/`). Entri katalog menyimpan tautan video (`sumber`) dan poster dari Releases.
- **Pemutaran film di iPhone**: GitHub Releases mengirim berkas sebagai `application/octet-stream`, jadi Safari iPhone menolaknya. Situs memutar tautan Releases lewat rute `/putar?u=...` di worker; worker mengambil ulang berkas lalu mengirimnya sebagai `video/mp4` dengan dukungan Range. Jangan menautkan video Releases langsung ke elemen `<video>`.
- **GitHub tiap video**: setiap video baru wajib di-commit dan di-push ke GitHub (`sh scripts/dorong.sh`) segera setelah naskah, fakta, treatment, dan catatan VO jadi, lalu sekali lagi setelah film selesai. Jangan biarkan bahan video hanya ada di VM.
- **Kunci**: `KUNCI_LAB` (katalog situs; skrip membacanya dari Secret, cadangannya `kunci-lab.txt`) dan `GH_TOKEN` (GitHub Releases dan push; pakai `sh scripts/dorong.sh`) hanya di Secrets Freebuff. Tidak pernah di chat, dokumen, atau commit.
- **Nama**: `<nama-dasar>` huruf kecil, angka, tanda hubung. Judul dan slug tidak boleh sama dengan entri lain; skrip menolak duplikat.
- **Jangan** menimpa, mengganti, atau menghapus entri lain saat unggah. Hapus entri hanya lewat halaman kelola oleh pemilik.
- **Format final**: h264, 1080×1920, 30 fps, audio aac, mux −14 LUFS. Skrip menolak berkas yang tidak sesuai.
- Setelah mengubah `situs/`, deploy ulang situs dari panel Freebuff.

---

## 11. Periksa sebelum unggah

1. Durasi, fps, ukuran, codec, dan audio final sesuai format (cek dengan `ffprobe`).
2. Loudness dan puncak sesuai target.
3. Teks lolos `readcheck`; subtitle tidak menabrak unsur penting.
4. Still di awal, tengah, akhir sudah dilihat.
5. Kredit Lemo-Opuscar ada di deskripsi akun, perubahan gaya dan lisensi semua aset tercatat di `CREDITS.md`.
6. Jumlah entri katalog bertambah satu setelah unggah, dan video lama tetap ada.
