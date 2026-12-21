// film.js — film "Kenapa Jawa Padat?" gaya Mid-century Cartoon, vertikal 1080×1920.
// Delapan halaman: P1 judul+peta, P2 Jawa vs Indonesia, P3 tanah, P4 sejarah, P5 kota,
// P6 angka kepadatan, P7 penutup sebab, P8 kartu penutup. Danu (chars.js) tampil di semua halaman.
import { setClock, shape, plane, ink, ellipse, rect, rrect, spline, move, star, sparkle, rays, text, fit, measure, dashed, paperFinish, clamp, lerp, seg, ss, eo, eio, back, twos, TAU } from './engine.js';
import { drawDanu, aimStick, DANU } from './chars.js';
import { T, DUR, CUES, PAGES } from './timeline.mjs';

const W = 1080, H = 1920;
const COL = {
  paper: '#f3ead8', paperD: '#e4d6ba', white: '#FBF6EA', ink: '#2a2420', inkSoft: '#4a3f38',
  coral: '#d9573f', coralD: '#b8452b', mustard: '#d9a441', mustardD: '#b8852c', turq: '#3e9c98', turqD: '#2b7a76',
  plum: '#6E4A6B', plumD: '#52354F', plumL: '#8A5F86', avo: '#A7AE5B', avoD: '#7E8538',
  blue: '#9FB6D2', blueD: '#7F9CC0', blueDD: '#5B789E', sea: '#dfe6e4', navy: '#3B4766', skin: '#F2C7A0',
};

// ---------------------------------------------------------------- registri teks (untuk readcheck)
let TXT = [];
export function texts() { return TXT.slice(); }
function reg_(id, str, x0, y0, x1, y1, pass = false) { TXT.push({ id, text: str, x0: Math.max(0, x0), y0: Math.max(0, y0), x1: Math.min(W, x1), y1: Math.min(H, y1), ...(pass ? { pass: true } : {}) }); }
function tx(ctx, id, str, x, y, o = {}) {
  const { font = '600 36px Jost', fill = COL.ink, plate = null, align = 'center', base = 'alphabetic', track = 0, rot = 0, maxW = 0, pass = false, box = null, seed = 3 } = o;
  text(ctx, str, x, y, { font, fill, plate, align, base, track, rot, maxW, seed });
  if (!id) return;
  if (box) { reg_(id, str, box[0], box[1], box[2], box[3], pass); return; }
  const px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] || 36);
  const w = maxW ? Math.min(measure(ctx, str, font, track), maxW) : measure(ctx, str, font, track);
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  reg_(id, str, x0, y - px * 0.85, x0 + w, y + px * 0.25, pass);
}
function bg(ctx, col) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }
const pop = (t, t0, d = 0.26) => back(seg(t, t0, t0 + d), 1.9);
function blinkAt(u, ts) { return ts.some(b => u > b && u < b + 0.13) ? 1 : 0; }

// ---------------------------------------------------------------- peta Indonesia potongan kertas
const MAP_LAND = [
  spline([[40, 120], [120, 90], [190, 150], [250, 230], [250, 290], [200, 300], [150, 240], [100, 190], [45, 150]], true, 6),
  spline([[330, 70], [430, 40], [530, 70], [560, 150], [540, 230], [470, 260], [380, 250], [330, 190]], true, 6),
  spline([[610, 120], [650, 140], [660, 200], [700, 230], [690, 270], [640, 250], [620, 300], [590, 280], [600, 220], [575, 170]], true, 6),
  spline([[800, 250], [860, 225], [940, 240], [965, 280], [930, 320], [880, 330], [900, 360], [840, 360], [790, 320], [800, 290]], true, 6),
];
const MAP_JAVA = [[268, 318], [330, 322], [420, 334], [505, 352], [520, 370], [470, 378], [380, 358], [300, 348], [262, 338]];
const MAP_SMALL = [[780, 275, 26, 16, 0.3], [770, 335, 20, 13, -0.2], [845, 395, 18, 10, 0.2], [752, 205, 16, 11, 0.4], [790, 395, 14, 9, 0], [615, 392, 15, 8, 0.1], [565, 388, 13, 7, 0], [680, 402, 12, 7, 0.1]];
function drawMap(ctx, cx, cy, k, o = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-500, -240);
  shape(ctx, rrect(-40, -30, 1080, 540, 60), { fill: COL.sea, line: 3.6, seed: 301, grain: 0.2, breaks: 0.12, off: [0, 0] });
  [[120, 60], [820, 110], [600, 450], [160, 450]].forEach(([wx, wy], i) => ink(ctx, spline([[wx - 26, wy], [wx - 8, wy - 8], [wx + 10, wy], [wx + 26, wy - 6]], false, 5), 3, { seed: 305 + i, color: '#9fb9b6', taper: false }));
  MAP_LAND.forEach((pts, i) => shape(ctx, pts, { fill: COL.mustard, line: 4.2, seed: 310 + i, grain: 0.3, breaks: 0.12, shade: [{ pts: move(pts, 14, 12), color: COL.mustardD, alpha: 0.35 }] }));
  MAP_SMALL.forEach(([x, y, rx, ry, rot], i) => shape(ctx, ellipse(x, y, rx, ry, 18, 0, TAU, rot), { fill: COL.mustard, line: 3.4, seed: 320 + i, grain: 0.25 }));
  const j = o.java ?? 1;
  ctx.save(); ctx.translate(392, 348); ctx.scale(j, j); ctx.translate(-392, -348);
  shape(ctx, spline(MAP_JAVA, true, 6), { fill: COL.coral, line: 4.6, seed: 330, grain: 0.3, breaks: 0.08, shade: [{ pts: [[300, 356], [520, 360], [520, 400], [300, 400]], color: COL.coralD, alpha: 0.4 }] });
  ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------- potongan gambar: ikon, pabrik, kapal, warga
