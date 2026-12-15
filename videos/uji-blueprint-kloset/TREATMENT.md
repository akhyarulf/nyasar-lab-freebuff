# Treatment — Ke Mana Isi Klosetmu Pergi? (Blueprint)

Gaya: **Blueprint** dari pustaka Lemo-Opuscar (`styles/blueprint/STYLE.md`).
Topik: tangki septik. Voice over: VO lama `vo-lama/ke-mana-isi-klosetmu-pergi.mp3` (42,0 detik, 92 kata).
Format: vertikal 1080×1920, 30 fps, durasi 45,0 detik (VO habis di 42,03; ekor 3 detik).

## 1. Tiga calon struktur

| # | Struktur | Isi | Kenapa dipilih / ditolak |
|---|---|---|---|
| A | **Satu lembar gambar yang dibuka lapis demi lapis, berakhir dengan stempel putusan** | Lembar kosong → rumah & pipa → tangki septik → potongan tiga lapis → aliran ke bidang resapan → dua syarat (kedap, 10 m) → disedot → gagal → stempel "WAJIB DISEDOT" | **Dipilih.** Cocok dengan gaya Blueprint (satu lembar, urutan menggambar, blok judul). Alurnya mengikuti VO: pertanyaan → temuan → cara kerja → syarat → akibat → putusan. |
| B | Tiga lembar diganti satu per satu (FIG. 1, FIG. 2, FIG. 3) | Lembar 1: lapisan tangki; lembar 2: jarak & sumur; lembar 3: kegagalan | Ditolak: tiga lembar memecah perhatian di layar HP vertikal; transisi lembar memakan waktu tiap bagian. |
| C | Denah rumah dilihat dari atas, lalu kamera "masuk" ke bawah tanah | Peta kavling: rumah, tangki, resapan, sumur; kamera menukik ke potongan | Ditolak: denah dari atas menyembunyikan tiga lapis di dalam tangki, padahal itu inti VO. |

**Yang dipilih: A.** Satu lembar, satu kamera, satu putusan di ujung.

## 2. Logline dan busur

**Logline:** Di bawah rumah ada kotak beton yang bekerja tanpa kita sadari. Film ini membedah kotak itu di atas satu lembar gambar, sampai jelas kenapa ia harus kedap, jauh dari sumur, dan disedot tiap dua sampai lima tahun.

- **Persiapan (0–11 dtk):** pertanyaan "ke mana perginya?" dan rumah yang digambar. Kamera turun mengikuti pipa ke bawah tanah. Tangki muncul.
- **Belokan (11–30 dtk):** garis potong membelah tangki: endapan, cairan, kerak, bakteri. Aliran keluar ke bidang resapan. Lalu dua syarat: kedap dan minimal sepuluh meter dari sumur.
- **Akibat (30–42 dtk):** disedot itu wajib. Kalau tidak: tangki penuh, benda padat ikut keluar, air sumur kemasukan bakteri.
- **Putusan (42–45 dtk):** kamera menarik ke seluruh lembar. Stempel merah menghantam blok judul: **WAJIB DISEDOT**.

## 3. Benchmark

| Rujukan | Yang dipelajari | Yang tidak diambil |
|---|---|---|
| David Macaulay, *Underground* (buku, 1976) — potongan bawah tanah kota | Cara menunjukkan sistem yang tak terlihat sebagai potongan yang ramah dibaca: benda di atas garis tanah, pipa dan ruang di bawahnya, label menempel pada benda | Gaya tinta tangan Macaulay, tokoh tikusnya, lelucon visualnya |
| *How Does a Septic System Work?* — Southwest EFC (animasi, 2021) | Urutan penjelasan yang jernih untuk topik tangki septik: masuk → mengendap → aliran keluar → resapan → perawatan | Tampilan 3D penuh, narasi bahasa Inggris, isi gambarnya |

Patokan mutu: potongan tangki harus langsung terbaca di layar HP tanpa suara; nama bagian menempel di benda; putusan akhir harus terasa seperti cap yang dijatuhkan, bukan teks penutup.

## 4. Shot list

Kamera: satu fungsi `camAt(t)` di `timeline.mjs` (pusat x, y, zoom z di koordinat lembar 1200×2600; layar = (p − C)·z + S0).
Semua shot berada di lembar yang sama; tidak ada dissolve.

