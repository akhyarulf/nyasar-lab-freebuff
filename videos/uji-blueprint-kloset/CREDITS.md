# Kredit — Ke Mana Isi Klosetmu Pergi? (Blueprint)

## Gaya visual
- **Blueprint** — dari pustaka gaya **Lemo-Opuscar** (`styles/blueprint/STYLE.md`, `DEMO.md`), lisensi **CC BY-NC 4.0** untuk prompt dan gaya.
- **Diubah** (lihat juga bagian 10 `TREATMENT.md`):
  - format potret 1080×1920, 30 fps (gaya asli 1920×1080, 24 fps); lembar potret 1200×2600;
  - topik tangki septik dengan voice over bahasa Indonesia yang sudah ada, bukan penangkap awan;
  - struktur satu lembar yang dibuka lapis demi lapis → garis potong → dua syarat → gagal → cap;
  - kertas sianotipe dibuat sebagai PNG sendiri (SVG + noise + lipatan, `scripts/kertas-blueprint.py`), bukan shader WebGL;
  - subtitle "catatan gambar" (pelat NOTE / n) berisi seluruh VO;
  - skor, foley, ambience disintesis sendiri dengan numpy (`scripts/campur.py`) mengikuti daftar nada & event di `timeline.mjs`;
  - cap merah "WAJIB DISEDOT" dan blok judul dengan logo Nyasar Lab.

## Suara
- Voice over: VO lama `ke-mana-isi-klosetmu-pergi` (dibuat dengan ElevenLabs pada produksi sebelumnya), dipakai ulang tanpa diubah.
- Musik & efek suara: sintesis sendiri (harpsichord, bassoon, spiccato, celesta; foley pena, kertas, tetesan, sedot, cap, dll.) — tidak ada sampel pihak ketiga.

## Huruf
- Architects Daughter, B612, B612 Mono, Allura — SIL Open Font License, dimuat lewat `@remotion/google-fonts`.

## Lain-lain
- Logo: `nyasarlab-logo.png` milik Nyasar Lab.
- Mesin render: Remotion + React (kode lamanya sudah dihapus dari repo; filmnya kini dibangun ulang di `films/ke-mana-isi-klosetmu-pergi/` dengan Lemo); penggabungan akhir: ffmpeg (grain, loudnorm dua tahap −14 LUFS).
- Rujukan isi: SNI 2398:2017 (Tabel 1) untuk jarak resapan–sumur; SSWM · UNICEF untuk interval penyedotan lumpur (lihat `FACTS.md`).
