# Aturan Channel Nyasar Lab (versi baru)

Berlaku untuk semua video baru. Menggantikan aturan gaya lama, yang sudah dibuang.
Logo tetap. Gaya visual, karakter, dan aturan channel dibuat ulang.

Yang disimpan dari masa lama hanya voice over, di `vo-lama/`.

Arah acuan: `uji-gaya/` (empat uji cahaya) dan `uji-karakter/` (tiga opsi siluet).

---

## 1. Identitas channel dalam satu kalimat

Nyasar Lab membuat diorama kecil yang terlihat nyata, diambil dengan kamera samping yang tenang,
lalu satu benda atau satu tokoh kecil dibesarkan supaya pertanyaan sainsnya terbaca.

Penonton harus bisa mengenali channel ini dari tiga hal, tanpa melihat logo:

1. **Diorama potong tanah**: benda duduk di atas tanah yang dipotong, bukan di latar polos.
2. **Cahaya alami satu matahari**: bayangan lembut, langit satu warna, kabut tipis di kejauhan.
3. **Siluet karakter tanpa wajah**: satu tokoh kecil, satu warna aksen, tidak pernah tersenyum.

---

## 2. Yang berubah dari aturan lama

| Lama | Baru |
|---|---|
| Gaya mainan 3D: jaket teal, topi kuning, warna mentah | Gaya diorama realistis: kain krem, tanah coklat, satu aksen |
| Karakter tidak boleh jadi pemeran utama | Karakter boleh jadi pemeran utama, tapi tetap tanpa wajah |
| Palet tujuh warna dipakai bebas | Dua warna netral (tanah, kain) + satu aksen; maksimal empat warna |
| Langit pucat atau warna solid berani | Langit satu warna lembut, sesuai waktu: siang, sore, malam |
| Kamera dekat dan banyak gerak | Kamera samping yang tenang, satu gerakan besar per adegan |

Yang **tidak** berubah: tanpa AI, voice over manual, tanpa tautan di caption, angka ditulis dengan huruf,
kata "lho" dilarang, dan kunci lab tidak pernah muncul di chat.

---

## 3. Palet

Dua lapis. Lapis pertama netral dan selalu ada. Lapis kedua satu aksen.

**Netral (dasar diorama):**

| Peran | Contoh |
|---|---|
| Tanah | `#7a4a2b`, `#8a5a3a`, `#2b2622` (malam) |
| Rumput | `#6f9b3e`, `#8e9a4c`, `#2c4436` (malam) |
| Kain / dinding | `#e8e0d2`, `#e9dfcb`, `#c2bcae` |
| Langit | `#cfe3ef` (siang), `#f4d3af` (sore), `#141a2e` (malam) |

**Aksen, pilih satu per video:** koral `#FF6B5B`, kuning `#FFC145`, teal `#1FA99B`.
Aksen hanya untuk hal yang sedang dibahas: syal tokoh, satu benda penting, atau satu label.
Jangan memakai dua aksen sekaligus.

Aturan kontras: benda terang tidak boleh berdiri di langit terang. Kalau kainnya krem,
taruh di depan tanah gelap atau pohon, bukan di depan langit.

---

## 4. Cahaya dan waktu

Tiga suasana tetap. Pilih satu per video, jangan campur.

| Suasana | Langit | Matahari | Kekuatan | Exposure | Dipakai untuk |
|---|---|---|---|---|---|
| Siang | `#cfe3ef` | `[7, 15, 10]` | 2.4 | 1.05 | topik sehari-hari, penjelasan proses |
| Sore | `#f4d3af` | `[13, 7, 6]` | 2.9 | 1.0 | topik yang terasa hangat atau nostalgia |
| Malam | `#141a2e` | `[5, 9, -7]` | 1.05 | 1.35 | topik gelap, tidur, ruang, ketakutan |
| Studio | `#f2eee6` | `[5, 13, 9]` | 1.75 | 1.08 | topik yang butuh benda dibandingkan |

Aturan cahaya:

- Satu matahari saja. Jangan menambah lampu sendiri, kecuali satu sorotan kecil di malam.
- Kabut tipis selalu ada di luar studio. Contoh: `{color: "#cfe3ef", near: 30, far: 85}`.
- Malam tidak boleh jadi hitam. Naikkan exposure dan pertahankan satu bidang terang (jendela, lentera, kain krem).
- Bayangan jangan dimatikan. Bayangan lembut itu yang membuat diorama terasa nyata.

---

## 5. Kamera