function drawGunung(ctx, s = 1) {
  ctx.save(); ctx.scale(s, s);
  [[-4, -54, 11], [6, -70, 13], [-2, -88, 10]].forEach(([px, py, r], i) => shape(ctx, ellipse(px, py, r, r * 0.88, 14), { fill: COL.sea, line: 2.6, seed: 800 + i, grain: 0.1, off: [0, 0] }));
  shape(ctx, [[-62, 52], [-14, -30], [-4, -30], [0, -44], [8, -44], [14, -30], [24, -30], [64, 52]], { fill: COL.plumL, line: 3.6, seed: 810, grain: 0.25 });
  shape(ctx, [[-10, -26], [-22, 0], [-12, 14], [-24, 34], [-14, 50], [-4, 50], [-8, 30], [2, 10], [-6, -8], [4, -26]], { fill: COL.coral, line: 2.4, seed: 811, grain: 0.1, breaks: 0 });
  ctx.restore();
}
function drawKapal(ctx, s = 1) {
  ctx.save(); ctx.scale(s, s);
  shape(ctx, spline([[-62, 12], [62, 12], [46, 40], [-46, 40]], true, 5), { fill: COL.mustard, line: 3.6, seed: 820, grain: 0.25 });
  ink(ctx, [[0, 12], [0, -66]], 5, { seed: 821, taper: false });
  shape(ctx, [[6, -62], [46, -16], [6, -12]], { fill: COL.paper, line: 3.2, seed: 822, grain: 0.15 });
  shape(ctx, [[-6, -52], [-42, -18], [-6, -14]], { fill: COL.paper, line: 3.2, seed: 823, grain: 0.15 });
  shape(ctx, [[0, -68], [22, -62], [0, -56]], { fill: COL.coral, line: 2.6, seed: 824, grain: 0.1 });
  ink(ctx, spline([[-66, 50], [-44, 44], [-22, 50], [0, 44], [22, 50], [44, 44], [66, 50]], false, 5), 3, { seed: 825, color: COL.blueL || '#B5C8DE', taper: false });
  ctx.restore();
}
function drawGedung(ctx, s = 1) {
  ctx.save(); ctx.scale(s, s);
  shape(ctx, rect(-24, -54, 48, 106), { fill: COL.white, line: 3.6, seed: 830, grain: 0.2, shade: [{ pts: rect(6, -54, 20, 106), color: COL.paperD, alpha: 0.6 }] });
  shape(ctx, rect(-34, -8, 68, 60), { fill: COL.paper, line: 3.4, seed: 831, grain: 0.2 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) shape(ctx, rect(-15 + c * 18, -44 + r * 16, 12, 10), { fill: COL.turq, line: 2, seed: 832 + r * 2 + c, grain: 0.1 });
  shape(ctx, rect(-8, 26, 16, 26), { fill: COL.coral, line: 2.4, seed: 840, grain: 0.1 });
  ctx.restore();
}
function drawKopi(ctx, s = 1) {
  ctx.save(); ctx.scale(s, s);
  ink(ctx, spline([[0, 48], [-8, 12], [8, -22], [0, -52]], false, 6), 6, { seed: 850, color: '#7B4B2E', taper: false });
  [[-26, 6, 0.5], [24, -12, -0.6], [-18, -30, 0.9]].forEach(([x, y, a], i) => shape(ctx, spline([[-28, 0], [-8, -13], [18, -10], [28, 0], [10, 12], [-14, 11]], true, 5).map(([px, py]) => { const c = Math.cos(a), sn = Math.sin(a); return [x + c * px - sn * py, y + sn * px + c * py]; }), { fill: COL.avoD, line: 3, seed: 851 + i, grain: 0.2 }));
  [[-10, 22], [12, 8], [-2, -14]].forEach(([x, y], i) => shape(ctx, ellipse(x, y, 11, 13, 14), { fill: COL.coral, line: 3, seed: 855 + i, grain: 0.15 }));
  ctx.restore();
}
function drawTebu(ctx, s = 1) {
  ctx.save(); ctx.scale(s, s);
  [[-26, 0.12], [0, 0], [26, -0.12]].forEach(([x, a], i) => {
    ctx.save(); ctx.translate(x, 48); ctx.rotate(a);
    shape(ctx, rrect(-9, -100, 18, 104, 8), { fill: COL.avo, line: 3.2, seed: 860 + i, grain: 0.2 });
    [-70, -44, -18].forEach((y, j) => ink(ctx, [[-8, y], [8, y]], 2.6, { seed: 864 + i * 3 + j, color: COL.avoD, taper: false }));
    ink(ctx, spline([[8, -92], [30, -108], [44, -92]], false, 5), 4, { seed: 870 + i, color: COL.avoD, taper: true });
    ctx.restore();
  });
  ctx.restore();
}
function drawNila(ctx, s = 1) {
  ctx.save(); ctx.scale(s, s);
  ink(ctx, spline([[0, 50], [-6, 10], [6, -30], [0, -56]], false, 6), 5, { seed: 880, color: COL.turqD, taper: false });
  [[-30, 14, -0.7], [28, 2, 0.6], [-24, -18, -0.5], [26, -32, 0.5], [-4, -46, -0.1]].forEach(([x, y, a], i) => shape(ctx, spline([[-26, 0], [-6, -11], [16, -8], [26, 0], [8, 10], [-12, 9]], true, 5).map(([px, py]) => { const c = Math.cos(a), sn = Math.sin(a); return [x + c * px - sn * py, y + sn * px + c * py]; }), { fill: i % 2 ? COL.turq : '#4aa8a2', line: 3, seed: 881 + i, grain: 0.2 }));
  [[-14, 30], [12, 24], [0, -30]].forEach(([x, y], i) => shape(ctx, starShape(x, y, 7, 5, 0.5), { fill: COL.coral, line: 2.4, seed: 887 + i, grain: 0.1 }));
  ctx.restore();
}
function starShape(cx, cy, r, n = 5, inner = 0.45) { const out = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, rr = i % 2 ? r * inner : r; out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return out; }

// ---------------------------------------------------------------- Danu (pemanggil pose + penunjuk)
function danu(ctx, t, o = {}) {
  const { x = 250, y = 1665, s = 0.86, dir = 1, face = 'neutral', handB = 'open', armB = { a1: 1.86, a2: 1.7 }, look = [0, 0], blinks = [], sticks = [], restAng = -1.45, stickLen = 330, enter = null } = o;
  let X = x;
  if (enter) X = lerp(enter[0], x, eo(seg(t, enter[1], enter[2])));
  const restArm = { a1: 1.35, a2: 1.5 };
  const base = { x: X, y, s, dir, view: 'q', face, handB, armB, look, blink: blinkAt(twos(t), blinks), handF: 'grip', armF: restArm, prop: { kind: 'stick', hand: 'F', ang: restAng, len: stickLen } };
  let pt = null, k = 0;
  for (const p of sticks) if (t >= p.t0 && (!p.until || t < p.until)) { pt = p; k = eo(seg(t, p.t0, p.t0 + 0.24)) * (p.until ? 1 - eo(seg(t, p.until - 0.24, p.until)) : 1); }
  let pose = base;
  if (pt) {
    const aim = aimStick({ ...base, handF: 'point' }, pt.target, stickLen);
    pose = { ...base, handF: 'point', armF: { a1: lerp(restArm.a1, aim.armF.a1, k), a2: lerp(restArm.a2, aim.armF.a2, k) }, prop: { kind: 'stick', hand: 'F', ang: lerp(restAng, aim.prop.ang, k), len: stickLen } };
  }
  drawDanu(ctx, pose, t);
}

// ---------------------------------------------------------------- komponen: header babak, kartu tag, subtitle
function header(ctx, t, t0, num, small, title) {
  if (t < t0) return;
  const k = eo(seg(twos(t), t0, t0 + 0.32));
  ctx.save(); ctx.translate(-(1 - k) * 500, 0);
  shape(ctx, ellipse(118, 150, 52, 52, 40), { fill: COL.ink, line: 0, seed: 700, grain: 0.1, off: [0, 0] });
  text(ctx, String(num), 118, 172, { font: '60px Slab', fill: COL.paper, align: 'center' });
  text(ctx, small, 196, 122, { font: '600 28px Jost', fill: COL.paper, align: 'left', track: 6 });
  text(ctx, title, 194, 196, { font: '76px Slab', fill: COL.paper, align: 'left', plate: COL.coral, off: [5, 4] });
  ctx.restore();
  const w1 = measure(ctx, small, '600 28px Jost', 6), w2 = measure(ctx, title, '76px Slab');
  reg_('small' + num, small, 196, 100, 196 + w1, 132);
  reg_('big' + num, title, 194, 140, 194 + w2, 200);
}
function tagCard(ctx, t, t0, str, x, y, o = {}) {
  const k = pop(t, t0, 0.26); if (k <= 0) return null;
  const f = fit(ctx, str, '600 {px}px Jost', o.px || 38, o.maxW || 640, 2, 26);
  const w = Math.max(...f.lines.map(l => measure(ctx, l, f.font))) + 108, h = 36 + f.lines.length * f.px * 1.2;
  const X = o.align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 14), { fill: COL.paper, line: 3.6, seed: o.seed || 910, grain: 0.15, breaks: 0.1, off: [6, 5] });
  star(ctx, X + 40, y + h / 2, 17, { n: 8, inner: 0.42, fill: COL.coral, off: [0, 0], rot: twos(t) * 0.6 });
  f.lines.forEach((l, i) => text(ctx, l, X + 72, y + 18 + f.px * 0.92 + i * f.px * 1.2, { font: f.font, fill: COL.ink }));
  ctx.restore();
  if (o.id && k > 0.55) reg_(o.id, str, X, y, X + w, y + h);
  return { x: X, y, w, h };
}
function subtitle(ctx, t) {
  const c = CUES.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const a = Math.min(ss(seg(t, c.t0, c.t0 + 0.16)), 1 - ss(seg(t, c.t1 - 0.16, c.t1)));
  if (a <= 0) return;
  const f = fit(ctx, c.text, '500 {px}px Jost', 40, 900, 2, 28);
  const w = Math.max(...f.lines.map(l => measure(ctx, l, f.font))) + 132;
  const lh = f.px * 1.22, h = 36 + f.lines.length * lh, x = 540 - w / 2, y = H - 56 - h;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 10);
  shape(ctx, rrect(x, y, w, h, 14), { fill: COL.paper, line: 3.4, seed: 901, grain: 0.15, breaks: 0.08, off: [5, 5] });
  star(ctx, x + 32, y + h / 2, 14, { n: 8, inner: 0.4, fill: COL.coral, off: [0, 0], rot: t * 0.8 });
  star(ctx, x + w - 32, y + h / 2, 14, { n: 8, inner: 0.4, fill: COL.coral, off: [0, 0], rot: -t * 0.8 });
  f.lines.forEach((l, i) => text(ctx, l, 540, y + 20 + f.px * 0.92 + i * lh, { font: f.font, fill: COL.ink, align: 'center' }));
  ctx.restore();
}

