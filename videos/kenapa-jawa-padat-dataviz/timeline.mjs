// timeline.mjs — satu sumber waktu film "Kenapa Jawa Padat?" versi Data Storytelling (Dataviz).
// VO sama dengan film Mid-century Cartoon (videos/kenapa-jawa-padat/voiceover.mp3).
export const DUR = 90.0;
export const FPS = 30;
export const BPM = 88;
export const BEAT = 60 / BPM;

export const T = {
  // slab A — judul, peta, dua waffle
  kicker: 0.10, title: 0.30, mapA: 4.85, mapAend: 7.00, ruler: 7.05, rulerEnd: 9.00, km: 9.05,
  landHead: 8.70, land0: 9.30, landTag: 9.95, landNote: 10.60,
  pplHead: 12.20, ppl0: 12.55, ppl56: 15.55, pplJuta: 15.95, lebih: 18.40,
  // slab B — 1 tanah
  head1: 22.00, volc0: 24.95, volcAktif: 27.45, noteAktif: 28.35, noteSubur: 29.45,
  headSawah: 31.95, barJawa: 32.20, barLuar: 33.05, lab42: 33.60, noteSawah: 33.95,
  // slab C — 2 sejarah
  head2: 35.55, axis: 37.30, axisEnd: 38.00, y1830: 38.30, note1830: 38.75,
  kopi: 39.90, tebu: 40.80, nila: 41.70, tanah: 43.99, tenaga: 45.00, jalan: 47.15, pelabuhan: 48.00,
  stack0: 49.70, stackStep: 0.60, menumpuk: 49.65,
  // slab D — 3 kota
  head3: 52.70, petaD: 53.00, cJkt: 54.32, cBdg: 55.15, cSby: 56.00, cYog: 56.85,
  pabrik: 61.20, kampus: 62.60, kantor: 63.60, pindah: 64.40, pindahEnd: 65.80,
  // slab E — kepadatan
  headD: 66.35, barJ: 67.00, barI: 68.20, valJ: 69.20, valI: 69.90, delapan: 72.45, delapanEnd: 73.20,
  // slab F — penutup dan kartu penutup
  bukan: 75.60, subur: 79.20, sejarah: 80.80, kota: 82.00,
  end0: 84.20, logo: 84.35, endTitle: 84.45, foot: 85.00, still: 85.60,
};

const CUE_RAW = [
  [1, 0.50, 4.22, "Kenapa pulau Jawa dihuni lebih dari separuh penduduk Indonesia?"],
  [2, 4.67, 5.52, "Coba lihat peta."],
  [3, 5.90, 12.05, "Pulau yang panjangnya sekitar seribu kilometer ini hanya kira-kira tujuh persen dari daratan Indonesia."],
  [4, 12.46, 17.92, "Tapi pada dua ribu dua puluh lima, hampir seratus enam puluh juta orang tinggal di sini."],
  [5, 18.29, 21.41, "Artinya, lebih dari separuh penduduk Indonesia."],
  [6, 21.91, 22.68, "Ada tiga sebab."],
  [7, 23.07, 24.47, "Pertama, tanahnya."],
  [8, 24.92, 26.92, "Jawa punya banyak gunung api."],
  [9, 27.32, 31.83, "Abu dan lava yang meletus berulang kali membuat tanahnya sangat subur."],
  [10, 32.17, 34.97, "Hampir separuh sawah Indonesia ada di Jawa."],
  [11, 35.45, 36.84, "Kedua, sejarah."],
  [12, 37.28, 43.59, "Sejak abad kesembilan belas, pemerintah kolonial Belanda menanam kopi, tebu, dan nila di Jawa."],
  [13, 43.96, 46.78, "Tanah diambil, tenaga kerja dikerahkan,"],
  [14, 47.10, 49.29, "dan jalan serta pelabuhan dibangun."],
  [15, 49.65, 52.21, "Pusat kegiatan makin menumpuk di pulau ini."],
  [16, 52.64, 53.93, "Ketiga, kota."],
  [17, 54.32, 60.84, "Jakarta, Bandung, Surabaya, dan Yogyakarta jadi tujuan orang mencari kerja dan sekolah."],
  [18, 61.19, 65.95, "Makin banyak pabrik, kampus, dan kantor, makin banyak orang pindah ke sana."],
  [19, 66.31, 72.05, "Akibatnya, kepadatan penduduk Jawa sekitar seribu dua ratus orang per kilometer persegi."],
  [20, 72.45, 75.12, "Sekitar delapan kali lipat rata-rata Indonesia."],
  [21, 75.48, 78.78, "Jadi, kalau Jawa padat, itu bukan kebetulan."],
  [22, 79.10, 81.63, "Tanahnya subur, sejarahnya panjang,"],
  [23, 81.95, 83.87, "dan kotanya terus memanggil."],
];
export const CUES = CUE_RAW.map(([n, s0, s1, text], i) => {
  const t0 = +(s0 - 0.12).toFixed(3);
  const nextT0 = i + 1 < CUE_RAW.length ? CUE_RAW[i + 1][1] - 0.12 : DUR;
  const t1 = +Math.min(s1 + 0.75, nextT0 - 0.14, i + 1 < CUE_RAW.length ? DUR : 84.35).toFixed(3);
  return { n, t0, t1, s0, s1, text };
});

