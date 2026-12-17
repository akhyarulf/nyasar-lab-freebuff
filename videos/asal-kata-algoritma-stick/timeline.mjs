// timeline.mjs — satu sumber waktu untuk film "Kenapa Ilmu Hitung Kita Sebut Algoritma?" gaya Stick-figure Explainer.
// Dipakai halaman film (films/<slug>/main.js), scripts/campur.py, dan pemeriksaan.
// Salin berkas ini ke films/<slug>/timeline.mjs setiap kali diubah.
export const DUR = 49.2;
export const FPS = 30;
export const BPM = 100;
export const BEAT = 60 / BPM; // 0.6 dtk

// waktu bersama (detik film). vo* = awal potongan VO; sisanya waktu gambar dan foley.
export const T = {
  vo1: 0.55, vo2: 3.28, vo3: 6.57, vo4: 8.15, vo5: 12.48, vo6: 14.54, vo7: 18.85,
  vo8: 22.93, vo9: 24.48, vo10: 27.45, vo11: 30.06, vo12: 33.82, vo13: 36.57, vo14: 40.11,
  kicker: 0.30, title: 0.50, kamu: 0.85, dulu: 3.40,
  panDulu: 3.35, panDuluEnd: 6.20,
  baghdad: 6.75, panBaghdad: 6.30, panBaghdadEnd: 7.45,
  ahli: 8.45, khwarizmi: 8.30, nama: 9.40,
  baitul: 12.75, rumah: 13.05, panS3: 12.40, panS3End: 13.45,
  b1: 13.00, b2: 13.25, b3: 13.50, b4: 13.75,
  claspL: [14.15, 14.40, 14.65, 14.90],
  bukuPop: [14.75, 14.95, 15.15, 15.35],   // urut B4, B3, B2, B1
  bukuJalan: [[15.05, 15.55], [15.25, 16.05], [15.45, 16.55], [15.65, 17.05]],
  bangsapop: 14.85,
  panS4: 18.40, panS4End: 19.50,
  nulis: 18.90, cara: 19.45, india: 19.70, angka: 20.35, nol: 22.90, nolTeks: 22.95,
  panS5: 24.40, panS5End: 25.50,
  t1: 24.85, t2: 25.05, t3: 25.25, t4: 25.45,
  claspR: [25.20, 25.55, 25.90, 26.25],
  latin: 24.90, bookGo: [25.28, 26.50], algoritmi: 27.65,
  panS6: 30.00, panS6End: 31.00,
  t5: 30.70, claspS6: [31.00, 31.35],
  algorisme: 30.45, arti: 32.45, algoritma: 34.10, langkah: 34.30, pulse: 34.35,
  panS7: 36.70, panS7End: 38.60,
  aplikasi: 37.05, namaA: 40.35, namaB: 40.55, bekerja: 42.60, pulse2: 43.80,
  credit: 46.30, logo: 46.40,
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
  { id: "B", t0: 6.3, t1: 12.41, label: "Baghdad dan Al-Khwarizmi" },
  { id: "C", t0: 12.41, t1: 18.72, label: "Baitul Hikmah" },
  { id: "D", t0: 18.72, t1: 24.58, label: "Buku, angka India, nol" },
  { id: "E", t0: 24.58, t1: 30.1, label: "Latin dan Algoritmi" },
  { id: "F", t0: 30.1, t1: 36.85, label: "Algorisme menjadi algoritma" },
  { id: "G", t0: 36.85, t1: 49.2, label: "Penutup" },
];

export const QUIET = [];

