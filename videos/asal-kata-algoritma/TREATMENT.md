# Treatment — Kenapa Ilmu Hitung Kita Sebut Algoritma? (Chalkboard)

Slug: `asal-kata-algoritma`
Gaya: `chalkboard` (Lemo-Opuscar, CC BY-NC 4.0)
Durasi target: 45 detik, vertikal 1080×1920, 30 fps

## Logline
Seorang ahli matematika di Baghdad menulis buku cara berhitung; namanya dieja ulang oleh lidah Latin, dan seribu tahun kemudian namanya dipakai untuk setiap langkah hitung di dalam komputer.

## Tiga calon struktur

1. **Peta jejak nama** — papan dibuka dengan kata "ALGORITMA", lalu kamera mundur dan kata itu ditarik balik jejaknya: komputer ← algorisme ← Algoritmi ← Al-Khwarizmi. Dipilih.
2. **Dua papan berdialog** — papan depan bertanya "kenapa namanya begitu?", panel geser membuka papan belakang yang menjawab. Bagus, tapi perjalanan tokohnya tenggelam.
3. **Tiga salah kira** — tulis "komputer", "programmer", "Google", hapus satu per satu, lalu tulis "Baghdad". Menarik, tapi butuh tiga kali hapus dan waktu habis untuk ceritanya.

## Pilihan dan alasan
Struktur 1: satu komponen dilacak sepanjang film — **nama** — dalam kapur aksen oranye. Penonton melihat huruf yang sama berubah bentuk dari AL-KHWARIZMI → ALGORITMI → ALGORISME → ALGORITMA. Ini memenuhi gerakan inti Chalkboard: satu komponen yang tetap tinggal saat bentuknya berubah.

## Benchmark gaya
- *Chalkboard* (Lemo-Opuscar, demo): tata papan, ritme tulis, kapur, penghapus.
- Pelajaran asal kata di kelas: satu papan, satu kata dilacak, kata lain hanya label.
- Tidak meniru isi demo; topik, papan, dan alur sendiri.

## Desain papan
- Papan tulis hijau tua, bingkai kayu, baki kapur, jam dinding, dinding kelas. Satu kali pekarangan lebar (wide) di awal dan akhir.
- Tiga kapur: putih untuk struktur, oranye untuk **nama yang dilacak**, kuning pucat untuk catatan tahun.
- Huruf Latin tulisan tangan (font tulis tangan OFL), bukan data goresan karakter Tionghoa. Label kecil minimal 30 px, kata besar 180–260 px pada 1080×1920.
- Panel depan saya geser sekali (S5) untuk membuka papan Latin. Tidak ada sapuan hapus: papan bersih, cerita maju.
- Latar belakang (slate, bingkai, dinding, jam) di-copy dari `stage.js` gaya chalkboard; tepi kanvas vertikal dipotong dari dunia 6400×1700.

## Shot list

| Shot | Waktu | Kamera | Papan | VO |
|---|---|---|---|---|
| S0 | 0.0–4.0 | Wide: papan, bingkai, baki, dinding kelas | Tulis besar "ALGORITMA ?" | "Kenapa ilmu hitung kita sebut algoritma?" |
| S1 | 4.0–8.0 | Mundur sedang, fokus ke papan | Garis waktu: "SEBELUM KOMPUTER" | "Kata itu sudah ada jauh sebelum komputer." |
| S2 | 8.0–13.5 | Close ke tulisan | "BAGHDAD" lalu "AL-KHWARIZMI" (oranye) | "Lebih dari seribu tahun lalu, di Baghdad, ada seorang ahli matematika bernama Al-Khwarizmi." |
| S3 | 13.5–19.0 | Sedang | "BAITUL HIKMAH" + label kecil "rumah ilmu" | "Dia bekerja di Baitul Hikmah, tempat buku-buku dari banyak bangsa dikumpulkan dan diterjemahkan." |
| S4 | 19.0–25.5 | Close ke angka | "ANGKA INDIA" + "0" oranye, garis bantu | "Dia menulis buku tentang cara berhitung dengan angka dari India, termasuk angka nol." |
| S5 | 25.5–31.5 | Locked; panel depan geser | Papan belakang: "AL-KHWARIZMI → ALGORITMI" (huruf dilacak oranye) | "Buku itu lalu diterjemahkan ke bahasa Latin. Nama penulisnya dieja dengan lidah Latin: Algoritmi." |
| S6 | 31.5–37.5 | Sedang | "ALGORITMI → ALGORISME → ALGORITMA" (huruf dilacak oranye) | "Dari situ lahir kata algorisme, yang artinya cara berhitung." |
| S7 | 37.5–45.0 | Mundur lebar, seluruh dinding | "ALGORITMA" digarisbawahi; logo `nyasarlab-logo.png` di penutup | "Lama-lama, setiap langkah hitung yang runtut disebut algoritma. Jadi tiap kali kamu memakai aplikasi, nama seorang ahli dari Baghdad ikut bekerja di dalamnya." |

## Beat sheet
1. **0–4 s — Pertanyaan.** Papan bersih. Kata "ALGORITMA" ditulis, lalu tanda tanya.
2. **4–8 s — Waktu.** Garis waktu menjauhkan kata dari komputer.
3. **8–19 s — Tokoh dan tempat.** Baghdad, namanya, dan Baitul Hikmah.
4. **19–25.5 s — Buku dan angka nol.**
5. **25.5–31.5 s — Kejutan.** Panel geser: namanya menjadi istilah Latin.
6. **31.5–37.5 s — Rantai kata.** Tiga bentuk kata, satu garis.
7. **37.5–45 s — Penutup.** Garis bawah, pekarangan lebar, logo.

## Suara
- **VO:** satu suara tenang, bahasa Indonesia ngobrol, tempo sedang (~98 kata / ~40 s). Manual ElevenLabs, file `videos/asal-kata-algoritma/voiceover.mp3`.
- **Musik:** petik senar jarang (gaya guqin/nilon) + marimba, 15–18 dB di bawah VO, naik di sela.
- **Foley:** kapur menulis per goresan, geseran panel rendah saat S5, hening saat pertanyaan dan kalimat penutup.
- **Mix:** target akhir −14 LUFS, puncak ≤ −1 dBTP.

## Subtitle
Sembilan cue mengikuti VO, di atas area aman bawah; teks Indonesia, satu baris, tanpa tautan, angka ditulis huruf.

## Kredit
Gaya Chalkboard dari pustaka Lemo-Opuscar (CC BY-NC 4.0; kode MIT). Perubahan: kanvas vertikal, topik asal kata algoritma, tulisan Latin bahasa Indonesia, VO bahasa Indonesia, skor dan foley sendiri.
