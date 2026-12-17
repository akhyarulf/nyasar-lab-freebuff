// timeline.mjs — satu sumber waktu untuk film "Kenapa Bakso Disebut Bakso?" gaya Watercolor Brush.
// Dipakai halaman film (films/asal-usul-bakso/main.js), scripts/campur.py, dan pemeriksaan.
// Salin berkas ini ke videos/asal-usul-bakso/timeline.mjs setiap kali diubah.
export const DUR = 45.0;
export const FPS = 30;
export const BPM = 92;
export const BEAT = 60 / BPM; // 0.652 dtk

// waktu bersama (detik film). vo* = awal ucapan VO; sisanya waktu gambar dan foley.
export const T = {
  vo1: 0.55, vo2: 3.95, vo3: 8.45, vo4: 12.75, vo5: 15.95, vo6: 20.85, vo7: 25.10, vo8: 29.90,
  p1: 0.0, p2: 4.15, p3: 8.75, p4: 16.0, p5: 20.85, p6: 25.30, p7: 29.90,
  w1: 3.70, w2: 8.30, w3: 15.55, w4: 20.40, w5: 24.90, w6: 29.50,
  titleA: 0.25, titleB: 0.65, sealS: 1.35, bowl1: 1.05,
  map: 8.80, boat: 9.2, boatGo: 9.3, boatEnd: 14.6, resep: 12.65,
  bowl4: 16.05, flour: 17.4,
  bowl5: 20.90, sambal: 21.0,
  cart: 25.4, resto: 26.35,
  bowl7: 29.95, noteEnd: 31.65, sealB: 37.95, endT: 38.15, logo: 38.0, credit: 38.8,
};

// selang tayang halaman (kabut kertas menutup halaman lama lalu membuka halaman baru)
export const PAGES = [
  { id: 1, t0: 0.0, t1: 4.15, wipe: null, txtEnd: 3.70 },
  { id: 2, t0: 4.15, t1: 8.75, wipe: [3.70, 4.15], txtEnd: 8.30 },
  { id: 3, t0: 8.75, t1: 16.0, wipe: [8.30, 8.75], txtEnd: 15.55 },
  { id: 4, t0: 16.0, t1: 20.85, wipe: [15.55, 16.0], txtEnd: 20.40 },
  { id: 5, t0: 20.85, t1: 25.30, wipe: [20.40, 20.85], txtEnd: 24.90 },
  { id: 6, t0: 25.30, t1: 29.90, wipe: [24.90, 25.30], txtEnd: 29.50 },
  { id: 7, t0: 29.90, t1: 45.0, wipe: [29.50, 29.90], txtEnd: 45.0 },
];

// subtitle: t0..t1 = lama tayang, s0..s1 = ucapan VO
const CUE_RAW = [
  [1, 0.45, 3.30, 0.55, 3.00, "Kenapa bakso disebut bakso?"],
  [2, 3.83, 8.40, 3.95, 8.10, "Namanya datang dari bahasa Hokkien: bak-so, artinya daging giling."],
  [3, 8.33, 12.75, 8.45, 12.45, "Dulu, para perantau Tionghoa membawa bakso ke Nusantara."],
  [4, 12.63, 15.85, 12.75, 15.55, "Resepnya lalu berubah mengikuti lidah di sini."],
  [5, 15.83, 20.60, 15.95, 20.30, "Dagingnya diganti sapi, lalu ditambah tepung tapioka supaya kenyal."],
  [6, 20.73, 24.95, 20.85, 24.65, "Bakso disajikan dengan kuah panas, mie, dan sambal."],
  [7, 24.98, 29.75, 25.10, 29.45, "Sekarang bakso ada di mana-mana, dari gerobak keliling sampai restoran."],
  [8, 29.78, 38.00, 29.90, 37.70, "Jadi, setiap kali kamu menyeruput kuah bakso, kamu sedang menikmati cerita dua budaya di satu mangkuk."],
];
export const CUES = CUE_RAW.map(([n, t0, t1, s0, s1, text]) => ({ n, t0, t1, s0, s1, text }));