// skor: selesta (box), harpa/pluk (harp), petik senar (spic), bas lembut (bsn). D mayor, 100 bpm.
const S = [];
const N = (t, inst, midi, dur = 0.4, vel = 0.44) => S.push({ t: +t.toFixed(4), inst, midi, dur: +dur.toFixed(3), vel });
// A: pertanyaan
N(0.70, "spic", 50, 0.3, 0.42); N(1.30, "box", 78, 0.6, 0.44); N(1.90, "harp", 62, 0.5, 0.44);
N(2.50, "box", 81, 0.6, 0.46); N(3.10, "spic", 45, 0.3, 0.42); N(3.70, "harp", 66, 0.5, 0.44);
N(4.30, "box", 78, 0.6, 0.42); N(4.90, "harp", 69, 0.6, 0.46); N(5.50, "box", 74, 0.6, 0.42);
N(6.05, "spic", 50, 0.3, 0.42);
// B: Baghdad dan nama
N(6.35, "box", 78, 0.6, 0.45); N(6.95, "harp", 62, 0.5, 0.42); N(7.55, "box", 74, 0.6, 0.42);
N(8.15, "harp", 66, 0.5, 0.44); N(8.75, "spic", 50, 0.3, 0.42); N(9.35, "box", 81, 0.6, 0.46);
N(9.95, "harp", 69, 0.5, 0.44); N(10.55, "box", 86, 0.8, 0.5); N(11.15, "harp", 74, 0.6, 0.44);
N(11.75, "box", 78, 0.6, 0.42);
// C: Baitul Hikmah
N(12.35, "bsn", 38, 1.6, 0.42); N(12.65, "harp", 62, 0.5, 0.42); N(13.25, "box", 78, 0.6, 0.42);
N(13.85, "harp", 66, 0.5, 0.42); N(14.45, "box", 81, 0.6, 0.45); N(15.05, "harp", 69, 0.5, 0.42);
N(15.65, "box", 78, 0.6, 0.42); N(16.25, "harp", 71, 0.5, 0.42); N(16.85, "box", 74, 0.6, 0.42);
N(17.45, "harp", 69, 0.5, 0.42); N(18.05, "bsn", 38, 1.4, 0.42); N(18.25, "spic", 45, 0.3, 0.4);
// D: buku, angka India, nol
N(18.85, "harp", 66, 0.5, 0.44); N(19.45, "box", 78, 0.6, 0.42); N(20.05, "harp", 69, 0.5, 0.44);
N(20.65, "box", 81, 0.6, 0.45); N(21.25, "harp", 74, 0.5, 0.45); N(21.85, "box", 78, 0.6, 0.42);
N(22.45, "harp", 71, 0.5, 0.44); N(22.95, "box", 86, 0.9, 0.5); N(23.55, "harp", 69, 0.5, 0.42);
N(24.15, "bsn", 40, 1.2, 0.4);
// E: Latin dan Algoritmi
N(24.75, "spic", 52, 0.3, 0.42); N(25.35, "box", 81, 0.6, 0.44); N(25.95, "harp", 69, 0.5, 0.42);
N(26.55, "box", 78, 0.6, 0.42); N(27.15, "harp", 66, 0.5, 0.42); N(27.65, "box", 83, 0.7, 0.48);
N(28.25, "harp", 71, 0.5, 0.44); N(28.85, "box", 86, 0.7, 0.46); N(29.45, "harp", 74, 0.5, 0.44);
N(29.85, "spic", 45, 0.3, 0.4);
// F: algorisme menjadi algoritma
N(30.35, "harp", 66, 0.5, 0.42); N(30.95, "box", 78, 0.6, 0.42); N(31.55, "harp", 69, 0.5, 0.42);
N(32.15, "box", 81, 0.6, 0.44); N(32.75, "harp", 74, 0.5, 0.44); N(33.35, "box", 78, 0.6, 0.42);
N(33.95, "harp", 69, 0.5, 0.42); N(34.35, "box", 81, 0.6, 0.46); N(34.95, "harp", 71, 0.5, 0.42);
N(35.55, "box", 74, 0.6, 0.42); N(36.15, "bsn", 38, 1.2, 0.4); N(36.55, "harp", 62, 0.6, 0.44);
// G: penutup
N(37.15, "box", 78, 0.6, 0.42); N(37.75, "harp", 66, 0.5, 0.42); N(38.35, "box", 81, 0.6, 0.44);
N(38.95, "harp", 69, 0.5, 0.42); N(39.55, "box", 74, 0.6, 0.42); N(40.15, "harp", 71, 0.5, 0.42);
N(40.55, "box", 83, 0.8, 0.48); N(41.15, "harp", 74, 0.5, 0.43); N(41.75, "box", 78, 0.6, 0.42);
N(42.35, "harp", 69, 0.5, 0.42); N(42.75, "box", 81, 0.7, 0.46); N(43.35, "harp", 66, 0.5, 0.42);
N(43.85, "bsn", 38, 1.6, 0.44); N(44.35, "spic", 50, 0.3, 0.42); N(44.85, "box", 74, 0.6, 0.42);
N(45.35, "harp", 69, 0.5, 0.42); N(45.85, "box", 78, 0.6, 0.42); N(46.35, "harp", 62, 0.6, 0.46);
N(46.85, "box", 86, 0.9, 0.5); N(47.45, "harp", 69, 0.8, 0.44); N(47.95, "bsn", 38, 1.8, 0.44);
N(48.45, "harp", 74, 1.2, 0.42); N(48.90, "box", 78, 1.0, 0.38);
export const SCORE = S.sort((a, b) => a.t - b.t);

