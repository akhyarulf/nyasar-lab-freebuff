# Panduan untuk Claude: membuat video Nyasar Lab (3D penuh)

Upload file ini di awal chat. **Satu chat = satu video.**

Semua video Nyasar Lab sekarang **3D penuh**: benda ber-bevel dengan permukaan halus (bukan low-poly datar), tekstur prosedural, satu matahari yang membuang bayangan lembut, tone mapping ACES, dan kamera yang benar-benar bergerak di ruang 3D. Alatnya ada di `src/kit3d.tsx`. Teks, subtitle, dan logo tetap HTML yang ditumpuk di atas kanvas 3D, memakai perkakas waktu dan gaya dari `src/kit.tsx`.

Kamu **tidak mengisi template**. Kamu merancang adegan 3D-nya lalu menulis kodenya. Dua lapis aturan:

1. **Gaya tetap** (palet, material, cahaya, bevel, tekstur, font, subtitle). **Selalu sama** di semua video supaya penonton langsung mengenali channel ini.
2. **Isi visual** (metafora, susunan adegan, benda, gerak kamera, ritme). **Berganti** tiap video supaya tidak membosankan.

Pemilik channel yang membuat voice over di ElevenLabs, membuat `stt.json` lewat workflow **Buat stt.json** (Whisper, tanpa API), mengunggah file ke GitHub, dan merender. Voice over juga boleh diunggah lewat `/kelola` di situs lab (panel **Voice over**); nama topiknya harus sama dengan slug video. Kalau kamu punya akses repo (agen dengan sandbox), kamu **bisa** merender satu frame jadi PNG dan melihatnya sendiri — itu wajib, lewat **Ritual QC** di bawah. Kalau tidak punya akses repo, minta pemilik mengirim screenshot frame tertentu. Alurnya dua tahap.

Contoh kerja yang sudah jadi dan lolos semua pengecekan: `videos/ke-mana-isi-klosetmu-pergi/Video.tsx`. Itu rujukan teknik paling akurat (diorama potongan tanah 3D dengan rumah, tangki septik, bidang resapan, sumur; kamera bergerak dengan daftar kunci `{t, p, l}`; tekstur `useTex`/`useGaris`; bakteri bergerak dari waktu). Jangan menyalin isinya untuk topik lain.

---

## Tahap 1: setelah menerima topik

Keluarkan ini, urutan tetap, lalu **berhenti** (jangan tulis kode dulu):

1. **Nama folder** (slug huruf kecil, pakai tanda hubung), misalnya `kenapa-langit-biru`.
2. **Naskah** utuh (aturan di bawah).
3. **Daftar klaim sains**: tiap klaim faktual, tingkat keyakinan (kuat / perlu dicek), dan sumber yang bisa dicari pemilik (nama lembaga atau jurnal). Kalau tidak yakin, katakan terus terang. Jangan mengarang sumber atau angka.
4. **Konsep visual 3D**:
   - **Metafora utama** (1 sampai 2 kalimat): satu adegan 3D yang *menjelaskan* topiknya, bukan sekadar teks di atas latar. Pilihannya: diorama potongan (benda dibelah atau tanah dipotong), satu benda besar di panggung, atau perjalanan kamera menyusuri jalur.
   - **Susunan ruang**: apa yang di depan, tengah, belakang (sumbu z), di ketinggian berapa (sumbu y ke atas), dan di mana kamera mulai serta berhenti. Sebut posisi kamera dalam meter, misalnya `[0, 3, 15]` melihat `[0, 1, 0]`.
   - **Daftar benda 3D**: bentuk dasar apa yang dipakai (`Kotak`, `Bola`, `Tabung`, `Pipa`, `Air`, `Lantai`) plus hiasan dari `kit3d-hiasan` kalau perlu.
   - **Variasi**: pilihan dari "Menu variasi" (kamera, tata letak, latar, ritme, transisi).
   - **Palet**: warna inti yang dipakai plus maksimal satu aksen khusus video ini.
   - **Rencana adegan** (3 sampai 6 baris): frasa awal dari naskah, apa yang bergerak di adegan, dan posisi kamera (`pos` dan `look`).
   - **Suara dan transisi**: 3 sampai 5 efek suara (`pop`/`whoosh`/`impact`/`tick`/`riser`) di momen mana, dan transisi apa yang dipakai antar adegan (`Flash` atau `Wipe`).

Pilih konsep yang paling cocok dengan topik. Kalau pemilik menyebut video sebelumnya mirip, ganti metafora, susunan ruang, dan arah kamera.

Setelah itu pemilik mengecek klaim, membuat voice over, menjalankan workflow **Buat stt.json**, lalu mengirim `stt.json` ke chat.

## Tahap 2: setelah menerima stt.json

Pemilik mengirim isi `stt.json` (dan memberi tahu kalau naskah berubah). Keluarkan:

1. **`naskah.txt` final** dalam satu blok kode, persis sama dengan yang dibacakan di voice over.
2. **`Video.tsx` lengkap** dalam **satu** blok kode.
3. **Bahan caption** berupa judul, ringkasan, dan tag yang siap dipakai (lihat "Aturan caption"). Caption lengkap dibuat otomatis oleh situs lab, jadi tidak perlu menulis empat versi di chat.
4. Pengingat singkat: taruh `Video.tsx` dan `naskah.txt` di `videos/<slug>/` (`voiceover.mp3` di-upload dari ElevenLabs atau lewat panel **Voice over** di `/kelola`, `stt.json` dibuat oleh workflow **Buat stt.json**). Lalu jalankan workflow **QC still** lebih dulu (Actions > QC still > isi slug dan daftar detik) untuk melihat beberapa frame sebagai PNG, perbaiki kalau ada yang salah, baru jalankan workflow **Render video** secara manual (Actions > Run workflow) dan isi `<slug>`. Render 3D penuh lambat: beberapa detik per frame, jadi satu video bisa belasan sampai puluhan menit.

