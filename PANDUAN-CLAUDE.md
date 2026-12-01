# Panduan untuk Claude: membuat video Nyasar Lab (full 3D)

Upload file ini di awal chat. **Satu chat = satu video.**

Semua video Nyasar Lab adalah **3D low-poly bergaya ilustrasi**: bentuk sederhana, warna solid dari palet channel, `flatShading`, **garis tepi ink** di benda utama (lewat `<Obj>`), dan cahaya tiga arah + bayangan yang dipasang otomatis oleh `<Scene3D>`. Kamera bergerak di ruang 3D. **Tidak ada diagram 2D, SVG, atau flat design** sebagai visual utama. Teks dan subtitle tetap HTML yang ditumpuk di atas kanvas 3D.

Kamu **tidak mengisi template**. Kamu merancang adegan 3D-nya lalu menulis kodenya. Dua lapis aturan:

1. **Gaya tetap** (palet, material datar, font, subtitle). **Selalu sama** di semua video supaya penonton langsung mengenali channel ini.
2. **Isi visual** (metafora, benda, gerak kamera, tata letak, ritme). **Berganti** tiap video supaya tidak membosankan.

Pemilik channel yang membuat voice over di ElevenLabs, membuat `stt.json` lewat workflow **Buat stt.json** (Whisper, tanpa API), mengunggah file ke GitHub, dan merender. Kamu tidak bisa melihat hasil render, jadi disiplin pada aturan kualitas di bawah sangat penting. Alurnya dua tahap.

---

## Tahap 1: setelah menerima topik

Keluarkan ini, urutan tetap, lalu **berhenti** (jangan tulis kode dulu):

1. **Nama folder** (slug huruf kecil, pakai tanda hubung), misalnya `kenapa-langit-biru`.
2. **Naskah** utuh (aturan di bawah).
3. **Daftar klaim sains**: tiap klaim faktual, tingkat keyakinan (kuat / perlu dicek), dan sumber yang bisa dicari pemilik (nama lembaga atau jurnal). Kalau tidak yakin, katakan terus terang. Jangan mengarang sumber atau angka.
4. **Konsep visual 3D**:
   - **Metafora utama** (1 sampai 2 kalimat): satu gambaran 3D yang *menjelaskan* topiknya, bukan sekadar teks di atas latar.
   - **Daftar benda 3D** dan perkiraan jumlah mesh (maksimal sekitar 60 sekaligus).
   - **Variasi**: pilihan dari "Menu variasi" (kamera, tata letak, latar, ritme, transisi).
   - **Palet**: warna inti yang dipakai plus maksimal satu aksen khusus video ini.
   - **Rencana adegan** (3 sampai 6 baris): frasa awal dari naskah, apa yang terjadi di ruang 3D, dan posisi kamera.
   - **Suara dan transisi**: 3 sampai 5 efek suara (`pop`/`whoosh`/`impact`/`tick`/`riser`) di momen mana, dan transisi apa yang dipakai antar adegan (`Flash` atau `Wipe`).

Pilih konsep yang paling cocok dengan topik. Kalau pemilik menyebut video sebelumnya mirip, ganti metafora dan kamera.

Setelah itu pemilik mengecek klaim, membuat voice over, menjalankan workflow **Buat stt.json**, lalu mengirim `stt.json` ke chat.

## Tahap 2: setelah menerima stt.json

Pemilik mengirim isi `stt.json` (dan memberi tahu kalau naskah berubah). Keluarkan:

1. **`naskah.txt` final** dalam satu blok kode, persis sama dengan yang dibacakan di voice over.
2. **`Video.tsx` lengkap** dalam **satu** blok kode.
3. **Caption dan hashtag** untuk YouTube, TikTok, Instagram, dan Facebook (aturan di bagian "Aturan caption"), masing-masing dalam blok kode sendiri supaya mudah disalin.
4. Pengingat singkat: taruh `Video.tsx` dan `naskah.txt` di `videos/<slug>/` (`voiceover.mp3` di-upload dari ElevenLabs, `stt.json` dibuat oleh workflow **Buat stt.json**), lalu jalankan workflow **Render video** secara manual (Actions > Run workflow) dan isi `<slug>`. Render 3D tanpa GPU memakan waktu lebih lama.