// ================================================================ P1 — judul dan peta
function drawP1(ctx, t) {
  bg(ctx, COL.paper);
  rays(ctx, 540, 420, 30, 560, COL.mustard, { rot: 0.08, alpha: 0.13, r0: 90 });
  sparkle(ctx, 120, 180, 26, { fill: COL.coral }); sparkle(ctx, 960, 420, 20, { fill: COL.turq }); sparkle(ctx, 90, 560, 18, { fill: COL.turq });
  if (t >= T.kicker - 0.04) {
    const k = back(seg(t, T.kicker, T.kicker + 0.3), 1.8);
    ctx.save(); ctx.translate(540, 180); ctx.scale(k, k);
    text(ctx, 'FAKTA PULAU JAWA', 0, 0, { font: '700 80px Oleo', fill: COL.coral, rot: -0.04, align: 'center', maxW: 900 });
    ctx.restore();
    if (k > 0.5) reg_('kicker', 'FAKTA PULAU JAWA', 170, 120, 910, 230);
  }
  if (t >= T.titleA) {
    const k1 = back(seg(t, T.titleA, T.titleA + 0.28), 1.9);
    ctx.save(); ctx.translate(540, 350); ctx.scale(k1, k1);
    text(ctx, 'Kenapa', 0, 0, { font: '150px Slab', fill: COL.ink, plate: COL.mustard, off: [7, 6], align: 'center' });
    ctx.restore();
    if (t >= T.titleB) {
      const k2 = back(seg(t, T.titleB, T.titleB + 0.28), 1.9);
      ctx.save(); ctx.translate(540, 510); ctx.scale(k2, k2);
      text(ctx, 'Jawa Padat?', 0, 0, { font: '150px Slab', fill: COL.ink, plate: COL.mustard, off: [7, 6], align: 'center', maxW: 960 });
      ctx.restore();
    }
    reg_('judul', 'Kenapa Jawa Padat?', 80, 220, 1000, 530);
  }
  const mk = back(seg(t, T.mapIn, T.mapIn + 0.45), 1.4);
  if (mk > 0) {
    const pulse = t >= T.javaGlow ? clamp(back(seg(t, T.javaGlow, T.javaGlow + 0.4), 2.2) * (0.55 + 0.45 * Math.abs(Math.sin((twos(t) - T.javaGlow) * 2.4))), 0, 1.3) : 0;
    ctx.save(); ctx.translate(540, 880); ctx.scale(mk, mk); ctx.translate(-540, -880);
    drawMap(ctx, 540, 880, 0.95, { java: 1 + 0.22 * pulse });
    ctx.restore();
  }
  if (t >= T.labelJawa) {
    const k = pop(t, T.labelJawa);
    ink(ctx, [[598, 1040], [692, 1162]], 3.6, { seed: 415, upto: clamp(k), breaks: 0.12, taper: false });
    tagCard(ctx, t, T.labelJawa, 'Jawa', 694, 1140, { id: 'jawa', px: 40, seed: 905 });
  }
  const wave = t > 1.4 && t < T.pointMap ? (Math.floor(twos(t) * 3) % 2 ? { a1: -0.55, a2: -1.3 } : { a1: -0.2, a2: -0.98 }) : { a1: 1.86, a2: 1.7 };
  danu(ctx, t, {
    x: 250, dir: 1, s: 0.86, enter: [-170, T.danuIn, 1.4], face: t >= T.pointMap ? 'happy' : 'curious',
    handB: 'open', armB: wave, look: [4, -4], blinks: [2.2, 4.0],
    sticks: [{ t0: T.pointMap, target: [470, 990] }],
  });
}