export const SECTIONS = [
  { id: "A", t0: 0.0, t1: 21.50, label: "Judul, peta, dua waffle" },
  { id: "B", t0: 21.50, t1: 35.20, label: "Sebab satu: tanah" },
  { id: "C", t0: 35.20, t1: 52.35, label: "Sebab dua: sejarah" },
  { id: "D", t0: 52.35, t1: 66.10, label: "Sebab tiga: kota" },
  { id: "E", t0: 66.10, t1: 75.25, label: "Angka kepadatan" },
  { id: "F", t0: 75.25, t1: 84.20, label: "Penutup sebab" },
  { id: "G", t0: 84.20, t1: 90.0, label: "Kartu penutup" },
];

export const QUIET = [
  { t0: 38.00, t1: 38.30, why: "hening sebelum tanda 1830" },
  { t0: 70.35, t1: 70.65, why: "hening sebelum tanda delapan kali" },
];

// ---------- skor: sonifikasi titik + pad bas + harpa (campur.py: bsn, harp, spic, box) ----------
const PENTA = [62, 64, 66, 69, 71];
const scale = (v, lo = 62, hi = 89) => {
  // v 0..1 -> pentatonic D, dua oktaf lebih
  const all = []; for (let o = 0; o < 4; o++) for (const p of PENTA) if (p + 12 * o <= hi) all.push(p + 12 * o);
  return all[Math.round(Math.max(0, Math.min(1, v)) * (all.length - 1))] ?? lo;
};
const S = [];
const N = (t, inst, midi, dur = 0.4, vel = 0.34) => S.push({ t: +t.toFixed(4), inst, midi, dur: +dur.toFixed(3), vel });
// pad: satu akor per 2 birama (5,45 dtk), tenang, F mayor / D minor
const PAD = [
  [41, [57, 60, 65]], [46, [58, 62, 65]], [48, [60, 64, 67]], [41, [57, 60, 65]],
  [38, [57, 62, 65]], [43, [55, 58, 62]], [45, [57, 61, 64]], [38, [57, 62, 65]],
  [41, [57, 60, 65]], [46, [58, 62, 65]], [48, [60, 64, 67]], [41, [57, 60, 65]],
  [38, [57, 62, 65]], [46, [58, 62, 65]], [48, [60, 64, 67]], [41, [57, 60, 65]],
  [46, [58, 62, 65]],
];
const PADLEN = 5.45;
PAD.forEach(([b, ch], i) => {
  const t0 = i * PADLEN + (i === 0 ? 0.15 : 0);
  if (t0 >= 85.0) return;
  N(t0, "bsn", b, 2.4, 0.3);
  N(t0 + 1.3, "bsn", b + 7, 2.0, 0.22);
  N(t0 + 0.8, "harp", ch[0], 0.6, 0.22); N(t0 + 2.0, "harp", ch[1], 0.6, 0.24); N(t0 + 3.4, "harp", ch[2], 0.65, 0.24);
  N(t0 + 1.5, "box", scale(0.35 + 0.1 * (i % 3)), 0.6, 0.24);
  N(t0 + 2.9, "box", scale(0.55 + 0.08 * (i % 4)), 0.55, 0.22);
});
// sonifikasi: kotak daratan (nilai 0,07)
for (let i = 0; i < 7; i++) N(T.land0 + i * 0.09, "box", scale(0.10 + i * 0.02), 0.3, 0.32);
// titik penduduk: 56 titik, tiap titik keempat berbunyi (nilai 0,01..0,56)
for (let i = 0; i < 56; i += 4) N(T.ppl0 + i * 0.05, "box", scale(0.05 + (i / 55) * 0.55), 0.22, 0.3);
N(T.ppl56, "box", scale(0.62), 0.7, 0.4); N(T.pplJuta, "box", scale(0.72), 0.6, 0.36);
// gunung api: 100 titik, tiap titik kelima; 25 aktif naik nada
for (let i = 0; i < 100; i += 5) N(T.volc0 + i * 0.02, "box", scale(0.1 + (i / 100) * 0.35), 0.16, 0.24);
for (let i = 0; i < 25; i += 2) N(T.volcAktif + i * 0.06, "box", scale(0.62 + (i / 25) * 0.3), 0.2, 0.3);
// sawah 42%
N(T.barJawa, "box", scale(0.42), 0.8, 0.38); N(T.barLuar, "box", scale(0.58), 0.6, 0.32); N(T.lab42, "box", scale(0.5), 0.6, 0.34);
// 1830 dan tiga tanaman
N(T.y1830, "bsn", 33, 1.4, 0.42); N(T.y1830, "box", 57, 0.9, 0.4);
N(T.kopi, "box", scale(0.3), 0.5, 0.34); N(T.tebu, "box", scale(0.42), 0.5, 0.34); N(T.nila, "box", scale(0.54), 0.5, 0.34);
N(T.tanah, "box", scale(0.2), 0.4, 0.28); N(T.tenaga, "box", scale(0.3), 0.4, 0.28); N(T.jalan, "box", scale(0.46), 0.4, 0.28);
for (let i = 0; i < 4; i++) N(T.stack0 + i * T.stackStep, "box", scale(0.4 + i * 0.1), 0.35, 0.3);
// empat kota, tiga tempat
[[62, 0.55], [67, 0.62], [74, 0.7], [69, 0.58]].forEach(([m, v], i) => N([T.cJkt, T.cBdg, T.cSby, T.cYog][i], "box", m, 0.55, 0.36));
N(T.pabrik, "box", 64, 0.4, 0.3); N(T.kampus, "box", 69, 0.4, 0.3); N(T.kantor, "box", 74, 0.4, 0.3);
// kepadatan: jawab 1199 (tinggi) lalu 141 (rendah)
N(T.barJ, "box", scale(0.95), 0.9, 0.42); N(T.barI, "box", scale(0.1), 0.7, 0.36);
for (let i = 0; i < 8; i++) N(T.delapan + i * 0.09, "box", scale(0.3 + i * 0.08), 0.2, 0.3);
// penutup
N(T.bukan, "bsn", 38, 1.6, 0.36); N(T.subur, "box", scale(0.6), 0.6, 0.34); N(T.sejarah, "box", scale(0.7), 0.6, 0.34); N(T.kota, "box", scale(0.8), 0.7, 0.38);
// akor kartu penutup
N(84.30, "bsn", 41, 2.2, 0.34); N(84.30, "harp", 57, 1.2, 0.26); N(84.30, "harp", 60, 1.2, 0.26); N(84.30, "box", 74, 1.2, 0.34); N(84.30, "box", 69, 1.2, 0.3);
N(85.60, "harp", 65, 1.2, 0.24); N(86.40, "box", 77, 1.2, 0.26); N(87.40, "bsn", 41, 1.8, 0.28); N(88.20, "box", 74, 1.4, 0.22);
export const SCORE = S.filter((n) => !QUIET.some((q) => n.t < q.t1 - 0.001 && n.t + n.dur > q.t0 + 0.001)).sort((a, b) => a.t - b.t);