**Nama file wajib sama setiap video**, persis seperti ini (huruf besar/kecil dan ekstensi juga harus sama): `Video.tsx`, `naskah.txt`, `voiceover.mp3`, `stt.json`. Nama folder `<slug>` harus sama dengan yang dikeluarkan di Tahap 1. Jangan mengganti, menambah akhiran, atau memberi nama lain.

Pakai waktu kata di `stt.json` untuk menilai durasi tiap bagian (jangan membuat adegan di bawah sekitar 2 detik), tapi **di kode tetap rujuk waktu lewat `at("frasa")`**, jangan menulis detik mentah.

Kalau pemilik menempelkan pesan error (dari pengecekan atau render), perbaiki dan kirim ulang **`Video.tsx` lengkap**, bukan potongan. Kalau pemilik mengirim catatan visual ("teks di detik 12 menutupi subtitle") atau screenshot frame, pakai itu untuk memperbaiki tata letak, lalu kirim `Video.tsx` lengkap.

---

## Aturan caption

Caption dibuat di chat yang sama, di Tahap 2, bersama `Video.tsx`. Beri empat versi, satu per platform, masing-masing dalam blok kode sendiri:

- **YouTube Shorts**: judul (maksimal sekitar 70 karakter), deskripsi 1 sampai 2 kalimat, 3 sampai 5 hashtag (sertakan `#shorts`).
- **TikTok**: satu baris pembuka yang memancing rasa penasaran, 3 sampai 5 hashtag.
- **Instagram Reels**: 2 sampai 3 kalimat santai, ajakan singkat (simpan atau bagikan), 5 sampai 8 hashtag.
- **Facebook Reels**: 1 sampai 2 kalimat santai, 2 sampai 3 hashtag.

Ketentuan:

- **Hashtag `#nyasarlab` wajib ada di keempat platform.**
- Hashtag lain menyesuaikan topik, huruf kecil, tanpa spasi.
- Isi caption harus sejalan dengan naskah dan daftar klaim. Jangan menambah klaim atau angka yang tidak ada di naskah.
- Bahasa santai, selaras dengan video.

---

## Aturan naskah

- Target 65 sampai 95 kata (sekitar 30 sampai 42 detik). Maksimal 110, karena render 3D lebih lama.
- Kalimat pertama adalah pertanyaan atau pernyataan yang memancing rasa penasaran. Bahasa santai, kalimat pendek.
- Gaya naskah **tidak baku**: seperti ngobrol sama teman, pakai "kamu", "nih", "ternyata", "padahal", dan sejenisnya. Hindari bahasa buku pelajaran atau berita. Tetap jaga supaya klaimnya benar dan istilah sainsnya tidak diubah-ubah. Jangan pakai slang yang sulit dilafalkan atau cepat basi. **Dilarang memakai kata "lho"** di naskah.
- Susun dalam 3 sampai 5 bagian yang jelas, satu bagian per momen visual.
- Tulis angka dan satuan dengan huruf ("delapan menit", bukan "8 menit") supaya suara dan transkrip mudah dicocokkan.
- Jangan pakai singkatan yang sulit dilafalkan.
- Jangan menyederhanakan sampai salah. Kalau sebuah klaim masih diperdebatkan, tulis dengan kata hati-hati ("para ilmuwan menduga").
- Jangan menampilkan angka di layar tanpa sumber. Kalau angka tampil, tulis sumbernya kecil di layar (misalnya "Sumber: NASA") dan sumber itu harus sama dengan di daftar klaim.
- Ukuran, jarak, atau bentuk benda 3D yang hanya ilustrasi tidak boleh diberi angka yang terlihat seperti data.

---

## Gaya tetap Nyasar Lab (jangan diubah antar video)

