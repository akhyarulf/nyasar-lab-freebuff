# Kredit film — "Kenapa Ilmu Hitung Kita Sebut Algoritma?" (Stick-figure Explainer, mesin Lemo)

## Lemo-Opuscar
- Gaya **Stick-figure Explainer**: dokumen `STYLE.md`/`DEMO.md` dan kode demo asalnya di `lemo/styles/stick-explainer/`
  dari [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) oleh Lemomo / LemoLab.
  Dokumen dan gaya berlisensi **CC BY-NC 4.0**.
- Mesin **core/** (`render/video.mjs`, `render/still.mjs`, `render/events.mjs`, `render/readcheck.mjs`, `render/mux.sh`, `lib.js`)
  berasal dari repo yang sama, kode berlisensi **MIT**.
- Lisensi lengkap ada di `lemo/LICENSE`.

## Perubahan dari Lemo
- Format vertikal 1080×1920, 30 fps (bawaan gaya 16:9 60 fps; 30 fps mengikuti aturan channel).
- Satu dunia datar: garis sistem horizontal di layar, 11 orang stik even-hose (rangka, pegas pop-in, tangan berpegangan
  jadi satu lengkung, ujung lengan bulat) berdiri di atasnya. Kamera bergeser dan mundur mengikuti alur cerita.
- Tokoh dan peran: Al-Khwarizmi (figur aksen merah-oranye), empat ulama Baitul Hikmah di kirinya, empat penerjemah Latin
  dan satu penerus di kanannya, dan "kamu" di ujung kanan. Aksen hanya punya satu arti: Al-Khwarizmi dan namanya yang menjalar.
- Properti baru: buku (sampul kertas bergaris punggung) yang muncul di dada, menyeberang lewat tangan ke Al-Khwarizmi,
  lalu tumpuk di sampingnya; buku besar di tangan Al-Khwarizmi; angka 1–9 dan angka nol besar; nomor langkah 1–4.
- Alur adegan mengikuti naskah Al-Khwarizmi, bukan cerita demo: pertanyaan → Baghdad dan nama → Baitul Hikmah dan buku →
  buku hitung, angka India, nol → bahasa Latin dan ejaan Algoritmi → algorisme dan algoritma → denyut aksen menjalar
  ke seluruh barisan di penutup.
- Semua tulisan layar memakai bahasa Indonesia dan satu font Latin Jost (gaya demo memakai Jost + Noto Sans SC);
  subtitle satu baris bahasa Indonesia di kiri bawah dengan palang aksen, tanpa kotak.
- Logo lama Nyasar Lab (`assets/logo.png`) tampil di kanan atas pada penutup. Baris kredit layar dihapus 22 Desember 2026; kredit cukup di `CREDITS.md` dan deskripsi akun.
- Naskah, voice over manual (ElevenLabs, berkas lama yang sama), skor, foley, waktu, teks, tata letak, dan `timeline.mjs`
  adalah milik Nyasar Lab.
- Suara memakai mixer kita `scripts/campur.py` dengan instrumen yang tersedia (box, harp, spic, bsn) dan foley yang ada
  (slide, drop, click, tick, letter), lalu dinormalkan `lemo/core/render/mux.sh` ke −14 LUFS tanpa grain (kertas bersih).

## Font (SIL Open Font License 1.1, di `fonts/`)
- Jost — Owen Earl / indestructible type* (OFL-jost.txt)

## Aset
- `assets/logo.png` — logo lama Nyasar Lab (tidak diubah).
- `videos/asal-kata-algoritma-stick/voiceover.mp3` — VO manual "Kenapa Ilmu Hitung Kita Sebut Algoritma?" (ElevenLabs, Putra).
- `assets/` tidak memuat gambar atau suara berlisensi lain.
