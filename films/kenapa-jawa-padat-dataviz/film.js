// Kenapa Jawa Padat? — versi Data Storytelling (Dataviz). Satu lembar kertas, kamera turun dari slab ke slab.
import * as E from './engine.js';
import { P, W, H } from './engine.js';
import { T, CUES, DUR } from './timeline.mjs';
import { clamp, lerp, seg, ss, eio, eo, hash, vnoise } from '/core/lib.js';
export { DUR };

const YC = [0, 1920, 3840, 5760, 7680, 9600];      // pusat tiap slab (y dunia)
const RED = '#B2182B', BLUE = '#2F5D8A', CORAL = '#D6604D', PALE = '#C9D6E2', DOTS = '#8FA3B8';
const A = (t) => clamp(t);
const wedge = (t, t0, d = 0.35) => clamp((t - t0) / d);

// ---------- peta Jawa (siluet kasar, barat ke timur) ----------
const COAST = [[-420, -8], [-392, -24], [-352, -28], [-312, -22], [-272, -30], [-232, -34], [-192, -28], [-152, -34], [-112, -26], [-72, -32], [-32, -26], [8, -22], [48, -28], [88, -24], [128, -18], [168, -22], [208, -16], [248, -14], [288, -18], [328, -10], [368, -6], [400, 4], [420, 12],
  [400, 26], [370, 32], [330, 30], [290, 38], [250, 42], [210, 48], [170, 44], [130, 50], [90, 46], [50, 52], [10, 46], [-30, 50], [-70, 44], [-110, 50], [-150, 44], [-190, 40], [-230, 36], [-270, 30], [-310, 26], [-350, 22], [-390, 12], [-420, 8]];
const javaPath = (cy, s = 1) => COAST.map(([x, y]) => [x * s, cy + y * s]);

// ---------- kamera (keyframe: t, y, zoom) ----------
const CAMK = [
  [0.0, 0, 1.0], [5.2, 0, 1.0],
  [9.4, -215, 1.24], [12.0, -215, 1.24],
  [12.9, 185, 1.24], [21.0, 185, 1.24],
  [22.1, 1820, 1.22], [35.0, 1820, 1.22],
  [36.0, 3740, 1.22], [52.3, 3740, 1.22],
  [53.2, 5660, 1.22], [66.0, 5660, 1.22],
  [67.0, 7580, 1.22], [75.2, 7580, 1.22],
  [76.0, 9500, 1.22], [84.2, 9500, 1.22],
  [85.6, 9500, 1.16], [90.0, 9500, 1.16],
];
function camAt(t) {
  let i = 0; while (i < CAMK.length - 2 && t > CAMK[i + 1][0]) i++;
  const a = CAMK[i], b = CAMK[i + 1], u = eio(seg(t, a[0], b[0]));
  return { x: 0, y: lerp(a[1], b[1], u), zoom: Math.exp(lerp(Math.log(a[2]), Math.log(b[2]), u)), roll: 0, sx: 0, sy: 0 };
}

// ---------- teks untuk readcheck ----------
let TX = [], TXN = new Map();
function tx(id, text, x, y, w, h, tIn, pass = false) { TXN.set(id, { id, text, x, y, w, h, tIn, pass }); }
export function texts() { return TX; }

// ---------- tulisan tangan dengan ujung pensil ----------
const _mw = new Map();
let _g = null;
function hw(text, size) { const k = text + '|' + size; if (!_mw.has(k)) _mw.set(k, E.measureHand(_g, text, size)); return _mw.get(k); }
function hand(g, text, x, y, t, t0, d, o = {}) {
  const u = clamp((t - t0) / d); if (u <= 0) return null;
  const r = E.handText(g, text, x, y, { size: 34, color: BLUE, zoom: o.zoom || 1, progress: u, align: o.align || 'left', alpha: o.alpha ?? 1 });
  return r.tip;
}
function noteTip(text, x, y, size, t, t0, d, align = 'left') {
  const w = hw(text, size), u = clamp((t - t0) / d), left = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
  const f = u * w, wig = Math.sin(f * .55) * .5 + Math.sin(f * 1.31 + 1) * .3;
  return [left + f, y - size * (.28 + .22 * wig)];
}

