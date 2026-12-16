# Nyasar Lab

Video penjelasan sains pendek: satu pertanyaan, satu gaya gambar dari pustaka Lemo-Opuscar, satu jawaban yang terlihat. Vertikal 1080×1920, 30 fps, sekitar 45 detik.

Aturan channel ada di **`ATURAN-CHANNEL.md`**. Gaya yang tersedia ada di **`GAYA-RUJUKAN.md`**.

## Mesin: Lemo

Mesin gambar, render, dan mux memakai pustaka **Lemo-Opuscar** di folder `lemo/` (kode MIT, dokumen dan gaya CC BY-NC 4.0). Voice over tetap rekaman manual dari ElevenLabs.

| Bagian | Berkas |
|---|---|
| Pustaka Lemo | `lemo/` — `core/` (render, mux, audio, font), `styles/`, `TECHNIQUE.md`, `DIRECTOR.md` |
| Film | `films/<slug>/` — `index.html`, `main.js` (Canvas 2D), `timeline.mjs`, `fonts/`, `assets/`, `build.sh`, `mix.py` |
| Mix suara | `scripts/campur.py` |
| Cek timeline | `scripts/cek-timeline.mjs`, `scripts/ekspor-timeline.mjs` |
| Unggah | `scripts/unggah-baru.py` (entri baru: video + poster ke GitHub Releases, katalog ke situs), `scripts/unggah-katalog.py` (ganti entri, darurat) |

## Alur satu video

1. Topik, naskah, cek fakta (`FACTS.md`).
2. VO manual ElevenLabs (`assets/voiceover.mp3`).
3. Treatment (`TREATMENT.md`): struktur, shot list, beat sheet.
4. Timeline dan halaman film di `films/<slug>/`.
5. Periksa: events, readcheck, still.
6. Mix suara → `mix.wav`.
7. Render gambar dengan `lemo/core/render/video.mjs`.
8. Mux dengan `lemo/core/render/mux.sh` (−14 LUFS, grain).
9. Unggah ke katalog situs.

Semua langkah ada di `films/<slug>/build.sh`.

## Video lama

Kode Remotion dan video coba-coba sudah dihapus dari repo. Yang tersisa: film contoh `films/ke-mana-isi-klosetmu-pergi/` dan bahan sumber `videos/uji-blueprint-kloset/` (naskah, VO, timeline; kode Remotion-nya sudah dihapus). Semua video baru memakai Lemo penuh.

## Batas

Tanpa API AI. Voice over manual. Caption tanpa tautan. Angka ditulis dengan huruf. Kata "lho" dilarang. Kunci lab tidak pernah muncul di chat.