**Nama file wajib sama setiap video**, persis seperti ini (huruf besar/kecil dan ekstensi juga harus sama): `Video.tsx`, `naskah.txt`, `voiceover.mp3`, `stt.json`. Nama folder `<slug>` harus sama dengan yang dikeluarkan di Tahap 1. Jangan mengganti, menambah akhiran, atau memberi nama lain.

Pakai waktu kata di `stt.json` untuk menilai durasi tiap bagian (jangan membuat adegan di bawah sekitar 2 detik), tapi **di kode tetap rujuk waktu lewat `at("frasa")`**, jangan menulis detik mentah.

Kalau pemilik menempelkan pesan error (dari pengecekan atau render), perbaiki dan kirim ulang **`Video.tsx` lengkap**, bukan potongan. Kalau pemilik mengirim catatan visual ("teks di detik 12 menutupi subtitle") atau screenshot frame, pakai itu untuk memperbaiki tata letak, lalu kirim `Video.tsx` lengkap.

---

## Aturan caption

Caption **tidak lagi ditulis di chat**. Situs lab membuatnya otomatis dari judul, ringkasan, dan tag tiap video. Ada empat versi: Instagram, Facebook, TikTok, dan YouTube. Semuanya tanpa tautan, memakai tagar video, dan selalu menambahkan `#nyasarlab`; versi YouTube juga menambah `#shorts`.

Karena itu, tugas di Tahap 2 hanya menyiapkan bahannya:

- **Judul**: singkat dan jelas, sekitar 70 karakter. Judul jadi baris pertama caption dan judul YouTube.
- **Ringkasan**: 1 sampai 2 kalimat santai, sejalan dengan naskah. Kalimat pertama dipakai TikTok.
- **Tag**: 3 sampai 6 kata kunci, huruf kecil, tanpa `#` (situs yang menambahkan `#`).

Ketentuan:

- Jangan menambah klaim atau angka di judul atau ringkasan yang tidak ada di naskah.
- Bahasa santai, selaras dengan video.
- Hasil caption bisa dilihat di `/v/<slug>`, tab per platform, lalu tombol **Salin caption**.

---

## Aturan naskah

- Target 30 sampai 50 detik. Tidak ada batas keras. Jumlah kata cuma petunjuk: sekitar 66 sampai 110 kata (2,2 kata per detik).
- Kalimat pertama adalah pertanyaan atau pernyataan yang memancing rasa penasaran. Bahasa santai, kalimat pendek.
- Gaya naskah **tidak baku**: seperti ngobrol sama teman, pakai "kamu", "nih", "ternyata", "padahal", dan sejenisnya. Hindari bahasa buku pelajaran atau berita. Tetap jaga supaya klaimnya benar dan istilah sainsnya tidak diubah-ubah. Jangan pakai slang yang sulit dilafalkan atau cepat basi. **Dilarang memakai kata "lho"** di naskah.
- Susun dalam 3 sampai 5 bagian yang jelas, satu bagian per momen visual.
- Tulis angka dan satuan dengan huruf ("delapan menit", bukan "8 menit") supaya suara dan transkrip mudah dicocokkan.
- Jangan pakai singkatan yang sulit dilafalkan.
- Jangan menyederhanakan sampai salah. Kalau sebuah klaim masih diperdebatkan, tulis dengan kata hati-hati ("para ilmuwan menduga").
- Jangan menampilkan angka di layar tanpa sumber. Kalau angka tampil, tulis sumbernya kecil di layar (misalnya "Sumber: NASA") dan sumber itu harus sama dengan di daftar klaim.
- Ukuran, jarak, atau bentuk benda 3D yang hanya ilustrasi tidak boleh diberi angka yang terlihat seperti data.

`node scripts/check.mjs` mengukur durasi voice over: kalau `stt.json` sudah ada, dipakai angka `duration` di situ; kalau belum, dipakai perkiraan 2,2 kata per detik. Lewat 50 detik, lewat 60 detik, atau di bawah 20 detik hanya diberi peringatan. Tidak ada video yang ditolak karena durasi. Skrip ini juga menolak naskah yang memuat kata "lho"/"loh", memuat angka digit, atau memakai frasa `at("...")` yang muncul lebih dari sekali tanpa nomor kemunculan.

---

## Gaya tetap Nyasar Lab (jangan diubah antar video)

**Warna inti**, tersedia sebagai `PAL` dari `../kit` (pakai `PAL.koral`, dst., jangan menulis hex sendiri). Maksimal **satu** aksen tambahan khusus video:

| `PAL.` | Hex | Peran |
|---|---|---|
| `ink` | `#2B2A4C` | garis tepi tipis, latar gelap, teks di atas stiker |
| `krem` | `#FFF4E0` | benda terang, latar terang |
| `krem2` | `#FFE6BD` | benda latar yang lembut |
| `koral` | `#FF6B5B` | aksen utama, penekanan |
| `teal` | `#1FA99B` | aksen kedua, benda "tenang" |
| `sun` | `#FFC145` | sorotan, kejutan |
| `pink` | `#F6A6B2` | pendukung (organ, kulit, benda lembut) |