// ---------- kegiatan pensil ----------
// [t0, t1, tip(t) -> [x,y] dunia, lift(t)]
let ACTS = null;
const dotSeq = (x0, y0, pts, t0, dt) => t => { const i = Math.floor((t - t0) / dt); if (i < 0) return pts[0]; return pts[Math.min(pts.length - 1, i)]; };
function buildActs() {
  const a = [];
  const P1 = javaPath(-530), R1 = E.resample([...P1, P1[0]], 4);
  a.push([T.mapA, T.mapAend, t => { const u = seg(t, T.mapA, T.mapAend), L = R1.total * u; let j = 0; while (j < R1.len.length - 1 && R1.len[j] < L) j++; return R1.pts[j]; }, () => .05]);
  a.push([T.ruler, T.rulerEnd, t => [lerp(-420, 420, seg(t, T.ruler, T.rulerEnd)), -645 + Math.sin(t * 40) * 1.2], () => .04]);
  a.push([T.km, T.km + 0.6, t => noteTip('±1.000 km', -70, -662, 36, t, T.km, 0.6).map((v, i) => i ? v : v), () => .04]);
  const cells = Array.from({ length: 7 }, (_, i) => [-380 + i * 36 + 18, -338]);
  a.push([T.land0, T.land0 + 7 * 0.09 + 0.1, dotSeq(0, 0, cells, T.land0, 0.09), t => .03 + .25 * Math.abs(Math.sin(seg(t, T.land0, T.land0 + 7 * 0.09) * Math.PI * 7))]);
  a.push([T.landTag, T.landTag + 0.5, t => noteTip('7%', 24, -228, 92, t, T.landTag, 0.5), () => .04]);
  a.push([T.landNote, T.landNote + 0.6, t => noteTip('7 dari 100 kotak', 24, -160, 32, t, T.landNote, 0.6), () => .04]);
  const ppl = []; for (let k = 0; k < 56; k++) { const c = k % 10, r = Math.floor(k / 10); ppl.push([-362 + c * 36, 108 + r * 36]); }
  a.push([T.ppl0, T.ppl0 + 56 * 0.05 + 0.1, t => { const i = Math.floor((t - T.ppl0) / 0.05); return ppl[Math.max(0, Math.min(55, i))]; }, t => .03 + .18 * Math.abs(Math.sin(seg(t, T.ppl0, T.ppl0 + 2.8) * Math.PI * 14))]);
  a.push([T.ppl56, T.ppl56 + 0.5, t => noteTip('56%', 24, 236, 92, t, T.ppl56, 0.5), () => .04]);
  a.push([T.pplJuta, T.pplJuta + 0.55, t => noteTip('158 juta jiwa', 24, 316, 42, t, T.pplJuta, 0.55), () => .04]);
  a.push([T.lebih, T.lebih + 0.7, t => noteTip('lebih dari separuh', 24, 368, 34, t, T.lebih, 0.7), () => .04]);
  // slab B
  a.push([T.head1, T.head1 + 0.8, t => noteTip('1 — tanahnya', -420, -640, 54, t, T.head1, 0.8), () => .04]);
  const vdots = Array.from({ length: 100 }, (_, i) => [-410 + i * (820 / 99), -330 + Math.sin(i * .31) * 14 + Math.sin(i * .11) * 10]);
  a.push([T.volc0, T.volc0 + 100 * 0.02 + 0.1, t => vdots[Math.min(99, Math.max(0, Math.floor((t - T.volc0) / 0.02)))], t => .03 + .16 * Math.abs(Math.sin(seg(t, T.volc0, T.volc0 + 2) * Math.PI * 10))]);
  a.push([T.volcAktif, T.volcAktif + 25 * 0.06 + 0.08, t => vdots[Math.min(96, Math.max(0, Math.floor((t - T.volcAktif) / 0.06) * 4))], t => .03 + .2 * Math.abs(Math.sin(seg(t, T.volcAktif, T.volcAktif + 1.5) * Math.PI * 12))]);
  a.push([T.noteAktif, T.noteAktif + 0.7, t => noteTip('25 masih aktif', 90, -235, 36, t, T.noteAktif, 0.7), () => .04]);
  a.push([T.noteSubur, T.noteSubur + 0.9, t => noteTip('abu dan lava → tanah subur', -420, -150, 38, t, T.noteSubur, 0.9), () => .04]);
  a.push([T.barJawa, T.barJawa + 0.8, t => [lerp(-420, -420 + 760 * .42, eo(seg(t, T.barJawa, T.barJawa + 0.8))), 92], () => .05]);
  a.push([T.barLuar, T.barLuar + 0.55, t => [lerp(-420 + 760 * .42, 340, eo(seg(t, T.barLuar, T.barLuar + 0.55))), 92], () => .05]);
  a.push([T.lab42, T.lab42 + 0.5, t => noteTip('42%', 60, 20, 66, t, T.lab42, 0.5), () => .04]);
  a.push([T.noteSawah, T.noteSawah + 0.9, t => noteTip('hampir separuh sawah Indonesia ada di Jawa', -420, 196, 34, t, T.noteSawah, 0.9), () => .04]);
  // slab C
  a.push([T.head2, T.head2 + 0.8, t => noteTip('2 — sejarah', -420, -640, 54, t, T.head2, 0.8), () => .04]);
  a.push([T.axis, T.axisEnd, t => [lerp(-420, 420, eo(seg(t, T.axis, T.axisEnd))), -340], () => .04]);
  a.push([T.y1830, T.y1830 + 0.25, t => [-168, -340 - 20 * Math.sin(seg(t, T.y1830, T.y1830 + 0.25) * Math.PI)], () => .3]);
  a.push([T.note1830, T.note1830 + 0.7, t => noteTip('tanam paksa mulai', -170, -262, 34, t, T.note1830, 0.7), () => .04]);
  a.push([T.kopi, T.kopi + 0.35, t => noteTip('kopi', -100, -170, 44, t, T.kopi, 0.35), () => .04]);
  a.push([T.tebu, T.tebu + 0.35, t => noteTip('tebu', 90, -170, 44, t, T.tebu, 0.35), () => .04]);
  a.push([T.nila, T.nila + 0.35, t => noteTip('nila', 250, -170, 44, t, T.nila, 0.35), () => .04]);
  a.push([T.tanah, T.tanah + 0.65, t => noteTip('tanah diambil', -400, -36, 42, t, T.tanah, 0.65), () => .04]);
  a.push([T.tenaga, T.tenaga + 0.75, t => noteTip('tenaga kerja dikerahkan', -400, 40, 42, t, T.tenaga, 0.75), () => .04]);
  a.push([T.jalan, T.jalan + 0.55, t => noteTip('jalan dan pelabuhan', -400, 118, 42, t, T.jalan, 0.55), () => .04]);
  a.push([T.pelabuhan, T.pelabuhan + 0.5, t => noteTip('dibangun.', -400 + hw('jalan dan pelabuhan', 42) + 14, 118, 42, t, T.pelabuhan, 0.5), () => .04]);
  const stack = [0, 1, 2, 3].map(i => [235, 250 - (i + 1) * 36]);
  a.push([T.stack0, T.stack0 + 4 * T.stackStep + 0.05, dotSeq(0, 0, stack, T.stack0, T.stackStep), t => .03 + .3 * Math.abs(Math.sin(seg(t, T.stack0, T.stack0 + 4 * T.stackStep) * Math.PI * 4))]);
  a.push([T.menumpuk, T.menumpuk + 0.85, t => noteTip('pusat kegiatan menumpuk', -400, 270, 38, t, T.menumpuk, 0.85), () => .04]);
  // slab D
  a.push([T.head3, T.head3 + 0.8, t => noteTip('3 — kota', -420, -640, 54, t, T.head3, 0.8), () => .04]);
  const P4 = javaPath(-300, .95), R4 = E.resample([...P4, P4[0]], 4);
  a.push([T.petaD, T.petaD + 1.2, t => { const u = seg(t, T.petaD, T.petaD + 1.2), L = R4.total * u; let j = 0; while (j < R4.len.length - 1 && R4.len[j] < L) j++; return R4.pts[j]; }, () => .04]);
  [[T.cJkt, -260, -312], [T.cBdg, -222, -272], [T.cSby, 268, -298], [T.cYog, 30, -268]].forEach(([tt, x, y]) => a.push([tt, tt + 0.2, t => [x, y - 16 * Math.sin(seg(t, tt, tt + 0.2) * Math.PI)], () => .2]));
  [[T.cJkt, 'Jakarta', -352, -404], [T.cBdg, 'Bandung', -300, -180], [T.cSby, 'Surabaya', 190, -396], [T.cYog, 'Yogyakarta', 0, -184]].forEach(([tt, s, x, y]) => a.push([tt + 0.08, tt + 0.63, t => noteTip(s, x, y, 40, t, tt + 0.08, 0.55), () => .04]));
  [[T.pabrik, 'pabrik', -290, 20], [T.kampus, 'kampus', -50, 20], [T.kantor, 'kantor', 190, 20]].forEach(([tt, s, x, y]) => {
    a.push([tt, tt + 0.2, t => [x, y - 14 * Math.sin(seg(t, tt, tt + 0.2) * Math.PI)], () => .2]);
    a.push([tt + 0.06, tt + 0.52, t => noteTip(s, x - 40, y + 56, 42, t, tt + 0.06, 0.46), () => .04]);
  });
  a.push([T.pindah, T.pindahEnd, t => { const u = seg(t, T.pindah, T.pindahEnd), k = Math.floor(u * 12); const base = [[-260, -312], [-222, -272], [268, -298], [30, -268]][k % 4]; return [base[0] + (hash(k * 7.1) - .5) * 90, base[1] + 30 + (hash(k * 3.3) - .5) * 50]; }, t => .03 + .2 * Math.abs(Math.sin(t * 22))]);
  a.push([T.pindah + 0.2, T.pindah + 1.1, t => noteTip('makin banyak orang pindah', -400, 220, 38, t, T.pindah + 0.2, 0.9), () => .04]);
  // slab E
  a.push([T.headD, T.headD + 0.9, t => noteTip('kepadatan penduduk', -420, -640, 54, t, T.headD, 0.9), () => .04]);
  a.push([T.barJ, T.barJ + 0.9, t => [lerp(-420, 309, eo(seg(t, T.barJ, T.barJ + 0.9))), -232], () => .05]);
  a.push([T.barI, T.barI + 0.4, t => [lerp(-420, -334, eo(seg(t, T.barI, T.barI + 0.4))), -82], () => .05]);
  a.push([T.delapan, T.delapanEnd, t => { const i = Math.min(7, Math.floor(seg(t, T.delapan, T.delapanEnd) * 8)); return [-420 + (i + 1) * 760 * 1199 / 1250 / 8, -232]; }, t => .03 + .25 * Math.abs(Math.sin(seg(t, T.delapan, T.delapanEnd) * Math.PI * 8))]);
  // slab F
  a.push([T.bukan, T.bukan + 0.9, t => noteTip('bukan kebetulan.', -420, -520, 70, t, T.bukan, 0.9), () => .04]);
  a.push([T.subur, T.subur + 0.7, t => noteTip('tanahnya subur', -360, -318, 46, t, T.subur, 0.7), () => .04]);
  a.push([T.sejarah, T.sejarah + 0.7, t => noteTip('sejarahnya panjang', -360, -204, 46, t, T.sejarah, 0.7), () => .04]);
  a.push([T.kota, T.kota + 0.7, t => noteTip('kotanya terus memanggil', -360, -90, 46, t, T.kota, 0.7), () => .04]);
  a.sort((x, y) => x[0] - y[0]);
  return a;
}
function penAt(t, cam) {
  if (!ACTS) ACTS = buildActs();
  const offW = [700, cam.y + 700];                      // keluar kanan bawah layar
  const off = tt => offW;
  let cur = null, prev = null, next = null;
  for (const a of ACTS) { if (t >= a[0] && t <= a[1]) { cur = a; break; } if (a[1] < t) prev = a; if (a[0] > t) { next = a; break; } }
  let p, lift;
  if (cur) { p = cur[2](t); lift = cur[3](t); }
  else {
    const pa = prev ? prev[2](prev[1]) : off(t), na = next ? next[2](next[0]) : off(t);
    const t0 = prev ? prev[1] : 0, t1 = next ? next[0] : DUR, gap = t1 - t0;
    if (!prev || !next || gap > 2.2) {
      const mid = (t0 + t1) / 2;
      if (!prev || (next && t > mid)) { const u = eio(clamp((t - Math.max(t0, t1 - 0.9)) / Math.min(0.9, Math.max(0.2, t1 - t0)))); const o = off(t); p = [lerp(o[0], na[0], u), lerp(o[1], na[1], u)]; lift = lerp(.9, next ? next[3](next[0]) : .9, u); }
      else { const u = eio(clamp((t - t0) / 0.9)); const o = off(t); p = [lerp(pa[0], o[0], u), lerp(pa[1], o[1], u)]; lift = lerp(prev[3](prev[1]), .9, u); }
    } else {
      const u = eio(seg(t, t0, t1)); p = [lerp(pa[0], na[0], u), lerp(pa[1], na[1], u)];
      lift = Math.max(lerp(prev[3](prev[1]), next[3](next[0]), u), Math.sin(u * Math.PI) * Math.min(.55, gap * 1.1));
    }
  }
  return { p, lift: clamp(lift, 0, 1.2) };
}

