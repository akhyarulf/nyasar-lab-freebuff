// timeline.mjs — satu sumber waktu untuk film "Kenapa Ilmu Hitung Kita Sebut Algoritma?"
// Gaya Chalkboard. Dipakai oleh halaman film (films/<slug>/main.js), scripts/campur.py, dan pemeriksaan.
export const DUR = 49.2;
export const FPS = 30;
export const BPM = 80;
export const BEAT = 60 / BPM; // 0.75 dtk
export const LEAD = 0.55;      // VO dimulai setelah lead ini

// waktu bersama (detik film). vo* = awal potongan VO; sisanya waktu gambar dan foley.
export const T = {
  vo1: 0.55, vo2: 3.28, vo3: 6.57, vo4: 12.48, vo5: 18.85, vo6: 24.48, vo7: 27.45,
  vo8: 30.06, vo9: 33.82, vo10: 36.57,
  title: 0.35, sebelum: 3.42, baghdad: 6.65, khwarizmi: 8.30,
  baitul: 12.65, rumah: 15.05, buku: 15.85, india: 19.00, nol: 22.55,
  wipe0: 24.62, wipe1: 25.42,
  latin: 25.55, algoritmi: 27.55, algorisme: 30.55, arti: 32.45, algoritma: 34.10,
  garis: 38.60, centang: 37.65, wall: 46.25, logo: 46.55,
};

// subtitle: menutup ucapan; t0..t1 = lama tayang, s0..s1 = ucapan VO
const CUE_RAW = [
  [1, 0.50, 3.15, 0.55, 3.06, "Kenapa ilmu hitung kita sebut algoritma?"],
  [2, 3.23, 6.25, 3.28, 6.07, "Kata itu sudah ada jauh sebelum komputer."],
  [3, 6.30, 8.10, 6.57, 8.03, "Lebih dari seribu tahun lalu,"],
  [4, 8.10, 12.41, 8.15, 12.26, "di Baghdad, ada seorang ahli matematika bernama Al-Khwarizmi."],
  [5, 12.41, 14.47, 12.48, 14.32, "Dia bekerja di Baitul Hikmah,"],
  [6, 14.47, 18.72, 14.54, 18.57, "tempat buku-buku dari banyak bangsa dikumpulkan dan diterjemahkan."],
  [7, 18.72, 22.78, 18.85, 22.71, "Dia menulis buku tentang cara berhitung dengan angka dari India,"],
  [8, 22.78, 24.58, 22.93, 24.26, "termasuk angka nol."],
  [9, 24.58, 27.40, 24.48, 27.09, "Buku itu lalu diterjemahkan ke bahasa Latin."],
  [10, 27.40, 30.10, 27.45, 29.84, "Nama penulisnya dieja dengan lidah Latin: Algoritmi."],
  [11, 30.10, 33.82, 30.06, 33.58, "Dari situ lahir kata algorisme, yang artinya cara berhitung."],
  [12, 33.82, 36.85, 33.82, 36.45, "Lama-lama, setiap langkah hitung yang runtut disebut algoritma."],
  [13, 36.85, 40.22, 36.57, 39.74, "Jadi tiap kali kamu memakai aplikasi,"],
  [14, 40.22, 46.40, 40.11, 46.08, "nama seorang ahli dari Baghdad ikut bekerja di dalamnya."],
];
export const CUES = CUE_RAW.map(([n, t0, t1, s0, s1, text]) => ({ n, t0, t1, s0, s1, text }));

export const SECTIONS = [
  { id: "A", t0: 0.0, t1: 6.3, label: "Pertanyaan" },
  { id: "B", t0: 6.3, t1: 12.41, label: "Tokoh dan kota" },
  { id: "C", t0: 12.41, t1: 24.58, label: "Baitul Hikmah dan angka nol" },
  { id: "D", t0: 24.58, t1: 36.85, label: "Nama menjadi istilah" },
  { id: "E", t0: 36.85, t1: 49.2, label: "Penutup" },
];

// keheningan musik: tidak ada entri (musik dipadu di bawah VO)
export const QUIET = [];

