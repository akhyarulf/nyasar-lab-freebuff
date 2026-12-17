// timeline.mjs — satu sumber waktu untuk film "Kenapa Bakso Disebut Bakso?" gaya Watercolor Brush.
// Dipakai halaman film (films/asal-usul-bakso/main.js), scripts/campur.py, dan pemeriksaan.
// Salin berkas ini ke videos/asal-usul-bakso/timeline.mjs setiap kali diubah.
// Waktu ucapan (vo*) mengikuti rekaman manual ElevenLabs (lihat films/asal-usul-bakso/vo.py).
export const DUR = 48.8;
export const FPS = 30;
export const BPM = 92;
export const BEAT = 60 / BPM; // 0.652 dtk

// waktu bersama (detik film). vo* = awal potongan VO; sisanya waktu gambar dan foley.
export const T = {
  // awal potongan VO (detik film)
  vo1: 0.10, vo2: 3.85, vo3: 10.90, vo4: 15.15, vo5: 18.80, vo6: 24.75, vo7: 30.85, vo8: 38.00,
  // halaman dan awal kabut kertas (wipe 0,40 dtk)
  p1: 0.0, p2: 3.75, p3: 10.80, p4: 18.65, p5: 24.60, p6: 30.70, p7: 38.10,
  w1: 3.35, w2: 10.40, w3: 18.25, w4: 24.20, w5: 30.30, w6: 37.70,
  // halaman 1: pertanyaan
  kicker: 0.10, titleA: 0.10, titleB: 0.35, sealS: 0.95, bowl1: 0.80, bowl1End: 2.50, steam1: 1.95, steam1End: 2.95,
  // halaman 2: asal kata
  bowl2: 3.80, bowl2End: 4.85, steam2: 4.75, steam2End: 5.55,
  p2mono: 3.90, p2monoEnd: 4.20, bakso: 6.00, baksoEnd: 6.45, arti: 7.40, artiEnd: 7.80,
  // halaman 3: peta dan perjalanan
  sea: 10.85, seaEnd: 12.25, landL: 11.15, landLEnd: 12.00, landR: 11.40, landREnd: 12.20,
  route: 11.45, routeEnd: 17.95,
  boat: 11.25, boatEndDraw: 11.75, boatGo: 11.35, boatGoEnd: 17.95,
  tiongkok: 11.55, tiongkokEnd: 11.95, nusantara: 13.85, nusantaraEnd: 14.25,
  resep: 15.35, resepEnd: 15.75,
  // halaman 4: resep baru
  bowl4: 18.70, bowl4End: 19.65,
  sapiLead: 19.10, sapiLeadEnd: 19.50, sapi: 19.25, sapiEnd: 19.60,
  tapiokaLead: 21.10, tapiokaLeadEnd: 21.40, flour: 21.25, flourEnd: 21.85, tapioka: 21.20, tapiokaEnd: 21.60,
  // halaman 5: penyajian
  bowl5: 24.65, bowl5End: 25.65, steam5: 25.20, steam5End: 26.00,
  kuahLead: 26.00, kuahLeadEnd: 26.40, kuah: 26.00, kuahEnd: 26.40,
  mieLead: 27.20, mieLeadEnd: 27.60, mie: 27.20, mieEnd: 27.55,
  sambal: 27.70, sambalEnd: 28.20, sambalLead: 27.75, sambalLeadEnd: 28.05, sambalLbl: 27.85, sambalLblEnd: 28.20,
  // halaman 6: di mana-mana
  cart: 30.80, cartEnd: 32.10, steamCart: 34.30, steamCartEnd: 35.00,
  resto: 34.85, restoEnd: 35.65, steamResto: 35.40, steamRestoEnd: 36.00,
  gerobakLead: 33.75, gerobakLeadEnd: 34.15, gerobak: 33.60, gerobakEnd: 34.00,
  restoranLead: 34.95, restoranLeadEnd: 35.30, restoran: 35.10, restoranEnd: 35.50,
  // halaman 7: penutup
  bowl7: 38.15, bowl7End: 39.55, steam7: 39.50, steam7End: 40.30, note: 39.60, noteEnd: 40.20,
  sealB: 45.02, endT: 45.15, logo: 45.10, credit: 45.95,
};