// ================================================================ P2 — Jawa vs Indonesia
function drawP2(ctx, t) {
  bg(ctx, COL.blue);
  rays(ctx, 540, 400, 26, 760, '#c3d4e6', { rot: 0.05, alpha: 0.35, r0: 120 });
  tx(ctx, 'p2k', 'PULAU JAWA', 540, 128, { font: '600 30px Jost', track: 9 });
  drawMap(ctx, 540, 400, 0.8, { java: 1.06 + 0.04 * Math.sin(twos(t) * 3) });
  if (t >= T.arrowKm) {
    const k = eo(seg(t, T.arrowKm, T.arrowKm + 0.45));
    ink(ctx, [[350, 532], [566, 560]], 4.5, { seed: 413, taper: false, breaks: 0.12, upto: k });
    ink(ctx, [[350, 522], [350, 546]], 4, { seed: 411, taper: false });
    if (k > 0.9) ink(ctx, [[566, 548], [566, 574]], 4, { seed: 412, taper: false });
    tagCard(ctx, t, T.arrowKm + 0.12, '±1.000 km', 540, 620, { id: 'km', px: 42, align: 'center', seed: 906 });
  }
  tagCard(ctx, t, T.tagPct, '±7% dari daratan', 80, 730, { id: 'pct', px: 46 });

  // kartu 158 juta
  if (t >= T.cardJuta) {
    const k = pop(t, T.cardJuta, 0.3);
    ctx.save(); ctx.translate(540, 980); ctx.scale(k, k); ctx.translate(-540, -980);
    shape(ctx, rrect(70, 840, 940, 300, 28), { fill: COL.white, line: 4.2, seed: 401, grain: 0.2, breaks: 0.08, shade: [{ pts: rect(70, 1070, 940, 70), color: COL.paperD, alpha: 0.7 }] });
    const n = Math.round(158 * eo(seg(t, T.rollStart, T.rollEnd)));
    text(ctx, `${n} juta jiwa`, 540, 960, { font: '112px Slab', fill: COL.ink, plate: COL.coral, off: [6, 5], align: 'center', maxW: 860 });
    text(ctx, 'penduduk Jawa, dua ribu dua puluh lima', 540, 1020, { font: '500 36px Jost', fill: COL.inkSoft, align: 'center', maxW: 840 });
    if (t >= T.pctPend) {
      const k2 = pop(t, T.pctPend);
      ctx.save(); ctx.translate(540, 1092); ctx.scale(k2, k2);
      text(ctx, '55,6% dari Indonesia', 0, 0, { font: '64px Slab', fill: COL.coral, plate: COL.ink, off: [3, 3], align: 'center', maxW: 800 });
      ctx.restore();
    }
    ctx.restore();
    if (k > 0.6) {
      reg_('juta', '158 juta jiwa', 180, 850, 900, 980);
      reg_('subJuta', 'penduduk Jawa, dua ribu dua puluh lima', 190, 988, 890, 1030);
      if (t >= T.pctPend) reg_('pct55', '55,6% dari Indonesia', 220, 1040, 860, 1110);
    }
  }
  // batang separuh
  if (t >= T.halfBar) {
    const k = pop(t, T.halfBar, 0.28), g = eo(seg(t, T.halfBar + 0.08, T.halfBar + 0.62));
    ctx.save(); ctx.translate(305, 1265); ctx.scale(k, k); ctx.translate(-305, -1265);
    shape(ctx, rrect(70, 1180, 470, 170, 22), { fill: COL.paper, line: 4, seed: 420, grain: 0.2, breaks: 0.08, off: [6, 5] });
    text(ctx, 'lebih dari separuh', 96, 1232, { font: '600 34px Jost', fill: COL.ink });
    shape(ctx, rrect(96, 1262, 418, 38, 19), { fill: COL.paperD, line: 3, seed: 421, grain: 0.15 });
    shape(ctx, rrect(96, 1262, Math.max(36, 418 * 0.556 * g), 38, 19), { fill: COL.coral, line: 3, seed: 422, grain: 0.2 });
    text(ctx, '55,6%', 96 + 418 * 0.556 + 16, 1292, { font: '56px Slab', fill: COL.ink });
    ctx.restore();
    if (k > 0.6) reg_('separuh', 'lebih dari separuh', 150, 1190, 460, 1240);
  }
  danu(ctx, t, {
    x: 880, dir: -1, s: 0.86, face: 'happy', look: t >= T.toleh ? [-6, -4] : [0, 0], blinks: [7.4, 14.6, 19.9],
    armB: t >= T.halfBar ? { a1: -0.5, a2: -1.1 } : { a1: 1.86, a2: 1.7 },
    sticks: [{ t0: 6.6, target: [420, 510] }, { t0: 10.0, target: [330, 770] }, { t0: 12.8, target: [650, 890] }, { t0: 15.4, target: [700, 1080] }, { t0: 18.6, target: [430, 1270] }],
  });
}

// ================================================================ P3 — sebab satu: tanah
function drawVolcano(ctx, t) {
  const u = seg(t, T.volcano, T.volcano + 0.5); if (u <= 0) return;
  const cx = 540, baseY = 1020, g = eo(u);
  ctx.save(); ctx.translate(cx, baseY); ctx.scale(1, lerp(0.2, 1, g)); ctx.translate(-cx, -baseY);
  const cone = [[cx - 350, baseY], [cx - 240, baseY - 180], [cx - 110, baseY - 400], [cx - 55, baseY - 455], [cx - 30, baseY - 495], [cx + 30, baseY - 495], [cx + 55, baseY - 455], [cx + 110, baseY - 400], [cx + 240, baseY - 180], [cx + 350, baseY]];
  shape(ctx, cone, { fill: COL.plumL, line: 5, seed: 501, grain: 0.35, breaks: 0.15, shade: [{ pts: [[cx + 70, baseY - 520], [cx + 380, baseY], [cx + 120, baseY]], color: COL.plumD, alpha: 0.55 }] });
  for (let i = 0; i < 3; i++) ink(ctx, [[cx - 210 + i * 20, baseY - 120 - i * 80], [cx, baseY - 195 - i * 80], [cx + 210 - i * 20, baseY - 120 - i * 80]], 3, { seed: 510 + i, color: COL.plumD, breaks: 0.4, taper: false });
  shape(ctx, ellipse(cx, baseY - 492, 46, 12, 20), { fill: COL.coral, line: 3, seed: 515, grain: 0.1, off: [0, 0] });
  ctx.restore();
  if (t >= T.volcano + 0.3) {
    for (let i = 0; i < 6; i++) {
      const ph = ((twos(t) * 0.32 + i * 0.17) % 1);
      const px = cx + Math.sin(i * 1.9 + ph * 3) * 46 + (i % 2 ? 26 : -22), py = baseY - 512 - ph * 210;
      const r = 20 + ph * 48, a = (1 - ph) * 0.92 * clamp((t - T.volcano - 0.3) * 3);
      shape(ctx, ellipse(px, py, r, r * 0.86, 18), { fill: COL.paper, line: 3, seed: 520 + i, grain: 0.15, alpha: a, off: [0, 0] });
    }
  }
  const lk = eo(seg(t, T.lava, T.lava + 0.9));
  if (lk > 0) {
    [[-1, 0], [1, 1]].forEach(([sd, i]) => {
      const pts = [];
      for (let j = 0; j <= 14; j++) { const v = j / 14; pts.push([cx + sd * (36 + v * 190 + Math.sin(v * 7 + i) * 14), baseY - 496 + v * 400]); }
      const P = pts.slice(0, Math.max(2, Math.round(pts.length * lk)));
      ink(ctx, P, 30, { seed: 530 + i, color: COL.coralD, taper: false, breaks: 0.05 });
      ink(ctx, P, 16, { seed: 531 + i, color: COL.coral, taper: false });
    });
    if (lk >= 1) sparkle(ctx, cx - 190, baseY - 190, 16, { fill: COL.white }), sparkle(ctx, cx + 200, baseY - 240, 13, { fill: COL.white });
  }
  if (lk > 0.3) {
    for (let i = 0; i < 16; i++) {
      const ph = ((twos(t) * 0.2 + i * 0.137) % 1);
      const ax = cx - 230 + ((i * 97) % 460) + Math.sin(i + ph * 5) * 16, ay = baseY - 470 + ph * 440;
      shape(ctx, ellipse(ax, ay, 5.5, 5.5, 8), { fill: COL.inkSoft, line: 0, grain: 0, alpha: 0.6, off: [0, 0] });
    }
  }
}
function drawSawah(ctx, t, x0, y0, w) {
  const k = eo(seg(t, T.sawah, T.sawah + 0.5)); if (k <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x0 - 12, y0 - 12, (w + 24) * k, 440); ctx.clip();
  for (let r = 0; r < 4; r++) {
    const ry = y0 + r * 80, rk = back(seg(t, T.sawahRows + r * 0.13, T.sawahRows + r * 0.13 + 0.26), 1.6);
    if (rk <= 0) continue;
    ctx.save(); ctx.translate(x0 + w / 2, ry + 30); ctx.scale(1, rk); ctx.translate(-(x0 + w / 2), -(ry + 30));
    shape(ctx, rrect(x0, ry, w, 60, 16), { fill: r % 2 ? COL.turq : '#48a9a3', line: 3.6, seed: 560 + r, grain: 0.3, breaks: 0.15 });
    for (let i = 0; i < 9; i++) { const tx0 = x0 + 34 + i * (w - 70) / 8 + (r % 2) * 14; ink(ctx, [[tx0 - 9, ry + 40], [tx0, ry + 22], [tx0 + 9, ry + 40]], 3, { seed: 570 + r * 10 + i, color: COL.turqD, taper: false }); }
    ctx.restore();
  }
  ctx.restore();
}
function drawP3(ctx, t) {
  bg(ctx, COL.avo);
  rays(ctx, 540, 1020, 24, 900, COL.avoD, { rot: 0.1, alpha: 0.18, r0: 200 });
  header(ctx, t, T.header3, 1, 'SEBAB SATU', 'Tanah');
  drawVolcano(ctx, t);
  tagCard(ctx, t, T.tagVulkanik, 'tanah vulkanik', 600, 250, { id: 'vulk', px: 44, seed: 907 });
  drawSawah(ctx, t, 60, 1075, 640);
  tagCard(ctx, t, T.tagSawah, '42% sawah Indonesia ada di Jawa', 60, 235, { id: 'sawah', px: 38, maxW: 450, seed: 908 });
  const finger = t >= T.finger1 && t < T.volcano + 0.2;
  danu(ctx, t, {
    x: 880, dir: -1, s: 0.86, face: t >= T.lava ? 'happy' : 'focus', blinks: [25.6, 29.8],
    handB: finger ? 'one' : 'open', armB: finger ? { a1: -0.85, a2: -1.35 } : { a1: 1.86, a2: 1.7 },
    sticks: [{ t0: 24.9, until: 30.9, target: [566, 660] }, { t0: 31.5, target: [520, 1150] }],
  });
}

