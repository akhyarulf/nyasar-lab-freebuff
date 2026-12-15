// main.js — "Ke Mana Isi Klosetmu Pergi?" gaya Blueprint, di mesin Lemo (Canvas 2D, kontrak halaman Lemo).
// Port langsung dari videos/uji-blueprint-kloset/Video.tsx (Remotion). Semua waktu, kamera, teks, label, dan event
// ada di timeline.mjs (satu sumber). Halaman ini hanya menggambar keadaan pada detik t.
// Kontrak: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS(t).
import { COLS, CUES, DIM, EVENTS, HEAD, LABELS, NOTE_LINES, PARTS, SH, STAMP, SW, T, TEXTS as SHEET_TEXTS, camAt, DUR } from './timeline.mjs';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eio = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const ei = (u) => Math.pow(clamp(u), 3);

const cv = document.getElementById('c');
const W = window.innerWidth, H = window.innerHeight;
cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');

const LINE = '#E7F0F9';
const RED = '#C63A2C';
const FAMS = { hand: 'Architects', tech: 'B612', mono: 'B612Mono' };

// ---------------------------------------------------------------- aset
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('gagal memuat ' + src)); i.src = src; });
await Promise.all(['400 40px Architects', '400 40px B612', '700 40px B612', '400 40px B612Mono'].map((s) => document.fonts.load(s)));
const [paper, logo0] = await Promise.all([loadImg('assets/kertas.png'), loadImg('assets/logo.png')]);
// logo diwarnai putih (invert + grayscale) sekali di awal, lalu digambar dengan blend "screen"
const logo = document.createElement('canvas'); logo.width = 208; logo.height = 208;
{
  const lc = logo.getContext('2d');
  lc.filter = 'invert(1) grayscale(1) brightness(1.5) contrast(1.2)';
  const sc = Math.min(208 / logo0.width, 208 / logo0.height);
  lc.drawImage(logo0, (208 - logo0.width * sc) / 2, (208 - logo0.height * sc) / 2, logo0.width * sc, logo0.height * sc);
}

// ---------------------------------------------------------------- geometri lembar (satuan lembar 1200x2600)
const TANK = { x0: 420, y0: 880, x1: 840, y1: 1220, ix0: 448, iy0: 908, ix1: 812, iy1: 1192 };
const WELL = { x0: 130, y0: 760, x1: 300, y1: 1560, ix0: 156, ix1: 274, wy: 1290, iy1: 1556 };
const TRENCH = { x0: 880, y0: 1100, x1: 1120, y1: 1310 };
const tankOuter = `M ${TANK.x0} ${TANK.y0} H ${TANK.x1} V ${TANK.y1} H ${TANK.x0} Z`;
const tankInner = `M ${TANK.ix0} ${TANK.iy0} H ${TANK.ix1} V ${TANK.iy1} H ${TANK.ix0} Z`;
const ringTank = `${tankOuter} ${tankInner}`;
const wellOuter = `M ${WELL.x0} ${WELL.y0} H ${WELL.x1} V ${WELL.y1} H ${WELL.x0} Z`;
const wellInner = `M ${WELL.ix0} 764 H ${WELL.ix1} V ${WELL.iy1} H ${WELL.ix0} Z`;
const ringWell = `${wellOuter} ${wellInner}`;
const trenchRect = `M ${TRENCH.x0} ${TRENCH.y0} H ${TRENCH.x1} V ${TRENCH.y1} H ${TRENCH.x0} Z`;
const OUT_PATH = [[786, 1030], [786, 1017], [903, 1017], [903, 1163], [1108, 1163]];
const BAD_PATH = [[1004, 1312], [1004, 1392], [764, 1420], [528, 1440], [332, 1450], [274, 1462], [232, 1472]];

// ---------------------------------------------------------------- perkakas gambar
const P2D = new Map();
const path = (d) => { let p = P2D.get(d); if (!p) { p = new Path2D(d); P2D.set(d, p); } return p; };
const svgPathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
const LEN = new Map();
const dlen = (d) => { let l = LEN.get(d); if (l === undefined) { svgPathEl.setAttribute('d', d); l = svgPathEl.getTotalLength(); LEN.set(d, l); } return l; };

// garis yang "digambar" (t0..t0+dur); dash tetap = muncul dengan fade
function ln(c, d, o, t, k) {
  const { t0, dur = 0.6, w = 2, c: col = LINE, op = 1, dash, fade = 0.2 } = o;
  if (t < t0) return;
  c.save();
  c.lineWidth = w * k; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  const p = path(d);
  if (dash) {
    c.setLineDash(String(dash).split(/\s+/).map(Number));
    c.globalAlpha = op * clamp((t - t0) / fade);
    c.stroke(p);
  } else {
    const u = clamp((t - t0) / Math.max(0.01, dur));
    if (u > 0) {
      const L = dlen(d) || 1;
      c.setLineDash([L, L]); c.lineDashOffset = L * (1 - u);
      c.globalAlpha = op;
      c.stroke(p);
    }
  }
  c.restore();
}

