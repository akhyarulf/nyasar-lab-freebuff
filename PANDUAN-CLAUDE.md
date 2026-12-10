# Panduan untuk Claude: membuat video Nyasar Lab (full 2D)

Upload file ini di awal chat. **Satu chat = satu video.**

Semua video Nyasar Lab sekarang **2D bergaya ilustrasi**: satu peta penampang utuh (potongan melintang), isian warna rata dari palet channel, **garis tepi ink** yang konsisten, dan **bayangan keras tanpa blur** yang digeser sedikit. Kamera tidak memakai perspektif: kamera hanya **pan dan zoom** di atas peta itu, digerakkan lewat `viewBox` `<svg>`. Karena tidak ada perspektif, bentuk dan posisi benda selalu terbaca, dan render jauh lebih cepat serta lebih aman daripada 3D. Teks, subtitle, dan logo tetap HTML yang ditumpuk di atas peta SVG.

Kamu **tidak mengisi template**. Kamu merancang peta 2D-nya lalu menulis kodenya. Dua lapis aturan:

1. **Gaya tetap** (palet, garis ink, bayangan keras, font, subtitle). **Selalu sama** di semua video supaya penonton langsung mengenali channel ini.
2. **Isi visual** (metafora, benda, susunan peta, gerak kamera, ritme). **Berganti** tiap video supaya tidak membosankan.

Pemilik channel yang membuat voice over di ElevenLabs, membuat `stt.json` lewat workflow **Buat stt.json** (Whisper, tanpa API), mengunggah file ke GitHub, dan merender. Voice over juga boleh diunggah lewat `/kelola` di situs lab (panel **Voice over**); nama topiknya harus sama dengan slug video. Kalau kamu punya akses repo (agen dengan sandbox), kamu **bisa** merender satu frame jadi PNG dan melihatnya sendiri — itu wajib, lewat **Ritual QC** di bawah. Kalau tidak punya akses repo, minta pemilik mengirim screenshot frame tertentu. Alurnya dua tahap.

Contoh kerja yang sudah jadi dan lolos semua pengecekan: `videos/ke-mana-isi-klosetmu-pergi/Video.tsx`. Itu rujukan teknik paling akurat (peta penampang rumah–tangki–resapan–sumur, kamera viewBox, tag ukuran, bakteri). Jangan menyalin isinya untuk topik lain.

---

## Tahap 1: setelah menerima topik

Keluarkan ini, urutan tetap, lalu **berhenti** (jangan tulis kode dulu):

1. **Nama folder** (slug huruf kecil, pakai tanda hubung), misalnya `kenapa-langit-biru`.
2. **Naskah** utuh (aturan di bawah).
3. **Daftar klaim sains**: tiap klaim faktual, tingkat keyakinan (kuat / perlu dicek), dan sumber yang bisa dicari pemilik (nama lembaga atau jurnal). Kalau tidak yakin, katakan terus terang. Jangan mengarang sumber atau angka.
4. **Konsep visual 2D**:
   - **Metafora utama** (1 sampai 2 kalimat): satu gambar penampang 2D yang *menjelaskan* topiknya, bukan sekadar teks di atas latar.
   - **Peta dan lapisan**: apa yang tergambar dari belakang ke depan (mis. langit, tanah berlapis, benda utama, benda kecil di depan), dan di mana kamera mulai.
   - **Daftar benda 2D** (bentuk dasar apa yang dipakai: kotak, lingkaran, kapsul, poligon, garis).
   - **Variasi**: pilihan dari "Menu variasi" (kamera, tata letak, latar, ritme, transisi).
   - **Palet**: warna inti yang dipakai plus maksimal satu aksen khusus video ini.
   - **Rencana adegan** (3 sampai 6 baris): frasa awal dari naskah, apa yang terjadi di peta, dan posisi/zoom kamera.
   - **Suara dan transisi**: 3 sampai 5 efek suara (`pop`/`whoosh`/`impact`/`tick`/`riser`) di momen mana, dan transisi apa yang dipakai antar adegan (`Flash` atau `Wipe`).

Pilih konsep yang paling cocok dengan topik. Kalau pemilik menyebut video sebelumnya mirip, ganti metafora, susunan peta, dan arah kamera.