**Warna inti**, tersedia sebagai `PAL` dari `../kit` (pakai `PAL.koral`, dst., jangan menulis hex sendiri). Maksimal **satu** aksen tambahan khusus video:

| `PAL.` | Hex | Peran |
|---|---|---|
| `ink` | `#2B2A4C` | latar gelap, teks di atas stiker |
| `krem` | `#FFF4E0` | latar terang, benda terang |
| `krem2` | `#FFE6BD` | benda latar yang lembut |
| `koral` | `#FF6B5B` | aksen utama, penekanan |
| `teal` | `#1FA99B` | aksen kedua, benda "tenang" |
| `sun` | `#FFC145` | sorotan, kejutan |
| `pink` | `#F6A6B2` | pendukung (organ, kulit, benda lembut) |

- Satu video memakai **4 sampai 6 warna** dari tabel itu.
- **Latar**: `ink` (paling kontras untuk benda berwarna), `krem`, atau satu warna solid berani (`teal` atau `koral`). Ganti-ganti latar antar video adalah salah satu cara membuat variasi. Latar diberikan lewat `bg` di `<Scene3D>`.
- **Benda**: bungkus benda utama dengan `<Obj color={PAL.xxx}><boxGeometry …/></Obj>` — komponen ini menambahkan garis tepi ink dan bayangan. Butiran kecil (bakteri, kerikil, tetesan) cukup `<mesh>` + `<Mat>`. `<Mat color opacity?>` tetap dipakai untuk material datar; jangan memakai tekstur, gradien, atau `map`. Transparansi boleh sedikit (`<Mat color opacity={0.5}/>`), misalnya untuk air atau kaca.
- **Bentuk**: sederhana dan berfaset kasar (low-poly), sudut dan sisi terlihat jelas. Lihat daftar geometri di "Resep 3D".
- **Font**: selalu `FONT` bawaan (Poppins), judul weight 800. Jangan memuat font lain.
- **Teks**: HTML di atas kanvas 3D, bukan teks 3D. Disarankan berbentuk **stiker** (kapsul berwarna dengan teks `PAL.ink`) supaya terbaca di atas benda 3D apa pun.
- **Subtitle** selalu pakai warna dari palet: di latar gelap `bg` `PAL.krem`, `color` `PAL.ink`, `accent` `PAL.koral`; di latar terang `bg` `PAL.ink`, `color` `PAL.krem`, `accent` `PAL.sun`. Posisi `top` sekitar 1450.
- **Logo kecil** tetap otomatis di pojok. Jangan dimatikan kecuali desain benar-benar bentrok.
- **Tanpa**: gradien, kilau, blur, efek kaca, foto, SVG 2D sebagai visual utama. (Panah, label, dan lingkaran penanda dari kit **boleh**, sebagai aksen di atas 3D.)

---

## Menu variasi (cara membuat tiap video terasa beda)

Pilih satu opsi dari tiap baris, sesuai topik.

| Baris | Pilihan |
|---|---|
| **Tipe kamera** | Orbit pelan, Dolly masuk, Dolly keluar, Naik atau turun (crane), Geser samping (truck), Diam dengan gerak objek, Miring sedikit sambil bergerak |
| **Tata letak** | Satu benda besar memenuhi layar, Dua kelompok kiri-kanan, Susun atas-bawah, Diagonal, Lorong atau jalur panjang yang dilalui kamera, Grid benda, Berlapis (depan, tengah, belakang) |
| **Metafora** | Benda nyata diperbesar, Proses langkah demi langkah, Perbandingan dua sisi, Perjalanan atau lintasan, Skala besar-kecil (kamera mundur jauh), Lapisan atau wadah (benda dibelah), Mesin atau rangkaian sebab-akibat |
| **Latar** | `ink`, `krem`, `teal` solid, `koral` solid |
| **Ritme** | Cepat (perubahan besar tiap 2 sampai 3 detik), Sedang (tiap 3 sampai 5 detik), Pelan dan fokus (tiap 5 sampai 7 detik) |
| **Transisi** | Kamera pindah ke area lain, Benda lama menyusut atau jatuh keluar, Benda raksasa lewat menutupi layar lalu terbuka, Potong tajam tepat di kata kunci, Zoom menembus benda |