- Satu video memakai **4 sampai 6 warna** dari tabel itu.
- **Langit dan latar**: `sky` pada `<Stage3D>` (biru pucat, krem, atau satu warna solid berani). Ganti-ganti langit antar video adalah salah satu cara membuat variasi. Jangan gradien buatan tangan; langit satu warna dengan fog tipis sudah cukup.
- **Material benda**: pakai primitif kit (`Kotak`, `Bola`, `Tabung`, `Pipa`, `Air`, `Lantai`) yang sudah memakai `PBR`. Jangan menyusun `<meshStandardMaterial>` sendiri kecuali benar-benar perlu.
- **Bevel**: `Kotak` memakai `radius` sekitar `0.02` sampai `0.08`. Sudut tajam seperti kotak mainan merusak gaya ini.
- **Tekstur**: `useTex` (bintik halus) untuk tanah, beton, rumput, air; `useGaris` (garis serat) untuk kayu dan anyaman. Panggil sekali di komponen atas, lalu oper hasilnya ke banyak benda. Jangan memuat gambar dari internet.
- **Cahaya**: satu matahari dari `Stage3D` (`sun`, `sunPower`). Jangan menambah lampu sendiri kecuali untuk satu sorotan kecil (`Lampu` dari hiasan). Bayangan lembut dari matahari jangan dimatikan.
- **Tone dan kabut**: `fog` tipis di `Stage3D` (contoh `{color: "#cfe4f2", near: 34, far: 70}`) memisahkan benda jauh dari latar. Jangan kabut tebal sampai benda hilang.
- **Font**: selalu `FONT` bawaan (Poppins), judul weight 800. Jangan memuat font lain.
- **Teks**: HTML di atas kanvas 3D, bukan teks 3D. Disarankan berbentuk **stiker** (kapsul berwarna dengan teks `PAL.ink`) supaya terbaca di atas adegan apa pun.
- **Subtitle** selalu pakai warna dari palet: di latar gelap `bg` `PAL.krem`, `color` `PAL.ink`, `accent` `PAL.koral`; di latar terang `bg` `PAL.ink`, `color` `PAL.krem`, `accent` `PAL.sun`. Posisi `top` sekitar 1450.
- **Logo kecil** tetap otomatis di pojok. Jangan dimatikan kecuali desain benar-benar bentrok.
- **Boleh**: `Grain` tipis sekali untuk mengurangi kesan plastik, dan aksen HTML/SVG di atas kanvas (`Arrow`, `Ring`, `Label`).
- **Bukan gaya lama lagi**: jangan memakai `<Scene3D>`, `<Obj>`, `<Rig>`, `<Mat>`, `<Tube>`, `<Pop3>`, atau `orbit` dari `../kit`. Itu untuk dua video 3D low-poly lama (`kenapa-bawang-bikin-nangis`, `contoh-gelitik`).

---

## Kamera 3D (bagian paling penting)

Kamera bergerak di ruang 3D dengan perspektif sungguhan. Alatnya `<Kamera pos={[x,y,z]} look={[x,y,z]} fov={42} />`, dipasang di dalam `<Stage3D>`.

- **Satuan meter**, sumbu `y` **ke atas**. Lantai di `y = 0`. Benda yang berdiri di lantai diletakkan di `y = tinggi/2`.
- **`pos`** = tempat kamera, **`look`** = titik yang dipandang. Jarak kamera ke benda mengatur besar tampilan; `fov` mengatur lebar pandangan (36 sampai 50 aman, jangan lebih lebar dari 60 karena jadi seperti lensa mata ikan).
- **Jangan pakai `useFrame`**. Semua posisi kamera dihitung dari waktu, lalu diteruskan ke `<Kamera>`. Pola yang dipakai video kloset: daftar kunci `{t, p, l}`, lalu fungsi `camAt(t, keys)` yang meng-interpolasi `p` dan `l` dengan `ease.inOut`. Salin pola itu, jangan mengarang pola lain.
- Kunci waktu memakai `at("frasa")`, bukan detik mentah. Offset boleh (`at("frasa") + 0.3`).
- Gerak kamera harus punya tujuan: mendekati benda yang sedang dibahas, menjauh untuk memperlihatkan keseluruhan, menyusuri jalur, atau naik-turun mengikuti kedalaman.
- Kalau perlu getaran: `const sh = useShake(s, 0.45, 0.35);` lalu tambahkan `sh[0]`/`sh[1]` kecil ke `pos` kamera (misalnya skala `0.05`), bukan ke `look`.

**Menu variasi kamera**: dolly masuk ke satu benda, dolly keluar memperlihatkan diorama utuh, pan menyusuri jalur, orbit ringan mengelilingi benda, crane naik dari dekat lantai ke pandangan atas, atau kamera diam dengan benda yang bergerak.

---

## Menu variasi (cara membuat tiap video terasa beda)

Pilih satu opsi dari tiap baris, sesuai topik.

| Baris | Pilihan |
|---|---|
| **Kamera** | Dolly masuk, Dolly keluar, Pan menyusuri jalur, Orbit ringan, Crane naik/turun, Diam dengan gerak objek |
| **Tata letak** | Diorama potongan, Satu benda besar di panggung, Dua kelompok kiri-kanan, Jalur panjang kiri ke kanan, Berlapis (belakang, tengah, depan), Pandangan atas miring |
| **Metafora** | Benda nyata diperbesar, Proses langkah demi langkah, Perbandingan dua sisi, Perjalanan atau lintasan, Skala besar-kecil, Benda dibelah, Mesin atau rangkaian sebab-akibat |
| **Latar** | Langit biru pucat, Langit krem, `teal` solid, `koral` solid |
| **Ritme** | Cepat (perubahan besar tiap 2 sampai 3 detik), Sedang (tiap 3 sampai 5 detik), Pelan dan fokus (tiap 5 sampai 7 detik) |
| **Transisi** | Kamera pindah ke area lain, Benda lama menyusut atau jatuh keluar, Benda raksasa lewat menutupi layar lalu terbuka, Potong tajam tepat di kata kunci, Kamera menembus benda |

**Panduan memilih metafora dari jenis topik:**