// selang tayang halaman (kabut kertas menutup halaman lama lalu membuka halaman baru)
export const PAGES = [
  { id: 1, t0: 0.0, t1: 3.75, wipe: null, txtEnd: 3.35 },
  { id: 2, t0: 3.75, t1: 10.80, wipe: [3.35, 3.75], txtEnd: 10.40 },
  { id: 3, t0: 10.80, t1: 18.65, wipe: [10.40, 10.80], txtEnd: 18.25 },
  { id: 4, t0: 18.65, t1: 24.60, wipe: [18.25, 18.65], txtEnd: 24.20 },
  { id: 5, t0: 24.60, t1: 30.70, wipe: [24.20, 24.60], txtEnd: 30.30 },
  { id: 6, t0: 30.70, t1: 38.10, wipe: [30.30, 30.70], txtEnd: 37.70 },
  { id: 7, t0: 38.10, t1: 48.8, wipe: [37.70, 38.10], txtEnd: 48.8 },
];

// subtitle: t0..t1 = lama tayang, s0..s1 = ucapan VO
const CUE_RAW = [
  [1, 0.00, 2.20, 0.10, 1.86, "Kenapa bakso disebut bakso?"],
  [2, 3.70, 9.60, 3.85, 9.33, "Namanya datang dari bahasa Hokkien: bak-so, artinya daging giling."],
  [3, 10.75, 15.00, 10.90, 14.72, "Dulu, para perantau Tionghoa membawa bakso ke Nusantara."],
  [4, 15.05, 18.35, 15.15, 18.09, "Resepnya lalu berubah mengikuti lidah di sini."],
  [5, 18.70, 23.80, 18.80, 23.46, "Dagingnya diganti sapi, lalu ditambah tepung tapioka supaya kenyal."],
  [6, 24.65, 28.90, 24.75, 28.55, "Bakso disajikan dengan kuah panas, mie, dan sambal."],
  [7, 30.75, 35.90, 30.85, 35.57, "Sekarang bakso ada di mana-mana, dari gerobak keliling sampai restoran."],
  [8, 37.90, 45.20, 38.00, 44.92, "Jadi, setiap kali kamu menyeruput kuah bakso, kamu sedang menikmati cerita dua budaya di satu mangkuk."],
];
export const CUES = CUE_RAW.map(([n, t0, t1, s0, s1, text]) => ({ n, t0, t1, s0, s1, text }));

export const SECTIONS = [
  { id: "A", t0: 0.0, t1: 3.35, label: "Pertanyaan" },
  { id: "B", t0: 3.35, t1: 10.40, label: "Asal kata" },
  { id: "C", t0: 10.40, t1: 18.25, label: "Perjalanan" },
  { id: "D", t0: 18.25, t1: 24.20, label: "Resep baru" },
  { id: "E", t0: 24.20, t1: 30.30, label: "Penyajian" },
  { id: "F", t0: 30.30, t1: 37.70, label: "Di mana-mana" },
  { id: "G", t0: 37.70, t1: 48.8, label: "Penutup" },
];

export const QUIET = [];

// skor: selesta (box), harpa (harp), petik (spic), bas lembut (bsn). D mayor, 92 bpm.
const S = [];
const N = (t, inst, midi, dur = 0.45, vel = 0.4) => S.push({ t: +t.toFixed(4), inst, midi, dur: +dur.toFixed(3), vel });
// pola iring lembut: nada jatuh di kisi ketukan, diganti petik pendek tiap nada ke-3
const HARP = [62, 66, 69, 62, 74, 66, 69, 66, 71, 69, 66, 62];
const BOX = [78, 74, 78, 81, 78, 74, 81, 86, 78, 81, 74, 78];
function iring(t0, t1, seed = 0) {
  let i = 0;
  for (let t = t0; t < t1 - 0.15; t += BEAT, i++) {
    if (i % 4 === 2) N(t, "spic", 50, 0.3, 0.38);
    else N(t, i % 2 ? "box" : "harp", (i % 2 ? BOX : HARP)[(i + seed) % 12], i % 2 ? 0.65 : 0.55, i % 2 ? 0.42 : 0.4);
  }
}
// A: pertanyaan
iring(0.65, 3.30, 0); N(3.35, "bsn", 38, 1.4, 0.36);
// B: asal kata
iring(3.90, 10.35, 1); N(10.40, "bsn", 38, 1.4, 0.36);
// C: perjalanan
iring(10.95, 18.20, 2); N(18.25, "bsn", 38, 1.4, 0.36);
// D: resep baru
iring(18.80, 24.15, 3); N(24.20, "bsn", 38, 1.4, 0.36);
// E: penyajian
iring(24.75, 30.25, 4); N(30.30, "bsn", 38, 1.4, 0.36);
// F: di mana-mana
iring(30.85, 37.65, 5); N(37.70, "bsn", 38, 1.4, 0.36);
// G: penutup
iring(38.20, 45.00, 6);
N(45.02, "box", 86, 0.9, 0.48); N(45.60, "harp", 74, 0.7, 0.42);
N(46.25, "box", 78, 0.8, 0.42); N(46.90, "harp", 69, 0.6, 0.4);
N(47.55, "bsn", 38, 1.2, 0.38); N(47.85, "harp", 62, 0.9, 0.34);
export const SCORE = S.sort((a, b) => a.t - b.t);