| Shot | Waktu | Framing & sudut | Gerak kamera | Kenapa | Pindah |
|---|---|---|---|---|---|
| S1 Pertanyaan | 0,0–3,6 | Medium: kepala lembar (judul) + depan rumah, z 1,06 | Dorong pelan ke dalam (push-in) | Judul adalah kepala lembar; rumah digambar sambil pertanyaan diucapkan | mulai 0,0, sambung |
| S2 Di bawah rumah | 3,6–9,5 | Medium dekat: dari rumah turun ke pipa lalu tangki, z 1,12→1,32 | Geser turun mengikuti pipa (track sepanjang jalur gaya) | Kamera melakukan apa yang dikatakan VO: "di bawah rumahmu" | sambung (tanpa cut) |
| S3 Tangki septik | 9,5–11,0 | Medium dekat pada tangki, z 1,55 | Tetap terkunci | Memberi satu ketukan untuk nama benda | cut (kunci) 9,5 |
| S4 Tiga lapis | 11,0–16,3 | Close-up 2× pada tangki, z 2,00 | Tetap dengan geser halus | **Shot khas:** garis potong A–A menyapu tangki, isi terbuka; endapan turun, bakteri muncul | cut pada downbeat 11,25? (lihat peta cue) |
| S5 Kerak & cairan | 16,3–20,2 | Close-up yang sama, z 2,00→1,95 | Geser naik pelan | Label kerak dan cairan menempel pada lapisnya | sambung |
| S6 Merembes | 20,2–23,3 | Medium: tangki kiri, bidang resapan kanan, z 1,60 | Tarik mundur lalu geser kanan mengikuti aliran | Mengikuti "cairan itu lalu merembes keluar" | cut 20,625? lihat peta cue |
| S7 Syarat | 23,3–25,2 | Lebar sedang: rumah, tangki, resapan, sumur; z 1,15 | Tarik mundur (pull-back) | Ruang hening sebelum belokan; seluruh sistem terlihat | sambung |
| S8 Sumur | 25,2–27,4 | Sama, sedikit lebih kiri; z 1,15 | Geser kiri pelan (lateral pan) | Sumur masuk frame sebelum jaraknya diukur | sambung |
| S9 Dimensi | 27,44–30,8 | Medium lebar pada garis ukur, z 1,30 | Dorong pelan (push-in) ke garis dimensi | Anotasi hidup: garis ukur menggambar sendiri | cut 27,5 |
| S10 Disedot | 30,8–35,0 | Medium dekat pada tutup tangki & selang, z 1,55 | Tetap | "Dua sampai lima tahun" jadi tulisan besar di kolom kiri | cut 31,25 |
| S11 Kalau tidak | 35,0–38,8 | Close-up tangki → ikut jalur cemaran ke kiri, z 1,90→1,40 | Geser mengikuti jalur (track) + tarik mundur | Benda padat keluar, merambat lewat tanah | cut 35,0 (downbeat) |
| S12 Air sumur | 38,75–42,0 | Close-up 2× pada air sumur, z 2,00 | Tetap, lalu mulai tarik mundur di 41,5 | Akibat terlihat di air yang dipakai sehari-hari | cut 38,75 |
| S13 Putusan | 42,0–45,0 | Seluruh lembar di atas meja gambar, z 0,72 | Tarik mundur penuh, hentak kecil saat cap | Penutup memantul ke pembuka: satu lembar utuh, catatan lengkap, cap merah | sambung |

Gerak kamera yang dipakai: push-in, track turun, tarik mundur, geser kanan, geser kiri, track jalur cemaran, tarik mundur penuh (7 gerak) + 1 shot khas (garis potong) + 1 anotasi hidup (dimensi) + 1 stempel.

## 5. Beat sheet (detik)