// ---------- gambar per slab ----------
function drawA(g, t, cam) {
  const Y = 0;
  // judul
  E.setType(g, 'PULAU JAWA  ·  PENDUDUK DAN DARATAN', -420, Y - 880, { size: 21, color: RED, track: 3, progress: seg(t, T.kicker, T.kicker + 0.5) });
  if (t >= T.title) E.setType(g, 'Kenapa Jawa Padat?', -420, Y - 790, { size: 80, font: 'Newsreader', weight: 500, color: P.ink, progress: seg(t, T.title, T.title + 1.1), rise: 8 });
  tx('judul', 'Kenapa Jawa Padat?', -420, Y - 878, 900, 110, T.title);
  E.handText(g, 'seratus kotak lawan seratus titik', -420, Y - 730, { size: 34, color: BLUE, progress: seg(t, 1.5, 2.6), zoom: cam.zoom });
  // peta
  if (t >= T.mapA) {
    const pr = seg(t, T.mapA, T.mapAend);
    E.inkShape(g, javaPath(Y - 530), { fill: null, stroke: P.ink, hatch: .45, progress: eo(pr), seed: 11, width: 1.9 });
  }
  // penggaris km
  if (t >= T.ruler) {
    const u = eo(seg(t, T.ruler, T.rulerEnd));
    g.save(); g.globalAlpha = 1;
    E.inkLine(g, [[-420, Y - 645], [lerp(-420, 420, u), Y - 645]], { width: 1.6, color: P.ink });
    for (let i = 0; i <= 10; i++) { const x = -420 + i * 84; if (x > lerp(-420, 420, u)) break; E.inkLine(g, [[x, Y - 645], [x, Y - 633]], { width: 1.4, color: P.ink }); }
    g.restore();
    E.setType(g, '0', -420, Y - 616, { size: 16, color: P.inkSoft, align: 'center', progress: u });
    E.setType(g, '1.000 km', 420, Y - 616, { size: 16, color: P.inkSoft, align: 'right', progress: u });
    E.handText(g, '±1.000 km', -70, Y - 662, { size: 36, color: BLUE, progress: seg(t, T.km, T.km + 0.6), zoom: cam.zoom });
    tx('km', '±1.000 km', -75, Y - 700, 200, 48, T.km);
    E.handText(g, 'pulau Jawa', -420, Y - 450, { size: 34, color: BLUE, progress: seg(t, T.mapAend - 0.4, T.mapAend + 0.4), zoom: cam.zoom });
  }
  // waffle daratan
  if (t >= T.landHead) {
    E.setType(g, 'DARATAN INDONESIA · 100 KOTAK', -380, Y - 398, { size: 19, color: P.inkSoft, track: 2, progress: seg(t, T.landHead, T.landHead + 0.5) });
    for (let k = 0; k < 100; k++) {
      const c = k % 10, r = Math.floor(k / 10), x = -380 + c * 36, y = Y - 356 + r * 36;
      g.save(); g.strokeStyle = P.rule; g.lineWidth = 1.2; g.strokeRect(x + 3, y + 3, 30, 30); g.restore();
    }
    for (let k = 0; k < 7; k++) {
      const u = seg(t, T.land0 + k * 0.09, T.land0 + k * 0.09 + 0.25); if (u <= 0) continue;
      const x = -380 + k * 36, y = Y - 356;
      g.save(); g.globalAlpha = clamp(u * 1.4); g.fillStyle = RED; g.fillRect(x + 4, y + 4, 28, 28); g.restore();
    }
    E.handText(g, '7%', 24, Y - 232, { size: 92, color: RED, progress: seg(t, T.landTag, T.landTag + 0.5), zoom: cam.zoom });
    E.handText(g, '7 dari 100 kotak', 24, Y - 164, { size: 32, color: BLUE, progress: seg(t, T.landNote, T.landNote + 0.6), zoom: cam.zoom });
    tx('land7', '7%', 20, Y - 320, 170, 104, T.landTag);
  }
  // waffle penduduk
  if (t >= T.pplHead) {
    E.setType(g, 'PENDUDUK INDONESIA · 1 TITIK = 1 PERSEN', -380, Y + 70, { size: 19, color: P.inkSoft, track: 2, progress: seg(t, T.pplHead, T.pplHead + 0.5) });
    for (let k = 0; k < 56; k++) {
      const c = k % 10, r = Math.floor(k / 10), x = -362 + c * 36, y = Y + 108 + r * 36;
      const tt = T.ppl0 + k * 0.05; if (t < tt) continue;
      E.dataDot(g, x, y, 9.5, RED, { fresh: t - tt, ring: P.ink, ringW: 1.2, ripple: k % 7 === 0 ? .7 : 0 });
    }
    E.handText(g, '56%', 24, Y + 240, { size: 92, color: RED, progress: seg(t, T.ppl56, T.ppl56 + 0.5), zoom: cam.zoom });
    E.handText(g, '158 juta jiwa', 24, Y + 316, { size: 42, color: RED, progress: seg(t, T.pplJuta, T.pplJuta + 0.55), zoom: cam.zoom });
    E.handText(g, 'lebih dari separuh', 24, Y + 368, { size: 34, color: BLUE, progress: seg(t, T.lebih, T.lebih + 0.7), zoom: cam.zoom });
    if (t >= T.lebih) E.pencilStroke(g, E.ringPath(100, Y + 202, 68, 5), { color: RED, width: 1.8, progress: seg(t, T.lebih + 0.2, T.lebih + 0.9), seed: 5, passes: 1 });
    tx('p56', '56%', 20, Y + 152, 170, 104, T.ppl56);
    tx('pjuta', '158 juta jiwa', 20, Y + 272, 380, 54, T.pplJuta);
  }
}