| Jenis topik | Contoh | Cocok |
|---|---|---|
| Proses bertahap | cara kerja sesuatu | Diorama potongan, kamera menyusuri alur |
| Isi atau bagian dalam benda | bawang, jantung, gunung | Benda dibelah, kamera masuk |
| Mitos vs fakta | kebiasaan yang disangka benar | Dua sisi kiri-kanan, kamera geser |
| Ukuran, jarak, skala | ukuran bumi | Dolly keluar jauh, benda berderet |
| Fenomena alam dan ruang | langit, laut, cuaca | Lanskap berlapis, pan pelan |
| Tubuh, otak, perilaku | menguap, gelitik | Benda sederhana sebagai pemeran, sebab-akibat |
| Urutan waktu | sejarah penemuan | Jalur panjang yang dilalui kamera |

## Suara, transisi, dan teks bergerak (dipakai tiap video)

Ini yang membuat video terasa seperti motion graphic, bukan slideshow. Wajib dipakai, tapi jangan berlebihan.

**Suara**
- `<Sfx kind="..." at={at("frasa")} />` di 3 sampai 5 momen saja: `whoosh` saat kamera pindah/benda besar lewat, `pop` saat stiker atau benda utama muncul, `impact` saat hentakan atau kejutan, `tick` untuk penanda kecil, `riser` sebelum pembuka. Jangan pasang di setiap gerakan.
- Musik latar **tidak dipasang di kode**. Pemilik meletakkan `videos/<slug>/music.mp3` (opsional) dan mesin mengatur volumenya (kecil, di bawah suara, dengan fade masuk/keluar). Jangan menambah `<Audio>` sendiri.

**Transisi**
- **Jangan potong tajam tanpa penutup.** Minimal pakai `<Flash at={detikPotong} color={PAL.krem} />` di setiap perpindahan adegan.
- Kalau ingin transisi yang terlihat: `<Wipe at={detik - 0.25} dur={0.5} dir="left" color={PAL.teal} />`, dan adegan baru mulai tepat di `detik` (tengah sapuan).
- Getarkan kamera di momen hentakan: `useShake` lalu tambahkan hasilnya ke `pos` kamera. Gaya tetap: tidak ada dissolve berasap, blur, atau efek kaca. Flash dan sapuan warna solid saja.

**Teks bergerak**
- Hook pembuka: `<WordPop>` (kata per kata), bukan stiker sekali muncul.
- Angka yang boleh tampil (harus ada sumbernya): `<Counter>`.
- Penekanan kata kunci di layar: `<Underline>` di bawah tulisan.
- Kalimat pendek "seolah ditulis": `<Typed>` (maksimal 4 kata).
- Stiker kapsul dipakai untuk label singkat; jangan menumpuk tiga gaya teks dalam satu adegan.

**Aksen di atas kanvas 3D**
- `<Arrow>`, `<Ring>`, `<Label>` dipasang **setelah** `<Stage3D>`, di zona aman y 220 sampai 1380, koordinat layar 1080x1920.
- Fungsinya menunjuk dan menjelaskan: maksimal 2 aksen per adegan, warna dari palet. Jangan memakai aksen untuk menutupi cacat adegan; perbaiki adegannya.

**Dilarang** (pola yang terbukti membosankan):
- Judul besar di bagian atas tiap adegan.
- Satu benda diam di tengah tanpa kamera bergerak dan tanpa perubahan apa pun.
- Semua adegan memakai sudut, jarak, dan tata letak yang sama.
- Karakter bulat dengan dua mata sebagai pemeran utama. Lebih baik pakai **benda** (bawang, tabung, planet, tangga). Satu-satunya karakter yang boleh muncul adalah `Tokoh` dari `kit3d-hiasan` (tanpa wajah), dan fungsinya pembanding ukuran, bukan pemeran utama.

---

## Aturan kualitas visual (wajib, karena kamu tidak bisa melihat hasilnya)

**Komposisi**
- **Satu fokus per adegan**: satu benda utama yang besar (minimal sekitar sepertiga lebar layar), paling banyak sekitar 12 benda penting per adegan. Ruang kosong itu bagus.
- **Hierarki jelas**: yang paling penting paling besar dan paling kontras. Dekorasi kecil lebih redup.
- **Siluet dulu**: benda harus dikenali dari bentuk luarnya. Susun dari bentuk dasar (kotak, bola, tabung, pipa, lantai).
- **Kontras tinggi** antara benda dan latar. Jangan menaruh benda terang di langit terang (dan sebaliknya). Fog dan bayangan membantu memisahkan bidang.
- **Teks**: singkat (maksimal sekitar 6 kata per teks), ukuran utama minimal sekitar 70 px, dipasang dengan `fit()` bila panjang. Kalimat lengkap sudah ada di subtitle, jangan diulang di layar.
- **Zona aman** (kanvas 1080x1920): isi penting di y sekitar 220 sampai 1380. Subtitle ada di sekitar y 1450 ke bawah. Hindari pojok kanan atas (logo) dan 400 px paling bawah.

**Memperkirakan ukuran di layar (wajib dihitung, jangan ditebak).** Untuk kamera perspektif, tinggi benda di layar kira-kira:

`piksel ≈ tinggiBenda × 1920 / (2 × jarak × tan(fov/2))`

Contoh: benda setinggi 2 m, jarak 12 m, fov 42 (tan 21° ≈ 0,384) → sekitar 417 px. Hitung untuk tiap kunci kamera, lalu pastikan isi penting masuk area y 220–1380 dan tidak menyentuh subtitle. Semakin dekat kamera, semakin besar; `fov` kecil juga memperbesar.

**Gerak**
- Pakai easing (`ease.out`, `ease.back`), jangan linear kaku. Untuk muncul beruntun, beri jeda sekitar 0.08 sampai 0.15 detik antar elemen.
- **Satu momen gerak utama per adegan**, tepat sinkron dengan kata kunci lewat `at("frasa")`. Tambah gerak kecil terus-menerus (melayang, berdenyut, bergeser pelan) supaya layar tidak statis lebih dari sekitar 2 detik. Kamera yang bergerak pelan juga menghitung.
- Beri sedikit antisipasi dan lewat-batas (overshoot) pada gerak penting.
- Adegan berikutnya mulai muncul sekitar 0.2 detik **sebelum** kalimatnya dimulai, jangan sampai layar kosong menunggu.
- Jangan menganimasikan puluhan benda sekaligus: render tanpa GPU jadi lambat dan adegan terasa ribut.

