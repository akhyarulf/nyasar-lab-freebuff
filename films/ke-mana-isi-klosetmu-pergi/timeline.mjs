// timeline.mjs — satu sumber kebenaran untuk film Blueprint "Ke Mana Isi Klosetmu Pergi?"
// Dipakai oleh Video.tsx (gambar + subtitle), scripts/cek-timeline.mjs (cuecheck + readcheck),
// scripts/ekspor-timeline.mjs (events.json + cues.srt), dan scripts/campur.py (skor + foley + mix).
//
// Koordinat: lembar 1200 x 2600 (satuan lembar). Layar 1080 x 1920 = kamera (x, y, z).
// Semua waktu dalam detik. Tempo 96 BPM: ketukan 0,625 dtk, bar 4 ketukan = 2,5 dtk.

export const DUR = 45.0;
export const FPS = 30;
export const BPM = 96;
export const BEAT = 60 / BPM; // 0.625
export const BAR = BEAT * 4; // 2.5
export const SW = 1200;
export const SH = 2600;
export const b = (n) => +(n * BEAT).toFixed(4);
export const e8 = (n) => +(n * BEAT * 0.5).toFixed(4);

// ---------------------------------------------------------------- kamera
// Segmen {t0, t1, from, to}; batas antar segmen = cut (kamera lompat).
export const CAM = [
  {t0: 0.0, t1: 5.9, from: {x: 590, y: 400, z: 1.0}, to: {x: 582, y: 515, z: 1.08}},
  {t0: 5.9, t1: 9.5, from: {x: 582, y: 515, z: 1.08}, to: {x: 630, y: 1010, z: 1.58}},
  {t0: 9.5, t1: 11.25, from: {x: 630, y: 1010, z: 1.58}, to: {x: 630, y: 1012, z: 1.64}},
  {t0: 11.25, t1: 16.3, from: {x: 610, y: 1150, z: 1.8}, to: {x: 610, y: 1146, z: 1.82}},
  {t0: 16.3, t1: 20.0, from: {x: 610, y: 1146, z: 1.82}, to: {x: 610, y: 1130, z: 1.78}},
  {t0: 20.0, t1: 23.3, from: {x: 690, y: 1010, z: 1.42}, to: {x: 790, y: 1050, z: 1.5}},
  {t0: 23.3, t1: 24.4, from: {x: 790, y: 1050, z: 1.5}, to: {x: 600, y: 935, z: 1.04}},
  {t0: 24.4, t1: 27.5, from: {x: 600, y: 935, z: 1.04}, to: {x: 596, y: 944, z: 1.05}},
  {t0: 27.5, t1: 31.25, from: {x: 598, y: 850, z: 0.97}, to: {x: 602, y: 872, z: 1.03}},
  {t0: 31.25, t1: 35.0, from: {x: 490, y: 770, z: 1.2}, to: {x: 486, y: 778, z: 1.23}},
  {t0: 35.0, t1: 36.6, from: {x: 728, y: 1040, z: 1.9}, to: {x: 728, y: 1040, z: 1.92}},
  {t0: 36.6, t1: 38.75, from: {x: 728, y: 1040, z: 1.92}, to: {x: 800, y: 1175, z: 1.5}},
  {t0: 38.75, t1: 41.5, from: {x: 230, y: 1380, z: 2.0}, to: {x: 230, y: 1376, z: 2.03}},
  {t0: 41.5, t1: 42.6, from: {x: 230, y: 1376, z: 2.03}, to: {x: 600, y: 1300, z: 0.72}},
  {t0: 42.6, t1: 45.0, from: {x: 600, y: 1300, z: 0.72}, to: {x: 600, y: 1300, z: 0.725}},
];
const easeIO = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const lerp = (a, c, e) => a + (c - a) * e;
export function camAt(t) {
  let s = CAM[CAM.length - 1];
  for (const c of CAM) if (t >= c.t0 && t < c.t1) { s = c; break; }
  const u = Math.min(1, Math.max(0, (t - s.t0) / Math.max(1e-6, s.t1 - s.t0)));
  const e = easeIO(u);
  let bx = 0, by = 0;
  if (t >= 42.5 && t < 43.2) {
    const dt = t - 42.5;
    by = 16 * Math.exp(-dt * 16) * Math.sin(dt * 70);
    bx = 4 * Math.exp(-dt * 16) * Math.sin(dt * 55 + 0.6);
  }
  return {
    x: lerp(s.from.x, s.to.x, e),
    y: lerp(s.from.y, s.to.y, e),
    z: Math.exp(lerp(Math.log(s.from.z), Math.log(s.to.z), e)),
    bx,
    by,
  };
}

