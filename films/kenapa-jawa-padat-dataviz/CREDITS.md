# Kredit film — "Kenapa Jawa Padat?" versi Data Storytelling (Dataviz, mesin Lemo)

Versi kedua film "Kenapa Jawa Padat?" dengan VO yang sama. Gaya Mid-century Cartoon tetap jadi versi utama.

## Lemo-Opuscar
- Gaya **Data Storytelling (Dataviz)**: dokumen `STYLE.md`/`DEMO.md` dan mesin gambar (`engine.js`: kertas, kamera 2D, `pencilStroke`, `inkShape`, `handText`, `setType`, `dataDot`, `drawPencil`, `caption`) berasal dari [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) oleh Lemomo / LemoLab. Dokumen dan gaya berlisensi **CC BY-NC 4.0**; kode **MIT**.
- Lisensi lengkap ada di `lemo/LICENSE`.

## Perubahan dari Lemo
- Format vertikal 1080×1920, 30 fps (demo 1920×1080). `engine.js` diubah: `setSize` untuk ukuran kanvas vertikal.
- Isi baru: topik penduduk Jawa dari `videos/kenapa-jawa-padat/FACTS.md`; naskah dan VO bahasa Indonesia sendiri (VO manual ElevenLabs yang sama dengan versi Mid-century Cartoon).
- Satu lembar kertas tinggi berisi enam slab; kamera turun dari slab ke slab (tanpa potongan keras).
- Grafik: peta Jawa garis pensil dengan penggaris ±1.000 km; waffle daratan 10×10 (7 kotak merah); waffle penduduk 10×10 (56 titik merah, 158 juta jiwa); 100 titik gunung api (25 merah = aktif); batang sawah 42% / 58%; garis waktu 1800–1900 dengan tanda 1830; peta empat kota; batang kepadatan 1.199 vs 141 jiwa/km² dibagi delapan potong (±8×); tiga catatan penutup.
- Kartu penutup: judul, tiga catatan, logo lama Nyasar Lab (`assets/logo.png`), baris sumber data kecil. Tanpa baris kredit di layar (kredit di deskripsi akun dan berkas ini).
- Teks layar bahasa Indonesia: Newsreader (judul, caption), Caveat (tulisan tangan), IBM Plex Mono (label, tick).
- Suara: skor sonifikasi (box = titik, bsn, harp) dan foley pensil/kertas lewat `scripts/campur.py`, hening 38,00–38,30 dan 70,35–70,65, mux `lemo/core/render/mux.sh` ke −14 LUFS dengan grain 0.
- Naskah, fakta, waktu, teks, tata letak, skor, dan `timeline.mjs` milik Nyasar Lab.

## Font (SIL Open Font License 1.1, di `fonts/`)
- Newsreader — Production Type (newsreader_OFL.txt)
- Caveat — Impallari Type (caveat_OFL.txt)
- IBM Plex Mono — IBM (ibmplexmono_OFL.txt)

## Aset
- `assets/logo.png` — logo lama Nyasar Lab (tidak diubah).
- `videos/kenapa-jawa-padat-dataviz/`: `naskah.txt`, `FACTS.md`, `TREATMENT.md`, `voiceover.mp3` (salinan VO manual yang sama dengan film pertama), `timeline.mjs`.