Kamera samping, tinggi sekitar tiga meter, jarak dua puluh satu sampai dua puluh dua meter,
fov tiga puluh delapan. Ini yang membuat diorama terbaca seperti potret, bukan seperti layar mainan.

- Satu gerakan besar per adegan: dorong masuk, tarik keluar, atau geser menyusuri tanah.
- Gerak kecil terus-menerus boleh, tapi pelan: satu meter per dua detik paling cepat.
- Jangan orbit penuh dan jangan kamera goyang. Getaran hanya untuk satu hentakan.
- Potong antar adegan dengan gerak kamera, bukan dengan efek. Kalau perlu potong tajam,
  tutup dengan satu kilatan warna krem.

---

## 6. Karakter

Tiga opsi siluet sudah dibuat di `uji-karakter/`: **Pengembara** (topi lebar, mantel, ransel),
**Peneliti** (topi rimba, rompi, tas), **Penjaga** (topi kerucut, mantel panjang, lentera).
Pilih satu, lalu pakai bentuk itu di semua video, tanpa mengubah proporsinya.
Tinggi yang sudah dirender: A 1,97 m, B 1,86 m, C 2,14 m. Setelah dipilih, tinggi itu jadi patokan.

Aturan bentuk:

- Tinggi tetap sekitar dua meter. Jangan di-scale untuk membuatnya besar atau kecil.
- Tanpa wajah, tanpa jari, tanpa rambut. Arah pandang dibaca dari topi dan bahu.
- Satu warna aksen saja, dan warna itu sama di semua video. Ini pengenal kedua setelah siluet.
- Kaki selalu menyentuh tanah. Benda yang dipegang selalu menempel di tangan.
- Karakter boleh jadi pemeran utama: berjalan, menunjuk, mengangkat benda, memegang lentera.
- Emosi disampaikan lewat bahasa tubuh: condong, berhenti, mundur, menoleh. Bukan lewat wajah.

Kalau video butuh dua tokoh, tokoh kedua memakai bentuk yang sama dengan warna kain lebih gelap.
Jangan membuat variasi bentuk baru.

---

## 7. Caption di dalam video

- Posisi `top` sekitar 1270. Subtitle mesin tetap di 1450 ke bawah.
- Ukuran 84 sampai 104 px, tebal, satu baris, maksimal empat kata.
- Di suasana terang: teks putih dengan bayangan gelap. Di studio: teks `#2b2a3c` tanpa bayangan.
- Muncul dengan naik sedikit dan fade 0,35 detik. Jangan diketik huruf per huruf.
- Data caption tetap bertipe `Caption` dari `@remotion/captions`, bukan teks bebas.

---

## 8. Naskah dan caption unggahan

- Durasi tiga puluh sampai lima puluh detik, sekitar enam puluh enam sampai seratus sepuluh kata.
- Kalimat pertama pertanyaan. Bahasa ngobrol, pakai "kamu", "nih", "ternyata". Tanpa "lho".
- Angka dan satuan ditulis dengan huruf.
- Tiga sampai lima bagian, satu bagian satu adegan.
- Caption unggahan: judul sekitar tujuh puluh karakter, ringkasan satu sampai dua kalimat,
  tiga sampai enam tag. Tanpa tautan. Situs menambahkan `#nyasarlab`.

---

## 9. Larangan

- Jangan kembali ke gaya mainan: plastik mengkilap, warna mentah, sudut tajam.
- Jangan memberi karakter mata, mulut, atau ekspresi.
- Jangan memakai lebih dari satu aksen warna dalam satu video.
- Jangan menaruh teks besar di bagian atas tiap adegan.
- Jangan memakai angka di layar tanpa sumber kecil di bawahnya.
- Jangan memakai efek: blur, dissolve berasap, kaca, gradien buatan tangan.

---

## 10. Periksa sebelum render penuh

1. Satu fokus per adegan, benda utama minimal sepertiga lebar layar.
2. Hitung tinggi benda di layar dengan rumus `tinggi × 1920 / (2 × jarak × tan(fov/2))`.
3. Caption tidak menutupi benda penting dan tidak masuk area subtitle.
4. Kaki karakter menyentuh tanah, benda yang dipegang menempel di tangan.
5. Langit dan benda utama tidak senada.
6. Render still di frame pembuka, tengah, dan akhir. Lihat sendiri sebelum render MP4.

---

## 11. Yang masih harus diputuskan

- Pilihan siluet final: A, B, atau C.
- Warna aksen tetap: koral, kuning, atau teal.
- Apakah karakter selalu muncul, atau hanya di video tertentu.

Setelah tiga hal itu diputuskan, aturan ini dikunci dan dipindahkan ke skill `nyasar-lab`.