// ---------------------------------------------------------------- subtitle (catatan gambar)
// [n, t0, t1, speech0, speech1, posisi, teks]
const CUE_RAW = [
  [1, 0.05, 3.45, 0.0, 2.82, "top", "Kamu pernah mikirin ke mana perginya isi klosetmu?"],
  [2, 3.45, 9.52, 3.32, 9.04, "bottom", "Nih, di bawah rumahmu ada satu kotak beton yang kerja tiap hari tanpa kamu sadari."],
  [3, 9.52, 11.32, 9.56, 10.64, "top", "Tangki septik."],
  [4, 11.32, 16.42, 11.0, 15.9, "top", "Di dalamnya, kotoran mengendap di dasar dan diurai bakteri tanpa oksigen."],
  [5, 16.42, 18.32, 16.36, 18.02, "top", "Yang naik ke atas jadi kerak."],
  [6, 18.32, 20.14, 18.4, 19.8, "top", "Yang di tengah tetap cair."],
  [7, 20.14, 23.46, 20.18, 23.3, "top", "Cairan itu lalu merembes keluar lewat bidang resapan."],
  [8, 23.72, 25.52, 23.78, 25.16, "bottom", "Tapi ada syaratnya."],
  [9, 25.52, 27.62, 25.16, 27.06, "top", "Tangkinya harus kedap."],
  [10, 27.62, 31.14, 27.44, 30.76, "top", "Dan resapannya minimal sepuluh meter dari sumur airmu."],
  [11, 31.14, 34.92, 31.08, 34.66, "top", "Tiap dua sampai lima tahun, lumpurnya juga wajib disedot."],
  [12, 34.92, 42.0, 34.96, 41.74, "top", "Kalau tidak, tangki penuh, benda padat ikut keluar, dan air sumurmu bisa kemasukan bakteri dari tinja."],
];

export function wrap(text, n) {
  const out = [];
  let line = "";
  for (const w of text.split(/\s+/)) {
    if (!line.length) line = w;
    else if ((line + " " + w).length <= n) line += " " + w;
    else { out.push(line); line = w; }
  }
  if (line) out.push(line);
  return out;
}

const SUB_FONT = 32;
const SUB_LH = 44;
const SUB_X = 48;
const SUB_W = 984;
const SUB_PAD = 40;
const SUB_TEXT_X = 144; // setelah sel NOTE / n
const SUB_TEXT_W = SUB_X + SUB_W - SUB_TEXT_X - 26;
const SUB_CHARS = 47;

export const CUES = CUE_RAW.map(([n, t0, t1, s0, s1, pos, text]) => {
  const lines = wrap(text, SUB_CHARS);
  const h = lines.length * SUB_LH + SUB_PAD;
  const y = pos === "top" ? 60 : 1920 - 64 - h;
  return {
    n, t0, t1, s0, s1, pos, text, lines,
    box: {x: SUB_X, y, w: SUB_W, h},
    textBox: {x: SUB_TEXT_X, y: y + SUB_PAD / 2, w: SUB_TEXT_W, h: lines.length * SUB_LH},
  };
});
export const plateRect = (cue) => ({
  x0: cue.box.x, y0: cue.box.y, x1: cue.box.x + cue.box.w, y1: cue.box.y + cue.box.h,
});

// ---------------------------------------------------------------- teks pada lembar
// font: "hand" (Architects Daughter), "tech" (B612), "mono" (B612 Mono)
// Waktu t0 = mulai ditulis (wipe kiri->kanan, `dur`), t1 = hilang (Infinity = tetap).
export const HEAD = [
  {id: "kepala", text: "NYASAR LAB · LEMBAR GAMBAR · NL-05", x: 104, y: 100, size: 20, font: "mono", ls: 4, t0: 0.05, dur: 0.7, pass: true},
  {id: "judul1", text: "KE MANA ISI", x: 104, y: 160, size: 92, font: "hand", t0: 0.35, dur: 0.65},
  {id: "judul2", text: "KLOSETMU PERGI?", x: 104, y: 252, size: 92, font: "hand", t0: 1.0, dur: 0.75},
  {id: "subjudul", text: "POTONGAN RUMAH & TANGKI SEPTIK · SKALA 1:50", x: 110, y: 362, size: 22, font: "tech", ls: 3, t0: 1.9, dur: 0.7},
  {id: "fig1", text: "FIG. 1 — POTONGAN RUMAH, TANGKI SEPTIK & BIDANG RESAPAN", x: 110, y: 410, size: 18, font: "tech", ls: 2, t0: 7.3, dur: 0.6, pass: true},
];