// ================================================================ P4 — sebab dua: sejarah
function cropMedallion(ctx, t, t0, cx, cy, drawFn, label, tLabel, i) {
  const k = pop(t, t0, 0.28); if (k <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  star(ctx, 0, 0, 112, { n: 16, inner: 0.83, fill: COL.paperD, off: [0, 0], rot: i * 0.3, grain: 0.1 });
  shape(ctx, ellipse(0, 0, 92, 92, 56), { fill: COL.paper, line: 4.4, seed: 640 + i, grain: 0.25 });
  drawFn(ctx, 0.92);
  ctx.restore();
  if (t >= tLabel) {
    const k2 = pop(t, tLabel, 0.24);
    ctx.save(); ctx.translate(cx, cy + 142); ctx.scale(k2, k2);
    text(ctx, label, 0, 0, { font: '600 40px Jost', fill: COL.paper, align: 'center' });
    ctx.restore();
    if (k2 > 0.6) reg_('crop' + i, label, cx - 90, cy + 108, cx + 90, cy + 152);
  }
}
function drawP4(ctx, t) {
  bg(ctx, COL.plum);
  rays(ctx, 540, 620, 26, 900, COL.plumD, { rot: 0.07, alpha: 0.35, r0: 240 });
  header(ctx, t, T.header4, 2, 'SEBAB DUA', 'Sejarah');
  if (t >= T.year1830) {
    const k = back(seg(t, T.year1830 - 0.02, T.year1830 + 0.24), 2.1);
    ctx.save(); ctx.translate(540, 620); ctx.scale(k, k); ctx.translate(-540, -620);
    shape(ctx, rrect(190, 468, 700, 300, 26), { fill: COL.paper, line: 4.2, seed: 601, grain: 0.2, breaks: 0.1, shade: [{ pts: rect(190, 700, 700, 70), color: COL.paperD, alpha: 0.6 }] });
    text(ctx, '1830', 540, 682, { font: '200px Slab', fill: COL.ink, plate: COL.coral, off: [8, 7], align: 'center' });
    ctx.restore();
    if (k > 0.6) reg_('tahun', '1830', 240, 480, 840, 690);
  }
  cropMedallion(ctx, t, T.kopi, 205, 890, drawKopi, 'kopi', T.kopi, 0);
  cropMedallion(ctx, t, T.tebu, 540, 890, drawTebu, 'tebu', T.tebu, 1);
  cropMedallion(ctx, t, T.nila, 875, 890, drawNila, 'nila', T.nila, 2);
  tagCard(ctx, t, T.tanah, 'tanah diambil', 56, 1100, { id: 'tanah', px: 36, maxW: 300, seed: 911 });
  tagCard(ctx, t, T.tenaga, 'tenaga kerja', 372, 1100, { id: 'tenaga', px: 36, maxW: 300, seed: 912 });
  tagCard(ctx, t, T.jalan, 'jalan · pelabuhan', 690, 1100, { id: 'jalan', px: 36, maxW: 330, seed: 913 });
  if (t >= T.ship) {
    const k = back(seg(t, T.ship, T.ship + 0.3), 1.7);
    const bob = Math.sin(twos(t) * 2.4) * 4;
    ctx.save(); ctx.translate(850, 1345 + bob); ctx.scale(k * 1.05, k * 1.05); drawKapal(ctx, 1); ctx.restore();
  }
  [[560, 1520], [660, 1520], [760, 1520], [660, 1442]].forEach(([bx, by], i) => {
    const tt = T.block1 + i * 0.6; if (t < tt) return;
    const k = back(seg(t, tt, tt + 0.24), 1.8);
    ctx.save(); ctx.translate(bx + 45, by + 35); ctx.scale(k, k); ctx.translate(-(bx + 45), -(by + 35));
    shape(ctx, rrect(bx, by, 90, 70, 8), { fill: i % 2 ? COL.paper : COL.mustard, line: 3.6, seed: 620 + i, grain: 0.2 });
    sparkle(ctx, bx + 26, by + 24, 9, { fill: COL.turq });
    ctx.restore();
  });
  const finger = t >= T.finger2 && t < T.year1830 - 0.1;
  const flat = t >= T.tanah && t < T.menumpuk;
  danu(ctx, t, {
    x: 190, y: 1680, dir: 1, s: 0.83, face: flat ? 'focus' : 'happy', blinks: [39.2, 47.8],
    handB: finger ? 'two' : flat ? 'flat' : 'open',
    armB: finger ? { a1: -0.85, a2: -1.35 } : flat ? { a1: -0.32, a2: -0.62 } : { a1: 1.86, a2: 1.7 },
    sticks: [{ t0: 38.7, until: 43.9, target: [540, 590] }],
  });
}

// ================================================================ P5 — sebab tiga: kota
function signCard(ctx, t, t0, name, x, y, i) {
  const k = pop(t, t0, 0.26); if (k <= 0) return;
  ctx.save(); ctx.translate(x + 225, y + 47); ctx.scale(k, k); ctx.translate(-(x + 225), -(y + 47));
  shape(ctx, rrect(x, y, 450, 94, 18), { fill: COL.paper, line: 4, seed: 650 + i, grain: 0.2, breaks: 0.08, shade: [{ pts: rect(x, y + 74, 450, 26), color: COL.paperD, alpha: 0.6 }] });
  star(ctx, x + 48, y + 47, 19, { n: 8, inner: 0.42, fill: COL.coral, off: [0, 0], rot: twos(t) * 0.6 });
  text(ctx, name, x + 88, y + 64, { font: '54px Slab', fill: COL.ink, maxW: 330 });
  ctx.restore();
  if (k > 0.6) reg_('city' + i, name, x + 80, y + 10, x + 430, y + 80);
}
function growClip(ctx, t, t0, bx, baseY, h, fn) {
  const g = eo(seg(t, t0, t0 + 0.5)); if (g <= 0) return 0;
  ctx.save(); ctx.beginPath(); ctx.rect(bx - 30, baseY - h * g - 10, 330, h * g + 12); ctx.clip();
  fn(); ctx.restore();
  return g;
}
function drawJawaStrip(ctx, t) {
  const a = 1 - seg(t, 60.5, 61.1); if (a <= 0) return;
  const cx = 540, cy = 780, sx = 2.6, sy = 2.2;
  ctx.save(); ctx.globalAlpha = a;
  shape(ctx, rrect(60, 650, 960, 260, 26), { fill: COL.paper, line: 3.6, seed: 601, grain: 0.15, breaks: 0.1, off: [5, 4] });
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sx, sy); ctx.translate(-392, -348);
  shape(ctx, spline(MAP_JAVA, true, 6), { fill: COL.coral, line: 4.2, seed: 330, grain: 0.3, breaks: 0.08 });
  ctx.restore();
  [[T.cJakarta, 300, 340], [T.cBandung, 318, 352], [T.cSurabaya, 470, 356], [T.cYogya, 400, 362]].forEach(([tt, dx, dy], i) => {
    if (t < tt) return;
    const k = back(seg(t, tt, tt + 0.22), 2.0), px = cx + (dx - 392) * sx, py = cy + (dy - 348) * sy;
    ink(ctx, [[px, py - 16 * k], [px, py - 44 * k]], 3.2, { seed: 615 + i, taper: false });
    shape(ctx, ellipse(px, py, 17 * k, 17 * k, 20), { fill: COL.paper, line: 3.6, seed: 610 + i, grain: 0.15, off: [0, 0] });
    shape(ctx, ellipse(px, py, 8 * k, 8 * k, 14), { fill: COL.ink, line: 0, grain: 0, off: [0, 0] });
  });
  ctx.restore();
}
function drawP5(ctx, t) {
  bg(ctx, COL.blueD);
  rays(ctx, 540, 1000, 24, 900, COL.blueDD, { rot: 0.09, alpha: 0.22, r0: 240 });
  header(ctx, t, T.header5, 3, 'SEBAB TIGA', 'Kota');
  signCard(ctx, t, T.cJakarta, 'Jakarta', 70, 262, 0);
  signCard(ctx, t, T.cBandung, 'Bandung', 540, 262, 1);
  signCard(ctx, t, T.cSurabaya, 'Surabaya', 70, 384, 2);
  signCard(ctx, t, T.cYogya, 'Yogyakarta', 540, 384, 3);
  drawJawaStrip(ctx, t);

  // pabrik
  const gP = growClip(ctx, t, T.pabrik, 90, 1010, 400, () => {
    shape(ctx, rect(90, 760, 240, 250), { fill: COL.paper, line: 4.2, seed: 660, grain: 0.25, shade: [{ pts: rect(270, 760, 60, 250), color: COL.paperD, alpha: 0.6 }] });
    shape(ctx, [[90, 760], [130, 700], [170, 760], [210, 700], [250, 760], [290, 700], [330, 760]], { fill: COL.coral, line: 4, seed: 661, grain: 0.25 });
    shape(ctx, rect(284, 610, 44, 156), { fill: COL.mustard, line: 3.8, seed: 662, grain: 0.25 });
    shape(ctx, rrect(276, 596, 60, 22, 8), { fill: COL.mustardD, line: 3.4, seed: 663, grain: 0.2 });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) shape(ctx, rrect(112 + c * 70, 800 + r * 86, 52, 58, 8), { fill: COL.turq, line: 3, seed: 664 + r * 3 + c, grain: 0.2 });
    shape(ctx, rrect(196, 930, 56, 80, 10), { fill: COL.plum, line: 3.4, seed: 672, grain: 0.2 });
  });
  if (gP > 0) {
    for (let i = 0; i < 4; i++) {
      const ph = ((twos(t) * 0.3 + i * 0.25) % 1), px = 306 + Math.sin(i * 1.7 + ph * 4) * 16 + ph * 44, py = 590 - ph * 150, r = 14 + ph * 26, a = (1 - ph) * 0.85 * gP;
      shape(ctx, ellipse(px, py, r, r * 0.88, 16), { fill: COL.sea, line: 2.8, seed: 675 + i, grain: 0.12, alpha: a, off: [0, 0] });
    }
    if (gP > 0.7) tx(ctx, 'pabrik', 'pabrik', 210, 1052, { font: '600 36px Jost', fill: COL.ink });
  }
  // kampus
  const gK = growClip(ctx, t, T.kampus, 390, 1010, 330, () => {
    shape(ctx, rect(404, 800, 232, 210), { fill: COL.paper, line: 4.2, seed: 680, grain: 0.25 });
    shape(ctx, [[386, 800], [520, 704], [654, 800]], { fill: COL.mustard, line: 4.2, seed: 681, grain: 0.25 });
    shape(ctx, ellipse(520, 776, 26, 26, 20), { fill: COL.paper, line: 3.2, seed: 682, grain: 0.15 });
    [430, 486, 542, 598].forEach((cx, i) => shape(ctx, rect(cx, 812, 24, 180), { fill: COL.white, line: 3.2, seed: 684 + i, grain: 0.15 }));
    shape(ctx, rect(404, 990, 232, 22), { fill: COL.paperD, line: 3.2, seed: 690, grain: 0.2 });
    shape(ctx, rrect(500, 930, 44, 82, 8), { fill: COL.turq, line: 3.2, seed: 691, grain: 0.2 });
  });
  if (gK > 0.7) tx(ctx, 'kampus', 'kampus', 520, 1052, { font: '600 36px Jost', fill: COL.ink });
  // kantor
  const gO = growClip(ctx, t, T.kantor, 710, 1010, 380, () => {
    shape(ctx, rect(760, 640, 170, 370), { fill: COL.white, line: 4.2, seed: 695, grain: 0.2, shade: [{ pts: rect(890, 640, 40, 370), color: COL.paperD, alpha: 0.65 }] });
    shape(ctx, rect(770, 620, 150, 24), { fill: COL.mustard, line: 3.4, seed: 696, grain: 0.2 });
    for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) shape(ctx, rrect(780 + c * 46, 668 + r * 52, 32, 36, 5), { fill: r === 2 && c === 1 ? COL.mustard : COL.turq, line: 2.6, seed: 700 + r * 3 + c, grain: 0.15 });
    shape(ctx, rrect(820, 950, 50, 60, 8), { fill: COL.plum, line: 3.2, seed: 720, grain: 0.2 });
  });
  if (gO > 0.7) tx(ctx, 'kantor', 'kantor', 800, 1052, { font: '600 36px Jost', fill: COL.ink });

  // warga kecil berjalan masuk
  if (t >= T.orang) {
    const cols = [COL.coral, COL.mustard, COL.turq, COL.plumL, COL.paper, COL.avo];
    for (let i = 0; i < 6; i++) {
      const t0 = T.orang + i * 0.1, u = eo(seg(t, t0, t0 + 1.3)), to = 120 + i * 112, from = i % 2 ? 1120 : -40;
      const px = lerp(from, to, u), bob = Math.abs(Math.sin(twos(t) * 8 + i * 1.3)) * 6 * (u < 1 ? 1 : 0);
      ctx.save(); ctx.translate(px, 1136 - bob);
      shape(ctx, rrect(-14, -46, 28, 46, 9), { fill: cols[i], line: 3.2, seed: 730 + i, grain: 0.2 });
      shape(ctx, ellipse(0, -60, 14, 14, 20), { fill: COL.skin, line: 3.2, seed: 740 + i, grain: 0.15 });
      ink(ctx, [[-7, 0], [-9 + Math.sin(twos(t) * 8 + i) * 5, 12]], 3.4, { seed: 750 + i, taper: false });
      ink(ctx, [[7, 0], [9 - Math.sin(twos(t) * 8 + i) * 5, 12]], 3.4, { seed: 760 + i, taper: false });
      ctx.restore();
    }
  }
  danu(ctx, t, {
    x: 880, dir: -1, s: 0.86, face: 'happy', blinks: [55.5, 60.2, 64.9],
    armB: t >= T.kantor ? { a1: 0.15, a2: -0.35 } : { a1: 1.86, a2: 1.7 },
    sticks: [{ t0: 54.4, until: 55.1, target: [300, 308] }, { t0: 55.2, until: 55.95, target: [770, 308] }, { t0: 56.1, until: 56.8, target: [300, 430] }, { t0: 56.95, until: 57.8, target: [770, 430] }, { t0: 57.9, until: 60.9, target: [600, 800] }, { t0: 61.35, until: 62.5, target: [210, 850] }, { t0: 62.75, until: 63.5, target: [520, 850] }],
  });
}