Setelah itu pemilik mengecek klaim, membuat voice over, menjalankan workflow **Buat stt.json**, lalu mengirim `stt.json` ke chat.

## Tahap 2: setelah menerima stt.json

Pemilik mengirim isi `stt.json` (dan memberi tahu kalau naskah berubah). Keluarkan:

1. **`naskah.txt` final** dalam satu blok kode, persis sama dengan yang dibacakan di voice over.
2. **`Video.tsx` lengkap** dalam **satu** blok kode.
3. **Bahan caption** berupa judul, ringkasan, dan tag yang siap dipakai (lihat "Aturan caption"). Caption lengkap dibuat otomatis oleh situs lab, jadi tidak perlu menulis empat versi di chat.
4. Pengingat singkat: taruh `Video.tsx` dan `naskah.txt` di `videos/<slug>/` (`voiceover.mp3` di-upload dari ElevenLabs atau lewat panel **Voice over** di `/kelola`, `stt.json` dibuat oleh workflow **Buat stt.json**). Lalu jalankan workflow **QC still** lebih dulu (Actions > QC still > isi slug dan daftar detik) untuk melihat beberapa frame sebagai PNG, perbaiki kalau ada yang salah, baru jalankan workflow **Render video** secara manual (Actions > Run workflow) dan isi `<slug>`. Render 2D cepat, biasanya beberapa menit.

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
- Ukuran, jarak, atau bentuk benda 2D yang hanya ilustrasi tidak boleh diberi angka yang terlihat seperti data.

`node scripts/check.mjs` mengukur durasi voice over: kalau `stt.json` sudah ada, dipakai angka `duration` di situ; kalau belum, dipakai perkiraan 2,2 kata per detik. Lewat 50 detik, lewat 60 detik, atau di bawah 20 detik hanya diberi peringatan. Tidak ada video yang ditolak karena durasi. Skrip ini juga menolak naskah yang memuat kata "lho"/"loh", memuat angka digit, atau memakai frasa `at("...")` yang muncul lebih dari sekali tanpa nomor kemunculan.

---

## Gaya tetap Nyasar Lab (jangan diubah antar video)

**Warna inti**, tersedia sebagai `PAL` dari `../kit` (pakai `PAL.koral`, dst., jangan menulis hex sendiri). Maksimal **satu** aksen tambahan khusus video:

| `PAL.` | Hex | Peran |
|---|---|---|
| `ink` | `#2B2A4C` | garis tepi, latar gelap, teks di atas stiker |
| `krem` | `#FFF4E0` | latar terang, benda terang |
| `krem2` | `#FFE6BD` | benda latar yang lembut |
| `koral` | `#FF6B5B` | aksen utama, penekanan |
| `teal` | `#1FA99B` | aksen kedua, benda "tenang" |
| `sun` | `#FFC145` | sorotan, kejutan |
| `pink` | `#F6A6B2` | pendukung (organ, kulit, benda lembut) |

