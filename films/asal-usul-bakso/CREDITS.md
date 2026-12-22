# Kredit film — "Kenapa Bakso Disebut Bakso?" (Watercolor Brush, mesin Lemo)

## Lemo-Opuscar
- Gaya **Watercolor Brush**: dokumen `STYLE.md`/`DEMO.md` dan mesin gambar (`engine.js`: RNG, easing, noise, kuas `mk`/`drawS`/`drawList`/`sprite`, `clump`, `edgeOf`, `washPoly`) berasal dari
  [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) oleh Lemomo / LemoLab.
  Dokumen dan gaya berlisensi **CC BY-NC 4.0**; kode **MIT**.
- Lisensi lengkap ada di `lemo/LICENSE`.

## Perubahan dari Lemo
- Format vertikal 1080×1920, 30 fps (bawaan gaya 16:9 60 fps; 30 fps mengikuti aturan channel). Kertas serat `paper.jpg` dibuat ulang untuk 1080×1920 (`paper.py`, diadaptasi dari `paper.py` demo).
- Bukan halaman jurnal naturalis dan bukan peta benua: satu lembar kertas catatan dapur yang halamannya berganti lewat kabut kertas naik (tanpa potongan keras). Kamera hanya mendorong pelan (3,5 %) tiap halaman; tidak ada dolly panorama.
- Semua subjek dibuat sendiri dengan sapuan kuas: mangkuk bakso (rim, kuah, mie, bakso, daun, uap), piring sambal, mangkuk tepung tapioka, peta cat air (laut, daratan Tiongkok dan Nusantara, rute putus-putus, perahu jung), gerobak bakso, mangkuk restoran.
- Aksen tunggal vermilion `#cf4f2c` hanya untuk cap "BAKSO" (kecil di halaman judul, besar di penutup). Warna sambal memakai terakota `#b8542f`/`#9c3e24`, bukan aksen.
- Teks layar bahasa Indonesia: Cormorant Garamond (judul, subtitle italic), Caveat (catatan tangan dengan garis penunjuk), IBM Plex Mono (kicker). Tidak memakai font CJK karena tidak ada aksara CJK di film.
- Subtitle di bawah tengah, serif italic 46 px, dua baris maksimal, halo warna kertas, tanpa kotak; tidak ada baris bahasa kedua.
- Logo lama Nyasar Lab (`assets/logo.png`) tampil di kanan atas pada penutup. Baris kredit layar dihapus 22 Desember 2026; kredit cukup di `CREDITS.md` dan deskripsi akun.
- Judul kembali dan cap penutup adalah milik Nyasar Lab (bawaan demo: judul + kartu peta + tanda tangan LemoLab, tidak dipakai). Naskah, waktu, teks, tata letak, skor, foley, dan `timeline.mjs` milik Nyasar Lab.
- Suara memakai mixer kita `scripts/campur.py` (instrumen box, harp, spic, bsn; foley slide, drop, click, tick, letter, stamp), lalu mux `lemo/core/render/mux.sh` ke −14 LUFS tanpa grain.

## Font (SIL Open Font License 1.1, di `fonts/`)
- Cormorant Garamond (variabel dan italic) — Christian Thalmann (OFL-cormorantgaramond.txt)
- Caveat — Impallari Type (OFL-caveat.txt)
- IBM Plex Mono — IBM Corp (OFL-ibmplexmono.txt)

## Aset
- `assets/logo.png` — logo lama Nyasar Lab (tidak diubah).
- `paper.jpg` — dibuat oleh `paper.py` (numpy + Pillow).
- Naskah dan fakta di `videos/asal-usul-bakso/` (`naskah.txt`, `FACTS.md`, `TREATMENT.md`).
- VO manual ElevenLabs (satu bacaan penuh) ada di `assets/vo-mentah.mp3`; `vo.py` memotong celah antarkalimat dan memasang tiap kalimat di waktu ucapan timeline, hasilnya `videos/asal-usul-bakso/voiceover.mp3`. Suara tidak diubah.