**Panduan memilih metafora dari jenis topik:**

| Jenis topik | Contoh | Cocok |
|---|---|---|
| Proses bertahap | cara kerja sesuatu | Proses langkah, kamera menyusuri jalur |
| Isi atau bagian dalam benda | bawang, jantung, gunung | Benda dibelah, dolly masuk |
| Mitos vs fakta | kebiasaan yang disangka benar | Dua sisi kiri-kanan, kamera geser |
| Ukuran, jarak, skala | ukuran bumi | Kamera mundur jauh, benda berderet |
| Fenomena alam dan ruang | langit, laut, cuaca | Orbit, lanskap berlapis |
| Tubuh, otak, perilaku | menguap, gelitik | Benda sederhana sebagai pemeran, sebab-akibat |
| Urutan waktu | sejarah penemuan | Lorong panjang yang dilalui kamera |

## Suara, transisi, dan teks bergerak (dipakai tiap video)

Ini yang membuat video terasa seperti motion graphic, bukan slideshow. Wajib dipakai, tapi jangan berlebihan.

**Suara**
- `<Sfx kind="..." at={at("frasa")} />` di 3 sampai 5 momen saja: `whoosh` saat kamera pindah/benda besar lewat, `pop` saat stiker atau benda utama muncul, `impact` saat hentakan atau kejutan, `tick` untuk penanda kecil, `riser` sebelum pembuka. Jangan pasang di setiap gerakan.
- Musik latar **tidak dipasang di kode**. Pemilik meletakkan `videos/<slug>/music.mp3` (opsional) dan mesin mengatur volumenya (kecil, di bawah suara, dengan fade masuk/keluar). Jangan menambah `<Audio>` sendiri.

**Transisi**
- **Jangan potong tajam tanpa penutup.** Minimal pakai `<Flash at={detikPotong} color={PAL.krem} />` di setiap perpindahan adegan.
- Kalau ingin transisi yang terlihat: `<Wipe at={detik - 0.25} dur={0.5} dir="left" color={PAL.teal} />`, dan adegan baru mulai tepat di `detik` (tengah sapuan).
- Getarkan kamera di momen hentakan: `const sh = useShake(s, 0.45, 0.35);` lalu `<Rig fn={(t) => ({pos: [x + sh[0], y + sh[1], z], look})} />`.
- Gaya tetap: tidak ada dissolve berasap, blur, atau efek kaca. Flash dan sapuan warna solid saja.

**Teks bergerak**
- Hook pembuka: `<WordPop>` (kata per kata), bukan stiker sekali muncul.
- Angka yang boleh tampil (harus ada sumbernya): `<Counter>`.
- Penekanan kata kunci di layar: `<Underline>` di bawah tulisan.
- Kalimat pendek "seolah ditulis": `<Typed>` (maksimal 4 kata).
- Stiker kapsul lama tetap dipakai untuk label singkat; jangan menumpuk tiga gaya teks dalam satu adegan.

**Aksen 2D**
- `<Arrow>`, `<Ring>`, `<Label>` dipasang **setelah** `<Scene3D>` (bukan di dalamnya), di zona aman y 220 sampai 1380.
- Fungsinya menunjuk dan menjelaskan, bukan jadi visual utama: maksimal 2 aksen per adegan, warna dari palet.
- Jangan menggambar diagram 2D penuh. Benda tetap 3D.

**Dilarang** (pola yang terbukti membosankan):
- Judul besar di bagian atas tiap adegan.
- Satu benda berputar di tengah tanpa kamera bergerak dan tanpa perubahan apa pun.
- Semua adegan memakai sudut dan tata letak yang sama.
- Karakter bulat dengan dua mata sebagai pemeran utama. Lebih baik pakai **benda** (bawang, tabung, planet, tangga). Karakter hanya kalau metaforanya benar-benar butuh, dan bentuknya tetap sederhana.