// Kolom kiri (langit kosong di atas garis tanah)
export const COLS = [
  {id: "syarat", text: "SYARAT", x: 104, y: 448, size: 54, t0: 23.75, dur: 0.45},
  {id: "syarat1", text: "1 · TANGKI KEDAP", x: 104, y: 516, size: 30, t0: 25.625, dur: 0.45},
  {id: "syarat2", text: "2 · RESAPAN JAUH DARI SUMUR", x: 104, y: 556, size: 30, t0: 27.66, dur: 0.6},
  {id: "rawat1", text: "SETIAP 2–5 TAHUN", x: 104, y: 604, size: 44, t0: 31.1, dur: 0.5},
  {id: "rawat2", text: "LUMPURNYA WAJIB DISEDOT", x: 104, y: 664, size: 26, t0: 31.6, dur: 0.5},
  {id: "rawat3", text: "SUMBER: SSWM · UNICEF", x: 104, y: 700, size: 14, font: "mono", t0: 32.0, dur: 0.35, pass: true},
];

// Label yang menempel pada benda: titik jangkar -> garis pemimpin -> nama -> baris spek (opsional)
export const LABELS = [
  {
    id: "lbl-tank", text: "TANGKI SEPTIK", x: 880, y: 900, size: 27, t0: 20.06, dur: 0.45,
    anchor: [845, 908], leader: [[878, 916], [864, 918], [852, 908]],
    spec: "KOTAK BETON", specX: 880, specY: 932,
  },
  {
    id: "lbl-endapan", text: "ENDAPAN", x: 324, y: 1152, size: 27, t0: 13.125, dur: 0.4,
    anchor: [470, 1160], leader: [[416, 1164], [444, 1164], [470, 1160]],
  },
  {
    id: "lbl-cairan", text: "CAIRAN", x: 324, y: 1038, size: 27, t0: 18.45, dur: 0.4,
    anchor: [470, 1046], leader: [[412, 1050], [442, 1050], [470, 1046]],
  },
  {
    id: "lbl-kerak", text: "KERAK", x: 324, y: 924, size: 27, t0: 17.5, dur: 0.4,
    anchor: [470, 932], leader: [[398, 936], [442, 936], [470, 932]],
  },
  {
    id: "lbl-bakteri", text: "BAKTERI ANAEROB", x: 600, y: 1262, size: 27, t0: 14.375, dur: 0.5,
    anchor: [690, 1170], leader: [[700, 1262], [700, 1170]],
    spec: "TANPA OKSIGEN", specX: 600, specY: 1300,
  },
  {
    id: "lbl-resapan", text: "BIDANG RESAPAN", x: 862, y: 1392, size: 28, t0: 22.5, dur: 0.45,
    anchor: [960, 1310], leader: [[874, 1392], [874, 1370], [960, 1316]],
    spec: "KERIKIL + PIPA BERLUBANG", specX: 862, specY: 1428,
  },
  {
    id: "lbl-kedap", text: "KEDAP", x: 760, y: 770, size: 28, t0: 25.625, dur: 0.4,
    anchor: [842, 904], leader: [[834, 784], [844, 820], [842, 904]],
    spec: "TANPA REMBESAN", specX: 760, specY: 800,
  },
  {
    id: "lbl-sumur", text: "SUMUR AIR BERSIH", x: 148, y: 1580, size: 30, t0: 25.4, dur: 0.5,
    anchor: [215, 1560], leader: [[160, 1580], [160, 1568], [215, 1560]],
  },
  {
    id: "lbl-tercemar", text: "AIR SUMUR TERCEMAR", x: 148, y: 1626, size: 28, t0: 40.0, dur: 0.5,
    anchor: [215, 1470], leader: [[160, 1626], [160, 1600], [180, 1520], [215, 1470]],
    spec: "BAKTERI DARI TINJA", specX: 148, specY: 1660,
  },
];

