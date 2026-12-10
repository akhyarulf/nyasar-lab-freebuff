# Nyasar Lab v7: mesin video full 3D

Semua video sekarang dibuat **3D penuh**: benda ber-bevel, permukaan halus (bukan low-poly datar), tekstur prosedural, satu matahari yang membuang bayangan lembut, tone mapping ACES, dan kamera yang benar-benar bergerak di ruang 3D. Alatnya ada di `src/kit3d.tsx` (`Stage3D`, `Kamera`, `Kotak`, `Bola`, `Tabung`, `Pipa`, `Air`, `useTex`, `useGaris`).

Kit lama `src/kit.tsx` (`Scene3D` low-poly ber-garis tepi ink) tetap ada untuk video bergaya datar, tapi video baru sebaiknya memakai `kit3d`. Harga dari 3D penuh: render jauh lebih lambat daripada 2D (±1,4 detik per frame 1080p di mesin tanpa GPU), jadi cek dulu dengan still sebelum render penuh.

- **Gaya tetap (identitas channel):** palet warna, garis tepi ink, bayangan keras, font, stiker teks, subtitle. Sama di semua video.
- **Isi visual (berganti tiap video):** metafora, peta dan lapisan, gerak kamera, tata letak, ritme.
- **Mesin (tetap):** menyambungkan naskah dengan waktu kata dari `stt.json`, memasang suara, subtitle, dan logo kecil, mengecek file sebelum render, lalu merender di GitHub Actions.

Yang berubah tiap video adalah 4 file di folder `videos/<nama-video>/`:

| File | Asalnya |
|---|---|
| `Video.tsx` | dibuat Claude (seluruh adegan 3D penuh) |
| `naskah.txt` | dibuat Claude (naskah final, persis seperti yang dibacakan) |
| `voiceover.mp3` | kamu buat sendiri di ElevenLabs (manual, dari HP), lalu upload |
| `stt.json` | dibuat otomatis dari mp3 itu oleh workflow **Buat stt.json** (Whisper lokal, tanpa API) |
| `music.mp3` | **opsional**: musik latar. Kamu taruh sendiri kalau mau (bebas royalti), mesin yang mengatur volumenya |

Rendering berjalan di GitHub Actions dan **dijalankan manual**: upload file ke repo tidak memicu apa-apa, kamu klik Run workflow dan isi nama folder (slug). **Tidak perlu Codespaces, tidak perlu install apa pun.**

## Pasang sekali saja

1. Buat repo GitHub baru (private boleh), atau pakai repo lama dan ganti isinya.
2. Upload semua isi folder ini ke repo (Add file > Upload files). Pastikan folder `.github` ikut terupload — di dalamnya sudah ada tiga workflow: `render.yml`, `stt.yml`, dan `qc.yml`. Kalau foldernya tidak ikut terupload (folder berawalan titik sering tersembunyi), buat manual: Add file > Create new file, ketik nama `.github/workflows/render.yml` lalu tempel isi `render-workflow-salin.yml`, dan lakukan hal yang sama untuk `.github/workflows/stt.yml` dengan isi `stt-workflow-salin.yml`, serta `.github/workflows/qc.yml` dengan isi `qc-workflow-salin.yml`.
3. Uji coba: buka tab **Actions** > **Render video** > **Run workflow**, isi `contoh-gelitik`, lalu Run workflow. Contoh ini belum punya `stt.json`, jadi waktunya memakai perkiraan (itu normal, hanya untuk uji).
4. Klik run itu, scroll ke **Artifacts** paling bawah, download `video-contoh-gelitik-<nomor>`. Di dalam zip-nya ada file mp4. Artifact dihapus otomatis setelah 1 hari, jadi download hari itu juga.

## Membuat video baru (alurmu)

1. Buka **chat baru** di Claude, upload `PANDUAN-CLAUDE.md`, lalu tulis topiknya.
2. Claude membalas **naskah + daftar klaim + konsep visual 3D** (belum ada kode). Cek klaimnya, ubah naskah kalau perlu **sebelum** voice over.
3. Buat voice over di ElevenLabs (manual, dari browser HP), download mp3-nya, lalu upload ke repo: Add file > Upload files > taruh sebagai `videos/<slug>/voiceover.mp3`.
4. Buat transkripnya: tab **Actions** > **Buat stt.json** > **Run workflow** > isi slug > **Run workflow**. ±2 menit, `videos/<slug>/stt.json` dibuat otomatis lalu di-commit ke repo. Tanpa API, tanpa akun tambahan, tanpa copy-paste JSON (lihat bagian **stt.json otomatis** di bawah).
5. Kirim isi `stt.json` ke AI di chat, lalu minta `Video.tsx`.
6. AI membalas `naskah.txt` final dan `Video.tsx` lengkap. Taruh keduanya di folder yang sama, `videos/<slug>/`.
7. **Cek tampilan dulu (murah):** tab **Actions** > **QC still** > **Run workflow** > isi slug dan daftar detik (bawaan `0,6,12,18,24`) > **Run workflow**. ±1 menit, hasilnya beberapa PNG di Artifacts. Lihat gambarnya, kirim catatan ke chat kalau ada teks menumpuk atau benda terpotong.
8. Render manual: tab **Actions** > **Render video** > **Run workflow** > isi slug (misalnya `otak-gelitik`) > **Run workflow**. Setelah centang hijau, download mp4 dari Artifacts.