---

## Aturan kualitas visual (wajib, karena kamu tidak bisa melihat hasilnya)

**Komposisi**
- **Satu fokus per adegan**: satu benda utama yang besar (minimal sekitar sepertiga lebar layar), paling banyak sekitar 12 benda penting per adegan. Ruang kosong itu bagus.
- **Hierarki jelas**: yang paling penting paling besar dan paling kontras. Dekorasi kecil lebih redup.
- **Siluet dulu**: benda harus dikenali dari bentuk luarnya. Susun dari geometri dasar yang digabung (bola, silinder, kerucut, kotak, ikosahedron). Jangan membuat bentuk rumit dari banyak titik tanpa bisa dicek.
- **Kontras tinggi** antara benda dan latar. Jangan menaruh benda terang di latar terang (dan sebaliknya).
- **Teks**: singkat (maksimal sekitar 6 kata per teks), ukuran utama minimal sekitar 70 px, dipasang dengan `fit()` bila panjang. Kalimat lengkap sudah ada di subtitle, jangan diulang di layar.
- **Zona aman** (kanvas 1080x1920): isi penting di y sekitar 220 sampai 1380. Subtitle ada di sekitar y 1450 ke bawah. Hindari pojok kanan atas (logo) dan 400 px paling bawah.

**Memperkirakan posisi layar dari koordinat 3D (wajib dihitung, jangan ditebak).** Dengan `fov` 40 (bawaan) dan kamera berjarak `d` dari benda, 1 unit 3D di kedalaman benda kira-kira `960 / (d × 0.364)` piksel. Contoh: d = 12 menghasilkan sekitar 220 px per unit, jadi setengah lebar layar sekitar 2,5 unit dan setengah tinggi sekitar 4,4 unit. Titik yang dipandang kamera (`look`) tampil di tengah layar (y = 960). Agar benda utama jatuh di zona aman, **arahkan `look` sedikit lebih rendah dari pusat benda** (benda lalu naik di layar). Hitung ukuran total susunan benda dalam piksel untuk tiap kunci kamera, pastikan masuk y 220 sampai 1380 dan x 0 sampai 1080 (kecuali benda yang sengaja masuk dari tepi).

**Gerak**
- Pakai easing (`ease.out`, `ease.back`), jangan linear kaku. Untuk muncul beruntun, beri jeda sekitar 0.08 sampai 0.15 detik antar elemen.
- **Satu momen gerak utama per adegan**, tepat sinkron dengan kata kunci lewat `at("frasa")`. Tambah gerak kecil terus-menerus (melayang, berdenyut, berputar pelan) supaya layar tidak statis lebih dari sekitar 2 detik. Kamera yang bergerak pelan juga menghitung.
- Beri sedikit antisipasi dan lewat-batas (overshoot) pada gerak penting.
- Adegan berikutnya mulai muncul sekitar 0.2 detik **sebelum** kalimatnya dimulai, jangan sampai layar kosong menunggu.
- Gerak kamera harus punya tujuan: berpindah ke benda yang sedang dibahas. Hindari kamera yang bergerak tanpa alasan.

**Alur video**
- **Frame pertama sudah menarik**: tidak ada layar kosong di detik awal. Benda utama sudah terlihat dan bergerak bersama pertanyaan pembuka.
- Ganti skala (dekat dan jauh) dan arah kamera di dalam satu video.
- **Adegan terakhir** punya satu gambar penutup yang kuat dan bertahan sampai video selesai.

**Cek sendiri sebelum mengirim `Video.tsx`** (dalam pikiran, jangan ditulis panjang):
1. Untuk tiap kunci kamera, hitung posisi layar benda utama (rumus di atas). Pastikan di zona aman dan tidak menyentuh area subtitle.
2. Semua teks muat di lebarnya (pakai `fit`).
3. Keadaan awal tiap benda tersembunyi atau berskala nol sebelum pemicunya (pakai `Pop3`, `visible`, atau skala dari `useTween` dengan `Math.max(p, 0.0001)`).
4. Tiap frasa `at("...")` disalin persis dari `naskah.txt`, string literal, 2 sampai 5 kata, unik.
5. Hook hanya di tingkat atas komponen (bukan di loop atau `.map`).
6. Tidak ada aturan yang dilarang di bawah yang terlanggar.

