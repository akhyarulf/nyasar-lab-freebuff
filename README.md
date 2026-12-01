# Nyasar Lab v5: mesin video full 3D

Semua video Nyasar Lab sekarang **3D low-poly** (bentuk sederhana, warna solid dari palet channel, kamera bergerak di ruang 3D). Tidak ada lagi mode 2D.

- **Gaya tetap (identitas channel):** palet warna, material datar, font, stiker teks, subtitle. Sama di semua video.
- **Isi visual (berganti tiap video):** metafora, benda 3D, gerak kamera, tata letak, ritme.
- **Mesin (tetap):** menyambungkan naskah dengan waktu kata dari `stt.json`, memasang suara, subtitle, dan logo kecil, mengecek file sebelum render, lalu merender di GitHub Actions.

Yang berubah tiap video adalah 4 file di folder `videos/<nama-video>/`:

| File | Asalnya |
|---|---|
| `Video.tsx` | dibuat Claude (seluruh adegan 3D) |
| `naskah.txt` | dibuat Claude (naskah final, persis seperti yang dibacakan) |
| `voiceover.mp3` | kamu buat sendiri di ElevenLabs (manual, dari HP), lalu upload |
| `stt.json` | dibuat otomatis dari mp3 itu oleh workflow **Buat stt.json** (Whisper lokal, tanpa API) |
| `music.mp3` | **opsional**: musik latar. Kamu taruh sendiri kalau mau (bebas royalti), mesin yang mengatur volumenya |

Rendering berjalan di GitHub Actions dan **dijalankan manual**: upload file ke repo tidak memicu apa-apa, kamu klik Run workflow dan isi nama folder (slug). **Tidak perlu Codespaces, tidak perlu install apa pun.**

## Pasang sekali saja

1. Buat repo GitHub baru (private boleh), atau pakai repo lama dan ganti isinya.
2. Upload semua isi folder ini ke repo (Add file > Upload files). Pastikan folder `.github` ikut terupload — di dalamnya sudah ada dua workflow: `render.yml` dan `stt.yml`. Kalau foldernya tidak ikut terupload (folder berawalan titik sering tersembunyi), buat manual: Add file > Create new file, ketik nama `.github/workflows/render.yml` lalu tempel isi `render-workflow-salin.yml`, dan lakukan hal yang sama untuk `.github/workflows/stt.yml` dengan isi `stt-workflow-salin.yml`.
3. Uji coba: buka tab **Actions** > **Render video** > **Run workflow**, isi `contoh-gelitik`, lalu Run workflow. Contoh ini belum punya `stt.json`, jadi waktunya memakai perkiraan (itu normal, hanya untuk uji).
4. Klik run itu, scroll ke **Artifacts** paling bawah, download `video-contoh-gelitik-<nomor>`. Di dalam zip-nya ada file mp4. Artifact dihapus otomatis setelah 1 hari, jadi download hari itu juga.

## Membuat video baru (alurmu)

1. Buka **chat baru** di Claude, upload `PANDUAN-CLAUDE.md`, lalu tulis topiknya.
2. Claude membalas **naskah + daftar klaim + konsep visual 3D** (belum ada kode). Cek klaimnya, ubah naskah kalau perlu **sebelum** voice over.
3. Buat voice over di ElevenLabs (manual, dari browser HP), download mp3-nya, lalu upload ke repo: Add file > Upload files > taruh sebagai `videos/<slug>/voiceover.mp3`.
4. Buat transkripnya: tab **Actions** > **Buat stt.json** > **Run workflow** > isi slug > **Run workflow**. ±2 menit, `videos/<slug>/stt.json` dibuat otomatis lalu di-commit ke repo. Tanpa API, tanpa akun tambahan, tanpa copy-paste JSON (lihat bagian **stt.json otomatis** di bawah).
5. Kirim isi `stt.json` ke AI di chat, lalu minta `Video.tsx`.
6. AI membalas `naskah.txt` final dan `Video.tsx` lengkap. Taruh keduanya di folder yang sama, `videos/<slug>/`.
7. Render manual: tab **Actions** > **Render video** > **Run workflow** > isi slug (misalnya `otak-gelitik`) > **Run workflow**. Setelah centang hijau, download mp4 dari Artifacts.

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
- **Aksen 2D di atas 3D**: panah penunjuk (`Arrow`), lingkaran penanda (`Ring`), label kecil (`Label`).
- **Musik latar**: taruh `videos/<slug>/music.mp3` (opsional). Volumenya otomatis kecil dan di-fade, jadi tidak menutupi suara. Mau mematikan musik untuk satu video? Set `export const meta = {music: false}` di `Video.tsx`.