// ================================================================ P6 — angka kepadatan
function drawP6(ctx, t) {
  bg(ctx, COL.paper);
  rays(ctx, 540, 420, 26, 700, COL.paperD, { rot: 0.06, alpha: 0.55, r0: 200 });
  if (t >= T.p6) tx(ctx, 'akibat', 'AKIBATNYA', 540, 142, { font: '600 34px Jost', track: 10 });
  if (t >= T.card1200) {
    const k = pop(t, T.card1200, 0.3);
    ctx.save(); ctx.translate(540, 400); ctx.scale(k, k); ctx.translate(-540, -400);
    shape(ctx, rrect(70, 220, 940, 360, 30), { fill: COL.white, line: 4.2, seed: 771, grain: 0.2, breaks: 0.08, shade: [{ pts: rect(70, 510, 940, 70), color: COL.paperD, alpha: 0.7 }] });
    text(ctx, '1.200', 540, 415, { font: '180px Slab', fill: COL.ink, plate: COL.coral, off: [8, 7], align: 'center', maxW: 820 });
    text(ctx, 'orang per km²', 540, 480, { font: '600 48px Jost', fill: COL.ink, align: 'center' });
    if (t >= T.srcBps) text(ctx, 'BPS · SUPAS 2025', 540, 536, { font: '500 28px Jost', fill: COL.inkSoft, align: 'center', track: 2 });
    ctx.restore();
    if (k > 0.6) {
      reg_('seribu', '1.200', 250, 240, 830, 430);
      reg_('unit', 'orang per km²', 300, 436, 780, 492);
      if (t >= T.srcBps) reg_('bps', 'BPS · SUPAS 2025', 350, 508, 730, 546);
    }
  }
  const g = eo(seg(t, T.barStart, T.barEnd));
  if (g > 0) {
    const base = 1040;
    const hT = 360 * Math.min(1, g / 0.8), hS = 45 * clamp((g - 0.55) / 0.45);
    shape(ctx, rect(210, base - hT, 180, hT), { fill: COL.coral, line: 4.2, seed: 780, grain: 0.3, breaks: 0.1, shade: [{ pts: rect(310, base - hT, 80, hT), color: COL.coralD, alpha: 0.45 }] });
    if (hS > 2) shape(ctx, rect(560, base - hS, 180, hS), { fill: COL.turq, line: 4.2, seed: 781, grain: 0.3, breaks: 0.1, shade: [{ pts: rect(660, base - hS, 80, hS), color: COL.turqD, alpha: 0.45 }] });
    ink(ctx, [[120, base], [960, base]], 4.2, { seed: 782, breaks: 0.12 });
    if (g >= 0.78) tx(ctx, 'valJawa', '1.200', 300, base - 360 - 18, { font: '56px Slab', fill: COL.ink });
    if (g >= 0.97) tx(ctx, 'valID', '150', 650, base - 45 - 14, { font: '46px Slab', fill: COL.ink });
    tx(ctx, 'lblJawa', 'Jawa', 300, 1092, { font: '600 38px Jost', fill: COL.ink });
    tx(ctx, 'lblID', 'rata-rata Indonesia', 650, 1092, { font: '600 34px Jost', fill: COL.ink });
  }
  tagCard(ctx, t, T.tag8x, '8× rata-rata', 640, 1190, { id: 'kali8', px: 46, align: 'center', seed: 914 });
  danu(ctx, t, {
    x: 180, y: 1680, dir: 1, s: 0.88, face: t >= T.toleh2 ? 'curious' : 'happy', look: t >= T.toleh2 ? [6, -5] : [0, 0], blinks: [68.4, 73.2],
    armB: t >= T.flatHand ? { a1: -0.42, a2: -0.9 } : { a1: 1.86, a2: 1.7 },
    sticks: [{ t0: 67.6, target: [560, 400] }, { t0: T.flatHand, target: [612, 1000] }],
  });
}