function drawB(g, t, cam) {
  const Y = YC[1];
  E.handText(g, '1 — tanahnya', -420, Y - 640, { size: 54, color: RED, progress: seg(t, T.head1, T.head1 + 0.8), zoom: cam.zoom });
  tx('head1', '1 — tanahnya', -420, Y - 700, 420, 76, T.head1);
  // gunung api
  if (t >= T.volc0) {
    E.setType(g, 'GUNUNG API JAWA · 100 TITIK', -420, Y - 404, { size: 19, color: P.inkSoft, track: 2, progress: seg(t, T.volc0 - 0.3, T.volc0 + 0.3) });
    for (let i = 0; i < 100; i++) {
      const tt = T.volc0 + i * 0.02; if (t < tt) continue;
      const x = -420 + i * (820 / 99), y = Y - 330 + Math.sin(i * .31) * 14 + Math.sin(i * .11) * 10;
      E.dataDot(g, x, y, 4.2, DOTS, { fresh: t - tt, ring: P.ink, ringW: 1.1, ripple: 0 });
    }
    for (let j = 0; j < 25; j++) {
      const tt = T.volcAktif + j * 0.06; if (t < tt) continue;
      const i = j * 4, x = -420 + i * (820 / 99), y = Y - 330 + Math.sin(i * .31) * 14 + Math.sin(i * .11) * 10;
      E.dataDot(g, x, y, 5.8, RED, { fresh: t - tt, ring: P.ink, ringW: 1.2, ripple: .6 });
    }
    if (t >= T.noteAktif) {
      E.leader(g, [96, Y - 250], [110, Y - 318], { color: RED, progress: seg(t, T.noteAktif - 0.15, T.noteAktif + 0.15), seed: 44 });
      E.handText(g, '25 masih aktif', 96, Y - 238, { size: 36, color: RED, progress: seg(t, T.noteAktif, T.noteAktif + 0.7), zoom: cam.zoom });
      tx('aktif', '25 masih aktif', 90, Y - 284, 280, 54, T.noteAktif);
    }
    E.handText(g, 'abu dan lava → tanah subur', -420, Y - 150, { size: 38, color: BLUE, progress: seg(t, T.noteSubur, T.noteSubur + 0.9), zoom: cam.zoom });
  }
  // sawah
  if (t >= T.headSawah) {
    E.setType(g, 'LAHAN SAWAH NASIONAL · 100 BAGIAN', -420, Y - 20, { size: 19, color: P.inkSoft, track: 2, progress: seg(t, T.headSawah, T.headSawah + 0.4) });
    const bw = 760, y0 = Y + 30, bh = 84;
    g.save(); g.strokeStyle = P.ink; g.lineWidth = 1.6; g.strokeRect(-420, y0, bw, bh); g.restore();
    if (t >= T.barJawa) {
      const w1 = bw * .42 * eo(seg(t, T.barJawa, T.barJawa + 0.8));
      g.save(); g.fillStyle = RED; g.fillRect(-420, y0, w1, bh); g.restore();
    }
    if (t >= T.barLuar) {
      const w2 = bw * .58 * eo(seg(t, T.barLuar, T.barLuar + 0.55));
      g.save(); g.fillStyle = PALE; g.fillRect(-420 + bw * .42, y0, w2, bh); g.restore();
      E.inkLine(g, [[-420 + bw * .42, y0], [-420 + bw * .42, y0 + bh]], { width: 1.6, color: P.ink });
    }
    const la = seg(t, T.barLuar + 0.4, T.barLuar + 0.8);
    E.setType(g, 'JAWA 42%', -420 + 160, y0 + 52, { size: 26, color: '#F6F3EC', weight: 500, align: 'center', progress: la });
    E.setType(g, 'LUAR JAWA 58%', -420 + bw * .42 + 220, y0 + 52, { size: 26, color: P.ink, weight: 500, align: 'center', progress: la });
    E.handText(g, '42%', 60, Y + 18, { size: 66, color: RED, progress: seg(t, T.lab42, T.lab42 + 0.5), zoom: cam.zoom });
    E.handText(g, 'hampir separuh sawah Indonesia ada di Jawa', -420, Y + 190, { size: 34, color: BLUE, progress: seg(t, T.noteSawah, T.noteSawah + 0.9), zoom: cam.zoom });
    tx('p42', '42%', 55, Y - 40, 140, 74, T.lab42);
  }
}