// Anotasi dimensi (anotasi hidup)
export const DIM = {
  id: "dim-10m", text: "MIN. 10,00 M", x: 470, y: 800, size: 30, t0: 27.5, dur: 0.55,
  lineY: 842, x0: 300, x1: 880, extTop: 768,
  source: "SNI 2398:2017 · TABEL 1", sx: 470, sy: 858, ss: 14, st0: 29.375,
};

// Cap karet merah: satu-satunya warna non-biru, dipakai sekali
export const STAMP = {id: "cap", text: "WAJIB DISEDOT", cx: 852, cy: 2476, size: 38, rot: -6.5, t0: 42.5};

// Blok judul (kanan bawah)
export const TB = {
  x0: 700, y0: 2300, x1: 1136, y1: 2540,
  rows: [
    {id: "tb-judul", label: "JUDUL", text: "KE MANA ISI KLOSETMU PERGI?", x: 712, y: 2340, size: 27, pass: true},
    {id: "tb-no", label: "NO. GAMBAR", text: "NL-05", x: 712, y: 2404, size: 18, pass: true},
    {id: "tb-skala", label: "SKALA", text: "1:50", x: 846, y: 2404, size: 18, pass: true},
    {id: "tb-lembar", label: "LEMBAR", text: "1 / 1", x: 962, y: 2404, size: 18, pass: true},
    {id: "tb-status", label: "STATUS", text: "", x: 712, y: 2456, size: 14, pass: true},
    {id: "tb-digambar", label: "DIGAMBAR", text: "NYASAR LAB · 2026", x: 712, y: 2520, size: 15, pass: true},
  ],
};

export const PARTS = {
  title: "DAFTAR BAGIAN",
  x: 734, y: 1704,
  rows: [
    ["A", "TANGKI SEPTIK"],
    ["B", "PIPA MASUK"],
    ["C", "PIPA KELUAR"],
    ["D", "BIDANG RESAPAN"],
    ["E", "SUMUR AIR BERSIH"],
  ],
};

// ---------------------------------------------------------------- daftar teks untuk readcheck
const fontW = (s, size, font, ls = 0) => {
  const c = font === "mono" ? 0.62 : font === "hand" ? 0.56 : 0.58;
  return s.length * (c * size + ls);
};

export const TEXTS = [];
const addText = (id, text, x, y, size, font, ls, t0, t1, pass = false) => {
  const w = fontW(text, size, font, ls);
  TEXTS.push({id, text, t0, t1, pass, box: {x0: x - 4, y0: y - 4, x1: x + w + 8, y1: y + size * 1.2 + 4}});
};
for (const h of HEAD) addText(h.id, h.text, h.x, h.y, h.size, h.font, h.ls || 0, h.t0 + h.dur, Infinity, !!h.pass);
for (const c of COLS) addText(c.id, c.text, c.x, c.y, c.size, c.font || "hand", 0, c.t0 + c.dur, Infinity, !!c.pass);
for (const l of LABELS) {
  addText(l.id, l.text, l.x, l.y, l.size, "hand", 0, l.t0 + l.dur, Infinity);
  if (l.spec) addText(l.id + "-spek", l.spec, l.specX, l.specY, 15, "mono", 0, l.t0 + l.dur + 0.25, Infinity, true);
}
addText("dim-10m", DIM.text, DIM.x - fontW(DIM.text, DIM.size, "mono") / 2, DIM.y, DIM.size, "mono", 0, DIM.t0 + DIM.dur, Infinity);
addText("dim-sumber", DIM.source, DIM.sx - fontW(DIM.source, DIM.ss, "mono") / 2, DIM.sy, DIM.ss, "mono", 0, DIM.st0 + 0.3, Infinity);
addText("cap", STAMP.text, STAMP.cx - fontW(STAMP.text, STAMP.size, "tech", 1) / 2, STAMP.cy - STAMP.size * 0.6, STAMP.size, "tech", 1, STAMP.t0, Infinity);
for (const r of TB.rows) if (r.text) addText(r.id, r.text, r.x, r.y, r.size, "hand", 0, 0.2, Infinity, true);
addText("tb-stamp-label", "STATUS / WAJIB DISEDOT", 712, 2456, 14, "mono", 0, 0.2, Infinity, true);
// Catatan umum = seluruh subtitle ditulis ke lembar (ringkasan untuk lembar akhir, tidak dibaca penuh saat film)
export const NOTES = CUES.map((c) => ({n: c.n, text: c.text, t0: c.t0, dur: Math.min(1.6, 0.35 + c.text.length * 0.012)}));
// perkiraan baris catatan (dipakai gambar + hanya penanda pass di readcheck)
export const NOTE_LINES = [];
{
  let y = 1752;
  for (const nt of NOTES) {
    const lines = wrap(nt.text, 46);
    NOTE_LINES.push({...nt, lines, y});
    y += lines.length * 31 + 8;
  }
  NOTE_LINES.END = y;
}
TEXTS.push({id: "catatan-umum", text: NOTES.map((n) => n.text).join(" "), t0: 0.1, t1: 45, pass: true, box: {x0: 72, y0: 1700, x1: 700, y1: NOTE_LINES.END}});

