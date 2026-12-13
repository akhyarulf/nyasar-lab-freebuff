# Nyasar Lab

Diorama kecil yang terlihat nyata, diambil dengan kamera samping yang tenang, lalu satu benda atau satu tokoh kecil dibesarkan supaya pertanyaan sainsnya terbaca.

Aturan channel ada di **`ATURAN-CHANNEL.md`**. Itu satu-satunya acuan. Berkas gaya lama sudah dibuang.

## Mesin

Mesin tetap: menyambungkan naskah dengan waktu kata, memasang suara, subtitle, dan logo, memeriksa berkas, lalu merender di GitHub Actions.

| Bagian | Berkas |
|---|---|
| Panggung dan benda | `src/kit3d.tsx` |
| Hiasan dan properti | `src/kit3d-hiasan.tsx` |
| Waktu, teks, subtitle, logo | `src/kit.tsx` |
| Mesin waktu dan komposisi | `src/engine/`, `src/Root.tsx` |
| Pemeriksa | `scripts/check.mjs`, `scripts/prepare.mjs` |
| Render dan QC | `scripts/render.mjs`, `scripts/qc.mjs` |
| Suara sintesis | `scripts/gen-sfx.mjs` ke `public/sfx/` |
| Workflow | `.github/workflows/stt.yml`, `qc.yml`, `render.yml` |

## Berkas satu video

| Berkas | Asalnya |
|---|---|
| `videos/<slug>/Video.tsx` | dibuat di chat, mengikuti `ATURAN-CHANNEL.md` |
| `videos/<slug>/naskah.txt` | dibuat di chat, persis seperti yang dibacakan |
| `videos/<slug>/voiceover.mp3` | kamu buat di ElevenLabs, unggah manual |
| `videos/<slug>/stt.json` | dibuat workflow **Buat stt.json** |
| `videos/<slug>/music.mp3` | opsional |

## Alur satu video

1. Tentukan topik, lalu cek klaim sainsnya.
2. Tulis naskah dan konsep adegan sesuai aturan baru.
3. Buat voice over di ElevenLabs dari HP, unduh mp3, unggah ke `videos/<slug>/voiceover.mp3`.
4. Jalankan **Buat stt.json**, isi slug. Hasilnya `stt.json`.
5. Minta `Video.tsx` dan taruh di folder yang sama.
6. Jalankan **QC still** dengan daftar detik. Lihat PNG-nya.
7. Jalankan **Render video**, isi slug. Unduh mp4 dari Artifacts hari itu juga.

## Uji konsep baru

- `uji-gaya/`: empat uji cahaya (siang, sore, malam, studio).
- `uji-karakter/`: tiga siluet (Pengembara, Peneliti, Penjaga).

## Voice over lama

Tiga voice over video lama disimpan di `vo-lama/`, satu mp3 per judul. Sisa berkas lama sudah dibuang.

## Batas

Tanpa API AI. Voice over manual. Caption tanpa tautan. Angka ditulis dengan huruf. Kata "lho" dilarang. Kunci lab tidak pernah muncul di chat.
