# Kredit film — "Kenapa Jawa Padat?" (Mid-century Cartoon, mesin Lemo)

## Lemo-Opuscar
- Gaya **Mid-century Cartoon**: dokumen `STYLE.md`/`DEMO.md` dan mesin gambar (`engine.js`: RNG, easing, `shape`, `ink`, `plane`, `text`, `fit`, `arrow`, ornamen, `paperFinish`, register `REG`) berasal dari
  [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) oleh Lemomo / LemoLab.
  Dokumen dan gaya berlisensi **CC BY-NC 4.0**; kode **MIT**.
- `chars.js` diadaptasi dari presenter demo (`demo/engine/chars.js`, June): geometri tangan empat jari, sendi lengan, kepala dengan hidung menyatu garis wajah, dan ekspresi.
- Lisensi lengkap ada di `lemo/LICENSE`.

## Perubahan dari Lemo
- Format vertikal 1080×1920, 30 fps (gaya aslinya 16:9).
- Tokoh baru **Danu**, pemandu remaja: peci hitam, rambut pendek, kemeja mustard lengan pendek bermotif titik dan bintang turquoise, celana navy, sandal jepit, tangan empat jari, dan **tongkat kayu penunjuk** krem berujung coral (330 satuan lokal). Ekspresi: netral, penasaran, fokus, senang, kedip; tangan: terbuka, menunjuk, datar, genggam, satu, dua, tiga jari. Danu tampil di semua bidikan P1–P8.
- Bukan kartu panduan produk: film ini penjelasan fakta dan sejarah. Semua gambar dibuat sendiri dengan mesin gaya: peta Indonesia potongan kertas (Jawa coral menyala), panampang gunung api berasap dan berlava, sawah berjajar, kartu tahun 1830, ikon kopi–tebu–nila, kapal, papan nama empat kota, gedung pabrik/kampus/kantor, warga kecil berjalan, grafik batang kepadatan, tiga medali penutup.
- Warna: kertas krem `#f3ead8`, tinta `#2a2420`, laut biru bubuk `#dfe6e4`, daratan mustard `#d9a441`, Jawa coral `#d9573f`, sawah turquoise `#3e9c98`; latar halaman berganti: krem, biru bubuk, hijau zaitun, plum, biru tua, krem, plum muda, krem.
- Teks layar bahasa Indonesia: Oleo Script Bold (kicker), Alfa Slab One (judul, kartu babak, angka), Jost 500/600 (label, subtitle). Subtitle di bawah tengah dalam kartu kertas krem bergaris tinta dengan bintang kecil berputar di ujung, Jost 500 40 px, maksimal dua baris.
- Logo lama Nyasar Lab (`assets/logo.png`) tampil di kanan atas kartu penutup; kartu penutup diam ≥ 4 detik. Tidak ada baris kredit di layar; kredit Lemo-Opuscar ada di deskripsi akun dan berkas ini.
- Suara: VO manual ElevenLabs (satu bacaan penuh, digeser 0,40 dtk di `vo.py`), skor combo cool-jazz dan foley disintesis sendiri lewat `scripts/campur.py` (instrumen box, harp, spic, bsn; foley slide, stamp, drop, tick, click, letter, flow, rattle; ambience room), lalu mux `lemo/core/render/mux.sh` ke −14 LUFS dengan grain 4. Ada dua hening musik: sebelum kartu tahun 1830 dan sebelum batang grafik mencapai puncak.
- Naskah, fakta, waktu, teks, tata letak, skor, dan `timeline.mjs` milik Nyasar Lab.

## Font (SIL Open Font License 1.1, di `fonts/`)
- Oleo Script Regular dan Bold — Robert Leuschke (OFL-oleoscript.txt)
- Alfa Slab One — JM Solé (OFL-alfaslabone.txt)
- Jost — Owen Earl (OFL-jost.txt)

## Aset
- `assets/logo.png` — logo lama Nyasar Lab (tidak diubah).
- Naskah dan fakta di `videos/kenapa-jawa-padat/` (`naskah.txt`, `FACTS.md`, `TREATMENT.md`).
- Rekaman VO manual ElevenLabs ada di `videos/kenapa-jawa-padat/` (nama unduhan asli); `vo.py` menggesernya ke `videos/kenapa-jawa-padat/voiceover.mp3`. Suara tidak diubah.