function drawC(g, t, cam) {
  const Y = YC[2];
  E.handText(g, '2 — sejarah', -420, Y - 640, { size: 54, color: RED, progress: seg(t, T.head2, T.head2 + 0.8), zoom: cam.zoom });
  tx('head2', '2 — sejarah', -420, Y - 700, 360, 76, T.head2);
  if (t >= T.axis) {
    const u = eo(seg(t, T.axis, T.axisEnd)), ax = Y - 340, xe = lerp(-420, 420, u);
    E.inkLine(g, [[-420, ax], [xe, ax]], { width: 1.8, color: P.ink });
    g.save(); g.strokeStyle = P.inkSoft; g.lineWidth = 1.1;
    for (let y = 1800; y <= 1900; y += 10) { const x = -420 + (y - 1800) * 8.4; if (x > xe) break; g.beginPath(); g.moveTo(x, ax); g.lineTo(x, ax + (y % 50 === 0 ? 12 : 7)); g.stroke(); }
    g.restore();
    E.setType(g, '1800', -438, ax + 38, { size: 18, color: P.inkSoft, align: 'left', progress: u });
    E.setType(g, '1850', 0, ax + 38, { size: 18, color: P.inkSoft, align: 'center', progress: u });
    E.setType(g, '1900', 438, ax + 38, { size: 18, color: P.inkSoft, align: 'right', progress: u });
  }
  // 1830
  if (t >= T.y1830) {
    E.dataDot(g, -168, Y - 340, 9, RED, { fresh: t - T.y1830, ring: P.ink, ringW: 1.6, ripple: 1.8 });
    E.setType(g, '1830', -168, Y - 360, { size: 24, weight: 500, color: P.ink, align: 'center', progress: seg(t, T.y1830 + 0.05, T.y1830 + 0.4) });
    tx('y1830', '1830', -215, Y - 392, 96, 40, T.y1830 + 0.05);
    E.leader(g, [-166, Y - 270], [-168, Y - 330], { color: RED, progress: seg(t, T.note1830 - 0.2, T.note1830 + 0.1), seed: 61 });
    E.handText(g, 'tanam paksa mulai', -170, Y - 262, { size: 34, color: RED, progress: seg(t, T.note1830, T.note1830 + 0.7), zoom: cam.zoom });
    E.handText(g, 'kopi', -100, Y - 170, { size: 44, color: BLUE, progress: seg(t, T.kopi, T.kopi + 0.35), zoom: cam.zoom });
    E.handText(g, 'tebu', 90, Y - 170, { size: 44, color: BLUE, progress: seg(t, T.tebu, T.tebu + 0.35), zoom: cam.zoom });
    E.handText(g, 'nila', 250, Y - 170, { size: 44, color: BLUE, progress: seg(t, T.nila, T.nila + 0.35), zoom: cam.zoom });
    E.pencilStroke(g, E.bracketPath(-104, 330, Y - 136, 10), { color: BLUE, width: 1.6, progress: seg(t, T.nila + 0.1, T.nila + 0.7), seed: 13, passes: 1 });
  }
  // tanah, tenaga, jalan
  [[T.tanah, 'tanah diambil', -36], [T.tenaga, 'tenaga kerja dikerahkan', 40], [T.jalan, 'jalan dan pelabuhan', 118]].forEach(([tt, s, y]) => {
    if (t >= tt) E.dataDot(g, -428, Y + y - 12, 6, CORAL, { fresh: t - tt, ring: P.ink, ringW: 1.2, ripple: .8 });
    E.handText(g, s, -400, Y + y, { size: 42, color: RED, progress: seg(t, tt, tt + 0.65), zoom: cam.zoom });
  });
  E.handText(g, 'dibangun.', -400 + hw('jalan dan pelabuhan', 42) + 14, Y + 118, { size: 42, color: RED, progress: seg(t, T.pelabuhan, T.pelabuhan + 0.5), zoom: cam.zoom });
  // menumpuk
  if (t >= T.stack0) {
    for (let i = 0; i < 4; i++) {
      const tt = T.stack0 + i * T.stackStep, u = seg(t, tt, tt + 0.3); if (u <= 0) continue;
      const x = 120, y = Y + 250 - (i + 1) * 36, w = 220 * eo(u), h = 26;
      g.save(); g.globalAlpha = clamp(u * 1.5); g.fillStyle = RED; g.fillRect(x, y, w, h); g.restore();
      g.save(); g.strokeStyle = P.ink; g.lineWidth = 1.4; g.strokeRect(x, y, w, h); g.restore();
    }
  }
  E.handText(g, 'pusat kegiatan menumpuk', -400, Y + 270, { size: 38, color: RED, progress: seg(t, T.menumpuk, T.menumpuk + 0.85), zoom: cam.zoom });
}

