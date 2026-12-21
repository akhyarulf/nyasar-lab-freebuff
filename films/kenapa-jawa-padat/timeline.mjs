// timeline.mjs — satu sumber waktu untuk film "Kenapa Jawa Padat?" gaya Mid-century Cartoon.
// Dipakai halaman film (films/kenapa-jawa-padat/main.js), scripts/campur.py, dan pemeriksaan.
// Salin berkas ini ke films/kenapa-jawa-padat/timeline.mjs setiap kali diubah.
// Waktu ucapan (s0/s1) mengikuti rekaman manual ElevenLabs; VO ditaruh utuh mulai 0,40 dtk (lihat vo.py).
export const DUR = 90.0;
export const FPS = 30;
export const BPM = 100;
export const BEAT = 60 / BPM; // 0.6 dtk

// waktu bersama (detik film).
export const T = {
  // batas halaman dan awal wipe blok warna (wipe 0,30 dtk)
  p1: 0.0, p2: 5.60, p3: 21.80, p4: 35.15, p5: 52.58, p6: 66.28, p7: 75.35, p8: 84.20,
  w1: 5.30, w2: 21.50, w3: 34.85, w4: 52.28, w5: 65.98, w6: 75.05, w7: 83.90,
  // P1 judul dan peta
  kicker: 0.10, titleA: 0.30, titleB: 0.55, mapIn: 0.70, javaGlow: 1.20, danuIn: 0.80,
  pointMap: 4.70, labelJawa: 3.40,
  // P2 Jawa vs Indonesia
  arrowKm: 6.20, tagPct: 9.70, cardJuta: 12.55, rollStart: 12.65, rollEnd: 14.70, pctPend: 15.20,
  halfBar: 18.35, tagSeparuh: 18.55, toleh: 18.30,
  // P3 sebab satu: tanah
  header3: 21.85, finger1: 23.10, volcano: 24.30, tagVulkanik: 26.40, lava: 27.40,
  sawah: 31.00, sawahRows: 31.10, tagSawah: 31.20,
  // P4 sebab dua: sejarah
  header4: 35.20, finger2: 35.45, year1830: 38.30, kopi: 39.90, tebu: 40.80, nila: 41.70,
  tanah: 43.99, tenaga: 45.00, jalan: 47.15, ship: 47.30, pelabuhan: 48.00,
  menumpuk: 49.65, block1: 49.70, block2: 50.30, block3: 50.90, block4: 51.50,
  // P5 sebab tiga: kota
  header5: 52.62, finger3: 52.66, cJakarta: 54.32, cBandung: 55.15, cSurabaya: 56.00, cYogya: 56.85,
  pabrik: 61.20, kampus: 62.60, kantor: 63.60, orang: 64.40,
  // P6 angka kepadatan
  header6: 66.30, card1200: 67.40, srcBps: 68.00, barStart: 69.20, barEnd: 70.65,
  tag8x: 72.45, flatHand: 72.50, toleh2: 73.60,
  // P7 penutup sebab
  title7: 75.45, ikon1: 79.12, labelSubur: 79.30, ikon2: 80.70, labelSejarah: 80.86,
  ikon3: 82.00, labelKota: 82.00, angguk: 82.00,
  // P8 kartu penutup
  card8: 84.22, wave8: 84.40, waveEnd: 85.50, logo8: 84.35, title8: 84.50, credit8: 84.95,
};

// selang tayang halaman (wipe blok warna menutup halaman lama lalu membuka yang baru)
export const PAGES = [
  { id: 1, t0: 0.0, t1: 5.60, wipe: null },
  { id: 2, t0: 5.60, t1: 21.80, wipe: [5.30, 5.60] },
  { id: 3, t0: 21.80, t1: 35.15, wipe: [34.85, 35.15] },
  { id: 4, t0: 35.15, t1: 52.58, wipe: [52.28, 52.58] },
  { id: 5, t0: 52.58, t1: 66.28, wipe: [65.98, 66.28] },
  { id: 6, t0: 66.28, t1: 75.35, wipe: [75.05, 75.35] },
  { id: 7, t0: 75.35, t1: 84.20, wipe: [83.90, 84.20] },
  { id: 8, t0: 84.20, t1: 90.0, wipe: null },
];

// subtitle: t0..t1 = lama tayang, s0..s1 = ucapan VO (detik rekaman mentah + 0,40)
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
  { id: "A", t0: 0.0, t1: 5.30, label: "Judul dan peta" },
  { id: "B", t0: 5.30, t1: 21.50, label: "Jawa vs Indonesia" },
  { id: "C", t0: 21.50, t1: 34.85, label: "Sebab satu: tanah" },
  { id: "D", t0: 34.85, t1: 52.28, label: "Sebab dua: sejarah" },
  { id: "E", t0: 52.28, t1: 65.98, label: "Sebab tiga: kota" },
  { id: "F", t0: 65.98, t1: 75.05, label: "Angka kepadatan" },
  { id: "G", t0: 75.05, t1: 83.90, label: "Penutup sebab" },
  { id: "H", t0: 83.90, t1: 90.0, label: "Kartu penutup" },
];

