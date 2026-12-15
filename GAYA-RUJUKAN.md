# Gaya Rujukan — Pustaka Lemo-Opuscar

Semua gaya untuk video baru diambil dari pustaka Lemo-Opuscar yang sudah disalin **lengkap** ke folder `lemo/`. Tidak ada skill dan tidak ada gaya Remotion yang dipakai.

---

## Cara kerja pustaka gaya

Satu gaya = satu folder di `lemo/styles/<nama>/`:

| Berkas | Isi | Kapan dibaca |
|---|---|---|
| `STYLE.md` | Aturan tampilan gaya: bentuk, warna, huruf, gerak, bunyi | Sebelum menulis treatment |
| `DEMO.md` | Catatan demo gaya (film contoh dari pustaka) | Setelah treatment selesai, untuk belajar teknik |
| `style.json` | Data gaya | Saat menyalin ke film |
| `poster.jpg` | Gambar contoh gaya | Sekilas lihat tampilan gaya |
| `demo/` | Kode demo gaya lengkap (termasuk aset, font, audio, `events.json`, `build.sh`) | Sebagai contoh teknik, bukan untuk ditiru isinya |
| `blueprint.srt` (bila ada) | Subtitle demo | Sebagai contoh |

Aturan pakai:

- Tulis treatment dulu, baru buka `DEMO.md` dan kode demo. Jangan menyalin isi demo.
- Catat semua adaptasi gaya di `CREDITS.md` film.
- Kredit wajib: **Lemo-Opuscar** — dokumen dan gaya berlisensi **CC BY-NC 4.0**; kode **MIT**. Contoh kalimat: "Gaya Blueprint dari pustaka Lemo-Opuscar (CC BY-NC 4.0); diubah: potret vertikal, topik tangki septik, VO bahasa Indonesia, skor dan foley sendiri."

---

## Daftar gaya

Folder `lemo/styles/` berisi **99 gaya** (plus `_template` dan `README.md`) dari pustaka Lemo-Opuscar. Semua gaya boleh dipakai untuk eksplorasi; belum ada gaya yang dikunci untuk channel. Gaya bertanda ✦ di pustaka memakai pembuat gambar AI, jadi dilewati sesuai aturan "tanpa API AI".

### Blueprint (contoh yang sudah pernah dibuat)

- **Bentuk**: satu lembar gambar sianotipe biru, potret 1200×2600 di film kita. Garis putih, tulisan tangan untuk judul, huruf teknis untuk label, blok judul di kepala lembar, kolom catatan umum.
- **Warna**: biru kertas dan garis putih. Satu-satunya warna lain adalah cap merah, dipakai sekali di penutup.
- **Gambar**: garis muncul seperti digambar (goresan pena), pola arsir manual, teks ditulis kiri ke kanan, label menempel pada benda dengan garis pemimpin.
- **Kamera**: satu lembar, tanpa dissolve; zoom dan geser di atas lembar; tarik mundur penuh di penutup.
- **Font**: Architects Daughter (tulisan tangan), B612 dan B612 Mono (teknis dan mono), semuanya OFL, disimpan di `films/<slug>/fonts/`.
- **Bunyi**: pena dan kertas, penggaris, ketukan kecil, tetesan air; skor kecil (harpsichord, bassoon, celesta); cap karet di penutup.
- **Film contoh di repo**: `films/ke-mana-isi-klosetmu-pergi/`.

---

## Memilih gaya

1. Lihat sekilas `poster.jpg` tiap gaya di `lemo/styles/<nama>/`, lalu baca `STYLE.md` yang cocok dengan topik.
2. Tulis treatment film dengan aturan gaya itu.
3. Salin pola film dari `films/ke-mana-isi-klosetmu-pergi/` (`index.html`, `main.js`, `timeline.mjs`, `mix.py`, `build.sh`), lalu gambar ulang sesuai gaya.
4. Catat gaya yang dipakai (dan perubahan gayanya) di `CREDITS.md` film.
5. Kalau mau memperbarui pustaka, salin ulang seluruh repo Lemo-Opuscar ke `lemo/` (tanpa menimpa `node_modules/` dan `.bin/`).