| Detik | Gambar |
|---|---|
| 0,0–0,6 | Lembar kosong: bingkai, garis tengah, kepala lembar mulai ditulis |
| 0,6–2,3 | Judul "KE MANA ISI KLOSETMU PERGI?" ditulis; subjudul "POTONGAN RUMAH & TANGKI SEPTIK" |
| 1,9–2,8 | Kloset di dalam rumah digambar; garis tanah menyambar |
| 3,75–5,0 | Pipa masuk digambar dari kloset ke bawah |
| 5,0–7,5 | Hatched tanah (45°) dan garis tanah; siluet rumah selesai |
| 7,5–9,5 | Kotak tangki digambar (dinding beton, 2 garis), tutup periksa |
| 9,56–10,6 | Balon label "TANGKI SEPTIK" muncul (titik jangkar + pemimpin) |
| 11,25–12,5 | **Garis potong A–A menyapu tangki**; isi tangki terbuka |
| 12,5–13,6 | Endapan turun ke dasar (titik-titik mengendap); label ENDAPAN |
| 13,8–16,2 | Bakteri anaerob muncul dan memakan endapan; label BAKTERI ANAEROB |
| 16,9–18,2 | Gelembung kerak naik; label KERAK |
| 18,4–20,2 | Garis gelombang cairan; label CAIRAN |
| 20,6–21,7 | Titik aliran berjalan di pipa keluar |
| 21,9–23,3 | Bidang resapan (kerikil, pipa berlubang) digambar; panah rembesan; label BIDANG RESAPAN |
| 23,3–24,2 | Kamera tarik mundur; hening; tulisan "SYARAT" muncul di kolom kiri |
| 25,6–27,0 | Dinding tangki diberi tanda kedap (tebal ganda + kunci); label KEDAP; "1 · TANGKI KEDAP" |
| 25,4–27,4 | Sumur digambar di kiri (dinding, muka air, air) |
| 27,5–28,2 | Garis ukur dari sumur ke resapan menggambar sendiri |
| 28,125–29,5 | "MIN. 10,00 M" + sumber "SNI 2398:2017 · TABEL 1" |
| 30,0–31,0 | Kamera pindah ke tutup tangki; selang sedot masuk |
| 31,1–32,5 | "SETIAP 2–5 TAHUN" + "LUMPURNYA WAJIB DISEDOT" di kolom kiri; muka lumpur turun |
| 34,4–35,0 | Alat musik berhenti satu per satu (ritardando) |
| 35,0–36,25 | Muka lumpur naik sampai mulut pipa keluar |
| 36,25–37,5 | Benda padat lolos ke pipa keluar |
| 37,5–38,7 | Titik cemaran merambat lewat tanah ke arah sumur |
| 38,75–41,0 | Cemaran masuk air sumur; bakteri menyebar; label AIR SUMUR TERCEMAR |
| 41,5–42,5 | Kamera tarik mundur ke seluruh lembar; hening sesaat |
| 42,5–45,0 | **Cap merah "WAJIB DISEDOT"** menghantam kolom STATUS blok judul; satu bar tetap; logo lama di blok judul |

## 6. Peta cue (musik dulu, gambar mengikuti)

- Tempo **96 BPM**; ketukan 0,625 dtk; satu bar 4 ketukan = **2,5 dtk**; 18 bar = 45,0 dtk.
- Semua potongan gambar dan hentakan besar jatuh di ketukan; label dan subtitle mengikuti kata VO (satu aksi, satu bunyi).
- Instrumentasi (palet suara gaya Blueprint): harpsichord (motif pluk), bassoon (suara rendah), string spiccato (pulsa pendek), celesta / music box (titik kilau), clavichord tick (roda mekanis).

| Bagian | Bar | Waktu | Instrumentasi | Gambar / teks yang jatuh di ketukan |
|---|---|---|---|---|
| A Pertanyaan | 0–2 | 0,0–7,5 | Harpsichord sendiri (motif naik 3 nada, bertanya), music box di ketukan 2; bassoon masuk bar 2 | Judul di b0–b2; kloset b3; pipa b6; garis tanah b4/b8 |
| B Temuan | 3–5 | 7,5–15,0 | Harpsichord + spiccato mulai bar 3; celesta di 9,56; bassoon berjalan; downbeat bar 5 (12,5) aksen | Tangki digambar b12–b14; label tangki 9,56; garis potong mulai b18 (11,25), selesai b20 (12,5); ENDAPAN b21; BAKTERI b23 |
| C Tiga lapis | 6–8 | 15,0–22,5 | Invensi penuh: harpsichord + bassoon saling meniru; spiccato; music box | KERAK b28 (17,5); CAIRAN b31 (19,375); cut b32 (20,0); aliran b33; resapan b35; label resapan b36 (22,5) |
| D Syarat | 9–11 | 22,5–30,0 | Tipis: harpsichord bertanya, bassoon menjawab; spiccato masuk 28,125; nada menanjak ke bar 12 | Hening 22,6–23,75; SYARAT 23,78; KEDAP b41 (25,625); sumur b42–b43; dimensi b44 (27,5)–b45; label 10,00 M b46; sumber b47 |
| E Rawat | 12–13 | 30,0–35,0 | Ansambel penuh, ostinato seperti roda gigi; ritardando tertulis mulai 34,375 | Cut b50 (31,25); teks 2–5 TAHUN 31,36; SEMUA lumpur turun b53 (33,125); berhenti 35,0 |
| F Akibat | 14–15 | 35,0–40,0 | 35,0–36,9 bassoon + spiccato melambat, tick berhenti geometris; **hening 36,9–38,75**; 38,75 bassoon rendah + cluster (suspended), spiccato tremolo pelan | Cut b56 (35,0); lumpur penuh b58 (36,25); benda padat lolos b60 (37,5); cemaran masuk sumur 38,75 (b62); label b64 (40,0) |
| G Putusan | 16–17 | 40,0–45,0 | 40–41,875 bassoon menggantung; hening 41,9–42,5 (hanya kertas); **42,5 cap + kadensa penuh**; bunyi berhenti 44,6 | Cut close-up b62; tarik mundur 41,5–42,5; cap b68 (42,5); diam b72 (45,0) |