Render ulang setelah mengganti file: upload file yang baru (menimpa yang lama), lalu Run workflow lagi dengan slug yang sama.

## Tanpa Claude

Mesin ini tidak bergantung pada Claude. Yang dibutuhkan render hanya 4 file di `videos/<slug>/`. Jadi AI mana pun yang bisa menulis langsung ke repo ini bisa dipakai sebagai pengganti Claude, termasuk agent yang punya akses ke repo (tidak perlu copy-paste, tidak perlu API key AI). `PANDUAN-CLAUDE.md` tetap dipakai sebagai brief: isinya aturan channel, bukan perintah khusus Claude.

Yang benar-benar memakan biaya hanya ElevenLabs (per karakter voice over), dan render GitHub Actions yang kamu jalankan manual.

## stt.json otomatis dari HP (tanpa API)

Bagian ElevenLabs tetap manual seperti sekarang: buat voice over dari browser HP, download mp3, upload ke folder video. Yang tidak perlu manual lagi hanya transkripnya — tidak ada situs Speech to Text, tidak ada JSON yang disalin, tidak ada API key, tidak ada akun tambahan.

Caranya: tab **Actions** > **Buat stt.json** > **Run workflow** > isi slug > **Run workflow**. Boleh pilih `model` (bawaan `small`; `base`/`tiny` lebih cepat dan kurang teliti, `medium` lebih teliti tapi lebih lambat).

Workflow ini memakai **Whisper yang berjalan di server GitHub** (gratis): mengunduh model sekali lalu di-cache, menulis `videos/<slug>/stt.json` dengan timestamp tiap kata, meng-commit file itu ke repo, dan menampilkan laporan kecocokan naskah vs audio di log.

- Tidak memakai kuota API dan tidak memakai menit render.
- Teks subtitle tetap diambil dari `naskah.txt`. Whisper hanya menyumbang **waktu** tiap kata, jadi salah dengar tidak merusak subtitle.
- Naskah berubah? Buat ulang mp3-nya, upload, lalu jalankan workflow ini lagi.
- Kalau langkah **Simpan ke repo** gagal dengan 403/permission: **Settings** > **Actions** > **General** > **Workflow permissions** > **Read and write permissions**, lalu jalankan lagi.
- `.github/workflows/stt.yml` harus ada di repo. Kalau harus dibuat manual dari HP (Add file > Create new file, ketik nama lengkapnya termasuk `.github/workflows/`), tempel isi `stt-workflow-salin.yml`.

## Suara, transisi, dan teks bergerak

Mesin sudah menyediakan perkakas motion graphic, dan `PANDUAN-CLAUDE.md` mewajibkan pemakaiannya:

- **Efek suara** (`pop`, `whoosh`, `tick`, `impact`, `riser`) dipasang tepat di kata kunci. Filenya dibuat sendiri oleh `scripts/gen-sfx.mjs` (disintesis, jadi bebas royalti) dan disimpan di `public/sfx/`. Tidak perlu unduh apa pun.
- **Transisi**: kilatan warna (`Flash`), sapuan panel (`Wipe`), dan getaran kamera (`useShake`) supaya perpindahan adegan tidak terasa seperti potongan mentah.
- **Teks bergerak**: kata per kata (`WordPop`), angka menghitung (`Counter`), garis bawah tumbuh (`Underline`), teks diketik (`Typed`).
- **Aksen penunjuk di atas adegan 3D**: panah penunjuk (`Arrow`), lingkaran penanda (`Ring`), label kecil (`Label`). Ini lapisan SVG tipis di atas render 3D, bukan pengganti panggung `Stage3D`.
- **Musik latar**: taruh `videos/<slug>/music.mp3` (opsional). Volumenya otomatis kecil dan di-fade, jadi tidak menutupi suara. Mau mematikan musik untuk satu video? Set `export const meta = {music: false}` di `Video.tsx`.