- Satu video memakai **4 sampai 6 warna** dari tabel itu.
- **Latar**: `ink`, `krem`, atau satu warna solid berani (`teal` atau `koral`). Ganti-ganti latar antar video adalah salah satu cara membuat variasi. Latar digambar sebagai `<rect>` selebar peta atau `background` di `<AbsoluteFill>`.
- **Isian benda**: warna solid dari palet, **tanpa gradien, tanpa tekstur, tanpa opacity berlapis-lapis**. Transparansi boleh sedikit untuk air atau kaca.
- **Garis tepi (ink)**: setiap benda utama punya garis `PAL.ink` dengan tebal konsisten. Ukur tebal garis **dalam satuan dunia** (mis. `L = 0.05` meter untuk benda, `0.032` untuk detail), bukan piksel, supaya ikut mengecil saat kamera zoom keluar.
- **Bayangan**: bayangan keras, bukan blur. Duplikat bentuk yang digeser 0.06–0.12 satuan dengan `fill={PAL.ink}` dan `opacity` sekitar 0.10–0.16. **Jangan pakai `filter`, `feGaussianBlur`, atau `box-shadow` besar** — gaya channel ini bayangan tajam.
- **Sudut**: boleh membulat sedikit (`rx` kecil) supaya terasa ilustrasi tangan, tapi tetap sederhana dan berfaset jelas. Hindari bentuk super rumit dari puluhan titik.
- **Font**: selalu `FONT` bawaan (Poppins), judul weight 800. Jangan memuat font lain.
- **Teks**: HTML di atas SVG, bukan `<text>` di dalam SVG (kecuali label kecil yang ditempel ke peta seperti "10 meter"). Disarankan berbentuk **stiker** (kapsul berwarna dengan teks `PAL.ink`) supaya terbaca di atas peta apa pun.
- **Subtitle** selalu pakai warna dari palet: di latar gelap `bg` `PAL.krem`, `color` `PAL.ink`, `accent` `PAL.koral`; di latar terang `bg` `PAL.ink`, `color` `PAL.krem`, `accent` `PAL.sun`. Posisi `top` sekitar 1450.
- **Logo kecil** tetap otomatis di pojok. Jangan dimatikan kecuali desain benar-benar bentrok.
- **Tanpa**: gradien, kilau, blur, efek kaca, foto, bayangan lembut. Butir halus (kertas, butiran tanah, bakteri) boleh lewat `<Grain>` dan bentuk kecil berulang.
- **Bukan 3D lagi**: jangan menambah `<Scene3D>`, `<mesh>`, `<Obj>`, `<Rig>`, atau paket three. Peta 2D adalah panggungnya.

---

## Kamera 2D (bagian paling penting)

Kamera **bukan** `transform: scale()` pada grup SVG. Pernah dicoba dan hasilnya rusak di Chrome (bentuk hilang atau berubah jadi blob raksasa). Cara yang dipakai:

- Satu `<svg>` layar penuh dengan `viewBox={[x, y, w, h].join(" ")}` dan `preserveAspectRatio="xMidYMid slice"`.
- Isi peta digambar dalam **satuan meter dunia**, `y` positif ke bawah (makin dalam ke tanah / makin bawah layar). Contoh: tanah 0–8 m, tangki 0.15–2.75 m.
- **Zoom** = lebar `w` (makin kecil `w`, makin dekat). **Pan** = `x`, `y` (titik kiri-atas yang dilihat kamera).
- Kamera bergerak halus dengan `useTween` per pindah adegan atau `interpolate` pada detik, lalu hasilnya dipakai sebagai `viewBox`. Contoh pola ada di `videos/ke-mana-isi-klosetmu-pergi/Video.tsx` (`Scene2D` + daftar `keys`).
- Supaya benda tidak pernah "hilang" saat kamera bergerak: jangan memakai `vectorEffect="non-scaling-stroke"` bersama transform skala. Ukur tebal garis dalam satuan dunia.
- Label yang harus selalu terbaca (mis. "10 meter") digambar dalam grup yang **di-scale balik** terhadap zoom kamera, atau digambar sebagai HTML di atas SVG.

**Menu variasi kamera**: zoom masuk ke satu benda, zoom keluar memperlihatkan peta utuh, pan samping menyusuri jalur, pan mengikuti alur (dari rumah ke tangki ke resapan), turun/naik mengikuti kedalaman, atau diam dengan benda yang bergerak.

---

## Menu variasi (cara membuat tiap video terasa beda)

Pilih satu opsi dari tiap baris, sesuai topik.

| Baris | Pilihan |
|---|---|
| **Kamera** | Zoom masuk, Zoom keluar, Pan samping, Pan menyusuri jalur, Naik/turun kedalaman, Diam dengan gerak objek |
| **Tata letak** | Satu peta penampang utuh, Potongan dekat satu benda, Dua kelompok kiri-kanan, Jalur panjang kiri ke kanan, Berlapis (belakang, tengah, depan), Peta dari atas |
| **Metafora** | Benda nyata diperbesar, Proses langkah demi langkah, Perbandingan dua sisi, Perjalanan atau lintasan, Skala besar-kecil (zoom jauh), Lapisan atau wadah (benda dibelah), Mesin atau rangkaian sebab-akibat |
| **Latar** | `ink`, `krem`, `teal` solid, `koral` solid |
| **Ritme** | Cepat (perubahan besar tiap 2 sampai 3 detik), Sedang (tiap 3 sampai 5 detik), Pelan dan fokus (tiap 5 sampai 7 detik) |
| **Transisi** | Kamera pindah ke area lain, Benda lama menyusut atau jatuh keluar, Benda raksasa lewat menutupi layar lalu terbuka, Potong tajam tepat di kata kunci, Zoom menembus benda |