// foley: gesek angin (slide), blip muncul (drop), ketukan (click), titik/denyut (tick), buku (letter)
const E = [];
const ev = (t, type, p = {}) => E.push({ t: +t.toFixed(3), type, ...p });
ev(0.35, "slide", { dur: 0.9, gain: 0.21 });
ev(0.85, "drop", { hz: 520, gain: 0.36 });
ev(3.35, "slide", { dur: 2.6, gain: 0.2 });
ev(6.30, "slide", { dur: 1.0, gain: 0.2 });
ev(6.75, "click", { gain: 0.26 });
ev(8.30, "drop", { hz: 420, gain: 0.44 });
ev(9.40, "click", { gain: 0.32 });
ev(10.20, "tick", { gain: 0.34 });
ev(12.40, "slide", { dur: 1.0, gain: 0.2 });
[480, 520, 560, 600].forEach((hz, i) => ev(T.b1 + i * 0.25, "drop", { hz, gain: 0.34 }));
T.claspL.forEach((t) => ev(t, "click", { gain: 0.34 }));
T.bukuPop.forEach((t) => ev(t, "drop", { hz: 320, gain: 0.26 }));
T.bukuJalan.forEach(([a, b]) => ev(a, "letter", { dur: +(b - a).toFixed(2), gain: 0.26 }));
[15.55, 16.05, 16.55, 17.05].forEach((t) => ev(t, "tick", { gain: 0.3 }));
ev(18.40, "slide", { dur: 1.0, gain: 0.2 });
ev(18.90, "drop", { hz: 440, gain: 0.34 });
ev(19.45, "click", { gain: 0.28 });
ev(20.35, "letter", { dur: 1.0, gain: 0.22 });
ev(22.90, "drop", { hz: 700, gain: 0.44 });
ev(23.05, "tick", { gain: 0.36 });
ev(24.40, "slide", { dur: 1.0, gain: 0.2 });
[460, 500, 540, 580].forEach((hz, i) => ev(T.t1 + i * 0.2, "drop", { hz, gain: 0.34 }));
T.claspR.forEach((t) => ev(t, "click", { gain: 0.32 }));
ev(T.bookGo[0], "letter", { dur: +(T.bookGo[1] - T.bookGo[0]).toFixed(2), gain: 0.28 });
[25.6, 25.9, 26.2, 26.5].forEach((t) => ev(t, "tick", { gain: 0.3 }));
ev(27.60, "slide", { dur: 0.5, gain: 0.22 });
ev(T.algoritmi, "click", { gain: 0.32 });
ev(30.00, "slide", { dur: 1.0, gain: 0.2 });
ev(T.t5, "drop", { hz: 500, gain: 0.34 });
T.claspS6.forEach((t) => ev(t, "click", { gain: 0.34 }));
ev(T.algoritma, "slide", { dur: 0.45, gain: 0.22 });
[34.5, 34.85, 35.2, 35.55].forEach((t) => ev(t, "tick", { gain: 0.34 }));
ev(36.70, "slide", { dur: 1.8, gain: 0.22 });
ev(T.aplikasi, "click", { gain: 0.26 });
ev(T.namaA, "click", { gain: 0.3 });
ev(T.namaB, "click", { gain: 0.28 });
ev(T.bekerja, "click", { gain: 0.32 });
ev(T.pulse2, "slide", { dur: 1.8, gain: 0.26 });
[44.1, 44.4, 44.7, 45.0, 45.3, 45.6].forEach((t) => ev(t, "tick", { gain: 0.34 }));
ev(T.credit, "click", { gain: 0.32 });
export const EVENTS = E.sort((a, b) => a.t - b.t);

export const AMB = [{ t0: 0.0, t1: DUR, type: "room", gain: 0.35 }];