Kalau mau membuat ulang file efek suara (jarang perlu): `node scripts/gen-sfx.mjs`.

## Hemat kuota GitHub gratis

- **Render hanya jalan kalau kamu menjalankannya.** Upload dan commit sebanyak apa pun tidak memakai kuota.
- **Pengecekan berlapis sebelum render yang mahal:**
  1. Sebelum instalasi (cepat): file lengkap, frasa `at("...")` di `Video.tsx` benar-benar ada di naskah, impor yang dipakai diizinkan, `stt.json` cocok dengan naskah (menangkap `stt.json` yang lupa ditimpa dari video sebelumnya).
  2. Setelah instalasi, sebelum render: kode `Video.tsx` dicek TypeScript. Salah sintaks, nama yang tidak dikenal, atau impor yang tidak ada langsung menghentikan proses dengan pesan jelas.
- Kalau kamu menjalankan lagi saat render sebelumnya masih jalan, run baru menunggu giliran (tidak saling membatalkan).
- **QC still** lebih murah daripada render penuh: beberapa PNG ±1 menit, tanpa MP4. Jalankan sebelum **Render video** supaya cacat tata letak tidak memakan render 4–6 menit. Di komputer sendiri bisa juga lewat `node scripts/qc.mjs <slug> 0,6,12,18,24`, dan versi gerak setengah resolusi lewat `node scripts/render.mjs <slug> --preview` (±1 menit, `out/<slug>-preview.mp4`).

## Render 3D

- Panggungnya `<Stage3D>` dari `kit3d` (three.js). Kamera bergerak di ruang 3D lewat `<Kamera pos look fov>`, jadi pan dan zoom tidak lagi lewat `viewBox`.
- `scripts/render.mjs` memakai `--gl=swangle` (render software; server GitHub tidak punya GPU) supaya hasilnya stabil. Cara lain bisa dicoba lewat variabel `GL`, misalnya `GL=angle`.
- Render 3D **lambat**: ±1,4 detik per frame 1080p di mesin tanpa GPU, jadi video 40 detik bisa belasan menit. Batas waktu workflow tetap 60 menit; kalau lewat, pakai `--preview` dulu untuk cek gerak.
- Pengecek mewajibkan `<Stage3D>` untuk video baru. Peringatan muncul untuk `useFrame`, material tanpa `flatShading`, jumlah `<mesh>` di atas 150, dan campuran `<Stage3D>` dengan `<svg>`. Jalur lama `<Scene3D>` dan `<svg>` masih diterima, tapi hanya untuk video lama.

## Kalau gagal

Buka run yang gagal dan klik langkah yang berwarna merah. Baris berawalan `X` menjelaskan masalahnya dalam bahasa Indonesia beserta nomor baris di `Video.tsx`. **Salin pesan itu ke chat video yang sama**, Claude akan mengirim `Video.tsx` perbaikan yang lengkap.

Jujur soal batasnya: Claude di chat tidak bisa merender videonya, jadi tampilan akhirnya baru terlihat setelah render di GitHub. Pengecekan di atas menangkap kesalahan teknis. Untuk hal visual (teks terlalu besar, elemen menumpuk, gerak kurang enak), pakai **QC still** dulu (beberapa PNG, ±1 menit) sebelum **Render video**; gerak dan transisi yang tidak terlihat di PNG bisa dicek lewat `--preview` di komputer sendiri. Kirim catatannya ke Claude ("teks di detik 12 menutupi subtitle") dan minta revisi.

## Isi folder

