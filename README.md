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
| `voiceover.mp3` | dibuat di ElevenLabs |
| `stt.json` | ekspor **JSON** dari ElevenLabs Speech to Text (mp3 yang sama diupload lagi) |

Rendering berjalan di GitHub Actions dan **dijalankan manual**: upload file ke repo tidak memicu apa-apa, kamu klik Run workflow dan isi nama folder (slug). **Tidak perlu Codespaces, tidak perlu install apa pun.**

## Pasang sekali saja

1. Buat repo GitHub baru (private boleh), atau pakai repo lama dan ganti isinya.
2. Upload semua isi folder ini ke repo (Add file > Upload files). Pastikan folder `.github` ikut terupload. Kalau tidak muncul (folder berawalan titik sering tersembunyi), buat manual: Add file > Create new file, ketik nama `.github/workflows/render.yml`, lalu tempel isi dari `render-workflow-salin.yml`.
3. Uji coba: buka tab **Actions** > **Render video** > **Run workflow**, isi `contoh-gelitik`, lalu Run workflow. Contoh ini belum punya `stt.json`, jadi waktunya memakai perkiraan (itu normal, hanya untuk uji).
4. Klik run itu, scroll ke **Artifacts** paling bawah, download `video-contoh-gelitik-<nomor>`. Di dalam zip-nya ada file mp4. Artifact dihapus otomatis setelah 1 hari, jadi download hari itu juga.

## Membuat video baru (alurmu)

1. Buka **chat baru** di Claude, upload `PANDUAN-CLAUDE.md`, lalu tulis topiknya.
2. Claude membalas **naskah + daftar klaim + konsep visual 3D** (belum ada kode). Cek klaimnya, ubah naskah kalau perlu **sebelum** voice over.
3. Buat voice over di ElevenLabs, download mp3 dan namai `voiceover.mp3`.
4. Upload mp3 itu ke ElevenLabs Speech to Text, ekspor **JSON**, namai `stt.json`. Kirim isi JSON itu ke Claude di chat yang sama.
5. Claude membalas `naskah.txt` final dan `Video.tsx` lengkap. Simpan keduanya sebagai file dengan nama itu.
6. Di repo: Add file > Upload files, taruh keempat file di folder baru, misalnya `videos/otak-gelitik/` (huruf kecil, tanpa spasi), lalu commit. Boleh sekaligus atau satu-satu, tidak ada yang memicu render.
7. Render manual: tab **Actions** > **Render video** > **Run workflow** > isi slug (misalnya `otak-gelitik`) > **Run workflow**. Setelah centang hijau, download mp4 dari Artifacts.

Render ulang setelah mengganti file: upload file yang baru (menimpa yang lama), lalu Run workflow lagi dengan slug yang sama.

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
- `scripts/check.mjs`: pemeriksa file video (tanpa instalasi). `scripts/render.mjs`: menyiapkan file, mengecek kode, lalu merender.
- `.github/workflows/render.yml`: workflow render manual (batas 60 menit) (salinannya ada di `render-workflow-salin.yml`).
- `videos/contoh-gelitik/`: contoh 3D lengkap (4 file, tanpa `stt.json`).
- `public/nyasarlab-logo.png`: logo kecil di sudut video.

## Opsional: di komputer sendiri

Perlu Node.js 20+. `npm install`, lalu `npm run render -- nama-folder`, `npm run dev -- nama-folder` untuk preview, atau `npm run check` untuk memeriksa semua folder video.