function drawD(g, t, cam) {
  const Y = YC[3];
  E.handText(g, '3 — kota', -420, Y - 640, { size: 54, color: RED, progress: seg(t, T.head3, T.head3 + 0.8), zoom: cam.zoom });
  tx('head3', '3 — kota', -420, Y - 700, 300, 76, T.head3);
  if (t >= T.petaD) E.inkShape(g, javaPath(Y - 300, .95), { fill: null, stroke: P.ink, hatch: .4, progress: eo(seg(t, T.petaD, T.petaD + 1.2)), seed: 21, width: 1.9 });
  // kota
  const CITIES = [[T.cJkt, -260, -312, 'Jakarta', -352, -404, [-260, -300]], [T.cBdg, -222, -272, 'Bandung', -300, -180, [-225, -258]], [T.cSby, 268, -298, 'Surabaya', 190, -396, [266, -286]], [T.cYog, 30, -268, 'Yogyakarta', 0, -184, [30, -254]]];
  for (const [tt, x, y, s, lx, ly, la] of CITIES) {
    if (t < tt) continue;
    E.dataDot(g, x, Y + y, 8, RED, { fresh: t - tt, ring: P.ink, ringW: 1.5, ripple: 1.6 });
    E.leader(g, [lx + hw(s, 40) / 2, Y + ly + 14], [la[0], Y + la[1]], { color: BLUE, progress: seg(t, tt + 0.04, tt + 0.2), seed: 71 + x });
    E.handText(g, s, lx, Y + ly, { size: 40, color: BLUE, progress: seg(t, tt + 0.08, tt + 0.63), zoom: cam.zoom });
    tx('c' + s, s, lx, Y + ly - 44, hw(s, 40) + 10, 56, tt + 0.08);
  }
  // pabrik kampus kantor
  [[T.pabrik, 'pabrik', -290], [T.kampus, 'kampus', -50], [T.kantor, 'kantor', 190]].forEach(([tt, s, x]) => {
    if (t < tt) return;
    E.dataDot(g, x, Y + 20, 7, BLUE, { fresh: t - tt, ring: P.ink, ringW: 1.4, ripple: 1.4 });
    E.handText(g, s, x - 40, Y + 76, { size: 42, color: BLUE, progress: seg(t, tt + 0.06, tt + 0.52), zoom: cam.zoom });
    tx('p' + s, s, x - 42, Y + 30, hw(s, 42) + 10, 56, tt + 0.06);
  });
  // orang pindah (ilustrasi titik kecil di dekat kota)
  if (t >= T.pindah) {
    const N = 12, base = [[-260, -312], [-222, -272], [268, -298], [30, -268]];
    for (let k = 0; k < N; k++) {
      const tt = T.pindah + (k / N) * (T.pindahEnd - T.pindah); if (t < tt) continue;
      const b = base[k % 4], x = b[0] + (hash(k * 7.1) - .5) * 90, y = b[1] + 30 + (hash(k * 3.3) - .5) * 50;
      E.dataDot(g, x, Y + y, 5, CORAL, { fresh: t - tt, ring: P.ink, ringW: 1.1, ripple: .6 });
    }
    E.handText(g, 'makin banyak orang pindah', -400, Y + 220, { size: 38, color: RED, progress: seg(t, T.pindah + 0.2, T.pindah + 1.1), zoom: cam.zoom });
  }
}