// ---------------------------------------------------------------- waktu & momen (dipakai gambar dan bunyi)
export const T = {
  // judul & rumah
  kepala: 0.05, judul1: 0.35, judul2: 1.0, toilet: 1.875, tanah: 2.5, subjudul: 1.9,
  // S2 turun ke tangki
  pipa: 3.75, arsirTanah: 5.0, tengahTangki: 7.0, kotakTangki: 7.5, dindingBeton: 8.9, lblTangki: 9.56,
  // S4 potongan
  sapuPotong: 11.25, potongSelesai: 12.5, lblEndapan: 13.125, bakteri: 14.375, lblBakteri: 14.375,
  // S5
  lblKerak: 17.5, lblCairan: 18.45,
  // S6
  pipaKeluar: 20.0, aliran: 20.625, resapan: 21.25, pipaBerlubang: 22.2, lblResapan: 22.5,
  // S7-S9
  syarat: 23.75, sumur: 25.4, kedap: 25.625, lblSumur: 25.4, dimMulai: 27.5, dimTeks: 28.125, dimSumber: 29.375,
  // S10
  sedot: 31.25, lblRawat1: 31.1, lblRawat2: 31.6, turunLumpur: 32.94, turunSelesai: 34.3,
  // S11-S12
  gagal: 35.0, lumpurNaik: 35.0, lumpurPenuh: 36.25, lolos: 36.4, rambat: 37.5, masukSumur: 38.75, lblTercemar: 40.0,
  tarikAkhir: 41.5, cap: 42.5,
};

export const SECTIONS = [
  {id: "A", t0: 0.0, t1: 7.5, label: "Pertanyaan"},
  {id: "B", t0: 7.5, t1: 15.0, label: "Temuan"},
  {id: "C", t0: 15.0, t1: 22.5, label: "Tiga lapis"},
  {id: "D", t0: 22.5, t1: 30.0, label: "Syarat"},
  {id: "E", t0: 30.0, t1: 35.0, label: "Rawat"},
  {id: "F", t0: 35.0, t1: 40.0, label: "Akibat"},
  {id: "G", t0: 40.0, t1: 45.0, label: "Putusan"},
];

// Keheningan musik (hanya kertas / suara ruang / sisa tetesan yang dibawa L-cut)
export const QUIET = [
  {t0: 22.5, t1: 23.75, why: "sebelum belokan (syarat)"},
  {t0: 36.9, t1: 38.75, why: "sebelum akibat masuk ke sumur"},
  {t0: 41.875, t1: 42.5, why: "sebelum cap"},
];