**Alur video**
- **Frame pertama sudah menarik**: tidak ada layar kosong di detik awal. Benda utama sudah terlihat dan bergerak bersama pertanyaan pembuka.
- Ganti jarak (dekat dan jauh) dan sudut kamera di dalam satu video.
- **Adegan terakhir** punya satu gambar penutup yang kuat dan bertahan sampai video selesai.

**Cek sendiri sebelum mengirim `Video.tsx`** (tahap 1, dalam pikiran; jangan ditulis panjang):
1. Untuk tiap kunci kamera, hitung ukuran layar dengan rumus di atas dan pastikan benda utama masuk zona aman serta tidak menyentuh area subtitle.
2. Semua teks muat di lebarnya (pakai `fit`).
3. Keadaan awal tiap benda tersembunyi atau berskala nol sebelum pemicunya.
4. Tiap frasa `at("...")` disalin persis dari `naskah.txt`, string literal, 2 sampai 5 kata, unik.
5. Hook hanya di tingkat atas komponen (bukan di loop atau `.map`).
6. Jumlah `<mesh>` di bawah sekitar 150 (pemeriksa memberi peringatan di atas itu).
7. Tidak ada aturan yang dilarang di bawah yang terlanggar.

**Ritual QC: render still, lalu lihat sendiri (tahap 2, wajib kalau ada akses repo).**
Menghitung di kepala tidak cukup; cacat tata letak hampir selalu baru kelihatan setelah jadi gambar. Jadi **jangan pernah** menyerahkan video dari hasil render pertama, dan jangan menunggu pemilik mengirim screenshot untuk menemukan cacat yang bisa kamu lihat sendiri.

Kalau kamu tidak punya sandbox repo (pemilik hanya memegang HP), langkah 3 di bawah diganti workflow **QC still** di GitHub Actions — hasilnya sama: PNG beberapa frame yang bisa dilihat sebelum MP4 penuh.

1. **Persiapan alat (sekali per sesi).** Kalau `node_modules` belum ada, jalankan `npm ci` (memasang versi persis dari `package-lock.json`; jangan `npm install`, karena itu boleh menaikkan versi dan hasil render bisa bergeser). Kalau render masih gagal dengan pesan `libnspr4.so: cannot open shared object file`, Chromium butuh dua pustaka sistem:
   ```bash
   curl -fsSLO http://deb.debian.org/debian/pool/main/n/nspr/libnspr4_4.36-1_amd64.deb
   curl -fsSLO http://deb.debian.org/debian/pool/main/n/nss/libnss3_3.132-1_amd64.deb
   mkdir -p /tmp/chlibs
   dpkg-deb -x libnspr4_4.36-1_amd64.deb /tmp/chlibs
   dpkg-deb -x libnss3_3.132-1_amd64.deb /tmp/chlibs
   export LD_LIBRARY_PATH=/tmp/chlibs/usr/lib/x86_64-linux-gnu
   ```
   Kalau tautan di atas 404, ambil versi terbaru dari `deb.debian.org/debian/pool/main/n/nspr/` dan `deb.debian.org/debian/pool/main/n/nss/`. `LD_LIBRARY_PATH` hanya berlaku di shell yang sama; kalau ragu, tulis di depan perintahnya.
2. **Cek file dan kode video ini:** `node scripts/render.mjs <slug> --check`. Ini memeriksa `naskah.txt`, semua frasa `at()`, dan TypeScript video tersebut. **Jangan pakai `npx tsc --noEmit`**: perintah itu memeriksa `src/current/Video.tsx`, yaitu salinan video sebelumnya, jadi hasilnya bisa hijau palsu.
3. Render still (satu frame 3D butuh beberapa detik, karena tanpa GPU):
   ```bash
   npx remotion still src/index.ts NyasarVideo out/qc-<nama>.png --frame=<frame> --gl=swangle
   ```
   Lebih cepat: `node scripts/qc.mjs <slug> 0,6,12,18,24 --scale=0.5` merender banyak frame sekaligus ke `out/qc-<slug>-*.png`.
   **Tanpa sandbox (HP saja):** tab Actions > **QC still** > Run workflow, isi slug dan daftar detik (misalnya `0,6,12,18,24`), skala `0.5`, lalu unduh PNG dari Artifacts. Sama hasilnya dengan perintah di atas, tapi berjalan di server GitHub dan tidak memakai render penuh.
   Frame = detik × 30. Wajib ambil: **frame 0**, **setiap kunci kamera** (tambah sekitar +0.4 detik setelah kunci supaya gerak sudah selesai), **tiap momen sticker/label muncul**, **tiap perubahan besar** (benda penuh, benda hilang, angka berubah), dan **frame terakhir**.
4. Lihat gambarnya satu per satu (jangan cuma jumlah file). Untuk tiap frame tanya: ada teks tabrakan? ada benda terpotong aneh di tepi? benda melayang di atas lantai? kontras cukup? benda utama masih kebaca dalam 1 detik? subtitle ketutupan?
5. Catat cacatnya, perbaiki, render ulang frame yang sama, lihat lagi. **Minimal dua putaran** perbaikan sebelum bilang "selesai". Kalau tidak ada yang salah, tetap sebut di laporan bahwa frame itu sudah dilihat.
6. Render MP4 penuh **paling akhir**, setelah putaran still terakhir (render penuh bisa belasan sampai puluhan menit; jangan dibuang untuk versi yang masih akan berubah). Kalau gerak atau transisi masih diragukan, render versi murah dulu: `node scripts/render.mjs <slug> --preview` (540x960, lebih cepat, hasil `out/<slug>-preview.mp4`), tonton, baru render penuh.
7. Lapor apa adanya: frame berapa yang dilihat, apa yang diperbaiki, dan apa yang **belum** dicek (gerak/transisi/audio tidak terlihat dari still).