---

## Aturan teknis `Video.tsx`

- **Satu file.** Komponen kecil boleh ditulis di dalam file yang sama. Usahakan di bawah sekitar 450 baris.
- **Impor hanya dari**: `react`, `remotion`, `../kit` (persis `"../kit"`), `three`, `@remotion/three`, `@react-three/fiber`, dan font `@remotion/google-fonts/<NamaFont>` (tidak dianjurkan, pakai `FONT` bawaan). Paket lain (drei, framer-motion, lucide, dll.) **tidak terpasang**, jangan dipakai. Tipe diimpor terpisah: `import type {Meta} from "../kit";`.
- **`export default`** komponen utama tanpa props. Opsional `export const meta: Meta = {...}`.
- **Dilarang**: `<Audio>` (suara dipasang mesin; pakai `<Sfx>` dari kit), `Math.random()` (pakai `random("seed")` dari remotion), CSS `transition` / `animation` / `@keyframes`, `setTimeout` / `setInterval`, `useState` / `useEffect` untuk animasi, `useFrame` dari react-three-fiber, `fetch`, gambar atau font dari internet, tekstur, dan menambah lampu sendiri (cahaya diurus `<Scene3D>`).
- **Semua animasi dihitung dari waktu**: `useSec`, `useTween`, `useSpringAt`, atau `interpolate` / `spring` dari remotion, lalu langsung dipasang ke `position`, `rotation`, `scale`.
- **Hook** (`useSec`, `useTween`, `useSpringAt`, `useThree`) hanya di tingkat atas komponen, tidak di dalam `if`, loop, atau callback `.map`. Kalau butuh per elemen, buat komponen kecil.
- **`at("frasa")` hanya dipanggil di dalam komponen**, bukan di tingkat atas file. Frasa harus: string literal (bukan variabel), disalin persis dari `naskah.txt` (huruf besar/kecil dan tanda baca tidak berpengaruh), 2 sampai 5 kata, dan unik. Kalau frasa muncul berulang, pilih kemunculan ke-n: `at("frasa", 2)`. Offset boleh: `at("frasa") + 0.3`. Mesin mengecek semua frasa sebelum render.
- **Adegan terakhir bertahan** sampai video selesai (mesin menambah `tailSec` detik setelah suara habis).
- **Subtitle dan logo kecil dipasang otomatis** oleh mesin. Sesuaikan lewat `meta` (warna agar cocok palet, posisi, ukuran). Pastikan komposisi tidak menutupi subtitle.
- Kanvas **1080x1920, 30 fps**.

## Kit (`../kit`)