// foley kertas: slide (sapuan cat/kabut), drop (muncul), click/tick (tanda), letter (teks), stamp (cap)
const E = [];
const ev = (t, type, p = {}) => E.push({ t: +t.toFixed(3), type, ...p });
ev(0.05, "letter", { dur: 0.45, gain: 0.24 });
ev(0.10, "slide", { dur: 0.8, gain: 0.22 });
ev(0.35, "letter", { dur: 0.4, gain: 0.24 });
ev(0.80, "slide", { dur: 1.7, gain: 0.24 });
ev(0.95, "stamp", { gain: 0.4 });
ev(1.95, "slide", { dur: 0.9, gain: 0.2 });
ev(3.15, "drop", { hz: 520, gain: 0.24 });
[T.w1, T.w2, T.w3, T.w4, T.w5, T.w6].forEach((t) => ev(t, "slide", { dur: 0.45, gain: 0.26 }));
ev(3.80, "slide", { dur: 1.05, gain: 0.22 });
ev(3.90, "letter", { dur: 0.3, gain: 0.2 });
ev(6.00, "letter", { dur: 0.42, gain: 0.22 });
ev(7.40, "letter", { dur: 0.4, gain: 0.22 });
ev(10.85, "slide", { dur: 1.4, gain: 0.22 });
ev(11.25, "drop", { hz: 420, gain: 0.3 });
ev(11.55, "letter", { dur: 0.4, gain: 0.2 });
ev(13.85, "letter", { dur: 0.4, gain: 0.2 });
[11.5, 12.3, 13.1, 13.9, 14.7, 15.5, 16.3, 17.1].forEach((t) => ev(t, "tick", { gain: 0.2 }));
ev(15.35, "letter", { dur: 0.5, gain: 0.22 });
ev(17.95, "drop", { hz: 560, gain: 0.26 });
ev(18.70, "slide", { dur: 1.0, gain: 0.22 });
ev(19.25, "letter", { dur: 0.4, gain: 0.22 });
ev(21.10, "slide", { dur: 0.6, gain: 0.2 });
ev(21.20, "letter", { dur: 0.45, gain: 0.22 });
ev(24.65, "slide", { dur: 1.1, gain: 0.22 });
ev(25.00, "drop", { hz: 460, gain: 0.28 });
ev(26.00, "letter", { dur: 0.4, gain: 0.2 });
ev(27.20, "letter", { dur: 0.35, gain: 0.2 });
ev(27.70, "slide", { dur: 0.5, gain: 0.2 });
ev(27.85, "letter", { dur: 0.4, gain: 0.2 });
ev(30.80, "slide", { dur: 1.3, gain: 0.22 });
ev(33.60, "letter", { dur: 0.4, gain: 0.22 });
ev(34.85, "drop", { hz: 500, gain: 0.26 });
ev(35.10, "letter", { dur: 0.4, gain: 0.22 });
ev(38.10, "slide", { dur: 1.5, gain: 0.22 });
ev(39.60, "letter", { dur: 0.6, gain: 0.24 });
ev(45.02, "stamp", { gain: 0.5 });
ev(45.15, "letter", { dur: 0.5, gain: 0.22 });
ev(45.30, "letter", { dur: 0.5, gain: 0.22 });
ev(45.65, "letter", { dur: 0.5, gain: 0.22 });
ev(45.95, "letter", { dur: 0.4, gain: 0.2 });
ev(46.60, "slide", { dur: 1.2, gain: 0.18 });
export const EVENTS = E.sort((a, b) => a.t - b.t);

export const AMB = [{ t0: 0.0, t1: DUR, type: "room", gain: 0.35 }];