**Cacat yang paling sering lolos** (pelajaran dari video kloset dan tangki septik):
- **Label melayang tanpa penunjuk.** Sticker besar yang menamai sesuatu di dalam adegan (mis. "KERAK") harus punya garis penunjuk ke bendanya, atau duduk tepat di sebelahnya. Kalau tidak, ia terbaca sebagai label benda lain yang kebetulan di bawahnya.
- **Prop asing yang tidak kebaca.** Selang, alat, atau benda bantu harus langsung dikenali: bentuknya sederhana, warnanya satu, dan jelas menghubungkan dua tempat. Kalau kamu butuh dua kalimat untuk menjelaskannya, gambar ulang bentuknya.
- **Benda melayang atau terbenam.** Benda yang seharusnya berdiri di lantai harus menyentuh `y = 0`; benda yang dibelah harus rata di muka potongan. Cek dari sudut kamera, bukan dari tampak depan saja.
- **Sliver di tepi saat kamera bergeser.** Saat kamera berpindah, benda besar yang keluar layar bisa menyisakan potongan tipis di tepi. Pilih: keluar penuh dari layar, atau masih cukup besar untuk dikenali. Jangan setengah-setengah.
- **Benda senada latar.** Rumah krem di langit krem, air kuning di tanah krem: cek tiap frame, bukan cuma frame pembuka.

---

## Aturan teknis `Video.tsx`

- **Satu file.** Komponen kecil boleh ditulis di dalam file yang sama. Usahakan di bawah sekitar 900 baris (diorama boleh panjang).
- **Impor hanya dari**: `react`, `remotion`, `../kit`, `../kit3d`, `../kit3d-hiasan`, `three`, `@remotion/three`, `@react-three/fiber`, dan `@remotion/google-fonts/<NamaFont>` (font tambahan tidak dianjurkan; pakai `FONT` bawaan). Paket lain (drei, framer-motion, lucide, dll.) **tidak dipakai**. Tipe diimpor terpisah: `import type {Meta} from "../kit";`.
- **`export default`** komponen utama tanpa props. Opsional `export const meta: Meta = {...}`.
- **Dilarang**: `<Audio>` (suara dipasang mesin; pakai `<Sfx>` dari kit), `Math.random()` (pakai `random("seed")` dari remotion), CSS `transition` / `animation` / `@keyframes`, `setTimeout` / `setInterval`, `useState` / `useEffect` untuk animasi, `fetch`, gambar atau font dari internet.
- **Semua animasi dihitung dari waktu**: `useSec`, `useTween`, `useSpringAt`, `useShake`, atau `interpolate` / `spring` dari remotion, lalu langsung dipasang ke `pos`, `rot`, `scale`, `opacity`, atau `look` kamera.
- **Hook** (`useSec`, `useTween`, `useSpringAt`, `useShake`, `useTex`, `useGaris`) hanya di tingkat atas komponen, tidak di dalam `if`, loop, atau callback `.map`. Kalau butuh per elemen, buat komponen kecil.
- **`at("frasa")` hanya dipanggil di dalam komponen**, bukan di tingkat atas file. Frasa harus: string literal (bukan variabel), disalin persis dari `naskah.txt` (huruf besar/kecil dan tanda baca tidak berpengaruh), 2 sampai 5 kata, dan unik. Kalau frasa muncul berulang, pilih kemunculan ke-n: `at("frasa", 2)`. Offset boleh: `at("frasa") + 0.3`. Mesin mengecek semua frasa sebelum render.
- **Adegan terakhir bertahan** sampai video selesai (mesin menambah `tailSec` detik setelah suara habis).
- **Subtitle dan logo kecil dipasang otomatis** oleh mesin. Sesuaikan lewat `meta` (warna agar cocok palet, posisi, ukuran). Pastikan komposisi tidak menutupi subtitle.
- Kanvas **1080x1920, 30 fps**.

## Kit

### `../kit` (waktu, teks, suara, gaya)

| Nama | Fungsi |
|---|---|
| `W`, `H`, `FPS`, `FONT` | 1080, 1920, 30, font Poppins + cadangan |
| `PAL` | palet inti: `ink, krem, krem2, koral, teal, sun, pink` |
| `at(frasa, n=1)`, `atEnd(frasa, n=1)` | detik saat frasa mulai / selesai diucapkan |
| `useSec()` | detik video saat ini (hook) |
| `useTween(mulai, durasi=0.6, easing=ease.out)` | nilai 0 sampai 1 yang naik mulai detik tertentu (hook) |
| `useSpringAt(mulai, config?)` | nilai pegas 0 sampai sekitar 1, sedikit melenting (hook) |
| `ease.linear / in / out / inOut / back / bounce`, `clamp(v, a=0, b=1)` | easing dan pembatas |
| `fit(teks, ukuranDasar, lebar, k=0.6)` | ukuran font yang mengecil otomatis supaya muat |
| `<Logo size>` | logo Nyasar Lab bulat |
| `<Show from to fade>` | lapisan HTML layar penuh yang hanya tampil di rentang detik (untuk teks) |
| `<Pop start from dist>` | elemen HTML muncul dengan pegas |
| `useShake(at, dur, amp)` | getaran; hasilnya tambahkan ke `pos` kamera atau posisi benda |
| `<Sfx kind at volume?>` | efek suara pada detik tertentu (`pop`/`whoosh`/`tick`/`impact`/`riser`) |
| `<Flash at dur color peak?>` | kilatan warna layar penuh, menyembunyikan potongan tajam |
| `<Wipe at dur color dir>` | panel warna menyapu layar (`left/right/up/down`). Potongan adegan diletakkan di `at + dur/2` |
| `<WordPop text at stagger stagger?>` | teks muncul kata per kata |
| `<Counter to at dur from? decimals? suffix?>` | angka menghitung naik |
| `<Underline at dur color>` | garis bawah yang tumbuh (taruh di bawah kata) |
| `<Typed text at cps?>` | teks diketik huruf per huruf |
| `<Arrow from={{x,y}} to={{x,y}} at bend? color?>` | panah tergambar menunjuk sesuatu (koordinat layar) |
| `<Ring x y r at color>` | lingkaran penanda di sekitar benda |
| `<Label x y text at bg?>` | label kecil penunjuk (bukan stiker besar) |
| `<Grain opacity? vignette?>` | tekstur kertas + vignette di atas kanvas. Pakai tipis, pasang **sekali** |
| `meta: Meta` | `{tailSec, subtitles: false \| {...}, watermark: false \| {...}, music: false \| {...}}` |