// ---------- foley: pen (pensil), letter (tulisan), slide (penggaris), drop (titik mendarat), click, tick ----------
const E = [];
const ev = (t, type, p = {}) => E.push({ t: +t.toFixed(3), type, ...p });
// A
ev(T.title, "letter", { dur: 1.1, gain: 0.42 });
ev(T.mapA, "pen", { dur: T.mapAend - T.mapA, gain: 0.5 });
ev(T.ruler, "slide", { dur: T.rulerEnd - T.ruler, gain: 0.42 });
ev(T.km, "letter", { dur: 0.5, gain: 0.42 });
ev(T.landHead, "letter", { dur: 0.4, gain: 0.38 });
for (let i = 0; i < 7; i++) ev(T.land0 + i * 0.09, "drop", { hz: 380 + i * 26, gain: 0.42 });
ev(T.landTag, "letter", { dur: 0.5, gain: 0.44 }); ev(T.landNote, "letter", { dur: 0.6, gain: 0.4 });
ev(T.pplHead, "letter", { dur: 0.4, gain: 0.38 });
ev(T.ppl0, "pen", { dur: 2.8, gain: 0.34 });
for (let i = 0; i < 56; i += 8) ev(T.ppl0 + i * 0.05, "tick", { gain: 0.3 });
ev(T.ppl56, "letter", { dur: 0.5, gain: 0.44 }); ev(T.pplJuta, "letter", { dur: 0.5, gain: 0.44 }); ev(T.lebih, "letter", { dur: 0.7, gain: 0.44 });
// B
ev(T.head1, "pen", { dur: 0.8, gain: 0.46 });
ev(T.volc0, "pen", { dur: 2.0, gain: 0.4 });
for (let i = 0; i < 100; i += 12) ev(T.volc0 + i * 0.02, "tick", { gain: 0.28 });
for (let i = 0; i < 25; i++) ev(T.volcAktif + i * 0.06, "drop", { hz: 520 + i * 10, gain: 0.3 });
ev(T.noteAktif, "letter", { dur: 0.6, gain: 0.42 }); ev(T.noteSubur, "letter", { dur: 0.8, gain: 0.42 });
ev(T.headSawah, "letter", { dur: 0.4, gain: 0.38 });
ev(T.barJawa, "slide", { dur: 0.8, gain: 0.42 }); ev(T.barLuar, "slide", { dur: 0.55, gain: 0.36 });
ev(T.lab42, "letter", { dur: 0.5, gain: 0.44 }); ev(T.noteSawah, "letter", { dur: 0.7, gain: 0.42 });
// C
ev(T.head2, "pen", { dur: 0.6, gain: 0.46 });
ev(T.axis, "slide", { dur: T.axisEnd - T.axis, gain: 0.4 });
ev(T.y1830, "stamp", { gain: 0.6 }); ev(T.y1830, "drop", { hz: 240, gain: 0.44 });
ev(T.note1830, "letter", { dur: 0.7, gain: 0.42 });
ev(T.kopi, "drop", { hz: 460, gain: 0.42 }); ev(T.kopi, "letter", { dur: 0.35, gain: 0.4 });
ev(T.tebu, "drop", { hz: 500, gain: 0.42 }); ev(T.tebu, "letter", { dur: 0.35, gain: 0.4 });
ev(T.nila, "drop", { hz: 540, gain: 0.42 }); ev(T.nila, "letter", { dur: 0.35, gain: 0.4 });
ev(T.tanah, "letter", { dur: 0.6, gain: 0.42 }); ev(T.tenaga, "letter", { dur: 0.7, gain: 0.42 });
ev(T.jalan, "letter", { dur: 0.5, gain: 0.42 }); ev(T.pelabuhan, "letter", { dur: 0.5, gain: 0.42 });
for (let i = 0; i < 4; i++) ev(T.stack0 + i * T.stackStep, "drop", { hz: 400 + i * 40, gain: 0.38 });
ev(T.menumpuk, "letter", { dur: 0.8, gain: 0.42 });
// D
ev(T.head3, "pen", { dur: 0.6, gain: 0.46 });
ev(T.petaD, "pen", { dur: 1.2, gain: 0.42 });
ev(T.cJkt, "drop", { hz: 480, gain: 0.44 }); ev(T.cBdg, "drop", { hz: 520, gain: 0.44 });
ev(T.cSby, "drop", { hz: 560, gain: 0.44 }); ev(T.cYog, "drop", { hz: 600, gain: 0.44 });
for (const t of [T.cJkt, T.cBdg, T.cSby, T.cYog]) ev(t + 0.05, "letter", { dur: 0.55, gain: 0.4 });
ev(T.pabrik, "drop", { hz: 460, gain: 0.4 }); ev(T.pabrik + 0.05, "letter", { dur: 0.45, gain: 0.4 });
ev(T.kampus, "drop", { hz: 500, gain: 0.4 }); ev(T.kampus + 0.05, "letter", { dur: 0.45, gain: 0.4 });
ev(T.kantor, "drop", { hz: 540, gain: 0.4 }); ev(T.kantor + 0.05, "letter", { dur: 0.45, gain: 0.4 });
ev(T.pindah, "pen", { dur: T.pindahEnd - T.pindah, gain: 0.36 }); ev(T.pindah + 0.2, "letter", { dur: 0.8, gain: 0.42 });
// E
ev(T.headD, "pen", { dur: 0.8, gain: 0.46 });
ev(T.barJ, "slide", { dur: 0.9, gain: 0.44 }); ev(T.barI, "slide", { dur: 0.4, gain: 0.36 });
ev(T.valJ, "letter", { dur: 0.45, gain: 0.44 }); ev(T.valI, "letter", { dur: 0.4, gain: 0.42 });
for (let i = 0; i < 8; i++) ev(T.delapan + i * 0.09, "tick", { gain: 0.36 });
ev(T.delapan + 0.1, "letter", { dur: 0.7, gain: 0.44 });
// F
ev(T.bukan, "pen", { dur: 0.9, gain: 0.46 });
ev(T.subur, "letter", { dur: 0.7, gain: 0.42 }); ev(T.subur, "drop", { hz: 440, gain: 0.36 });
ev(T.sejarah, "letter", { dur: 0.7, gain: 0.42 }); ev(T.sejarah, "drop", { hz: 480, gain: 0.36 });
ev(T.kota, "letter", { dur: 0.7, gain: 0.42 }); ev(T.kota, "drop", { hz: 520, gain: 0.36 });
ev(T.endTitle, "letter", { dur: 0.8, gain: 0.42 });
ev(T.foot, "letter", { dur: 0.5, gain: 0.34 });
export const EVENTS = E.sort((a, b) => a.t - b.t);

export const AMB = [{ t0: 0.0, t1: DUR, type: "room", gain: 0.4 }];