// skor: petik senar jarang + marimba (box) + bas lembut
const S = [];
const N = (t, inst, midi, dur = 0.3, vel = 0.5) => S.push({ t: +t.toFixed(4), inst, midi, dur: +dur.toFixed(3), vel });
// A: pembuka, motif tanya naik (D mayor)
N(0.75, "harp", 62, 0.6, 0.5); N(1.5, "harp", 66, 0.6, 0.5); N(2.25, "harp", 69, 0.9, 0.55);
N(3.0, "box", 86, 0.5, 0.3);
N(3.75, "harp", 69, 0.5, 0.45); N(4.5, "harp", 66, 0.5, 0.42); N(5.25, "bsn", 38, 1.4, 0.4);
N(5.25, "harp", 62, 0.9, 0.45);
// B: Baghdad, langkah pelan
N(6.6, "harp", 62, 0.5, 0.45); N(7.35, "box", 78, 0.5, 0.3); N(8.1, "harp", 69, 0.5, 0.45);
N(8.85, "harp", 74, 0.9, 0.5); N(9.6, "bsn", 38, 1.6, 0.42);
N(10.35, "harp", 71, 0.5, 0.42); N(11.1, "harp", 74, 0.8, 0.45);
// C: Baitul Hikmah, angka nol
N(12.45, "harp", 66, 0.5, 0.45); N(13.2, "box", 81, 0.5, 0.3); N(13.95, "harp", 69, 0.5, 0.45);
N(14.7, "harp", 74, 0.6, 0.48); N(15.45, "bsn", 40, 1.6, 0.4);
N(16.2, "harp", 71, 0.5, 0.4); N(16.95, "harp", 69, 0.5, 0.42); N(17.7, "harp", 66, 0.8, 0.42);
N(18.45, "box", 78, 0.5, 0.3); N(19.2, "harp", 69, 0.5, 0.45); N(19.95, "harp", 74, 0.9, 0.5);
N(20.7, "bsn", 38, 1.6, 0.42); N(21.45, "harp", 66, 0.5, 0.42); N(22.2, "harp", 62, 0.5, 0.42);
N(22.95, "box", 86, 0.6, 0.34); N(23.7, "harp", 69, 0.7, 0.45);
// D: nama berubah bentuk
N(25.05, "bsn", 38, 1.8, 0.42); N(25.8, "harp", 62, 0.5, 0.45); N(26.55, "harp", 66, 0.5, 0.45);
N(27.3, "box", 81, 0.5, 0.32); N(28.05, "harp", 69, 0.9, 0.5); N(28.8, "harp", 71, 0.5, 0.42);
N(29.55, "harp", 74, 0.8, 0.48);
N(30.75, "harp", 66, 0.5, 0.42); N(31.5, "box", 78, 0.5, 0.3); N(32.25, "harp", 69, 0.5, 0.42);
N(33.0, "harp", 74, 0.7, 0.45); N(33.75, "bsn", 40, 1.5, 0.38);
N(34.5, "harp", 71, 0.5, 0.4); N(35.25, "harp", 69, 0.8, 0.42);
N(36.3, "box", 81, 0.5, 0.32); N(36.9, "harp", 69, 0.5, 0.42); N(37.65, "harp", 74, 0.5, 0.45);
// E: penutup, kadensa
N(38.4, "harp", 66, 0.5, 0.42); N(39.15, "harp", 69, 0.5, 0.42); N(39.9, "harp", 74, 0.9, 0.5);
N(40.65, "bsn", 38, 1.8, 0.4); N(41.4, "harp", 71, 0.5, 0.4); N(42.15, "box", 78, 0.5, 0.3);
N(42.9, "harp", 69, 0.5, 0.42); N(43.65, "harp", 66, 0.7, 0.42);
N(44.4, "harp", 62, 0.8, 0.42); N(45.15, "harp", 69, 0.7, 0.42);
N(46.55, "bsn", 38, 2.2, 0.55); N(46.6, "harp", 62, 1.8, 0.58); N(46.65, "harp", 69, 1.8, 0.52);
N(46.7, "harp", 74, 1.8, 0.5); N(46.75, "box", 86, 1.2, 0.38);
N(48.0, "harp", 62, 1.0, 0.35); N(48.05, "harp", 69, 1.0, 0.32);
export const SCORE = S.sort((a, b) => a.t - b.t);

// foley: kapur menulis (letter), ketukan aksen (tick), kain menghapus (wet), garis bawah (slide), klik logo
const E = [];
const ev = (t, type, p = {}) => E.push({ t: +t.toFixed(3), type, ...p });
ev(T.title, "letter", { dur: 1.5, gain: 0.34 });
ev(T.sebelum, "letter", { dur: 1.3, gain: 0.32 });
ev(T.baghdad, "letter", { dur: 0.8, gain: 0.32 });
ev(T.khwarizmi, "letter", { dur: 2.1, gain: 0.36 });
ev(10.95, "tick", { gain: 0.35 });
ev(T.baitul, "letter", { dur: 1.5, gain: 0.32 });
ev(T.rumah, "letter", { dur: 0.8, gain: 0.28 });
ev(T.buku, "letter", { dur: 1.5, gain: 0.28 });
ev(T.india, "letter", { dur: 1.4, gain: 0.32 });
ev(T.nol, "letter", { dur: 0.9, gain: 0.36 });
ev(23.45, "tick", { gain: 0.4 });
ev(T.wipe0, "wet", { dur: 0.8, gain: 0.34 });
ev(T.latin, "letter", { dur: 0.9, gain: 0.3 });
ev(T.algoritmi, "letter", { dur: 1.9, gain: 0.36 });
ev(29.2, "tick", { gain: 0.38 });
ev(T.algorisme, "letter", { dur: 1.7, gain: 0.34 });
ev(T.arti, "letter", { dur: 0.75, gain: 0.28 });
ev(T.algoritma, "letter", { dur: 2.1, gain: 0.36 });
ev(T.centang, "tick", { gain: 0.36 });
ev(T.garis, "slide", { dur: 0.5, gain: 0.26 });
ev(39.35, "tick", { gain: 0.42 });
ev(T.logo, "click", { gain: 0.34 });
export const EVENTS = E.sort((a, b) => a.t - b.t);

export const AMB = [{ t0: 0.0, t1: DUR, type: "room", gain: 0.35 }];