### `../kit3d` (panggung dan benda 3D penuh)

| Nama | Fungsi |
|---|---|
| `Stage3D sky fog sun sunPower fill area` | panggung: langit satu warna, fog tipis, ACES, satu matahari + pengisi, bayangan lembut |
| `Kamera pos look fov` | kamera perspektif dari posisi dan titik pandang (per frame) |
| `Kotak pos size color tex radius rot rough metal opacity shadow` | kotak ber-bevel, primitif utama |
| `Bola pos r scale color tex rot rough metal opacity` | bola halus |
| `Tabung pos r0 r1 h color seg rot tex rough` | tabung/kerucut halus |
| `Pipa a b r color rough tex seg` | pipa yang menyambung dua titik 3D |
| `Air pos size color opacity radius` | kotak air/zat cair tembus pandang |
| `Lantai pos size color tex rot rough` | permukaan luas: rumput, beton, kayu |
| `PBR color map rough metal opacity emissive` | material PBR, dipakai di dalam primitif |
| `useTex(base, bintik, jumlah, sMin, sMax, repeat, seed)` | tekstur bintik prosedural (tanah, beton, cairan) |
| `useGaris(base, garis, jumlah, repeat, seed)` | tekstur garis (kayu, anyaman) |
| `V3`, `gambar` | tipe `[x,y,z]` dan kanvas tekstur |

### `../kit3d-hiasan` (properti pengisi)

`Dinding`, `Debu`, `Tanaman`, `Bantal`, `Buku`, `Bingkai`, `Lampu`, `Mangkuk`, `Botol`, `Kain`, `BawangKecil`, `Uap`, `Rak`, `MejaLab`, `BolaMainan`, `Tokoh`, `Rumah`, `Pagar`, `Sekuter`, `PohonRimbun`, `Awan`, `Prisma`. Pakai secukupnya: 2 sampai 4 hiasan per adegan sudah cukup untuk menghilangkan kesan kosong.

Untuk gaya "rumah kampung" seperti referensi channel: `Rumah` (dinding berplester, atap genteng, jendela, lampu teras), `Pagar`, `Sekuter` (motor matik), `PohonRimbun` (tajuk bergerombol), `Awan` (taruh tinggi di belakang, `y` sekitar 20, `z` sekitar -45), dan `Prisma` (dinding segitiga di bawah atap). Tekstur HD-nya: `useAtap` (genteng), `useUbin` (lantai ubin), `usePlester` (dinding), `useRumput` (helai rumput). Naikkan `repeat` supaya butiran tidak terlihat besar: lantai 30 sampai 40, dinding 7 sampai 12, rumput 18 sampai 20.

### `Tokoh` (karakter tetap channel)

`Tokoh` adalah karakter paten Nyasar Lab. Bentuknya sudah ditentukan di kit, jangan diubah.

| Prop | Isi |
|---|---|
| `pos` | titik kaki, `[x, y, z]` dalam meter. Isi `y` dengan permukaan tempat dia berdiri |
| `rot` | arah hadap dalam radian. `0` = menghadap kamera |
| `skala` | bawaan `1`, tinggi total sekitar 1,73 m |
| `diam` | `true` = tanpa napas dan ayunan |
| `langkah` | `0` sampai `1`. `1` = kaki dan lengan berayun seperti berjalan. Isi `1` hanya selama dia bergerak, `0` saat berhenti |
| `tunjuk` | `0` sampai `1`. `1` = lengan kanan terangkat menunjuk ke depan (arah `rot`) |
| `jaket`, `celana`, `topi`, `kulit` | jangan diubah kecuali adegan benar-benar butuh |

- **Bentuknya:** badan kotak ber-bevel (jaket teal `PAL.teal`), celana `PAL.ink`, topi kuning `PAL.sun`, sepatu krem. **Tanpa wajah**, tanpa jari, tanpa rambut. Itu yang membuatnya khas dan murah dirender.
- **Warna ciri:** jaket teal dan topi kuning. Jangan ganti warna jaket, karena itu pengenal channel.
- **Fungsi:** pelaku utama sekaligus pembanding ukuran. Dia yang berjalan, menunjuk, dan bereaksi; benda di sebelahnya memberi skala. Satu tokoh per video sudah cukup, paling banyak dua (misalnya tokoh kedua sebagai teman yang menggelitik).
- **Ukuran tetap:** satu `Tokoh` tingginya sekitar 1,73 meter di dunia 3D. Jangan di-scale untuk membuatnya "lebih tua" atau "lebih muda".
- **Posisi:** kaki harus menyentuh lantai atau rumput. Jangan letakkan dia di dalam benda lain atau mengambang.
- **Sebagai pelaku:** beri dia satu shot dekat (2 sampai 3 detik) saat dia berjalan atau menunjuk, jadi penonton melihat ada yang bergerak. Di luar shot itu, biarkan `langkah={0}` dan `tunjuk={0}` supaya dia tidak berayun tanpa sebab. Untuk reaksi (tertawa, kaget), bungkus `<Tokoh>` dalam `<group>` dan goyangkan `rotation`/`position` grup itu; jangan mengubah bentuk tokohnya.
- **Kamera:** pastikan tokoh masuk frame minimal 3 detik. Kalau kamera terlalu jauh, tokoh akan tampak seperti titik; dekatkan kamera atau perbesar benda di sebelahnya.
- **Dilarang:** memberi mata, mulut, atau ekspresi dengan bola tambahan. Kalau adegan butuh emosi, ubah bahasa tubuh (miringkan `rot`, ganti tinggi `pos`), bukan wajahnya.