// hening musik: potong musik sebelum kartu tahun dan sebelum batang grafik mencapai puncak
export const QUIET = [
  { t0: 38.00, t1: 38.30, why: "hening sebelum kartu tahun 1830" },
  { t0: 70.35, t1: 70.65, why: "hening sebelum batang grafik mencapai puncak" },
];

// skor: combo cool-jazz (celesta box, harpa, spicato, basoon lembut). F mayor / D minor, 100 bpm.
const CH = {
  F: { bass: 41, chord: [57, 60, 65], top: [65, 69, 72, 77] },
  Dm: { bass: 38, chord: [57, 62, 65], top: [62, 65, 69, 74] },
  Bb: { bass: 46, chord: [58, 62, 65], top: [62, 65, 70, 74] },
  C: { bass: 48, chord: [60, 64, 67], top: [64, 67, 72, 76] },
  Gm: { bass: 43, chord: [55, 58, 62], top: [62, 67, 70, 74] },
  A7: { bass: 45, chord: [57, 61, 64], top: [61, 64, 69, 73] },
};
const BAR = 2.4; // 4 ketukan
const PROG = [
  "F", "F", "Bb", "F", "Dm", "Bb", "C", "F", "Dm", "Bb", "F", "C", "Bb", // 0..12
  "Dm", "Gm", "A7", "Dm", "Bb", "C", "F", "A7", // 13..20
  "F", "Dm", "Bb", "C", "F", "Bb", "C", "F", // 21..28
  "Bb", "C", "F", "C", // 29..32
  "F", "Dm", "Bb", "C", // 33..36
];
const S = [];
const N = (t, inst, midi, dur = 0.45, vel = 0.4) => S.push({ t: +t.toFixed(4), inst, midi, dur: +dur.toFixed(3), vel });
PROG.forEach((name, b) => {
  const t0 = b * BAR + (b === 0 ? 0.14 : 0), c = CH[name];
  if (t0 >= 84.0) return;
  const late = b >= 31; // P7 dan P8 lebih tenang (half-time)
  if (!late) {
    N(t0, "bsn", c.bass, 1.25, 0.42);
    N(t0 + 1.2, "bsn", c.bass + 7, 1.05, 0.36);
    N(t0 + 0.9, "harp", c.chord[0], 0.5, 0.32);
    N(t0 + 1.8, "harp", c.chord[1], 0.55, 0.34);
    N(t0 + 1.2, "spic", c.chord[2], 0.3, 0.3);
    N(t0 + 0.3, "box", c.top[1], 0.55, 0.36);
    N(t0 + 1.5, "box", c.top[2], 0.7, 0.42);
    N(t0 + 2.1, "box", c.top[1], 0.45, 0.34);
  } else {
    N(t0, "bsn", c.bass, 1.9, 0.4);
    N(t0 + 0.9, "harp", c.chord[0], 0.7, 0.32);
    N(t0 + 1.8, "harp", c.chord[2], 0.7, 0.34);
    N(t0 + 0.6, "box", c.top[1], 0.7, 0.38);
    N(t0 + 1.8, "box", c.top[2], 0.8, 0.4);
  }
});
// intro lembut sebelum bar pertama
N(0.14, "box", 77, 0.5, 0.34); N(0.44, "box", 81, 0.5, 0.36); N(0.74, "box", 84, 0.6, 0.38); N(1.04, "harp", 65, 0.55, 0.34);
// akor akhir di kartu penutup
N(84.30, "box", 89, 1.4, 0.46); N(84.30, "box", 77, 1.4, 0.4); N(84.30, "harp", 65, 1.2, 0.36); N(84.30, "bsn", 41, 1.8, 0.42);
N(85.50, "box", 84, 1.0, 0.34); N(86.30, "harp", 69, 1.0, 0.3); N(87.20, "box", 77, 1.2, 0.28); N(88.00, "bsn", 41, 1.6, 0.3);
export const SCORE = S.filter((n) => !QUIET.some((q) => n.t < q.t1 - 0.001 && n.t + n.dur > q.t0 + 0.001)).sort((a, b) => a.t - b.t);