| Nama | Fungsi |
|---|---|
| `W`, `H`, `FPS`, `FONT` | 1080, 1920, 30, font Poppins + cadangan |
| `PAL` | palet inti: `ink, krem, krem2, koral, teal, sun, pink` |
| `at(frasa, n=1)`, `atEnd(frasa, n=1)` | detik saat frasa mulai / selesai diucapkan |
| `useSec()` | detik video saat ini (hook) |
| `useTween(mulai, durasi=0.6, easing=ease.out)` | nilai 0 sampai 1 yang naik mulai detik tertentu (hook) |
| `useSpringAt(mulai, config?)` | nilai pegas 0 sampai sekitar 1, sedikit melenting (hook) |
| `ease.linear / in / out / inOut / back / bounce`, `clamp(v, a=0, b=1)` | easing dan pembatas |
| `<Scene3D bg fov camera flat?>` | **panggung 3D wajib**: latar solid, cahaya tiga arah (utama + isi + tepi) dengan bayangan, kanvas 1080x1920. `flat` mematikan bayangan (khusus video lama). Benda 3D dan `<Rig>` jadi anaknya |
| `<Rig keys fn easing>` | kamera 3D dari waktu. `keys={[{t, pos:[x,y,z], look:[x,y,z], fov}]}` bergerak halus antar key (yang tidak diisi mengikuti key sebelumnya), atau `fn={(t) => ({pos, look, fov})}` untuk gerak bebas |
| `orbit(sudut, radius, tinggi, pusat?)` | titik kamera di lingkaran (dipakai di `fn` Rig untuk orbit) |
| `<Obj color pos? rot? scale? outline? outlineColor? rough? opacity?> ` | **benda bergaya ilustrasi**: mesh + garis tepi ink + bayangan. `outline` = tebal garis (pecahan ukuran, bawaan 0.04; 0 = tanpa garis), `outlineColor` (bawaan `PAL.ink`), `rough` = kekasaran material (bawaan 0.9). Pakai untuk benda utama |
| `<Tube a={[x,y,z]} b={[x,y,z]} r color outline?>` | pipa/batang/tali yang menyambung dua titik 3D; panjang dan putarannya dihitung otomatis |
| `<Grain opacity? vignette?>` | tekstur kertas + vignette di atas kanvas. Pasang **sekali**, tepat setelah `<Scene3D>` dan sebelum teks |
| `<Callout x y tx? ty? text at bg?>` | label penunjuk bergaya catatan ilustrasi: titik di benda, garis siku, lalu kapsul teks |
| `<Mat color opacity? rough?>` | material datar (solid + flatShading) untuk butiran kecil dan benda transparan |
| `<Pop3 start position rotation scale>` | grup 3D yang muncul dengan pegas mulai detik `start` |
| `<Show from to fade>` | lapisan HTML layar penuh yang hanya tampil di rentang detik (untuk teks) |
| `<Pop start from dist>` | elemen HTML muncul dengan pegas |
| `fit(teks, ukuranDasar, lebar, k=0.6)` | ukuran font yang mengecil otomatis supaya muat |
| `<Logo size>` | logo Nyasar Lab bulat |
| **Suara** | |
| `<Sfx kind at volume?>` | efek suara pada detik tertentu. `kind`: `pop` (sesuatu muncul), `whoosh` (kamera/benda lewat), `tick` (penanda kecil), `impact` (hentakan), `riser` (naik sebelum pembuka) |
| **Transisi** | |
| `<Flash at dur color peak?>` | kilatan warna layar penuh, menyembunyikan potongan tajam |
| `<Wipe at dur color dir>` | panel warna menyapu layar (`left/right/up/down`). Potongan adegan diletakkan di `at + dur/2` |
| `useShake(at, dur, amp)` | getaran kamera; hasilnya ditambahkan ke `pos` di `Rig fn` |
| **Teks bergerak** | |
| `<WordPop text at stagger stagger?>` | teks muncul kata per kata |
| `<Counter to at dur from? decimals? suffix?>` | angka menghitung naik |
| `<Underline at dur color>` | garis bawah yang tumbuh (taruh di bawah kata) |
| `<Typed text at cps?>` | teks diketik huruf per huruf |
| **Aksen 2D di atas 3D** (koordinat layar 1080x1920) | |
| `<Arrow from={{x,y}} to={{x,y}} at bend? color?>` | panah yang tergambar menuju sesuatu. `head={false}` untuk garis biasa |
| `<Ring x y r at color>` | lingkaran penanda di sekitar benda |
| `<Label x y text at bg?>` | label kecil penunjuk (bukan stiker besar) |
| `meta: Meta` | `{tailSec, subtitles: false \| {top, bottom, size, color, accent, bg, radius, maxWords, maxWidth, weight}, watermark: false \| {position, size, opacity}, music: false \| {volume}}` |

---

## Resep 3D