**Panduan memilih metafora dari jenis topik:**

| Jenis topik | Contoh | Cocok |
|---|---|---|
| Proses bertahap | cara kerja sesuatu | Peta penampang, kamera menyusuri alur |
| Isi atau bagian dalam benda | bawang, jantung, gunung | Benda dibelah, zoom masuk |
| Mitos vs fakta | kebiasaan yang disangka benar | Dua sisi kiri-kanan, kamera geser |
| Ukuran, jarak, skala | ukuran bumi | Zoom keluar jauh, benda berderet |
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
- Getarkan kamera di momen hentakan: `const sh = useShake(s, 0.45, 0.35);` lalu tambahkan `sh[0]`/`sh[1]` ke `viewBox` (atau ke posisi grup) — untuk 2D cukup geser satu-dua satuan kecil.
- Gaya tetap: tidak ada dissolve berasap, blur, atau efek kaca. Flash dan sapuan warna solid saja.

**Teks bergerak**
- Hook pembuka: `<WordPop>` (kata per kata), bukan stiker sekali muncul.
- Angka yang boleh tampil (harus ada sumbernya): `<Counter>`.
- Penekanan kata kunci di layar: `<Underline>` di bawah tulisan.
- Kalimat pendek "seolah ditulis": `<Typed>` (maksimal 4 kata).
- Stiker kapsul dipakai untuk label singkat; jangan menumpuk tiga gaya teks dalam satu adegan.

**Aksen 2D**
- `<Arrow>`, `<Ring>`, `<Label>` dipasang **setelah** SVG, di zona aman y 220 sampai 1380, koordinat layar 1080x1920.
- Fungsinya menunjuk dan menjelaskan: maksimal 2 aksen per adegan, warna dari palet.

**Dilarang** (pola yang terbukti membosankan):
- Judul besar di bagian atas tiap adegan.
- Satu benda diam di tengah tanpa kamera bergerak dan tanpa perubahan apa pun.
- Semua adegan memakai sudut, zoom, dan tata letak yang sama.
- Karakter bulat dengan dua mata sebagai pemeran utama. Lebih baik pakai **benda** (bawang, tabung, planet, tangga). Karakter hanya kalau metaforanya benar-benar butuh, dan bentuknya tetap sederhana.

---

## Aturan kualitas visual (wajib, karena kamu tidak bisa melihat hasilnya)

**Komposisi**
- **Satu fokus per adegan**: satu benda utama yang besar (minimal sekitar sepertiga lebar layar), paling banyak sekitar 12 benda penting per adegan. Ruang kosong itu bagus.
- **Hierarki jelas**: yang paling penting paling besar dan paling kontras. Dekorasi kecil lebih redup.
- **Siluet dulu**: benda harus dikenali dari bentuk luarnya. Susun dari bentuk dasar (kotak, lingkaran, kapsul, poligon, garis).
- **Kontras tinggi** antara benda dan latar. Jangan menaruh benda terang di latar terang (dan sebaliknya).
- **Teks**: singkat (maksimal sekitar 6 kata per teks), ukuran utama minimal sekitar 70 px, dipasang dengan `fit()` bila panjang. Kalimat lengkap sudah ada di subtitle, jangan diulang di layar.
- **Zona aman** (kanvas 1080x1920): isi penting di y sekitar 220 sampai 1380. Subtitle ada di sekitar y 1450 ke bawah. Hindari pojok kanan atas (logo) dan 400 px paling bawah.

**Memperkirakan ukuran di layar dari viewBox (wajib dihitung, jangan ditebak).** Skala = 1080 / `w` piksel per satuan dunia. Jadi kalau `w = 112`, satu meter ≈ 9.6 px; kalau `w = 215`, satu meter ≈ 5 px. Hitung lebar dan tinggi susunan penting (dalam meter) untuk tiap kunci kamera, kalikan skala, lalu pastikan hasilnya masuk area 1080x1920 dengan isi penting di y 220–1380. Kamera dengan `w` kecil = dekat = detail besar; `w` besar = peta utuh.