// teks pada lembar; ditulis kiri ke kanan (wipe) seperti plotter; nib = ujung pulpen
function txt(c, o, t, mul = 1) {
  const { x, y, size, text, font = 'hand', ls = 0, weight, t0, dur = 0.45, c: col = LINE, op = 1, center = false, nib = false } = o;
  if (t < t0) return;
  const p = clamp((t - t0) / Math.max(0.01, dur));
  c.save();
  c.font = `${weight || 400} ${size}px ${FAMS[font]}`;
  c.letterSpacing = `${ls}px`;
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col;
  const width = c.measureText(text).width;
  const left = center ? x - width / 2 : x;
  const baseY = y + size * 0.80;
  c.globalAlpha = op * mul;
  if (p < 1) { c.beginPath(); c.rect(left - 4, y - 4, (width + 8) * p + 4, size * 1.3 + 8); c.clip(); }
  c.fillText(text, left, baseY);
  c.restore();
  if (nib && p < 1) {
    const estW = [...text].length * (0.56 * size + ls) + 6;
    c.save(); c.globalAlpha = 0.95 * mul; c.shadowColor = 'rgba(214,232,255,0.85)'; c.shadowBlur = 18; c.fillStyle = '#FFFFFF';
    c.beginPath(); c.arc(x + p * estW, y + size * 0.42 + 5, 5, 0, Math.PI * 2); c.fill(); c.restore();
  }
}

const dot = (c, x, y, r, col = LINE, a = 1) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.restore(); };
const seg = (c, x1, y1, x2, y2, col = LINE, w = 2, a = 1) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); };
const strokeP = (c, d, col, w, a = 1) => { c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(path(d)); c.restore(); };
const fillP = (c, d, col, a = 1) => { c.save(); c.globalAlpha = a; c.fillStyle = col; c.fill(path(d)); c.restore(); };

function rrect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
}

const wave = (y, x0, x1, amp = 4, wl = 30, phase = 0) => {
  let d = `M ${x0} ${y.toFixed(2)}`;
  for (let x = x0; x < x1 - 0.5; x += wl / 2) {
    const nx = Math.min(x1, x + wl / 2);
    const cy = y + Math.sin(((x - x0) / wl) * Math.PI + phase) * amp;
    d += ` Q ${((x + nx) / 2).toFixed(1)} ${cy.toFixed(2)} ${nx.toFixed(1)} ${y.toFixed(2)}`;
  }
  return d;
};
const ptOn = (pts, u) => {
  const sg = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); sg.push(l); total += l; }
  let d = clamp(u) * total;
  for (let i = 0; i < sg.length; i++) {
    if (d <= sg[i] || i === sg.length - 1) { const r = sg[i] ? clamp(d / sg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r]; }
    d -= sg[i];
  }
  return [pts[0][0], pts[0][1]];
};
const polyD = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');

// occluder: tutup arsir tanah di balik benda dengan tekstur kertas yang sama
function oc(c, t0, t, d, rect) {
  if (t < t0) return;
  c.save(); c.clip(path(d || `M ${rect[0]} ${rect[1]} h ${rect[2]} v ${rect[3]} h ${-rect[2]} Z`));
  c.drawImage(paper, 0, 0, SW, SH); c.restore();
}