// ---------------------------------------------------------------- skor (sintesis di scripts/campur.py)
// inst: harp (harpsichord), bsn (bassoon), spic (string spiccato), box (celesta / music box)
const S = [];
const N = (t, inst, midi, dur = 0.25, vel = 0.6) => S.push({t: +t.toFixed(4), inst, midi, dur: +dur.toFixed(3), vel});
// A (bar 0-2): harpsichord sendiri, motif tanya naik; bassoon masuk bar 2
N(0.625, "harp", 69, 0.5, 0.55); N(1.25, "harp", 74, 0.5, 0.6); N(1.875, "harp", 77, 0.9, 0.65);
N(2.5, "harp", 77, 0.5, 0.5); N(3.125, "harp", 74, 0.5, 0.5); N(3.75, "harp", 69, 0.95, 0.5);
N(1.25, "box", 86, 0.5, 0.3); N(4.375, "box", 81, 0.5, 0.3);
N(5.0, "bsn", 38, 1.2, 0.55); N(5.625, "harp", 64, 0.4, 0.5); N(6.25, "harp", 67, 0.4, 0.5); N(6.875, "harp", 70, 0.55, 0.55);
N(6.25, "box", 82, 0.4, 0.28);
// B (bar 3-5): spiccato mulai, celesta 9.375, aksen bar 5
for (let i = 0; i < 8; i++) N(7.5 + i * BEAT, "spic", i % 2 ? 57 : 50, 0.22, i % 2 ? 0.32 : 0.5);
N(9.56, "box", 81, 0.5, 0.32);
N(7.5, "harp", 69, 0.4, 0.5); N(8.125, "harp", 74, 0.4, 0.5); N(8.75, "harp", 77, 0.8, 0.6);
N(10.0, "harp", 77, 0.4, 0.5); N(10.625, "harp", 76, 0.4, 0.45); N(11.25, "harp", 74, 0.4, 0.5); N(11.875, "harp", 72, 0.5, 0.5);
N(7.5, "bsn", 38, 1.9, 0.55); N(10.0, "bsn", 46, 1.2, 0.5); N(11.25, "bsn", 43, 1.2, 0.5); N(12.5, "bsn", 38, 2.3, 0.6);
[86, 81, 77, 74].forEach((m, i) => N(12.5 + i * 0.15625, "box", m, 0.6, 0.42));
N(12.5, "harp", 74, 1.2, 0.6); N(12.5, "harp", 77, 1.2, 0.5); N(12.5, "harp", 81, 1.2, 0.45);
for (let i = 0; i < 8; i++) N(12.5 + i * BEAT / 2, "spic", i % 2 ? 50 : 57, 0.2, i % 4 === 0 ? 0.5 : 0.3);
// C (bar 6-8): invensi penuh; berhenti tepat 22.5
const runC = [69, 74, 77, 81, 79, 77, 76, 74, 74, 77, 81, 77, 74, 76, 77, 79, 81, 77, 74, 77, 81, 79, 77, 76];
runC.forEach((m, i) => N(15.0 + i * BEAT / 2, "harp", m, 0.26, i % 4 === 0 ? 0.55 : 0.42));
N(15.0, "bsn", 38, 1.9, 0.55); N(17.5, "bsn", 48, 1.2, 0.5); N(18.45, "bsn", 43, 1.2, 0.5); N(20.0, "bsn", 46, 1.2, 0.5); N(21.25, "bsn", 45, 1.2, 0.5);
for (let i = 0; i < 24; i++) N(15.0 + i * BEAT / 2, "spic", i % 2 ? 45 : 50, 0.2, 0.3);
N(17.5, "box", 81, 0.5, 0.34); N(18.45, "box", 86, 0.5, 0.34);
// D (bar 9-11): hening 22.5-23.75, lalu tanya-jawab tipis; menanjak ke bar 12
N(23.75, "harp", 69, 0.5, 0.5); N(24.375, "harp", 74, 0.5, 0.55); N(25.0, "harp", 77, 0.6, 0.6);
N(23.75, "bsn", 38, 1.4, 0.45);
N(25.625, "harp", 74, 0.4, 0.5); N(26.25, "harp", 69, 0.8, 0.5); N(25.625, "bsn", 45, 1.2, 0.48); N(25.625, "box", 81, 0.5, 0.3);
const runD = [69, 72, 74, 77, 79, 81, 82, 81];
runD.forEach((m, i) => N(27.5 + i * BEAT / 2, "harp", m, 0.28, i % 4 === 0 ? 0.55 : 0.45));
N(27.5, "bsn", 38, 1.2, 0.5); N(28.75, "bsn", 43, 1.2, 0.5);
for (let i = 0; i < 8; i++) N(28.125 + i * BEAT / 2, "spic", i % 2 ? 45 : 50, 0.2, 0.3 + 0.02 * i);
N(29.375, "box", 86, 0.5, 0.32);
// E (bar 12-13): ostinato roda gigi, melambat mulai 34.375
const runE = [74, 69, 77, 69, 74, 69, 77, 69, 74, 69, 77, 69, 76, 69, 77, 69];
runE.forEach((m, i) => N(30.0 + i * BEAT / 2, "harp", m, 0.26, i % 4 === 0 ? 0.6 : 0.45));
for (let i = 0; i < 16; i++) N(30.0 + i * BEAT / 2, "spic", i % 2 ? 45 : 50, 0.2, 0.38);
[30.0, 31.25, 32.5, 33.75].forEach((t, i) => N(t, "bsn", i === 3 ? 45 : 38, i === 3 ? 0.8 : 1.2, 0.58));
[30.0, 31.25, 32.5, 33.75, 34.375].forEach((t) => N(t, "box", 86, 0.4, 0.3));
N(34.375, "harp", 77, 0.6, 0.5); N(34.6875, "harp", 69, 0.6, 0.42); N(34.9, "harp", 74, 0.5, 0.34);
// F (bar 14-15): melambat, hening 36.9-38.75, cluster menggantung 38.75
N(35.0, "bsn", 38, 1.1, 0.45); N(35.0, "spic", 50, 0.5, 0.3);
N(35.7, "bsn", 36, 1.1, 0.38); N(35.7, "spic", 45, 0.6, 0.24);
N(36.4, "bsn", 38, 0.8, 0.3);
N(38.75, "bsn", 38, 3.0, 0.6); N(38.75, "bsn", 51, 2.8, 0.34); N(38.75, "bsn", 50, 2.6, 0.3);
N(40.0, "box", 81, 0.7, 0.3);
[40.0, 40.3125, 40.625, 40.9375, 41.25, 41.5625].forEach((t, i) => N(t, "spic", i % 2 ? 50 : 45, 0.2, 0.26 - 0.02 * i));
N(40.0, "bsn", 41, 1.8, 0.36);
// G (bar 17): cap 42.5 + kadensa penuh
N(42.5, "bsn", 38, 2.0, 0.7); N(42.5, "bsn", 50, 2.0, 0.4);
N(42.5, "harp", 62, 1.8, 0.65); N(42.5, "harp", 65, 1.8, 0.6); N(42.5, "harp", 69, 1.8, 0.6); N(42.5, "harp", 74, 1.8, 0.58); N(42.5, "harp", 77, 1.8, 0.5);
N(42.5, "box", 86, 1.0, 0.4);
N(43.75, "harp", 69, 1.0, 0.35); N(43.75, "harp", 74, 1.0, 0.35);
export const SCORE = S.sort((a, c) => a.t - c.t);