**Gerak**
- Pakai easing (`ease.out`, `ease.back`), jangan linear kaku. Untuk muncul beruntun, beri jeda sekitar 0.08 sampai 0.15 detik antar elemen.
- **Satu momen gerak utama per adegan**, tepat sinkron dengan kata kunci lewat `at("frasa")`. Tambah gerak kecil terus-menerus (melayang, berdenyut, bergeser pelan) supaya layar tidak statis lebih dari sekitar 2 detik. Kamera yang bergerak pelan juga menghitung.
- Beri sedikit antisipasi dan lewat-batas (overshoot) pada gerak penting.
- Adegan berikutnya mulai muncul sekitar 0.2 detik **sebelum** kalimatnya dimulai, jangan sampai layar kosong menunggu.
- Gerak kamera harus punya tujuan: berpindah ke benda yang sedang dibahas.

**Alur video**
- **Frame pertama sudah menarik**: tidak ada layar kosong di detik awal. Benda utama sudah terlihat dan bergerak bersama pertanyaan pembuka.
- Ganti skala (dekat dan jauh) dan arah pan di dalam satu video.
- **Adegan terakhir** punya satu gambar penutup yang kuat dan bertahan sampai video selesai.

**Cek sendiri sebelum mengirim `Video.tsx`** (tahap 1, dalam pikiran; jangan ditulis panjang):
1. Untuk tiap kunci kamera, hitung skala layar dan pastikan benda utama masuk zona aman dan tidak menyentuh area subtitle.
2. Semua teks muat di lebarnya (pakai `fit`).
3. Keadaan awal tiap benda tersembunyi atau berskala nol sebelum pemicunya.
4. Tiap frasa `at("...")` disalin persis dari `naskah.txt`, string literal, 2 sampai 5 kata, unik.
5. Hook hanya di tingkat atas komponen (bukan di loop atau `.map`).
6. Tidak ada aturan yang dilarang di bawah yang terlanggar.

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
3. Render masih (satu frame ± 8 detik):
   ```bash
   npx remotion still src/index.ts NyasarVideo out/qc-<nama>.png --frame=<frame> --gl=swangle
   ```
   Lebih cepat: `node scripts/qc.mjs <slug> 0,6,12,18,24 --scale=0.5` merender banyak frame sekaligus ke `out/qc-<slug>-*.png`.
   **Tanpa sandbox (HP saja):** tab Actions > **QC still** > Run workflow, isi slug dan daftar detik (misalnya `0,6,12,18,24`), skala `0.5`, lalu unduh PNG dari Artifacts. Sama hasilnya dengan perintah di atas, tapi berjalan di server GitHub dan tidak memakai render penuh.
   Frame = detik × 30. Wajib ambil: **frame 0**, **setiap kunci kamera** (tambah sekitar +0.4 detik setelah kunci supaya gerak sudah selesai), **tiap momen sticker/label muncul**, **tiap perubahan besar** (benda penuh, benda hilang, angka berubah), dan **frame terakhir**.
4. Lihat gambarnya satu per satu (jangan cuma jumlah file). Untuk tiap frame tanya: ada teks tabrakan? ada benda terpotong aneh di tepi? kontras cukup? benda utama masih kebaca dalam 1 detik? subtitle ketutupan?
5. Catat cacatnya, perbaiki, render ulang frame yang sama, lihat lagi. **Minimal dua putaran** perbaikan sebelum bilang "selesai". Kalau tidak ada yang salah, tetap sebut di laporan bahwa frame itu sudah dilihat.
6. Render MP4 penuh **paling akhir**, setelah putaran still terakhir (render penuh 4–6 menit; jangan dibuang untuk versi yang masih akan berubah). Kalau gerak atau transisi masih diragukan, render versi murah dulu: `node scripts/render.mjs <slug> --preview` (540x960, ±1 menit, hasil `out/<slug>-preview.mp4`), tonton, baru render penuh.
7. Lapor apa adanya: frame berapa yang dilihat, apa yang diperbaiki, dan apa yang **belum** dicek (gerak/transisi/audio tidak terlihat dari still).

