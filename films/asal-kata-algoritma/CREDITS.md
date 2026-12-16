# Kredit film — "Kenapa Ilmu Hitung Kita Sebut Algoritma?" (Chalkboard, mesin Lemo)

## Lemo-Opuscar
- Gaya **Chalkboard**: dokumen `STYLE.md`/`DEMO.md` dan kode demo asalnya di `lemo/styles/chalkboard/`
  dari [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) oleh Lemomo / LemoLab.
  Dokumen dan gaya berlisensi **CC BY-NC 4.0**.
- Mesin **core/** (`lib.js`, `render/video.mjs`, `render/still.mjs`, `render/events.mjs`, `render/readcheck.mjs`,
  `render/mux.sh`, `audio/*`) dan berkas mesin kapur (`js/chalk.js`, `js/hand.js`, `js/stage.js`, `js/r2d.js`,
  `js/props.js`, `js/hz.js`) berasal dari repo yang sama, kode berlisensi **MIT**.
- Lisensi lengkap ada di `lemo/LICENSE`.

## Perubahan dari Lemo
- Format vertikal 1080×1920 (bawaan demo lanskap 1920×1080).
- Papan dipakai sebagai satu kolom vertikal; panel geser dan papan belakang tidak dipakai.
- Semua tulisan papan memakai huruf Latin bahasa Indonesia (SVG font EMS), bukan goresan karakter Tionghoa.
- Satu kali hapus kain (write–wipe–rewrite) untuk babak perubahan nama.
- Naskah, voice over manual (ElevenLabs), jeda VO yang dipadatkan, skor, foley, waktu, teks, tata letak, dan
  halaman film (`index.html`, `main.js`, `timeline.mjs`) adalah milik Nyasar Lab.
- Suara dicampur dengan mixer kita `scripts/campur.py` (bukan `audio.py` demo), lalu dinormalkan oleh
  `lemo/core/render/mux.sh` (Lemo) ke −14 LUFS dengan grain.

## Font (SIL Open Font License 1.1, di `fonts/`)
- EMS Delight, EMS Casual Hand — Sheldon B. Michaels / Windell H. Oskay (svg-fonts)
- Architects Daughter — Kimberly Geswein

## Aset
- `assets/logo.png` — logo lama Nyasar Lab.
- `videos/asal-kata-algoritma/voiceover.mp3` — VO manual "Kenapa Ilmu Hitung Kita Sebut Algoritma?" (ElevenLabs, Putra).
- `assets/` tidak memuat gambar atau suara berlisensi lain.