export const SECTIONS = [
  { id: "A", t0: 0.0, t1: 3.7, label: "Pertanyaan" },
  { id: "B", t0: 3.7, t1: 8.3, label: "Asal kata" },
  { id: "C", t0: 8.3, t1: 15.55, label: "Perjalanan" },
  { id: "D", t0: 15.55, t1: 20.4, label: "Resep baru" },
  { id: "E", t0: 20.4, t1: 24.9, label: "Penyajian" },
  { id: "F", t0: 24.9, t1: 29.5, label: "Di mana-mana" },
  { id: "G", t0: 29.5, t1: 45.0, label: "Penutup" },
];

export const QUIET = [];

// skor: selesta (box), harpa (harp), petik (spic), bas lembut (bsn). D mayor, 92 bpm.
const S = [];
const N = (t, inst, midi, dur = 0.45, vel = 0.4) => S.push({ t: +t.toFixed(4), inst, midi, dur: +dur.toFixed(3), vel });
// A: pertanyaan
N(0.65, "harp", 62, 0.6, 0.4); N(1.30, "box", 78, 0.7, 0.42); N(1.95, "harp", 66, 0.6, 0.4);
N(2.60, "box", 81, 0.7, 0.44); N(3.25, "spic", 50, 0.3, 0.38); N(3.60, "bsn", 38, 1.4, 0.36);
// B: asal kata
N(4.30, "harp", 62, 0.6, 0.4); N(4.95, "box", 74, 0.7, 0.42); N(5.60, "harp", 66, 0.6, 0.4);
N(6.25, "box", 78, 0.7, 0.44); N(6.90, "spic", 50, 0.3, 0.38); N(7.55, "harp", 69, 0.6, 0.4);
N(8.05, "box", 74, 0.7, 0.4);
// C: perjalanan
N(8.85, "bsn", 38, 1.6, 0.38); N(9.15, "harp", 66, 0.6, 0.4); N(9.80, "box", 78, 0.7, 0.42);
N(10.45, "harp", 69, 0.6, 0.4); N(11.10, "box", 81, 0.7, 0.44); N(11.75, "harp", 74, 0.6, 0.42);
N(12.40, "box", 78, 0.7, 0.42); N(13.05, "harp", 66, 0.6, 0.4); N(13.70, "box", 74, 0.7, 0.44);
N(14.35, "harp", 69, 0.6, 0.4); N(15.00, "box", 81, 0.7, 0.44); N(15.45, "bsn", 40, 1.2, 0.36);
// D: resep baru
N(16.15, "harp", 66, 0.6, 0.4); N(16.80, "box", 78, 0.7, 0.42); N(17.45, "harp", 71, 0.6, 0.42);
N(18.10, "box", 74, 0.7, 0.42); N(18.75, "spic", 52, 0.3, 0.4); N(19.40, "harp", 69, 0.6, 0.4);
N(20.00, "box", 78, 0.7, 0.44);
// E: penyajian
N(21.00, "box", 81, 0.7, 0.44); N(21.65, "harp", 69, 0.6, 0.4); N(22.30, "box", 74, 0.7, 0.42);
N(22.95, "harp", 71, 0.6, 0.42); N(23.60, "box", 78, 0.7, 0.44); N(24.25, "spic", 45, 0.3, 0.38);
N(24.70, "harp", 66, 0.6, 0.4);
// F: di mana-mana
N(25.45, "box", 74, 0.7, 0.42); N(26.10, "harp", 69, 0.6, 0.42); N(26.75, "box", 81, 0.7, 0.44);
N(27.40, "harp", 66, 0.6, 0.4); N(28.05, "box", 78, 0.7, 0.42); N(28.70, "harp", 74, 0.6, 0.42);
N(29.15, "bsn", 38, 1.4, 0.4);
// G: penutup
N(29.95, "harp", 62, 0.6, 0.4); N(30.60, "box", 78, 0.7, 0.44); N(31.25, "harp", 69, 0.6, 0.42);
N(31.90, "box", 74, 0.7, 0.44); N(32.55, "harp", 66, 0.6, 0.4); N(33.20, "box", 81, 0.7, 0.44);
N(33.85, "harp", 71, 0.6, 0.42); N(34.50, "box", 78, 0.7, 0.42); N(35.15, "harp", 74, 0.6, 0.42);
N(35.80, "box", 69, 0.7, 0.42); N(36.45, "harp", 66, 0.6, 0.4); N(37.10, "box", 74, 0.7, 0.42);
N(37.75, "bsn", 38, 1.8, 0.42); N(38.20, "box", 86, 0.9, 0.48); N(38.85, "harp", 74, 0.7, 0.42);
N(39.50, "box", 78, 0.8, 0.42); N(40.15, "harp", 69, 0.6, 0.4); N(40.80, "box", 81, 0.8, 0.42);
N(41.45, "harp", 66, 0.7, 0.4); N(42.10, "box", 74, 0.9, 0.4); N(42.85, "bsn", 38, 2.0, 0.4);
N(43.30, "harp", 69, 1.2, 0.38); N(43.95, "box", 78, 1.0, 0.36); N(44.55, "harp", 62, 1.2, 0.34);
export const SCORE = S.sort((a, b) => a.t - b.t);