**Cacat yang paling sering lolos** (pelajaran dari video tangki septik):
- **Label melayang tanpa penunjuk.** Sticker besar yang menamai sesuatu di dalam peta (mis. "KERAK") harus punya garis penunjuk ke bendanya, atau duduk tepat di sebelahnya. Kalau tidak, ia terbaca sebagai label benda lain yang kebetulan di bawahnya.
- **Prop asing yang tidak kebaca.** Selang, alat, atau benda bantu harus langsung dikenali: bentuknya sederhana, warnanya satu, dan jelas menghubungkan dua tempat. Kalau kamu butuh dua kalimat untuk menjelaskannya, gambar ulang bentuknya.
- **Sliver di tepi saat pan.** Saat kamera bergeser, benda besar yang keluar layar bisa menyisakan potongan tipis di tepi. Pilih: keluar penuh dari layar, atau masih cukup besar untuk dikenali. Jangan setengah-setengah.
- **Benda senada latar.** Rumah krem di langit krem, air kuning di tanah krem: cek tiap frame, bukan cuma frame pembuka.

---

## Aturan teknis `Video.tsx`

- **Satu file.** Komponen kecil boleh ditulis di dalam file yang sama. Usahakan di bawah sekitar 800 baris (peta penampang boleh panjang).
- **Impor hanya dari**: `react`, `remotion`, dan `../kit` (persis `"../kit"`). Font `@remotion/google-fonts/<NamaFont>` secara teknis diizinkan tapi tidak dianjurkan (pakai `FONT` bawaan). Paket lain (three, drei, framer-motion, lucide, dll.) **tidak dipakai** untuk video 2D. Tipe diimpor terpisah: `import type {Meta} from "../kit";`.
- **`export default`** komponen utama tanpa props. Opsional `export const meta: Meta = {...}`.
- **Dilarang**: `<Audio>` (suara dipasang mesin; pakai `<Sfx>` dari kit), `Math.random()` (pakai `random("seed")` dari remotion), CSS `transition` / `animation` / `@keyframes`, `setTimeout` / `setInterval`, `useState` / `useEffect` untuk animasi, `fetch`, gambar atau font dari internet, dan SVG filter (blur/gradien).
- **Semua animasi dihitung dari waktu**: `useSec`, `useTween`, `useSpringAt`, atau `interpolate` / `spring` dari remotion, lalu langsung dipasang ke atribut (`viewBox`, `transform` grup kecil, `opacity`, `d`).
- **Hook** (`useSec`, `useTween`, `useSpringAt`, `useShake`) hanya di tingkat atas komponen, tidak di dalam `if`, loop, atau callback `.map`. Kalau butuh per elemen, buat komponen kecil.
- **`at("frasa")` hanya dipanggil di dalam komponen**, bukan di tingkat atas file. Frasa harus: string literal (bukan variabel), disalin persis dari `naskah.txt` (huruf besar/kecil dan tanda baca tidak berpengaruh), 2 sampai 5 kata, dan unik. Kalau frasa muncul berulang, pilih kemunculan ke-n: `at("frasa", 2)`. Offset boleh: `at("frasa") + 0.3`. Mesin mengecek semua frasa sebelum render.
- **Adegan terakhir bertahan** sampai video selesai (mesin menambah `tailSec` detik setelah suara habis).
- **Subtitle dan logo kecil dipasang otomatis** oleh mesin. Sesuaikan lewat `meta` (warna agar cocok palet, posisi, ukuran). Pastikan komposisi tidak menutupi subtitle.
- Kanvas **1080x1920, 30 fps**.

## Kit (`../kit`)

Kit menyimpan semua yang sinkron dengan waktu dan gaya channel. Untuk video 2D, yang dipakai:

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
| `useShake(at, dur, amp)` | getaran; hasilnya tambahkan ke `viewBox` atau posisi grup |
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
| `<Grain opacity? vignette?>` | tekstur kertas + vignette di atas kanvas. Pasang **sekali** sebelum teks |
| `meta: Meta` | `{tailSec, subtitles: false \| {top, bottom, size, color, accent, bg, radius, maxWords, maxWidth, weight}, watermark: false \| {position, size, opacity}, music: false \| {volume}}` |