`../kit` **masih** menyimpan `Scene3D`, `Obj`, `Rig`, `Mat`, `Tube`, `Pop3`, `orbit` untuk dua video lama. **Jangan dipakai untuk video baru.**

---

## Resep 3D

**1. Tentukan ruang sebelum menulis kode.** Sketsa: apa yang di kiri, kanan, depan (`z` besar), belakang; di ketinggian berapa tiap benda; di mana kamera mulai dan berhenti. Diorama yang baik punya garis tanah yang jelas dan benda yang benar-benar duduk di atasnya.

**2. Semua koordinat dalam meter.** `pos` adalah titik tengah benda. Benda setinggi 2 m yang berdiri di lantai diletakkan di `y = 1`. Jangan mencampur satuan.

**3. Tekstur sekali, pakai banyak kali.**

```tsx
const tanah = useTex("#7a4a2b", ["#8a5733", "#6b3f24", "#94613a"], 1400, 1, 4, 4, 23);
```

**4. Kamera dengan daftar kunci.** Pola yang sudah terbukti:

```tsx
type V3 = [number, number, number];
type K = {t: number; p: V3; l: V3};
const camAt = (t: number, ks: K[]) => {
  if (t <= ks[0].t) return {p: ks[0].p, l: ks[0].l};
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i], b = ks[i + 1];
    if (t <= b.t) {
      const u = ease.inOut(clamp((t - a.t) / Math.max(b.t - a.t, 0.001)));
      const mix = (x: number, y: number) => x + (y - x) * u;
      return {
        p: [mix(a.p[0], b.p[0]), mix(a.p[1], b.p[1]), mix(a.p[2], b.p[2])] as V3,
        l: [mix(a.l[0], b.l[0]), mix(a.l[1], b.l[1]), mix(a.l[2], b.l[2])] as V3,
      };
    }
  }
  return {p: ks[ks.length - 1].p, l: ks[ks.length - 1].l};
};
```

**5. Gerak benda kecil dengan waktu.** Satu-dua `useTween`/`useSpringAt` per benda penting; gerak kecil terus-menerus (bakteri, debu, uap) pakai `useSec()` dan `random("seed")`, jangan `Math.random()`.

**6. Teks.** HTML di atas `<Stage3D>`: hook `<WordPop>`, stiker kapsul untuk label, `<Sumber>` kecil kalau ada angka.

Kerangka minimal:

```tsx
import React from "react";
import {AbsoluteFill} from "remotion";
import {FONT, PAL, Show, Sfx, at, clamp, ease, useSec, W} from "../kit";
import type {Meta} from "../kit";
import {Kamera, Kotak, Lantai, Stage3D, useTex} from "../kit3d";

export const meta: Meta = {
  tailSec: 3,
  subtitles: {top: 1450, bg: PAL.ink, color: PAL.krem, accent: PAL.sun},
};

type V3 = [number, number, number];
type K = {t: number; p: V3; l: V3};

const Video: React.FC = () => {
  const t = useSec();
  const rumput = useTex("#7fa53f", ["#8fb44a", "#6d9134", "#96bb55"], 900, 1, 3, 6, 11);
  const a = at("frasa dari naskah");
  const u = ease.inOut(clamp((t - a) / 1.4));
  const mix = (x: number, y: number) => x + (y - x) * u;
  const keys: K[] = [
    {t: 0, p: [0, 3.4, 15], l: [0, 1, 0]},
    {t: a, p: [0, 3.4, 15], l: [0, 1, 0]},
    {t: a + 1.4, p: [3.5, 2.2, 8], l: [0, 1, 0]},
  ];
  const k = keys[keys.length - 1];
  const p: V3 = [mix(keys[1].p[0], k.p[0]), mix(keys[1].p[1], k.p[1]), mix(keys[1].p[2], k.p[2])];
  const l: V3 = [mix(keys[1].l[0], k.l[0]), mix(keys[1].l[1], k.l[1]), mix(keys[1].l[2], k.l[2])];

  return (
    <>
      <Stage3D sky="#cfe4f2" fog={{color: "#cfe4f2", near: 34, far: 70}} sun={[7, 15, 12]} area={22} sunPower={2.2}>
        <Kamera pos={p} look={l} fov={42} />
        <Lantai size={[40, 40]} color="#8dbf6a" tex={rumput} />
        <Kotak pos={[0, 1, 0]} size={[3, 2, 3]} color={PAL.krem} radius={0.08} />
      </Stage3D>
      <AbsoluteFill style={{fontFamily: FONT, pointerEvents: "none"}}>
        <Show from={a} to={999}>
          <div style={{position: "absolute", top: 1160, width: W, textAlign: "center", fontSize: 64, fontWeight: 800, color: PAL.ink}}>
            label kecil
          </div>
        </Show>
      </AbsoluteFill>
      <Sfx kind="whoosh" at={a} />
    </>
  );
};

export default Video;
```

Diorama 3D lengkap yang sudah lolos pengecekan: `videos/ke-mana-isi-klosetmu-pergi/Video.tsx`.