- `PANDUAN-CLAUDE.md`: brief untuk Claude. Upload di awal setiap chat video. Berisi aturan naskah, gaya tetap, menu variasi, aturan kualitas, aturan teknis, kit, dan resep 3D.
- `src/engine/`: mesin (waktu kata, panggung, ukuran video). Tidak perlu diubah.
- `src/kit.tsx`: perkakas untuk Claude (waktu dari frasa, easing, palet `PAL`, teks bergerak, transisi, efek suara, subtitle, logo). Masih ada `Scene3D`/`Rig`/`Obj` untuk dua video 3D lama.
- `src/current/Video.tsx`: ditimpa otomatis saat render dengan `videos/<slug>/Video.tsx`. Jangan diedit.
- `scripts/check.mjs`: pemeriksa file video (tanpa instalasi). `scripts/render.mjs`: menyiapkan file, mengecek kode, lalu merender (`--check` cek saja, `--preview` setengah resolusi, `--hd` kualitas tinggi). `scripts/qc.mjs`: merender beberapa frame jadi PNG untuk QC. `scripts/prepare.mjs`: langkah cek + salin file yang dipakai kedua skrip itu. `scripts/stt.py`: membuat `stt.json` dari `voiceover.mp3` dengan Whisper lokal (tanpa API). `scripts/gen-sfx.mjs`: membuat efek suara di `public/sfx/` (disintesis, bebas royalti).
- `.github/workflows/render.yml`: workflow render manual (batas 60 menit) (salinannya ada di `render-workflow-salin.yml`). `.github/workflows/stt.yml`: workflow pembuat `stt.json` manual (salinannya ada di `stt-workflow-salin.yml`). `.github/workflows/qc.yml`: workflow QC still manual (salinannya ada di `qc-workflow-salin.yml`).
- `videos/contoh-gelitik/`: contoh 3D lama (4 file, tanpa `stt.json`).
- `videos/ke-mana-isi-klosetmu-pergi/`: contoh 3D lengkap dan rujukan teknik (diorama penampang, kamera `pos`/`look`/`fov` dengan kunci waktu, bevel dan tekstur prosedural).
- `public/nyasarlab-logo.png`: logo kecil di sudut video.

## Opsional: di komputer sendiri

Perlu Node.js 20+. `npm ci` (memakai versi persis dari `package-lock.json`), lalu `npm run render -- nama-folder` (`-- --preview` untuk versi setengah resolusi), `npm run dev -- nama-folder` untuk preview, `npm run qc -- nama-folder 0,6,12` untuk PNG QC, atau `npm run check` untuk memeriksa semua folder video.

## Situs katalog video (`situs/`)

Situsnya bukan lagi satu halaman yang ditulis tangan. Sekarang ada **katalog**: judul, ringkasan, tag, sampul, durasi, dan pencarian. Berkas video tidak ikut di repo maupun di folder situs — semuanya tinggal di penyimpanan R2 dan dipanggil lewat `/berkas/...`, jadi jumlahnya bisa ratusan sampai ribuan tanpa mengubah kode.

| Bagian | Isi |
|---|---|
| `situs/index.js` | worker: `/api/katalog`, `/api/unggah`, `/api/hapus`, `/api/berkas`, `/api/stat`, `/berkas/<key>` (mendukung Range, jadi video bisa digeser di HP), `/v/<slug>` |
| `situs/halaman-video.js` | halaman satu video (judul dan gambar sampul benar saat tautannya dibagikan) |
| `situs/public/` | `index.html` (katalog), `kelola.html` (ruang kerja), `gaya.css`, `app.js`, `kelola.js` |
| `scripts/situs-bangun.mjs` | menyalin `situs/` ke `dist-situs/` (folder yang diunggah) |

**Menambah video (dari HP):** buka `/kelola`, isi kata kunci lab, pilih berkas mp4 (maksimal 300 MB), isi judul + ringkasan + tag, lalu unggah. Sampul boleh dikosongkan (kartu memakai warna gradasi), tapi akan lebih rapi kalau diisi gambar.

**Caption siap tempel:** setiap video punya caption jadi untuk Instagram, Facebook, TikTok, dan YouTube. Caption dibuat otomatis dari judul, ringkasan, dan tag, tanpa tautan, dengan tagar video plus `#nyasarlab` (YouTube juga `#shorts`). Buka `/v/<slug>` atau pemutar katalog, pilih platformnya, lalu tap **Salin caption**. Jadi judul sebaiknya pendek (sekitar 70 karakter) dan ringkasan cukup 1 sampai 2 kalimat.

**Voice over lewat situs:** di `/kelola` ada panel **Voice over (mp3)**. Isi nama topik (samakan dengan slug video), pilih mp3 dari ElevenLabs, lalu tap **Unggah suara**. Berkas masuk ke folder `audio/` di penyimpanan lab, bisa diputar dan dihapus dari halaman itu. Unggah ulang dengan nama topik yang sama akan mengganti versi lama. Batas 25 MB.

**Kata kunci lab** disimpan di server sebagai rahasia `KUNCI_LAB`, dan salinannya ada di `kunci-lab.txt` di akar repo ini (file itu masuk `.gitignore` — jangan di-commit). Kalau lupa, buka file itu; kalau mau diganti, ganti isinya lalu perbarui rahasia `KUNCI_LAB` di situs.

**Membangun dan mengunggah ulang situs:** `node scripts/situs-bangun.mjs` lalu unggah `dist-situs/manifest.json`. Perubahan judul/tag/urutan tidak perlu unggah ulang — cukup lewat `/kelola`.