Dua keheningan (sebelum belokan dan sebelum puncak): 22,6–23,78 dan 41,9–42,5 (musik dan foley berhenti; hanya suara ruang tipis dan kertas). Dua transisi bunyi: **L-cut** tetesan air resapan (dari 22,5) masih terdengar sampai 24,0 melewati cut gambar; **J-cut** gesekan T-square dan decit jangka untuk dimensi masuk di 27,15, sebelum gambar dimensi mulai 27,5.

## 7. Tabel desain bunyi

| Bagian | Ambience | Foley utama | Musik |
|---|---|---|---|
| A | Ruang gambar (noise rendah, −42 dB) | Pena menulis (b0, b1), goresan pendek tiap garis, geser kertas (b3), hentakan penggaris (b4, b8) | Harpsichord sendiri, music box, bassoon masuk |
| B | + dengung bawah tanah pelan mulai 7,5 | Goresan panjang pipa & tangki, ketuk label (9,56), klak bagian, arsir (hatching) berirama 11,25–12,5 | Harpsichord + spiccato, celesta, bassoon; aksen 12,5 |
| C | Dengung bawah tanah + tetesan air pelan (21–23,3) | Tetesan air (endapan turun), klik kecil bakteri, goresan label, aliran air lembut 20,6–23,3 (lanjut L-cut ke 24,0), arsir kerikil resapan | Invensi penuh; berhenti di 22,5 |
| D | Ruang gambar + tetesan resapan memudar (sampai 24,0) | Hening; tulisan SYARAT 23,78; klik kedap (25,6); goresan T-square + decit jangka 27,15–28,1 (J-cut); ketukan dimensi | Harpsichord tanya–jawab, bassoon, spiccato masuk 28,125 |
| E | Dengung bawah tanah | Selang masuk (desis rendah), sedotan (noise lolos rendah + glug turun) 32,9–34,3, goresan teks | Ostinato penuh, ritardando 34,375–35,0 |
| F | Dengung bawah tanah, lalu menipis | Muka lumpur naik (noise basah), tick melambat 35,0–36,9, benda padat lolos (klik beruntun), rambatan di tanah (desis), percikan masuk sumur 38,75, gelembung air 39–41 (sampai 42,0) | Bassoon + spiccato melambat; hening 36,9–38,75; cluster menggantung 38,75 |
| G | Ruang gambar, lalu sunyi | Kertas, desiran lembar saat tarik mundur, **cap karet** 42,5 (thump + slap), dering pelan | Hening 41,9–42,5; kadensa penuh 42,5; habis 44,6 |

Kenyaringan akhir: **−14 LUFS** (dua tahap loudnorm, true peak −1 dBTP). Musik, foley, dan ambience dibuat lebih pelan supaya tidak menutupi VO (RMS stem: VO −19,0 dBFS, musik −30,9, foley −34,0, ambience −46,1 dBFS). Sedikit butiran (grain) ditambahkan di ffmpeg saat mux (kertas sudah bertekstur).

## 8. Desain subtitle dan judul

- **Judul** = kepala lembar: "KE MANA ISI KLOSETMU PERGI?" (Architects Daughter, huruf tangan), subjudul teknis "POTONGAN RUMAH & TANGKI SEPTIK · SKALA 1:50" (B612), baris "NYASAR LAB · LEMBAR GAMBAR NL-05" (B612 Mono, spasi lebar). Ditulis kiri ke kanan seperti plotter, tanpa fade/bounce.
- **Subtitle** = catatan gambar: pelat biru bening dengan dua garis putih (aturan ganda), sel "NOTE / n", teks ditulis huruf demi huruf ~0,35 dtk, tanda pemimpin kecil. Diletakkan di langit kosong tiap shot (kiri atas atau kanan atas sesuai shot), lebar ~880 px, bukan di dasar layar.
- Tiap subtitle juga ditulis ke kolom **CATATAN UMUM** di lembar, bernomor sama, sehingga tarikan akhir memperlihatkan seluruh VO sebagai catatan gambar.
- Label bagian (TANGKI SEPTIK, KERAK, CAIRAN, ENDAPAN, BAKTERI ANAEROB, BIDANG RESAPAN, KEDAP, BIDANG RESAPAN, AIR SUMUR TERCEMAR): Architects Daughter 30–34 px, titik jangkar di benda → garis pemimpin → nama → satu baris spek mono (B612 Mono 16–18 px) bila ada ruang.
- **Cap merah** adalah satu-satunya warna non-biru di film, dipakai sekali: "WAJIB DISEDOT" miring −7°, di kolom STATUS blok judul.
- Angka di layar selalu dengan satuan dan sumber kecil: "MIN. 10,00 M" + "SNI 2398:2017 · TABEL 1"; "2–5 TAHUN" + "SSWM / UNICEF".
- Lama tayang: subtitle ≥ max(1,8 dtk, ucapan + 0,6 dtk) bila ada jeda; karena VO berjalan hampir tanpa jeda, subtitle bersambung mengikuti ucapan (lihat `scripts/cek-timeline.mjs`). Teks lain: ≥ (jumlah huruf ÷ 15 + 1,5) dtk dan harus utuh di dalam frame; judul ≥ 4 dtk; cap ≥ 2,5 dtk.