// ================================================================ P7 — penutup sebab
function medallionBig(ctx, t, t0, cx, cy, drawFn, label, tLabel, i) {
  const k = pop(t, t0, 0.28); if (k <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  star(ctx, 0, 0, 142, { n: 16, inner: 0.83, fill: COL.paperD, off: [0, 0], rot: i * 0.25, grain: 0.1 });
  shape(ctx, ellipse(0, 0, 116, 116, 60), { fill: COL.paper, line: 4.8, seed: 800 + i, grain: 0.25 });
  drawFn(ctx, 1.28);
  ctx.restore();
  if (t >= tLabel) {
    const k2 = pop(t, tLabel, 0.24);
    ctx.save(); ctx.translate(cx, cy + 208); ctx.scale(k2, k2);
    text(ctx, label, 0, 0, { font: '600 46px Jost', fill: COL.paper, align: 'center' });
    ctx.restore();
    if (k2 > 0.6) reg_('lbl' + i, label, cx - 110, cy + 170, cx + 110, cy + 216);
  }
}
function drawP7(ctx, t) {
  bg(ctx, COL.plumL);
  rays(ctx, 540, 360, 28, 820, COL.plum, { rot: 0.05, alpha: 0.35, r0: 140 });
  if (t >= T.p7) tx(ctx, 'jadi', 'JADI, KALAU JAWA PADAT', 540, 158, { font: '600 30px Jost', track: 7, fill: COL.paper });
  if (t >= T.title7) {
    const k = pop(t, T.title7, 0.3);
    ctx.save(); ctx.translate(540, 300); ctx.scale(k, k);
    text(ctx, 'Bukan kebetulan', 0, 0, { font: '96px Slab', fill: COL.paper, plate: COL.ink, off: [5, 4], align: 'center', maxW: 960 });
    ctx.restore();
    if (k > 0.6) reg_('bukan', 'Bukan kebetulan', 70, 220, 1010, 320);
  }
  if (t >= T.title7 + 0.5) [[200, T.ikon1], [540, T.ikon2], [880, T.ikon3]].forEach(([cx, tt]) => {
    if (t >= tt) return;
    const a = ss(seg(t, T.title7 + 0.5, T.title7 + 1.0)) * 0.55;
    ink(ctx, ellipse(cx, 700, 112, 112, 48), 4, { closed: true, color: COL.paper, alpha: a, breaks: 0.45, seed: 795 + cx });
    sparkle(ctx, cx, 700, 18, { fill: COL.paper, alpha: a });
  });
  medallionBig(ctx, t, T.ikon1, 200, 700, drawGunung, 'subur', T.labelSubur, 0);
  medallionBig(ctx, t, T.ikon2, 540, 700, drawKapal, 'sejarah', T.labelSejarah, 1);
  medallionBig(ctx, t, T.ikon3, 880, 700, drawGedung, 'kota', T.labelKota, 2);
  sparkle(ctx, 120, 460, 20, { fill: COL.paper }); sparkle(ctx, 960, 480, 16, { fill: COL.mustard }); sparkle(ctx, 340, 960, 14, { fill: COL.paper });
  const nod = t >= T.anggguk ? Math.sin(Math.PI * seg(t, T.anggguk, T.anggguk + 0.5)) * 10 : 0;
  danu(ctx, t, {
    x: 540, y: 1690 + nod, dir: 1, s: 0.88, face: 'happy', blinks: [77.2, 81.4], look: [-4, 2], stickLen: 390,
    armB: { a1: 1.86, a2: 1.7 },
    sticks: [{ t0: T.ikon1 + 0.05, target: [200, 700] }, { t0: T.ikon2 + 0.05, target: [540, 700] }, { t0: T.ikon3 + 0.05, target: [860, 700] }],
  });
}

// ================================================================ P8 — kartu penutup
function drawP8(ctx, t) {
  bg(ctx, COL.paper);
  rays(ctx, 500, 430, 30, 560, COL.mustard, { rot: 0.12, alpha: 0.16, r0: 130 });
  tx(ctx, 'k8', 'FAKTA PULAU JAWA', 470, 320, { font: '700 80px Oleo', fill: COL.coral, rot: -0.03, maxW: 760 });
  ctx.save(); ctx.translate(500, 500); ctx.scale(1, 1);
  text(ctx, 'Kenapa', 0, 0, { font: '144px Slab', fill: COL.ink, plate: COL.mustard, off: [7, 6], align: 'center' });
  ctx.restore();
  text(ctx, 'Jawa Padat?', 500, 660, { font: '144px Slab', fill: COL.ink, plate: COL.mustard, off: [7, 6], align: 'center', maxW: 900 });
  reg_('t8', 'Kenapa Jawa Padat?', 60, 350, 940, 680);
  ink(ctx, [[230, 720], [770, 720]], 4, { seed: 851, breaks: 0.2 });
  tx(ctx, 'c8', 'Gaya Mid-century Cartoon dari Lemo-Opuscar (CC BY-NC 4.0).', 470, 770, { font: '400 25px Jost', fill: COL.inkSoft, maxW: 860, pass: true });
  tx(ctx, 'c8b', 'Diubah: naskah, peta, tokoh Danu, VO, skor.', 470, 806, { font: '400 25px Jost', fill: COL.inkSoft, maxW: 860, pass: true });
  sparkle(ctx, 110, 640, 22, { fill: COL.coral }); sparkle(ctx, 930, 560, 16, { fill: COL.turq }); sparkle(ctx, 150, 880, 14, { fill: COL.turq });
  const lg = globalThis.LOGO;
  if (lg && lg.complete && lg.naturalWidth) { const sw = 140, sh = sw * lg.naturalHeight / lg.naturalWidth; ctx.drawImage(lg, 1030 - sw, 70, sw, sh); }
  const wave = t < T.waveEnd ? (Math.floor(twos(t) * 4) % 2 ? { a1: -0.55, a2: -1.3 } : { a1: -0.22, a2: -0.95 }) : { a1: 1.86, a2: 1.7 };
  danu(ctx, t, { x: 800, dir: -1, s: 0.82, y: 1665, face: 'happy', handB: 'open', armB: wave, look: [-4, 0], blinks: [] });
}

// ================================================================ renderer + wipe
const DRAW = { 1: drawP1, 2: drawP2, 3: drawP3, 4: drawP4, 5: drawP5, 6: drawP6, 7: drawP7, 8: drawP8 };
const pageAt = t => PAGES.find(p => t >= p.t0 && t < p.t1) || PAGES[PAGES.length - 1];

export function renderFilm(ctx, t, Q) {
  setClock(t);
  TXT = [];
  const p = pageAt(t);
  const idx = PAGES.indexOf(p);
  if (p.wipe && t >= p.wipe[0] && t < p.wipe[1]) {
    const prev = PAGES[idx - 1], k = eio(seg(t, p.wipe[0], p.wipe[1])), x = W * (1 - k);
    ctx.save(); DRAW[prev.id](ctx, Math.min(t, prev.t1 - 1e-3)); TXT = []; ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W - x + 2, H); ctx.clip(); DRAW[p.id](ctx, t); ctx.restore();
    ink(ctx, [[x, -10], [x, H + 10]], 7, { seed: 990, breaks: 0.1 });
  } else {
    DRAW[p.id](ctx, t);
  }
  paperFinish(ctx, W, H, 1);
  if (!(Q && Q.has('nosubs'))) subtitle(ctx, t);
}