// foley kertas: slide (sapuan cat/kabut), drop (muncul), click/tick (tanda), letter (teks), stamp (cap)
const E = [];
const ev = (t, type, p = {}) => E.push({ t: +t.toFixed(3), type, ...p });
ev(0.20, "letter", { dur: 0.5, gain: 0.24 });
ev(0.25, "slide", { dur: 0.8, gain: 0.22 });
ev(0.70, "letter", { dur: 0.5, gain: 0.24 });
ev(1.05, "slide", { dur: 1.9, gain: 0.24 });
ev(1.35, "stamp", { gain: 0.4 });
ev(2.60, "slide", { dur: 0.8, gain: 0.2 });
ev(3.35, "drop", { hz: 520, gain: 0.24 });
[3.70, 8.30, 15.55, 20.40, 24.90, 29.50].forEach((t) => ev(t, "slide", { dur: 0.5, gain: 0.26 }));
ev(4.35, "letter", { dur: 0.4, gain: 0.2 });
ev(4.65, "letter", { dur: 0.6, gain: 0.24 });
ev(5.10, "slide", { dur: 1.1, gain: 0.22 });
ev(5.35, "letter", { dur: 0.5, gain: 0.24 });
ev(8.80, "slide", { dur: 1.4, gain: 0.22 });
ev(9.25, "drop", { hz: 420, gain: 0.3 });
ev(9.60, "letter", { dur: 0.4, gain: 0.2 });
ev(10.20, "letter", { dur: 0.4, gain: 0.2 });
[9.6, 10.4, 11.2, 12.0, 12.8, 13.6].forEach((t) => ev(t, "tick", { gain: 0.22 }));
ev(12.65, "letter", { dur: 0.5, gain: 0.22 });
ev(14.6, "drop", { hz: 560, gain: 0.28 });
ev(16.05, "slide", { dur: 1.0, gain: 0.22 });
ev(16.90, "letter", { dur: 0.4, gain: 0.22 });
ev(17.40, "slide", { dur: 0.6, gain: 0.2 });
ev(17.55, "letter", { dur: 0.4, gain: 0.22 });
ev(20.90, "slide", { dur: 1.1, gain: 0.22 });
ev(21.00, "drop", { hz: 460, gain: 0.28 });
ev(21.45, "letter", { dur: 0.4, gain: 0.2 });
ev(21.95, "letter", { dur: 0.4, gain: 0.2 });
ev(22.35, "letter", { dur: 0.4, gain: 0.2 });
ev(25.40, "slide", { dur: 1.3, gain: 0.22 });
ev(26.00, "letter", { dur: 0.45, gain: 0.22 });
ev(26.35, "drop", { hz: 500, gain: 0.26 });
ev(26.85, "letter", { dur: 0.4, gain: 0.22 });
ev(29.95, "slide", { dur: 1.5, gain: 0.22 });
ev(31.65, "letter", { dur: 0.6, gain: 0.24 });
ev(37.95, "stamp", { gain: 0.5 });
ev(38.15, "letter", { dur: 0.5, gain: 0.22 });
ev(38.50, "letter", { dur: 0.5, gain: 0.22 });
ev(38.80, "letter", { dur: 0.4, gain: 0.2 });
ev(41.00, "slide", { dur: 1.2, gain: 0.18 });
export const EVENTS = E.sort((a, b) => a.t - b.t);

export const AMB = [{ t0: 0.0, t1: DUR, type: "room", gain: 0.35 }];