## 9. Bunyi "bukan demo lagi"

Dibandingkan dengan demo Blueprint setelah treatment ini ditulis (lihat `DEMO.md` di repo Lemo). Perbedaan: topik (tangki septik vs penangkap awan), struktur (satu lembar dibuka lapis demi lapis vs demo), pembuka (lembar kosong + judul ditulis), shot khas (garis potong menyapu tangki), jalur kamera (turun mengikuti pipa lalu ikut cemaran), bentuk skor (motif tanya–jawab, hening ganda, kadensa di cap), ending (cap merah di blok judul + seluruh catatan). Catatan perbandingan lengkap ditambahkan di bagian akhir berkas ini setelah demo dibaca.

## 10. Perbandingan dengan demo (setelah membaca `styles/blueprint/DEMO.md`)

Demo: *Patent Pending: The Cloud Catcher* (46,7 dtk) — mesin penangkap awan milik penemu: digambar, meledak menjadi daftar bagian, berjalan mulus tapi tak ada awan, tangan merevisi gambar, awan revisi menjadi awan hujan sungguhan, hujan menumbuhkan bunga, lalu cap dan tanda tangan.

| Unsur | Demo | Film kita | Beda? |
|---|---|---|---|
| Struktur | Mesin digambar → exploded view → berjalan → cacat → revisi → simbol jadi nyata → bunga | Tangki septik dibedah di satu lembar → tiga lapis → aliran → dua syarat → gagal → cap putusan | ya |
| Pembuka | Seluruh lembar di meja, rol kertas digelar, T-square, lalu dorong ke judul | Medium di kepala lembar kosong; judul ditulis, kloset dan garis tanah digambar; tidak ada rol digelar | ya |
| Shot khas | Close-up 2× engkol & roda gigi, lalu kamera mengikuti rantai penggerak | Garis potong A–A menyapu tangki dan membuka tiga lapis di belakangnya | ya |
| Jalur kamera | Lembar → judul → mesin → exploded → engkol → rantai → boom → langit → bunga | Judul/rumah → turun ikut pipa → tangki → resapan → lebar → dimensi → tutup tangki → jalur cemaran → air sumur → seluruh lembar | ya |
| Bentuk skor | Gembira, mekanis, berhenti saat cacat, akord menggantung untuk keajaiban, kadensa di cap | Motif tanya–jawab, dua keheningan (22,6–23,75 dan 36,9–38,75), cluster kecut untuk akibat, kadensa di cap | ya |
| Penutup | Tarik mundur ke seluruh lembar, cap di lembar lebar, dorong ke blok judul untuk kartu akhir | Tarik mundur ke seluruh lembar, cap merah "WAJIB DISEDOT" di kolom STATUS, tahan di lembar utuh tanpa dorongan terakhir | sebagian (sama-sama tarik mundur + cap di blok judul; beda di isi dan tanpa kartu akhir) |

Lima dari enam unsur berbeda (batas minimal Lemo empat). Tidak ada awan, tangan, tanda tangan, atau benda yang keluar dari bahasa gambar.

**Catatan adaptasi gaya (dicatat di `CREDITS.md`):** format vertikal 1080×1920 30 fps (gaya asli 1920×1080 24 fps, lembar lanskap); lembar dibuat potret 1200×2600; kertas sianotipe dibuat dengan SVG/CSS (gradien + noise + lipatan), bukan shader WebGL; tulisan memakai Architects Daughter, B612, B612 Mono, Allura (OFL lewat `@remotion/google-fonts`); nomor urut lembar memakai "NL-05".