function drawE(g, t, cam) {
  const Y = YC[4];
  E.handText(g, 'kepadatan penduduk', -420, Y - 640, { size: 54, color: RED, progress: seg(t, T.headD, T.headD + 0.9), zoom: cam.zoom });
  tx('headD', 'kepadatan penduduk', -420, Y - 700, 560, 76, T.headD);
  const x0 = -420, SC = 760 / 1250;
  // sumbu
  const ua = seg(t, T.barJ - 0.3, T.barJ + 0.2);
  E.inkLine(g, [[x0, Y - 320], [x0, lerp(Y - 320, Y + 10, eo(ua))]], { width: 1.8, color: P.ink });
  [0, 400, 800, 1200].forEach((v) => {
    const x = x0 + v * SC, u = seg(t, T.barJ - 0.2 + v / 4000, T.barJ + 0.1 + v / 4000);
    if (u <= 0) return;
    g.save(); g.strokeStyle = P.rule; g.lineWidth = 1; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(x, Y - 320); g.lineTo(x, Y + 10); g.stroke(); g.restore();
    E.setType(g, v === 0 ? '0' : v === 1200 ? '1.200' : String(v), x, Y + 38, { size: 18, color: P.inkSoft, align: 'center', progress: u });
  });
  E.setType(g, 'jiwa per km persegi', x0, Y - 340, { size: 18, color: P.inkSoft, track: 1, progress: ua });
  // batang Jawa
  if (t >= T.barJ) {
    E.setType(g, 'JAWA', x0 + 14, Y - 292, { size: 24, weight: 500, color: P.ink, track: 2, progress: seg(t, T.barJ - 0.15, T.barJ + 0.2) });
    const w = 1199 * SC * eo(seg(t, T.barJ, T.barJ + 0.9));
    g.save(); g.fillStyle = RED; g.fillRect(x0, Y - 280, w, 96); g.restore();
    g.save(); g.strokeStyle = P.ink; g.lineWidth = 1.6; g.strokeRect(x0, Y - 280, w, 96); g.restore();
    E.setType(g, '1.199 jiwa/km²', 296, Y - 222, { size: 24, weight: 500, color: '#F6F3EC', align: 'right', progress: seg(t, T.valJ, T.valJ + 0.45) });
    tx('vj', '1.199 jiwa/km²', 120, Y - 254, 180, 40, T.valJ);
  }
  // batang Indonesia
  if (t >= T.barI) {
    E.setType(g, 'INDONESIA', x0 + 14, Y - 142, { size: 24, weight: 500, color: P.ink, track: 2, progress: seg(t, T.barI - 0.15, T.barI + 0.2) });
    const w = 141 * SC * eo(seg(t, T.barI, T.barI + 0.4));
    g.save(); g.fillStyle = '#4393C3'; g.fillRect(x0, Y - 130, w, 96); g.restore();
    g.save(); g.strokeStyle = P.ink; g.lineWidth = 1.6; g.strokeRect(x0, Y - 130, w, 96); g.restore();
    E.setType(g, '141', -316, Y - 72, { size: 24, weight: 500, color: P.ink, progress: seg(t, T.valI, T.valI + 0.4) });
  }
  // delapan kali
  if (t >= T.delapan) {
    const segW = 1199 * SC / 8;
    for (let i = 0; i < 7; i++) {
      const u = seg(t, T.delapan + i * 0.09, T.delapan + i * 0.09 + 0.12); if (u <= 0) continue;
      const x = x0 + (i + 1) * segW;
      E.inkLine(g, [[x, Y - 280], [x, lerp(Y - 280, Y - 244, u)]], { width: 2.4, color: '#F6F3EC' });
    }
    E.handText(g, '±8× rata-rata', 40, Y - 356, { size: 58, color: RED, progress: seg(t, T.delapan + 0.1, T.delapan + 0.75), zoom: cam.zoom });
    tx('delapan', '±8× rata-rata', 40, Y - 410, 340, 76, T.delapan + 0.1);
  }
}

