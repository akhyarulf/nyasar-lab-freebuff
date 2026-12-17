# Treatment — "Kenapa Bakso Disebut Bakso?" (Watercolor Brush)

Gaya: Watercolor Brush (`lemo/styles/watercolor/STYLE.md`). Format vertikal 1080×1920, 30 fps, 45 detik, naskah 71 kata (8 cue).
Semua di atas satu lembar kertas serat hangat (#f1e9da); tinta #2b2520; aksen vermilion #cf4f2c hanya untuk cap "BAKSO".

## Tiga calon struktur
1. **Buku catatan dapur** — tiap halaman catatan lapangan: pertanyaan, nama, peta, resep, hidangan, penjual, penutup. Halaman berganti lewat kabut kertas. (dipilih)
2. **Satu mangkuk ditelusuri dari atas ke bawah** — kamera menurun mengikuti lapisan mangkuk.
3. **Resep ditulis bertahap di satu lembar panjang** — kamera turun dari bahan ke penyajian.

## Pilihan
Struktur 1. Satu lembar kertas catatan lapangan yang halamannya berganti lewat kabut kertas naik dari bawah (tanpa potongan keras).
Tiap halaman satu subjek hero + catatan tangan. Kamera mendorong pelan (3,5 %) tiap halaman.

**Logline:** Satu mangkuk bakso adalah catatan lapangan dua budaya: nama dari Hokkien, resep dari Nusantara.

## Bidikan
| # | Waktu | Halaman | Isi | Catatan teks |
|---|---|---|---|---|
| P1 | 0–3,70 | Judul | Kicker "CATATAN LAPANGAN"; judul "Kenapa bakso / disebut bakso?" disapu masuk; mangkuk bakso dilukis sapuan demi sapuan; cap kecil "BAKSO" ditekan (1,35 dtk) | Judul dipecah dua blok agar cukup lama dibaca |
| P2 | 4,15–8,30 | Asal kata | Mangkuk sedang di tengah atas; mono "BAHASA HOKKIEN"; tulisan tangan besar "bak-so"; catatan "daging giling" + garis penunjuk ke bakso | — |
| P3 | 8,75–15,55 | Perjalanan | Peta cat air: laut biru-keabu, daratan Tiongkok kiri atas, Nusantara kanan bawah; perahu jung berlayar menyusuri garis rute putus-putus (9,3–14,6 dtk); catatan "Tiongkok", "Nusantara", lalu "resep berubah" | — |
| P4 | 16,00–20,40 | Resep baru | Mangkuk sederhana di kiri; catatan "daging sapi" dengan garis ke bakso; mangkuk tepung dengan gundukan tepung dan butiran kanji; catatan "tepung tapioka" | — |
| P5 | 20,85–24,90 | Penyajian | Mangkuk hero di tengah dengan uap bergerak; catatan "kuah panas", "mie", dan "sambal" (piring kecil sambal di kiri bawah) masing-masing dengan garis penunjuk | — |
| P6 | 25,30–29,50 | Di mana-mana | Gerobak bakso (roda, panel kayu, panci, tumpukan mangkuk, tenda belang) dengan uap; mangkuk kecil di piring di kanan atas; catatan "gerobak keliling" dan "restoran" | — |
| P7 | 29,90–45,00 | Penutup | Mangkuk hero dengan uap; catatan "dua budaya, satu mangkuk"; judul kembali "Kenapa Bakso / Disebut Bakso?" + kicker "SEBUAH CATATAN LAPANGAN"; cap besar "BAKSO" vermilion ditekan (37,95 dtk); logo lama Nyasar Lab di kanan atas; baris kredit kecil di bawah | Kredit ditandai `pass: true` di `TEXTS` |

Kabut kertas: 3,70–4,15 · 8,30–8,75 · 15,55–16,00 · 20,40–20,85 · 24,90–25,30 · 29,50–29,90.

## Warna
- Kertas #f1e9da, tinta #2b2520, tinta kedua #3d3129.
- Mangkuk tanah liat #bf7a4e / #d39a6e / #99583a; kuah #d9b47a / #ecd5a8; mie #e2cd97; bakso #8a5a3c / #6b4128 / #b7845c; daun #7f9a5e / #4e6e3c; tepung #eadfc4; laut #8fa9b6 / #5f7f93; daratan #d7c79c / #9aab7a; sambal #b8542f / #9c3e24.
- Aksen vermilion #cf4f2c hanya untuk cap "BAKSO" (kecil di P1, besar di P7). Uap memakai #b5aa97 tipis.

## Huruf
- Cormorant Garamond (variabel + italic) untuk judul dan subtitle italic 46 px di bawah tengah dengan halo kertas.
- Caveat 600 untuk catatan tangan (68–190 px), dengan garis penunjuk tinta.
- IBM Plex Mono 400 untuk kicker dan baris kredit (huruf kapital, jarak lebar).
- Semua font di `fonts/` (OFL).

## Suara (belum dirender di tahap still)
- VO manual ElevenLabs bahasa Indonesia, 8 cue di `timeline.mjs`.
- Skor akustik lembut (harpa, selesta, petik, bas) D mayor 92 bpm; foley kertas: gesek sapuan untuk lukis dan kabut, tetes untuk muncul, cap untuk cap "BAKSO". Campur lewat `scripts/campur.py` + mux −14 LUFS.
- Ambience ruang tipis.

## Subtitle
Dari `CUES`: 0,45–3,30 · 3,83–8,40 · 8,33–12,75 · 12,63–15,85 · 15,83–20,60 · 20,73–24,95 · 24,98–29,75 · 29,78–38,00 (tepat: lihat `timeline.mjs`).