// foley: slide (sapuan wipe), stamp (cap/kartu besar), drop (kartu pop), tick (ketukan tongkat), click, letter (teks), flow, rattle
const E = [];
const ev = (t, type, p = {}) => E.push({ t: +t.toFixed(3), type, ...p });
[T.w1, T.w2, T.w3, T.w4, T.w5, T.w6, T.w7].forEach((t) => ev(t, "slide", { dur: 0.32, gain: 0.5 }));
// P1
ev(0.30, "stamp", { gain: 0.5 }); ev(0.70, "drop", { hz: 520, gain: 0.5 }); ev(1.20, "tick", { gain: 0.4 });
ev(4.70, "tick", { gain: 0.45 }); ev(4.95, "letter", { dur: 0.45, gain: 0.42 });
// P2
ev(6.20, "tick", { gain: 0.4 }); ev(9.70, "letter", { dur: 0.45, gain: 0.44 }); ev(12.55, "drop", { hz: 460, gain: 0.52 });
ev(14.70, "click", { gain: 0.5 }); ev(15.20, "letter", { dur: 0.4, gain: 0.42 }); ev(18.35, "stamp", { gain: 0.5 }); ev(18.55, "letter", { dur: 0.45, gain: 0.42 });
// P3
ev(21.85, "stamp", { gain: 0.55 }); ev(23.10, "tick", { gain: 0.45 }); ev(24.55, "drop", { hz: 420, gain: 0.5 });
ev(26.40, "letter", { dur: 0.45, gain: 0.42 }); ev(27.40, "flow", { dur: 1.8, gain: 0.5 }); ev(31.00, "slide", { dur: 0.8, gain: 0.42 });
ev(32.35, "letter", { dur: 0.5, gain: 0.44 });
// P4
ev(35.20, "stamp", { gain: 0.55 }); ev(35.45, "tick", { gain: 0.45 }); ev(38.30, "stamp", { gain: 0.7 });
ev(39.90, "drop", { hz: 500, gain: 0.48 }); ev(40.80, "drop", { hz: 540, gain: 0.48 }); ev(41.70, "drop", { hz: 580, gain: 0.48 });
ev(43.99, "letter", { dur: 0.45, gain: 0.44 }); ev(45.00, "letter", { dur: 0.45, gain: 0.44 }); ev(47.15, "letter", { dur: 0.45, gain: 0.44 });
ev(47.30, "drop", { hz: 240, gain: 0.5 }); ev(48.00, "letter", { dur: 0.45, gain: 0.44 });
ev(49.70, "drop", { hz: 480, gain: 0.42 }); ev(50.30, "drop", { hz: 500, gain: 0.42 }); ev(50.90, "drop", { hz: 520, gain: 0.42 }); ev(51.50, "drop", { hz: 540, gain: 0.42 });
// P5
ev(52.62, "stamp", { gain: 0.55 }); ev(54.32, "drop", { hz: 500, gain: 0.48 }); ev(55.15, "drop", { hz: 530, gain: 0.48 });
ev(56.00, "drop", { hz: 560, gain: 0.48 }); ev(56.85, "drop", { hz: 590, gain: 0.48 });
ev(61.20, "drop", { hz: 480, gain: 0.48 }); ev(62.60, "drop", { hz: 520, gain: 0.48 }); ev(63.60, "drop", { hz: 560, gain: 0.48 });
ev(64.40, "rattle", { dur: 0.9, gain: 0.36 });
// P6
ev(66.30, "stamp", { gain: 0.55 }); ev(67.40, "stamp", { gain: 0.7 }); ev(68.00, "letter", { dur: 0.4, gain: 0.4 });
ev(69.20, "slide", { dur: 1.3, gain: 0.45 }); ev(72.45, "drop", { hz: 540, gain: 0.5 }); ev(72.50, "tick", { gain: 0.42 }); ev(73.60, "tick", { gain: 0.42 });
// P7
ev(75.45, "stamp", { gain: 0.55 }); ev(79.12, "drop", { hz: 500, gain: 0.48 }); ev(79.30, "letter", { dur: 0.4, gain: 0.42 });
ev(80.70, "drop", { hz: 540, gain: 0.48 }); ev(80.86, "letter", { dur: 0.4, gain: 0.42 });
ev(82.00, "drop", { hz: 580, gain: 0.48 }); ev(82.15, "letter", { dur: 0.4, gain: 0.42 });
// P8
ev(84.22, "stamp", { gain: 0.5 }); ev(84.40, "tick", { gain: 0.4 }); ev(84.50, "letter", { dur: 0.45, gain: 0.42 });
ev(84.95, "letter", { dur: 0.4, gain: 0.4 });
export const EVENTS = E.sort((a, b) => a.t - b.t);

export const AMB = [{ t0: 0.0, t1: DUR, type: "room", gain: 0.45 }];
