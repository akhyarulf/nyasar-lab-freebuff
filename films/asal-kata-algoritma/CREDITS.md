# Kredit film — "Kenapa Ilmu Hitung Kita Sebut Algoritma?" (Chalkboard, mesin Lemo)

## Lemo-Opuscar
- Gaya **Chalkboard**: dokumen `STYLE.md`/`DEMO.md` dan kode demo asalnya di `lemo/styles/chalkboard/`
  dari [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) oleh Lemomo / LemoLab.
  Dokumen dan gaya berlisensi **CC BY-NC 4.0**.
- Mesin **core/** (`lib.js`, `render/video.mjs`, `render/still.mjs`, `render/events.mjs`, `render/readcheck.mjs`,
  `render/mux.sh`, `audio/*`) dan berkas mesin kapur (`js/chalk.js`, `js/hand.js`, `js/stage.js`, `js/r2d.js`,
  `js/props.js`, `js/hz.js`, `js/post.js`) berasal dari repo yang sama, kode berlisensi **MIT**.
- Lisensi lengkap ada di `lemo/LICENSE`.

## Perubahan dari Lemo
- Format vertikal 1080×1920 (bawaan demo lanskap 1920×1080).
- Halaman film (`main.js`) mengikuti alur demo Chalkboard: papan, dinding, bingkai, dan baki dibakar sekali dari
  `stage.js`; tulisan memakai `hand.js`/`chalk.js` dengan font EMS; sapuan kain basah yang mengering di pembuka;
  satu kali hapus kain (write–wipe–rewrite); kamera eases antarbidikan; butir kapur di ujung tulisan (`drawFront`);
  grain slate soft-light; cahaya jendela; pass WebGL `post.js` (blur gerak kamera, vignette, grade, dither);
  lalu bidikan lebar dinding kelas di penutup.
- Papan 6400×1700 dipotong menjadi satu kolom tegak; panel geser dan papan belakang tidak dipakai.
- Semua tulisan papan memakai huruf Latin bahasa Indonesia (SVG font EMS), bukan goresan karakter Tionghoa.
- Huruf kapur: putih untuk struktur, oranye untuk komponen yang dilacak (`Algor-` pada semua bentuk kata),
  kuning pucat untuk catatan tangan anak ("dari nama orang?").
- Jam dinding (`stage.js`) digeser dari tengah papan (x 3200) ke kolom film (x 1600) supaya masuk bingkai vertikal saat kamera mundur.
- Kameranya bergeser turun mengikuti pelajaran dan mendekat di tiap kata; bidikan lebar penutup memuat papan, baki, jam dinding, dinding, dan papan nama logo.
- Catatan tangan anak diperbesar dan dipertebal; label `= cara berhitung` ditambahkan di bawah `Algorisme`; gambar tiga buku digambar ulang (sampul miring, punggung, garis halaman).
- `js/hand.js` `writeLatin` menerima opsi `skip` dan `press` (dipakai untuk catatan anak).
- Logo lama Nyasar Lab dipasang sebagai papan nama di dinding bawah papan (terlihat saat kamera mundur).
- Subtitle memakai font B612 pada piring gelap di atas area aman bawah.
- Naskah, voice over manual (ElevenLabs), jeda VO yang dipadatkan, skor, foley, waktu, teks, tata letak,
  dan `timeline.mjs` adalah milik Nyasar Lab.
- Suara dicampur dengan mixer kita `scripts/campur.py` (bukan `audio.py` demo), lalu dinormalkan oleh
  `lemo/core/render/mux.sh` (Lemo) ke −14 LUFS dengan grain.

## Font (SIL Open Font License 1.1, di `fonts/`)
- EMS Delight, EMS Casual Hand — Sheldon B. Michaels / Windell H. Oskay (svg-fonts)
- B612 — Airbus / Intactile DESIGN
- Architects Daughter — Kimberly Geswein (tidak dipakai lagi, sisa versi lama)

## Aset
- `assets/logo.png` — logo lama Nyasar Lab.
- `videos/asal-kata-algoritma/voiceover.mp3` — VO manual "Kenapa Ilmu Hitung Kita Sebut Algoritma?" (ElevenLabs, Putra).
- `assets/` tidak memuat gambar atau suara berlisensi lain.