Kalau mau membuat ulang file efek suara (jarang perlu): `node scripts/gen-sfx.mjs`.

## Hemat kuota GitHub gratis

- **Render hanya jalan kalau kamu menjalankannya.** Upload dan commit sebanyak apa pun tidak memakai kuota.
- **Pengecekan berlapis sebelum render yang mahal:**
  1. Sebelum instalasi (cepat): file lengkap, frasa `at("...")` di `Video.tsx` benar-benar ada di naskah, impor yang dipakai diizinkan, `stt.json` cocok dengan naskah (menangkap `stt.json` yang lupa ditimpa dari video sebelumnya).
  2. Setelah instalasi, sebelum render: kode `Video.tsx` dicek TypeScript. Salah sintaks, nama yang tidak dikenal, atau impor yang tidak ada langsung menghentikan proses dengan pesan jelas.
- Kalau kamu menjalankan lagi saat render sebelumnya masih jalan, run baru menunggu giliran (tidak saling membatalkan).

## Render 3D

- Paket 3D (`three`, `@remotion/three`, `@react-three/fiber`) sudah ada di `package.json`.
- `scripts/render.mjs` selalu merender dengan `--gl=swangle` (render software, karena server GitHub tidak punya GPU). Cara lain bisa dicoba lewat variabel `GL`, misalnya `GL=angle`.
- Render 3D tanpa GPU **jauh lebih lambat** dari 2D. Batas waktu workflow 60 menit. Kalau repo kamu private, perhatikan jatah menit gratis GitHub.
- Video pertama sebaiknya dianggap uji coba: catat berapa menit render-nya. Kalau terlalu lama, minta Claude mengurangi jumlah benda atau memendekkan naskah.
- Pengecek memberi error kalau `Video.tsx` bukan 3D (tidak memakai `<Scene3D>`), dan peringatan kalau ada bayangan, `useFrame`, `<svg>`, material tanpa `flatShading`, atau terlalu banyak `<mesh>`.

## Kalau gagal

Buka run yang gagal dan klik langkah yang berwarna merah. Baris berawalan `X` menjelaskan masalahnya dalam bahasa Indonesia beserta nomor baris di `Video.tsx`. **Salin pesan itu ke chat video yang sama**, Claude akan mengirim `Video.tsx` perbaikan yang lengkap.

Jujur soal batasnya: Claude di chat tidak bisa merender videonya, jadi tampilan akhirnya baru terlihat setelah render di GitHub. Pengecekan di atas menangkap kesalahan teknis, tetapi hal visual (teks terlalu besar, elemen menumpuk, gerak kurang enak) baru kelihatan dari videonya. Kirim catatannya ke Claude ("teks di detik 12 menutupi subtitle") dan minta revisi.

## Isi folder

- `PANDUAN-CLAUDE.md`: brief untuk Claude. Upload di awal setiap chat video. Berisi aturan naskah, gaya tetap, menu variasi, aturan kualitas, aturan teknis, kit, dan resep 3D.
- `src/engine/`: mesin (waktu kata, panggung, ukuran video). Tidak perlu diubah.
- `src/kit.tsx`: perkakas untuk Claude (waktu dari frasa, easing, panggung 3D `Scene3D`, kamera `Rig`, `Pop3`, material datar `Mat`, palet `PAL`, subtitle, logo).
- `src/current/Video.tsx`: ditimpa otomatis saat render dengan `videos/<slug>/Video.tsx`. Jangan diedit.
- `scripts/check.mjs`: pemeriksa file video (tanpa instalasi). `scripts/render.mjs`: menyiapkan file, mengecek kode, lalu merender. `scripts/stt.py`: membuat `stt.json` dari `voiceover.mp3` dengan Whisper lokal (tanpa API). `scripts/gen-sfx.mjs`: membuat efek suara di `public/sfx/` (disintesis, bebas royalti).
- `.github/workflows/render.yml`: workflow render manual (batas 60 menit) (salinannya ada di `render-workflow-salin.yml`). `.github/workflows/stt.yml`: workflow pembuat `stt.json` manual (salinannya ada di `stt-workflow-salin.yml`).
- `videos/contoh-gelitik/`: contoh 3D lengkap (4 file, tanpa `stt.json`).
- `public/nyasarlab-logo.png`: logo kecil di sudut video.

## Opsional: di komputer sendiri

Perlu Node.js 20+. `npm install`, lalu `npm run render -- nama-folder`, `npm run dev -- nama-folder` untuk preview, atau `npm run check` untuk memeriksa semua folder video.