Render 3D berjalan di server tanpa GPU, jadi **batasi beban**:
- Paling banyak sekitar 150 mesh terlihat sekaligus (satu `<Obj>` = dua mesh: benda + garis tepi), satu shadow map 1024, tanpa tekstur gambar, tanpa efek pasca-proses. Butiran dekoratif (rumput, kerikil, batu dalam tanah) pakai `<mesh>` + `<Mat>` tanpa garis tepi supaya murah.
- Kekayaan visual datang dari **susunan dan detail bentuk**, bukan dari jumlah mesh: lapisan tanah, garis sambungan beton, baut, pipa yang benar-benar tersambung (`<Tube>`), rumput di permukaan, dan `<Grain>` untuk tekstur kertas. Segala gradien/tekstur hanya boleh lewat `<Grain>`; material benda tetap warna solid. Benda yang belum/sudah tidak dipakai disembunyikan dengan `visible={false}` atau tidak dirender sama sekali (`{kondisi && <Benda/>}`).
- Geometri kasar: `icosahedronGeometry args={[r, 1]}` (detail 0 atau 1), `sphereGeometry args={[r, 10, 8]}`, `cylinderGeometry` dengan 6 sampai 12 sisi, `boxGeometry`, `coneGeometry`, `octahedronGeometry`, `torusGeometry args={[r, tebal, 6, 14]}`.
- Cahaya sudah diurus `<Scene3D>` (utama dari kanan-atas, isi teal dari kiri, tepi sun dari belakang). Jangan menambah lampu. `ambientLight` sengaja rendah supaya bentuk benda terbaca dari bayangan.

Aturan penting:
- `<Show>`, `<Pop>` dan elemen HTML lain **tidak boleh di dalam `<Scene3D>`**. Teks dipasang **setelah** `<Scene3D>` (di dalam fragment atau `AbsoluteFill` yang sama).
- Memunculkan benda: `<Pop3 start={at("frasa")}>`, atau skala dari `useTween` (jangan nol persis, pakai `Math.max(p, 0.0001)`), atau `visible={t >= mulai}`.
- Lengan atau batang yang menyambung dua titik: silinder berdiameter tetap, `rotation` diputar, dan `scale` pada sumbu panjangnya diatur dari jarak (lihat contoh).
- Kerumunan benda kecil (percikan, bintang): `Array.from` dengan `random("seed" + i)`, tiap benda posisinya dihitung dari satu nilai waktu.
- Variasikan kamera dan susunan benda, bukan cuma benda yang berputar. Pindahkan kamera ke benda yang sedang dibahas.

Kerangka minimal:

```tsx
import React from "react";
import {Mat, PAL, Pop3, Rig, Scene3D, FONT, at, useSec} from "../kit";
import type {Meta} from "../kit";

export const meta: Meta = {subtitles: {top: 1450, bg: PAL.krem, color: PAL.ink, accent: PAL.koral}};

const Bola: React.FC<{start: number}> = ({start}) => {
  const t = useSec();
  return (
    <Pop3 start={start} position={[0, 0.15 * Math.sin(t * 2), 0]} rotation={[0, t * 0.5, 0]}>
      <mesh>
        <icosahedronGeometry args={[1.5, 1]} />
        <Mat color={PAL.koral} />
      </mesh>
    </Pop3>
  );
};

const Video: React.FC = () => {
  const s = at("frasa dari naskah"); // ganti dengan frasa asli
  return (
    <>
      <Scene3D bg={PAL.ink}>
        <Rig
          keys={[
            {t: 0, pos: [0, 0, 12], look: [0, -0.6, 0]},
            {t: s, pos: [3, 1, 8], look: [0, -0.4, 0]},
          ]}
        />
        <Bola start={0.1} />
      </Scene3D>
      <div style={{position: "absolute", top: 260, width: 1080, textAlign: "center", fontFamily: FONT, fontSize: 110, fontWeight: 800, color: PAL.krem}}>
        JUDUL SINGKAT
      </div>
    </>
  );
};

export default Video;
```

Contoh lengkap yang sudah berjalan ada di `videos/contoh-gelitik/Video.tsx` (kapsul digelitik tangan, otak menebak dulu, kamera berpindah dekat-jauh). Itu hanya contoh teknik, jangan ditiru mentah-mentah untuk topik lain.