function drawF(g, t, cam) {
  const Y = YC[5];
  E.handText(g, 'bukan kebetulan.', -420, Y - 520, { size: 70, color: RED, progress: seg(t, T.bukan, T.bukan + 0.9), zoom: cam.zoom });
  tx('bukan', 'bukan kebetulan.', -420, Y - 592, 520, 90, T.bukan);
  [[T.subur, 'tanahnya subur', -318, BLUE, 1], [T.sejarah, 'sejarahnya panjang', -204, BLUE, 2], [T.kota, 'kotanya terus memanggil', -90, RED, 3]].forEach(([tt, s, y, col, n]) => {
    if (t < tt) return;
    E.pencilStroke(g, E.ringPath(-416, Y + y - 16, 21, 31 + n), { color: RED, width: 1.8, progress: seg(t, tt - 0.15, tt + 0.15), seed: 31 + n, passes: 1 });
    E.setType(g, String(n), -416, Y + y - 6, { size: 28, weight: 500, color: RED, align: 'center', progress: seg(t, tt - 0.1, tt + 0.05) });
    E.handText(g, s, -360, Y + y, { size: 46, color: col, progress: seg(t, tt, tt + 0.7), zoom: cam.zoom });
    tx('s' + n, s, -360, Y + y - 52, hw(s, 46) + 10, 64, tt);
  });
  // kartu penutup
  if (t >= T.end0) {
    E.setType(g, 'PULAU JAWA  ·  TIGA SEBAB', -420, Y - 800, { size: 21, color: RED, track: 3, progress: seg(t, T.end0, T.end0 + 0.35) });
    if (t >= T.endTitle) E.setType(g, 'Kenapa Jawa Padat?', -420, Y - 700, { size: 88, font: 'Newsreader', weight: 500, color: P.ink, progress: seg(t, T.endTitle, T.endTitle + 0.8), rise: 8 });
    tx('judulAkhir', 'Kenapa Jawa Padat?', -420, Y - 790, 840, 104, T.endTitle);
    const lg = globalThis.LOGO;
    if (lg && lg.complete && lg.naturalWidth) {
      const u = eo(seg(t, T.logo, T.logo + 0.5)), sw = 130 * u, sh = sw * lg.naturalHeight / lg.naturalWidth;
      g.save(); g.drawImage(lg, 450 - sw, Y + 640 - sh, sw, sh); g.restore();
    }
    E.setType(g, 'Data: BPS (SUPAS 2025), Dukcapil 2025, Tirto.id, GoodStats, Springer 2019', -420, Y + 640, { size: 17, color: P.inkSoft, progress: seg(t, T.foot, T.foot + 0.6) });
  }
}

// ---------- caption ----------
const CAPS = CUES.map((c) => {
  const toks = c.text.split(' '), d = Math.max(0.4, (Math.min(c.s1, c.t1) - c.s0));
  const ws = toks.map((w, j) => ({ w, t: c.s0 + 0.05 + (j / toks.length) * d * 0.9 }));
  return { ...c, words: ws };
});

export function renderFilm(g, t, Q) {
  _g = g;
  const cam = camAt(t);
  E.drawPaper(g, cam, { dots: .9 });
  E.applyCam(g, cam);
  drawA(g, t, cam); drawB(g, t, cam); drawC(g, t, cam); drawD(g, t, cam); drawE(g, t, cam); drawF(g, t, cam);
  // teks yang terlihat di layar untuk readcheck
  TX = [];
  for (const it of TXN.values()) {
    if (t < it.tIn) continue;
    const [x0, y0] = E.w2s(cam, it.x, it.y), [x1, y1] = E.w2s(cam, it.x + it.w, it.y + it.h);
    TX.push({ id: it.id, text: it.text, x0, y0, x1, y1, pass: it.pass });
  }
  // layar: pita kertas untuk caption, pensil, caption
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  let vis = 0; for (const c of CAPS) vis = Math.max(vis, clamp((t - c.t0) / .25) * (1 - clamp((t - c.t1) / .3)));
  if (vis > 0) { const gr = g.createLinearGradient(0, 1540, 0, 1640); gr.addColorStop(0, 'rgba(246,243,236,0)'); gr.addColorStop(1, `rgba(246,243,236,${.96 * vis})`); g.fillStyle = gr; g.fillRect(0, 1540, W, 100); g.fillStyle = `rgba(246,243,236,${.96 * vis})`; g.fillRect(0, 1638, W, 282); }
  g.restore();
  const pen = penAt(t, cam);
  if (pen) { const s = E.w2s(cam, pen.p[0], pen.p[1]); E.drawPencil(g, { tip: s, s: .66 * Math.pow(cam.zoom, .6), lift: pen.lift, flip: 0, ang: 1.12 }); }
  if (!(Q && Q.has('nosub'))) {
    for (const c of CAPS) E.caption(g, c.words, t, { t0: c.t0, t1: c.t1, x: 90, y: 1742, size: 40, maxW: 900, kicker: 'PULAU JAWA · 2025' });
  }
}