// ---------------------------------------------------------------- efek suara (foley) — disintesis di scripts/campur.py
const EV = [];
const ev = (t, type, p = {}) => EV.push({t: +t.toFixed(3), type, ...p});
// A
ev(0.05, "rattle", {dur: 0.5, gain: 0.35});
ev(0.05, "letter", {dur: 0.7, gain: 0.28});
ev(0.35, "pen", {dur: 0.65, gain: 0.5});
ev(1.0, "pen", {dur: 0.75, gain: 0.5});
ev(1.875, "pen", {dur: 0.8, gain: 0.45});
ev(1.9, "letter", {dur: 0.7, gain: 0.32});
ev(2.5, "pen", {dur: 1.1, gain: 0.42});
// B
ev(3.75, "pen", {dur: 1.25, gain: 0.46});
ev(5.0, "slide", {dur: 0.5, gain: 0.34});
ev(5.0, "hatch", {dur: 1.9, gain: 0.3, rate: 10});
ev(7.0, "pen", {dur: 0.5, gain: 0.42});
ev(7.5, "pen", {dur: 1.4, gain: 0.5});
ev(8.9, "hatch", {dur: 0.8, gain: 0.26, rate: 11});
ev(9.56, "tick", {gain: 0.55});
ev(9.7, "letter", {dur: 0.55, gain: 0.36});
// C
ev(11.25, "pen", {dur: 1.25, gain: 0.55});
ev(11.9, "hatch", {dur: 0.6, gain: 0.32, rate: 13});
ev(12.5, "click", {gain: 0.4});
ev(12.6, "drop", {gain: 0.42, hz: 520});
ev(13.0, "drop", {gain: 0.34, hz: 600});
ev(13.3, "drop", {gain: 0.3, hz: 480});
ev(13.125, "tick", {gain: 0.5});
ev(13.25, "letter", {dur: 0.45, gain: 0.34});
ev(14.375, "click", {gain: 0.42});
ev(14.5, "letter", {dur: 0.55, gain: 0.34});
ev(15.0, "bubbles", {dur: 1.0, gain: 0.2});
ev(17.5, "tick", {gain: 0.5});
ev(17.6, "letter", {dur: 0.4, gain: 0.34});
ev(17.6, "drop", {gain: 0.3, hz: 700});
ev(18.45, "tick", {gain: 0.48});
ev(18.55, "letter", {dur: 0.4, gain: 0.32});
ev(18.7, "trickle", {dur: 1.2, gain: 0.16});
ev(20.0, "slide", {dur: 0.35, gain: 0.3});
ev(20.0, "pen", {dur: 0.9, gain: 0.45});
ev(20.625, "trickle", {dur: 2.9, gain: 0.34});
ev(20.625, "bubbles", {dur: 1.0, gain: 0.22});
ev(21.25, "hatch", {dur: 0.8, gain: 0.3, rate: 12});
ev(22.2, "pen", {dur: 0.5, gain: 0.42});
ev(22.5, "tick", {gain: 0.5});
ev(22.6, "letter", {dur: 0.55, gain: 0.34});
ev(22.5, "trickle", {dur: 1.5, gain: 0.22}); // L-cut: air resapan terbawa ke hening
// D
ev(23.3, "slide", {dur: 0.9, gain: 0.3});
ev(23.75, "pen", {dur: 0.5, gain: 0.5});
ev(23.9, "letter", {dur: 0.45, gain: 0.38});
ev(25.4, "pen", {dur: 1.0, gain: 0.42});
ev(25.7, "hatch", {dur: 0.8, gain: 0.26, rate: 9});
ev(25.625, "click", {gain: 0.5});
ev(25.7, "letter", {dur: 0.55, gain: 0.36});
ev(25.7, "tick", {gain: 0.42});
ev(27.15, "slide", {dur: 0.4, gain: 0.3});
ev(27.15, "squeak", {dur: 0.5, gain: 0.3}); // J-cut: T-square & jangka masuk sebelum cut dimensi
ev(27.5, "pen", {dur: 0.7, gain: 0.46});
ev(27.66, "letter", {dur: 0.6, gain: 0.38});
ev(28.125, "letter", {dur: 0.9, gain: 0.42});
ev(28.125, "tick", {gain: 0.4});
ev(29.375, "tick", {gain: 0.3});
ev(29.4, "letter", {dur: 0.3, gain: 0.26});
// E
ev(30.6, "slide", {dur: 0.35, gain: 0.3});
ev(31.1, "pen", {dur: 0.5, gain: 0.46});
ev(31.25, "click", {gain: 0.45});
ev(31.3, "suck", {dur: 1.2, gain: 0.36});
ev(31.6, "letter", {dur: 0.5, gain: 0.36});
ev(32.0, "letter", {dur: 0.35, gain: 0.28});
ev(32.94, "suck", {dur: 1.5, gain: 0.5});
ev(33.1, "bubbles", {dur: 1.0, gain: 0.26});
// F
ev(35.0, "wet", {dur: 1.2, gain: 0.34});
[35.0, 35.45, 36.0, 36.7].forEach((t, i) => ev(t, "tick", {gain: 0.42 - i * 0.07}));
ev(36.25, "click", {gain: 0.4});
ev(36.5, "flow", {dur: 1.0, gain: 0.4});
ev(37.5, "seep", {dur: 1.25, gain: 0.3});
ev(37.9, "drop", {gain: 0.3, hz: 520});
ev(38.75, "splash", {gain: 0.45});
ev(38.9, "bubbles", {dur: 2.0, gain: 0.24});
ev(40.0, "tick", {gain: 0.45});
ev(40.1, "letter", {dur: 0.6, gain: 0.34});
// G
ev(41.5, "slide", {dur: 1.0, gain: 0.32});
ev(42.45, "rattle", {dur: 0.3, gain: 0.3});
ev(42.5, "stamp", {gain: 0.95});
ev(43.75, "pen", {dur: 0.4, gain: 0.28});
ev(44.5, "slide", {dur: 0.4, gain: 0.2});
export const EVENTS = EV.sort((a, c) => a.t - c.t);

// ---------------------------------------------------------------- ambience
export const AMB = [
  {t0: 0.0, t1: 45.0, type: "room", gain: 0.5},
  {t0: 7.5, t1: 35.0, type: "underground", gain: 0.55},
  {t0: 20.6, t1: 24.0, type: "water", gain: 0.4},
];