Kit juga masih menyimpan `Scene3D`, `Obj`, `Rig`, `Mat`, `Tube`, `Pop3`, `orbit` untuk dua video lama (`kenapa-bawang-bikin-nangis`, `contoh-gelitik`). **Jangan dipakai untuk video baru.**

---

## Resep 2D

**1. Tentukan peta sebelum menulis kode.** Gambar di kertas (dalam kepala): apa yang di kiri, kanan, atas, bawah; di kedalaman berapa tiap benda; di mana kamera mulai dan berhenti. Peta penampang yang baik punya garis tanah yang jelas dan lapisan bawah tanah yang berbeda warna.

**2. Semua koordinat dalam meter.** Pilih satu skala tetap, misalnya 1 satuan = 1 meter, dan peta selebar 12–14 meter untuk layar. Jangan mencampur satuan. Kamera (`viewBox`) memilih bagian mana yang tampil:

```tsx
const Scene2D: React.FC<{x: number; y: number; z: number; children: React.ReactNode}> = ({x, y, z, children}) => (
  <svg viewBox={`${x} ${y} ${z} ${(z * H) / W}`} preserveAspectRatio="xMidYMid slice"
       style={{position: "absolute", inset: 0, width: W, height: H}}>
    {children}
  </svg>
);
```

`x, y` = pojok kiri-atas kamera, `z` = lebar yang dilihat. Tinggi mengikuti rasio 9:16 supaya tidak gepeng.

**3. Urutan menggambar (belakang ke depan).** Latar → langit/lantai jauh → tanah berlapis → benda besar (rumah, tangki, alat) → pipa/alur → benda kecil (batu, bakteri, tetesan) → garis permukaan tanah. Yang di depan menutupi yang di belakang; itulah kedalaman 2D — tanpa perspektif.

**4. Garis dan bayangan.** Simpan konstanta di atas file: `const L = 0.05; const LT = 0.032;` untuk tebal garis. Bayangan: bentuk yang sama, digeser, `fill={PAL.ink}`, `opacity={0.12}`, digambar sebelum bentuk aslinya.

**5. Gerak.** Satu `useTween` besar per perpindahan kamera; nilai kecil per benda (kerak naik, air turun, bakteri berenang). Semua dimulai dari `at("frasa")`.

**6. Teks.** HTML di atas SVG: hook `<WordPop>`, stiker kapsul untuk label, `<Sumber>` kecil kalau ada angka.

Kerangka minimal:

```tsx
import React from "react";
import {AbsoluteFill} from "remotion";
import {PAL, Show, at, useSec, useTween, ease, FONT, W, H} from "../kit";
import type {Meta} from "../kit";

export const meta: Meta = {tailSec: 3, subtitles: {top: 1450, bg: PAL.krem, color: PAL.ink, accent: PAL.koral}};

const Video: React.FC = () => {
  const sPeta = at("frasa dari naskah");      // ganti dengan frasa asli
  const t = useSec();
  const zoom = useTween(sPeta, 1.4, ease.inOut); // 0 -> 1
  const w = 180 - 60 * zoom;                   // mendekat
  const x = 0.5 + 2 * zoom;
  const y = -1;
  return (
    <AbsoluteFill style={{background: PAL.krem, fontFamily: FONT}}>
      <svg viewBox={`${x} ${y} ${w} ${(w * H) / W}`} preserveAspectRatio="xMidYMid slice"
           style={{position: "absolute", inset: 0, width: W, height: H}}>
        <rect x={-20} y={-20} width={60} height={40} fill={PAL.krem} />
        <rect x={-20} y={0} width={60} height={14} fill={PAL.krem2} stroke={PAL.ink} strokeWidth={0.05} />
        {/* benda utama di sini, koordinat meter */}
      </svg>
      <div style={{position: "absolute", top: 300, width: 1080, textAlign: "center", fontFamily: FONT, fontSize: 110, fontWeight: 800, color: PAL.ink}}>
        JUDUL SINGKAT
      </div>
      <Show from={sPeta} to={999}>
        <div style={{position: "absolute", top: 1160, width: 1080, textAlign: "center"}}>label kecil</div>
      </Show>
    </AbsoluteFill>
  );
};

export default Video;
```

Peta penampang lengkap yang sudah lolos pengecekan: `videos/ke-mana-isi-klosetmu-pergi/Video.tsx`.