// ---------------------------------------------------------------- pola arsir (dulu <pattern> SVG; kini digambar di clip)
function fillHatch(c, fullH) {
  c.save(); c.beginPath(); c.rect(64, 760, 1072, fullH); c.clip();
  c.strokeStyle = LINE; c.lineWidth = 1.5; c.globalAlpha = 0.5; c.lineCap = 'round';
  const st = 26 * Math.SQRT2;
  for (let q = Math.floor((64 + 760) / st) * st; q <= 1136 + 1700; q += st) {
    c.beginPath(); c.moveTo(q - 760, 760); c.lineTo(q - 1700, 1700); c.stroke();
  }
  c.restore();
}
function fillConcrete(c, d1, a, x0, y0, x1, y1) {
  if (a <= 0) return;
  c.save(); c.beginPath(); c.clip(path(d1), 'evenodd'); c.strokeStyle = LINE; c.fillStyle = LINE; c.lineWidth = 1.1;
  c.globalAlpha = a * 0.42;
  for (let s = Math.ceil((x0 - y1) / 22) * 22; s <= x1 - y0; s += 22) { c.beginPath(); c.moveTo(x0, x0 - s); c.lineTo(x1, x1 - s); c.stroke(); }
  for (let s = Math.ceil((x0 + y0) / 22) * 22; s <= x1 + y1; s += 22) { c.beginPath(); c.moveTo(x0, s - x0); c.lineTo(x1, s - x1); c.stroke(); }
  c.globalAlpha = a * 0.5;
  for (let gx = Math.floor(x0 / 22) * 22 + 4; gx <= x1; gx += 22) for (let gy = Math.floor(y0 / 22) * 22 + 4; gy <= y1; gy += 22) { c.beginPath(); c.arc(gx, gy, 1.1, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
function fillKerak(c) {
  c.save(); c.beginPath(); c.rect(TANK.ix0, TANK.iy0, TANK.ix1 - TANK.ix0, 42); c.clip();
  c.strokeStyle = LINE; c.lineCap = 'round';
  for (let ty = Math.floor(TANK.iy0 / 14) * 14; ty < TANK.iy0 + 42; ty += 14) for (let tx = Math.floor(TANK.ix0 / 34) * 34; tx < TANK.ix1; tx += 34) {
    c.globalAlpha = 0.62; c.lineWidth = 2.2; c.beginPath(); c.moveTo(tx, ty + 7); c.lineTo(tx + 19, ty + 7); c.stroke();
    c.globalAlpha = 0.4; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx + 24, ty + 12); c.lineTo(tx + 32, ty + 12); c.stroke();
  }
  c.restore();
}
function fillEndapan(c, top) {
  if (TANK.iy1 - top <= 0) return;
  c.save(); c.beginPath(); c.rect(TANK.ix0, top, TANK.ix1 - TANK.ix0, TANK.iy1 - top); c.clip();
  c.fillStyle = LINE; c.strokeStyle = LINE; c.lineWidth = 1.2; c.lineCap = 'round';
  for (let ty = Math.floor(top / 12) * 12; ty < TANK.iy1; ty += 12) for (let tx = Math.floor(TANK.ix0 / 14) * 14; tx < TANK.ix1; tx += 14) {
    c.globalAlpha = 0.68; c.beginPath(); c.arc(tx + 3, ty + 3, 1.7, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 0.55; c.beginPath(); c.arc(tx + 10, ty + 8, 1.3, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 0.45; c.beginPath(); c.moveTo(tx + 8, ty + 2); c.lineTo(tx + 12, ty + 3); c.stroke();
  }
  c.restore();
}
function fillKerikil(c, a) {
  if (a <= 0) return;
  c.save(); c.beginPath(); c.clip(path(trenchRect)); c.strokeStyle = LINE;
  for (let ty = Math.floor(TRENCH.y0 / 28) * 28; ty < TRENCH.y1; ty += 28) for (let tx = Math.floor(TRENCH.x0 / 30) * 30; tx < TRENCH.x1; tx += 30) {
    const C = [[7, 8, 3.1, 1.4, 0.6], [21, 6, 2.2, 1.2, 0.5], [14, 20, 3.4, 1.4, 0.55], [26, 22, 1.9, 1.1, 0.45]];
    for (const [cx, cy, r, w, op] of C) { c.globalAlpha = a * op; c.lineWidth = w; c.beginPath(); c.arc(tx + cx, ty + cy, r, 0, Math.PI * 2); c.stroke(); }
  }
  c.restore();
}
function fillAir(c, a) {
  if (a <= 0) return;
  c.save(); c.beginPath(); c.rect(WELL.ix0 + 2, WELL.wy, WELL.ix1 - WELL.ix0 - 4, WELL.iy1 - WELL.wy - 2); c.clip();
  c.strokeStyle = LINE; c.lineWidth = 1.5; c.lineCap = 'round'; c.globalAlpha = a * 0.42;
  for (let ty = Math.floor(WELL.wy / 13) * 13; ty < WELL.iy1; ty += 13) for (let tx = Math.floor(WELL.ix0 / 40) * 40; tx < WELL.ix1; tx += 40) {
    c.beginPath(); c.moveTo(tx, ty + 7); c.lineTo(tx + 22, ty + 7); c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------- subtitle layar: catatan gambar NOTE
function subtitle(c, t) {
  const q = CUES.find((x) => t >= x.t0 && t <= x.t1);
  if (!q) return;
  const p = clamp((t - q.t0) / 0.35);
  const b = q.box;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  // panel
  rrect(c, b.x, b.y, b.w, b.h, 3); c.fillStyle = 'rgba(9,21,50,0.72)'; c.fill();
  c.lineWidth = 2.5; c.strokeStyle = 'rgba(233,242,251,0.95)'; c.stroke();
  rrect(c, b.x + 2.5, b.y + 2.5, b.w - 5, b.h - 5, 2); c.lineWidth = 1.5; c.strokeStyle = 'rgba(233,242,251,0.62)'; c.stroke();
  // sel kiri
  c.lineWidth = 1.5; c.strokeStyle = 'rgba(233,242,251,0.8)'; c.beginPath(); c.moveTo(b.x + 88, b.y); c.lineTo(b.x + 88, b.y + b.h); c.stroke();
  c.fillStyle = LINE; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.font = '400 12px B612Mono'; c.letterSpacing = '1.6px'; c.globalAlpha = 0.85;
  c.fillText('NOTE', b.x + 44, b.y + b.h / 2 - 9);
  c.globalAlpha = 1; c.letterSpacing = '0px'; c.font = '700 27px B612Mono';
  c.fillText(String(q.n).padStart(2, '0'), b.x + 44, b.y + b.h / 2 + 21);
  // teks catatan (wipe kiri ke kanan)
  c.textAlign = 'left'; c.font = '400 32px Architects'; c.fillStyle = '#F2F8FE';
  if (p < 1) { c.beginPath(); c.rect(b.x + 102, b.y + 10, (b.w - 126) * p + 2, b.h - 20); c.clip(); }
  q.lines.forEach((line, i) => c.fillText(line, b.x + 104, b.y + 20 + 32 * 0.80 + i * 44));
  c.restore();
  // sudut kecil di bawah panel (penanda catatan)
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = 'rgba(233,242,251,0.85)';
  c.fillRect(b.x + 22, b.y + b.h - 1, 2, 16); c.fillRect(b.x + 22, b.y + b.h + 14, 26, 2);
  c.restore();
}

// ---------------------------------------------------------------- film
function render(t) {
  const cam = camAt(t);
  const k = Math.pow(cam.z, -0.35);
  const tx = W / 2 - cam.x * cam.z + cam.bx;
  const ty = H / 2 - cam.y * cam.z + cam.by;

  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.letterSpacing = '0px';

  // latar
  const gr = ctx.createRadialGradient(W / 2, H * 0.35, 0, W / 2, H * 0.35, H * 0.75);
  gr.addColorStop(0, '#1a222b'); gr.addColorStop(0.55, '#10151b'); gr.addColorStop(1, '#0b0f14');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);

  // bayangan lembar + klip sudut bulat
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.62)'; ctx.shadowBlur = 80 * cam.z; ctx.shadowOffsetY = 26 * cam.z;
  ctx.fillStyle = '#1b3a74'; rrect(ctx, tx, ty, SW * cam.z, SH * cam.z, 12 * cam.z); ctx.fill();
  ctx.restore();
  ctx.save();
  rrect(ctx, tx, ty, SW * cam.z, SH * cam.z, 12 * cam.z); ctx.clip();
  ctx.translate(tx, ty); ctx.scale(cam.z, cam.z);

  // kertas
  ctx.drawImage(paper, 0, 0, SW, SH);

  const L = (d, o) => ln(ctx, d, o, t, k);
  const Txt = (o) => txt(ctx, o, t);

  // ======== isi lembar (dulu <svg>) ========
  // bingkai lembar
  L('M 38 38 H 1162 V 2562 H 38 Z', { t0: 0.0, dur: 0.55, w: 2.2, op: 0.9 });
  L('M 50 50 H 1150 V 2550 H 50 Z', { t0: 0.15, dur: 0.6, w: 0.9, op: 0.6 });
  ctx.save();
  ctx.globalAlpha = clamp((t - 0.35) / 0.4) * 0.55; ctx.fillStyle = LINE; ctx.font = '400 14px B612Mono'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  'ABCDEFGH'.split('').forEach((ch, i) => {
    ctx.save(); ctx.translate(42, 212 + i * 300); ctx.rotate(-Math.PI / 2); ctx.fillText(ch, 0, 0); ctx.restore();
    ctx.save(); ctx.translate(1158, 212 + i * 300); ctx.rotate(Math.PI / 2); ctx.fillText(ch, 0, 0); ctx.restore();
  });
  for (let i = 0; i < 6; i++) { ctx.fillText(String(i + 1), 150 + i * 180, 48); ctx.fillText(String(i + 1), 150 + i * 180, 2552); }
  ctx.restore();
  L('M 104 400 H 1136', { t0: 0.3, dur: 0.6, w: 1.4, op: 0.7 });
  L('M 76 1734 H 1136', { t0: 1.5, dur: 0.6, w: 1.2, op: 0.55 });

  // arsir tanah (tumbuh dari atas)
  const hp = eio(clamp((t - T.arsirTanah) / 1.9));
  fillHatch(ctx, hp * 940);

  // rumah & kloset
  L('M 536 590 L 825 466 L 1100 590', { t0: 1.75, dur: 0.5, w: 3 });
  L('M 574 583 L 825 486 L 1064 583', { t0: 1.95, dur: 0.5, w: 1.6, op: 0.85 });
  L('M 540 590 H 1096', { t0: 2.3, dur: 0.35, w: 2.4 });
  L('M 580 590 V 760', { t0: 2.15, dur: 0.35, w: 3 });
  L('M 1060 590 V 760', { t0: 2.25, dur: 0.35, w: 3 });
  L('M 654 760 V 648 H 716 V 760', { t0: 2.45, dur: 0.45, w: 2 });
  L('M 896 618 H 984 V 680 H 896 Z', { t0: 2.6, dur: 0.45, w: 2 });
  L('M 940 618 V 680 M 896 649 H 984', { t0: 2.8, dur: 0.3, w: 1.4, op: 0.85 });
  // kloset
  L('M 600 664 H 636 V 712 H 600 Z', { t0: T.toilet, dur: 0.35, w: 2.4 });
  L('M 636 700 H 700 C 700 724 686 740 668 744 H 648 C 640 736 636 720 636 700 Z', { t0: T.toilet + 0.18, dur: 0.45, w: 2.6 });
  L('M 644 706 H 694', { t0: T.toilet + 0.4, dur: 0.2, w: 1.4, op: 0.85 });
  L('M 652 744 L 648 760 M 676 744 L 680 760', { t0: T.toilet + 0.45, dur: 0.22, w: 2 });
  // garis tanah
  L('M 64 760 H 1136', { t0: T.tanah, dur: 0.8, w: 3.2 });

  // pipa masuk (kloset -> tangki)
  oc(ctx, T.pipa, t, null, [646, 760, 16, 148]);
  L('M 646 760 V 908', { t0: T.pipa, dur: 1.2, w: 2.4 });
  L('M 662 760 V 908', { t0: T.pipa, dur: 1.2, w: 2.4 });

  // tangki septik
  L('M 630 852 V 1248', { t0: T.tengahTangki, dur: 0.45, w: 1.2, op: 0.6, dash: '34 8 8 8' });
  L('M 392 1050 H 868', { t0: T.tengahTangki + 0.2, dur: 0.45, w: 1.2, op: 0.6, dash: '34 8 8 8' });
  oc(ctx, T.kotakTangki, t, tankOuter);
  oc(ctx, T.kotakTangki, t, tankInner);
  fillConcrete(ctx, ringTank, clamp((t - T.dindingBeton) / 0.4), 420, 880, 840, 1220);
  L(tankOuter, { t0: T.kotakTangki, dur: 1.4, w: 3.2 });
  L(tankInner, { t0: T.kotakTangki + 0.7, dur: 1.1, w: 2 });
  // tutup periksa
  oc(ctx, T.kotakTangki + 1.0, t, null, [716, 862, 90, 30]);
  L('M 716 892 V 862 H 806 V 892', { t0: T.kotakTangki + 1.0, dur: 0.5, w: 2.4 });
  L('M 744 866 H 778', { t0: T.kotakTangki + 1.3, dur: 0.25, w: 1.4, op: 0.8 });

  // isi tangki, terbuka oleh garis potong A-A
  const sweep = clamp((t - T.sapuPotong) / (T.potongSelesai - T.sapuPotong)) * (TANK.ix1 - TANK.ix0);
  const sweepShow = t >= T.sapuPotong && t < T.potongSelesai + 0.45;
  const sweepOp = t < T.potongSelesai ? 1 : clamp(1 - (t - T.potongSelesai) / 0.45);
  let top = 1128;
  if (t >= T.turunLumpur) top = 1128 + 40 * eio(clamp((t - T.turunLumpur) / (T.turunSelesai - T.turunLumpur)));
  if (t >= T.lumpurNaik) top = 1168 + (990 - 1168) * ei(clamp((t - T.lumpurNaik) / (T.lumpurPenuh - T.lumpurNaik)));

  ctx.save();
  ctx.beginPath(); ctx.rect(TANK.ix0, TANK.iy0, Math.max(0, sweep), TANK.iy1 - TANK.iy0); ctx.clip();
  fillKerak(ctx);
  for (let i = 0; i < 5; i++) {
    const bx = 466 + i * 68, by = 918 + (i % 2) * 8 + Math.sin(t * 0.9 + i * 1.7) * 2.2;
    ctx.save(); ctx.globalAlpha = 0.8; ctx.strokeStyle = LINE; ctx.lineWidth = 1.6 * k; ctx.beginPath(); ctx.ellipse(bx, by, 26 - (i % 2) * 5, 9 - (i % 2) * 1.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  strokeP(ctx, wave(950, TANK.ix0, TANK.ix1, 4.5, 36, 0.4), LINE, 1.7 * k, 0.9);
  strokeP(ctx, wave(1006, 466, 640, 4, 30, 0.2 + t * 0.6), LINE, 1.3 * k, 0.32);
  strokeP(ctx, wave(1052, 560, 760, 4, 30, 1.1 - t * 0.5), LINE, 1.3 * k, 0.32);
  strokeP(ctx, wave(1098, 470, 660, 3.4, 30, 2.0 + t * 0.55), LINE, 1.3 * k, 0.28);
  fillEndapan(ctx, top);
  strokeP(ctx, wave(top, TANK.ix0, TANK.ix1, 3.6, 32, 1.3), LINE, 1.8 * k, 0.92);
  ctx.restore();

  if (sweepShow) {
    const sx = TANK.ix0 + sweep;
    seg(ctx, sx, 872, sx, 1232, '#FFFFFF', 3.4 * k, sweepOp);
    seg(ctx, sx - 14, 872, sx + 14, 872, '#FFFFFF', 3 * k, sweepOp);
    seg(ctx, sx - 14, 1232, sx + 14, 1232, '#FFFFFF', 3 * k, sweepOp);
    ctx.save(); ctx.globalAlpha = sweepOp; ctx.fillStyle = LINE; ctx.font = '700 22px B612Mono'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('A', sx + 20, 884); ctx.fillText('A', sx + 20, 1252); ctx.restore();
    dot(ctx, sx, 950, 4, '#FFFFFF', sweepOp); dot(ctx, sx, 1190, 4, '#FFFFFF', sweepOp);
  }
  // partikel endapan yang turun
  for (let i = 0; i < 14; i++) {
    const u = clamp((t - (12.55 + i * 0.065)) / 0.6);
    if (u <= 0 || u >= 1) continue;
    const x0 = 468 + ((i * 53) % 326), y0 = 990 + ((i * 37) % 110);
    const y = y0 + (top - 8 - y0) * ei(u);
    dot(ctx, x0 + Math.sin(u * 6 + i) * 3, y, 2.3, LINE, 0.75 * Math.sin(Math.PI * clamp(u * 0.95 + 0.05)));
  }
  // bakteri anaerob
  if (t >= T.bakteri) {
    for (let i = 0; i < 9; i++) {
      const a = clamp((t - (T.bakteri + i * 0.05)) / 0.3);
      if (a <= 0) continue;
      const x = 472 + ((i * 47) % 310) + Math.sin(t * 3 + i * 1.3) * 2.2;
      const y = Math.min(1184, top + 14 + ((i * 11) % 26)) + Math.cos(t * 2.4 + i) * 1.4;
      ctx.save(); ctx.translate(x, y); ctx.rotate(((i * 37) % 60 - 30) * Math.PI / 180); ctx.globalAlpha = a;
      ctx.strokeStyle = LINE; ctx.lineWidth = 2.1 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.stroke();
      ctx.fillStyle = LINE; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  // aliran cairan ke pipa keluar
  if (t >= 20.0) {
    const a = clamp((t - 20.0) / 0.4) * 0.75;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = LINE; ctx.lineWidth = 1.8 * k; ctx.lineCap = 'round';
    ctx.setLineDash([12, 9]); ctx.lineDashOffset = -((t * 46) % 21); ctx.beginPath(); ctx.moveTo(600, 966); ctx.lineTo(748, 966); ctx.stroke(); ctx.restore();
    strokeP(ctx, 'M 748 958 L 762 966 L 748 974', LINE, 2.2 * k, a);
  }

  // kedap (dinding ganda + sudut terkunci)
  if (t >= T.kedap) {
    const gop = clamp((t - T.kedap) / 0.5) * (0.75 + 0.2 * Math.sin(t * 5));
    ln(ctx, tankOuter, { t0: T.kedap, dur: 0.55, w: 5.5, op: gop }, t, k);
    ln(ctx, 'M 408 902 L 420 880 M 852 902 L 840 880 M 408 1198 L 420 1220 M 852 1198 L 840 1220', { t0: T.kedap + 0.2, dur: 0.35, w: 2.2, op: gop }, t, k);
  }

  // pipa keluar
  oc(ctx, 20.0, t, null, [774, 935, 24, 94]);
  L('M 774 935 V 1029 M 798 935 V 1029', { t0: 20.0, dur: 0.45, w: 2.4 });
  L('M 774 935 H 798', { t0: 20.15, dur: 0.2, w: 2.4 });
  oc(ctx, 20.25, t, null, [774, 1005, 141, 24]);
  L('M 798 1005 H 915 M 798 1029 H 915', { t0: 20.25, dur: 0.5, w: 2.4 });

  // bidang resapan
  oc(ctx, T.resapan, t, trenchRect);
  fillKerikil(ctx, clamp((t - T.resapan) / 1.4) * 0.9);
  L(trenchRect, { t0: T.resapan, dur: 0.8, w: 3 });
  L('M 880 1100 L 880 1310', { t0: T.resapan, dur: 0.8, w: 3 });

  // pipa turun + pipa berlubang
  oc(ctx, 20.6, t, null, [891, 1029, 24, 147]);
  L('M 891 1029 V 1152 M 915 1029 V 1152', { t0: 20.6, dur: 0.45, w: 2.4 });
  oc(ctx, T.resapan, t, null, [891, 1152, 221, 24]);
  L('M 891 1152 H 1112', { t0: 21.4, dur: 0.5, w: 2.4 });
  L('M 891 1176 H 1112', { t0: 21.6, dur: 0.5, w: 2.4, dash: '16 10' });
  L('M 1112 1152 V 1176', { t0: 21.9, dur: 0.2, w: 2.4 });

  // panah rembesan dari bidang resapan ke tanah
  [930, 985, 1040, 1095].forEach((x, i) => {
    const t0 = 22.55 + i * 0.12, p = clamp((t - t0) / 0.4);
    if (t < t0) return;
    const y1 = 1312 + p * 52;
    ctx.save(); ctx.globalAlpha = 0.8; ctx.strokeStyle = LINE; ctx.lineWidth = 1.8 * k; ctx.lineCap = 'round'; ctx.setLineDash([6, 7]);
    ctx.beginPath(); ctx.moveTo(x, 1314); ctx.lineTo(x, y1); ctx.stroke(); ctx.restore();
    if (p > 0.6) strokeP(ctx, `M ${x - 6} ${y1 - 8} L ${x} ${y1 + 2} L ${x + 6} ${y1 - 8}`, LINE, 2 * k, 0.8);
  });

  // sumur air bersih
  oc(ctx, T.sumur, t, wellOuter);
  oc(ctx, T.sumur, t, wellInner);
  fillConcrete(ctx, ringWell, clamp((t - 25.95) / 0.5) * 0.8, 130, 742, 300, 1560);
  L(wellOuter, { t0: T.sumur, dur: 0.9, w: 3 });
  L(wellInner, { t0: T.sumur + 0.15, dur: 0.8, w: 2 });
  oc(ctx, T.sumur + 0.1, t, null, [118, 742, 194, 22]);
  L('M 118 764 V 742 H 312 V 764', { t0: T.sumur + 0.1, dur: 0.45, w: 2.6 });
  oc(ctx, 26.15, t, null, [WELL.ix0, 764, WELL.ix1 - WELL.ix0, WELL.iy1 - 764]);
  if (t >= 26.15) {
    const a = clamp((t - 26.15) / 0.4);
    fillAir(ctx, a);
    strokeP(ctx, wave(WELL.wy, WELL.ix0 + 2, WELL.ix1 - 2, 3.2, 26, t * 1.7), LINE, 2.2 * k, 0.9);
    strokeP(ctx, wave(WELL.wy + 16, WELL.ix0 + 14, WELL.ix1 - 14, 2.2, 26, -t * 1.2 + 1), LINE, 1.2 * k, 0.35);
  }
  // plume cemaran di air sumur
  if (t >= T.masukSumur) {
    ctx.save(); ctx.beginPath(); ctx.rect(WELL.ix0, WELL.wy, WELL.ix1 - WELL.ix0, WELL.iy1 - WELL.wy); ctx.clip();
    for (let i = 0; i < 18; i++) {
      const a = clamp((t - (T.masukSumur + i * 0.055)) / 0.45);
      if (a <= 0) continue;
      const x = 166 + ((i * 41) % 100) + Math.sin(t * 1.6 + i * 1.9) * 5;
      const y = 1304 + ((i * 29) % 236) + Math.cos(t * 1.1 + i) * 4;
      if (i % 3 === 0) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(((i * 53) % 70 - 35) * Math.PI / 180); ctx.globalAlpha = 0.9 * a; ctx.strokeStyle = LINE; ctx.lineWidth = 2 * k; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-4.5, 0); ctx.lineTo(4.5, 0); ctx.stroke(); ctx.restore();
      } else dot(ctx, x, y, 2.6, LINE, 0.8 * a);
    }
    ctx.restore();
  }
  // garis pondasi sumur
  L('M 118 764 H 312', { t0: T.sumur, dur: 0.4, w: 3 });

  // partikel aliran + benda padat yang lolos
  if (t >= T.aliran && t <= 23.7) {
    const a = clamp((t - T.aliran) / 0.3) * clamp((23.7 - t) / 0.4);
    for (let i = 0; i < 6; i++) { const [x, y] = ptOn(OUT_PATH, (t * 0.42 + i / 6) % 1); dot(ctx, x, y, 3.1, LINE, 0.85 * a); }
  }
  if (t >= T.lolos && t <= 37.9) {
    for (let i = 0; i < 14; i++) {
      const u = clamp((t - (T.lolos + i * 0.055)) / 0.95);
      if (u <= 0 || u >= 1) continue;
      const [x, y] = ptOn(OUT_PATH, u * 0.98);
      dot(ctx, x + Math.sin(i * 2.3) * 2, y + Math.cos(i * 1.7) * 2, 3.4, LINE, 0.95 * Math.pow(Math.sin(Math.PI * u), 0.4));
    }
  }

  // jalur cemaran di tanah
  const badP = clamp((t - T.rambat) / (T.masukSumur - T.rambat));
  if (t >= T.rambat) {
    ctx.save(); ctx.globalAlpha = 0.8; ctx.strokeStyle = LINE; ctx.lineWidth = 2.6 * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const bd = polyD(BAD_PATH), bl = dlen(bd) || 1;
    ctx.setLineDash([bl, bl]); ctx.lineDashOffset = bl * (1 - badP); ctx.stroke(path(bd)); ctx.restore();
    if (badP < 1) {
      const [hx, hy] = ptOn(BAD_PATH, badP);
      dot(ctx, hx, hy, 6, '#FFFFFF', 0.95);
      ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(hx, hy, 13, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }

  // dimensi 10,00 m
  L('M 300 768 V 860', { t0: T.dimMulai, dur: 0.35, w: 1.4, op: 0.85 });
  L('M 880 768 V 860', { t0: T.dimMulai + 0.05, dur: 0.35, w: 1.4, op: 0.85 });
  L('M 300 842 H 880', { t0: T.dimMulai, dur: 0.625, w: 1.8, op: 0.95 });
  if (t >= T.dimMulai + 0.5) {
    const a = clamp((t - T.dimMulai - 0.5) / 0.12);
    fillP(ctx, 'M 300 842 L 318 834 L 318 850 Z', LINE, a);
    fillP(ctx, 'M 880 842 L 862 834 L 862 850 Z', LINE, a);
  }

  // garis pemimpin label
  LABELS.forEach((l) => {
    L(polyD(l.leader), { t0: l.t0, dur: 0.32, w: 1.6, op: 0.9 });
    if (t >= l.t0 + 0.22) {
      dot(ctx, l.anchor[0], l.anchor[1], 5, LINE, 1);
      ctx.save(); ctx.globalAlpha = 0.55; ctx.strokeStyle = LINE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(l.anchor[0], l.anchor[1], 10, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  });

  // blok judul (bingkai)
  if (t >= 0.7) {
    const a = clamp((t - 0.7) / 0.4);
    strokeP(ctx, 'M 700 2290 H 1136 V 2540 H 700 Z', LINE, 2.4 * k, a);
    seg(ctx, 712, 2364, 1136, 2364, LINE, 1.3 * k, a * 0.8);
    seg(ctx, 712, 2414, 1136, 2414, LINE, 1.3 * k, a * 0.8);
    seg(ctx, 832, 2364, 832, 2414, LINE, 1.1 * k, a * 0.7);
    seg(ctx, 954, 2364, 954, 2414, LINE, 1.1 * k, a * 0.7);
    seg(ctx, 1010, 2414, 1010, 2540, LINE, 1.2 * k, a * 0.75);
  }

  // cap karet merah
  if (t >= STAMP.t0) {
    const dt = t - STAMP.t0, sc = 1 + 0.5 * Math.exp(-dt * 26), op = clamp(dt / 0.06);
    ctx.save(); ctx.translate(STAMP.cx, STAMP.cy); ctx.rotate((STAMP.rot * Math.PI) / 180); ctx.scale(sc, sc); ctx.globalAlpha = op;
    rrect(ctx, -148, -34, 296, 68, 7); ctx.fillStyle = 'rgba(198,58,44,0.10)'; ctx.fill();
    ctx.lineWidth = 3.2; ctx.strokeStyle = RED; ctx.globalAlpha = op * 0.92; ctx.stroke();
    rrect(ctx, -141, -27, 282, 54, 4); ctx.lineWidth = 1.3; ctx.globalAlpha = op * 0.8; ctx.stroke();
    ctx.globalAlpha = op * 0.95; ctx.fillStyle = RED; ctx.font = '700 38px B612'; ctx.letterSpacing = '0.6px'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(STAMP.text, 0, 14);
    ctx.restore();
  }

  // ======== teks pada lembar ========
  HEAD.forEach((h) => Txt({ x: h.x, y: h.y, size: h.size, text: h.text, font: h.font || 'hand', ls: h.ls || 0, t0: h.t0, dur: h.dur, nib: !h.ls }));
  COLS.forEach((c) => Txt({ x: c.x, y: c.y, size: c.size, text: c.text, font: c.font || 'hand', t0: c.t0, dur: c.dur, nib: !c.font }));
  LABELS.forEach((l) => {
    Txt({ x: l.x, y: l.y, size: l.size, text: l.text, t0: l.t0, dur: l.dur, nib: true });
    if (l.spec) Txt({ x: l.specX, y: l.specY, size: 15, text: l.spec, font: 'mono', ls: 0.8, t0: l.t0 + l.dur + 0.25, dur: 0.4, op: 0.85 });
  });
  Txt({ x: DIM.x, y: DIM.y, size: DIM.size, text: DIM.text, font: 'mono', weight: 700, center: true, t0: T.dimTeks, dur: DIM.dur });
  Txt({ x: DIM.sx, y: DIM.sy, size: DIM.ss, text: DIM.source, font: 'mono', center: true, t0: DIM.st0, dur: 0.35, op: 0.9 });

  // catatan umum: seluruh subtitle ditulis ulang sebagai catatan gambar
  Txt({ x: 76, y: 1700, size: 20, text: 'CATATAN UMUM  (GENERAL NOTES)', font: 'mono', ls: 2.4, t0: 1.2, dur: 0.9, op: 0.9 });
  NOTE_LINES.forEach((n) => {
    if (t < n.t0) return;
    const p = clamp((t - n.t0) / n.dur);
    Txt({ x: 78, y: n.y, size: 19, text: `${n.n}.`, font: 'mono', weight: 700, t0: n.t0, dur: 0.2 });
    ctx.save();
    ctx.font = '400 24px Architects'; ctx.letterSpacing = '0px'; ctx.fillStyle = LINE; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.globalAlpha = 0.94;
    const wMax = Math.max(...n.lines.map((l) => ctx.measureText(l).width));
    if (p < 1) { ctx.beginPath(); ctx.rect(106, n.y - 8, p * (wMax + 8) + 4, n.lines.length * 31 + 16); ctx.clip(); }
    n.lines.forEach((l, i) => ctx.fillText(l, 110, n.y + i * 31 + 24 * 0.80));
    ctx.restore();
  });

  // daftar bagian
  if (t >= 1.6) {
    Txt({ x: PARTS.x, y: PARTS.y, size: 20, text: PARTS.title, font: 'mono', ls: 2.4, t0: 1.6, dur: 0.7, op: 0.9 });
    PARTS.rows.forEach(([bagian, nama], i) => {
      Txt({ x: PARTS.x, y: 1750 + i * 38, size: 19, text: bagian, font: 'mono', weight: 700, t0: 1.9 + i * 0.12, dur: 0.2 });
      Txt({ x: PARTS.x + 34, y: 1744 + i * 38, size: 24, text: nama, t0: 1.95 + i * 0.12, dur: 0.35 });
    });
  }

  // blok judul: teks
  if (t >= 0.7) {
    Txt({ x: 712, y: 2300, size: 12, text: 'JUDUL', font: 'mono', ls: 2, t0: 0.85, dur: 0.3, op: 0.85 });
    Txt({ x: 712, y: 2320, size: 27, text: 'KE MANA ISI KLOSETMU PERGI?', t0: 0.95, dur: 0.8 });
    Txt({ x: 712, y: 2374, size: 11, text: 'NO. GAMBAR', font: 'mono', ls: 1.5, t0: 1.0, dur: 0.3, op: 0.8 });
    Txt({ x: 712, y: 2388, size: 18, text: 'NL-05', font: 'mono', t0: 1.05, dur: 0.3 });
    Txt({ x: 844, y: 2374, size: 11, text: 'SKALA', font: 'mono', ls: 1.5, t0: 1.1, dur: 0.3, op: 0.8 });
    Txt({ x: 844, y: 2388, size: 18, text: '1:50', font: 'mono', t0: 1.15, dur: 0.3 });
    Txt({ x: 966, y: 2374, size: 11, text: 'LEMBAR', font: 'mono', ls: 1.5, t0: 1.2, dur: 0.3, op: 0.8 });
    Txt({ x: 966, y: 2388, size: 18, text: '1 / 1', font: 'mono', t0: 1.25, dur: 0.3 });
    Txt({ x: 712, y: 2424, size: 12, text: 'STATUS', font: 'mono', ls: 2, t0: 1.3, dur: 0.3, op: 0.85 });
    Txt({ x: 712, y: 2520, size: 14, text: 'DIGAMBAR: NYASAR LAB', font: 'mono', ls: 1, t0: 1.35, dur: 0.4, op: 0.8 });
  }
  // logo Nyasar Lab
  if (t >= 1.2) {
    ctx.save();
    ctx.globalAlpha = clamp((t - 1.2) / 0.5) * 0.9; ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(logo, 1018, 2426, 104, 104);
    ctx.restore();
  }

  ctx.restore(); // selesai lembar + kamera

  // ======== subtitle layar ========
  subtitle(ctx, t);
}

// ---------------------------------------------------------------- kontrak halaman Lemo
window.DUR = DUR;
window.EV = EVENTS;
window.render = render;
window.TEXTS = (t) => {
  // Teks lembar = anotasi gambar (pass: true; yang wajib terbaca adalah subtitle, dicek lewat .srt).
  // Subtitle NOTE ditandai pass juga; keterbacaan subtitle dicek scripts/cek-timeline.mjs + out/uji-blueprint-kloset.srt.
  const cam = camAt(t), tx = W / 2 - cam.x * cam.z + cam.bx, ty = H / 2 - cam.y * cam.z + cam.by;
  const out = [];
  for (const x of SHEET_TEXTS) if (t >= x.t0 && t <= x.t1) {
    out.push({ id: x.id, text: x.text, x0: tx + x.box.x0 * cam.z, y0: ty + x.box.y0 * cam.z, x1: tx + x.box.x1 * cam.z, y1: ty + x.box.y1 * cam.z, pass: true });
  }
  const cue = CUES.find((x) => t >= x.t0 && t <= x.t1);
  if (cue) out.push({ id: 'note-' + cue.n, text: cue.text, x0: cue.box.x, y0: cue.box.y, x1: cue.box.x + cue.box.w, y1: cue.box.y + cue.box.h, pass: true });
  return out;
};
window.READY = true;
