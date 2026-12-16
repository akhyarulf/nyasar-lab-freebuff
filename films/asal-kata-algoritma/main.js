// main.js — "Kenapa Ilmu Hitung Kita Sebut Algoritma?" gaya Chalkboard, mesin Lemo (Canvas 2D).
// Kontrak halaman Lemo: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS(t).
// Semua waktu dari timeline.mjs; halaman hanya menggambar keadaan pada detik t.
import { clamp, lerp, eio } from '/core/lib.js';
import { Stroke, bake, drawStroke, catmull } from './js/chalk.js';
import { installDeposit, grainTile } from './js/r2d.js';
import { loadSvgFont, writeLatin, latinWidth } from './js/hand.js';
import { bakeWall, bakeSlate, PW, BH } from './js/stage.js';
import { drawFront } from './js/props.js';
import { T, CUES, DUR } from './timeline.mjs';

const W = innerWidth, H = innerHeight;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const mx = cv.getContext('2d');
const sc = document.getElementById('s'); sc.width = W; sc.height = H;
const sx = sc.getContext('2d');
const KS = W / 1920;

await loadSvgFont('fonts/EMSDelight.svg');
await document.fonts.load('44px SubHand');
const logoImg = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('logo gagal dimuat')); i.src = 'assets/logo.png'; });
const logo = document.createElement('canvas'); logo.width = 240; logo.height = 240;
{
  const lc = logo.getContext('2d');
  lc.filter = 'invert(1) grayscale(1) brightness(1.6) contrast(1.3)';
  const k = Math.min(240 / logoImg.width, 240 / logoImg.height);
  lc.drawImage(logoImg, (240 - logoImg.width * k) / 2, (240 - logoImg.height * k) / 2, logoImg.width * k, logoImg.height * k);
}
installDeposit();

// ---------------------------------------------------------------- papan dan tulisan
const S = [], TX = [], EV = [];
const CX = 2600;
const addStrokes = (arr, phase) => { for (const s of arr) { s.layer = 'FL'; s.phase = phase; S.push(s); } return arr; };
const pre = (...a) => addStrokes(a, 'pre');
const post = (...a) => addStrokes(a, 'post');

function block(id, text, cx, by, cap, t0, o = {}) {
  const w = latinWidth(text, cap);
  const st = writeLatin(text, cx - w / 2, by, cap, t0, { lspeed: o.lspeed ?? 58, seed: o.seed ?? 1, color: o.color || 'white', ltrack: o.ltrack });
  (o.post ? post : pre)(...st);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of st) for (const [x, y] of s.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  TX.push({ id, text, t0: st[0].t0, t1: o.post ? DUR : T.wipe0, box: [x0 - 8, y0 - 8, x1 + 8, y1 + 8] });
  return st;
}

// babak pertama: papan terisi, lalu dihapus sekali
block('title', 'ALGORITMA?', CX, 390, 86, T.title, { lspeed: 62, seed: 11 });
block('sebelum', 'SEBELUM KOMPUTER', CX, 570, 46, T.sebelum, { lspeed: 76, seed: 12 });
block('baghdad', 'BAGHDAD', CX, 700, 40, T.baghdad, { lspeed: 66, seed: 13 });
block('khwarizmi', 'AL-KHWARIZMI', CX, 840, 80, T.khwarizmi, { lspeed: 56, seed: 14, color: 'orange' });
block('baitul', 'BAITUL HIKMAH', CX, 1020, 56, T.baitul, { lspeed: 70, seed: 15 });
block('rumah', 'rumah ilmu', CX, 1100, 34, T.rumah, { lspeed: 60, seed: 16 });
block('india', 'ANGKA INDIA', CX, 1240, 50, T.india, { lspeed: 70, seed: 17 });
block('nol', '0', CX, 1430, 150, T.nol, { lspeed: 55, seed: 18 });

// babak kedua: nama berubah bentuk
block('algoritmi', 'ALGORITMI', CX, 510, 94, T.algoritmi, { lspeed: 56, seed: 21, color: 'orange', post: true });
block('algorisme', 'ALGORISME', CX, 730, 88, T.algorisme, { lspeed: 60, seed: 22, post: true });
const alg = block('algoritma', 'ALGORITMA', CX, 990, 112, T.algoritma, { lspeed: 56, seed: 23, post: true });
// garis bawah oranye di bawah ALGORITMA
{
  const w = latinWidth('ALGORITMA', 112);
  const ls = [...alg].reduce((a, s) => a + s.len, 0);
  const ul = new Stroke([[CX - w / 2, 1036], [CX + w / 2, 1032]], { kind: 'write', w: 10, color: 'orange', taper: 0.05, taperLen: 0.2, land: 0.6, wob: 1.2, wav: 8, skip: 0.1, endSpecks: true, specks: 0.8, seed: 77 });
  ul.t0 = T.garis; ul.t1 = T.garis + 0.55; post(ul);
  TX.push({ id: 'garis', text: 'garis bawah', t0: T.garis + 0.55, t1: DUR, box: [CX - w / 2 - 8, 1020, CX + w / 2 + 8, 1052] });
}
for (const s of S) bake(s, 2);

// ---------------------------------------------------------------- papan (latar) dibakar sekali
const WALLI = bakeWall();
const BACK = bakeSlate(PW, BH, 61);          // papan belakang di balik panel depan (tidak pernah dibuka)
const FR = bakeSlate(PW, BH, 71, true);
const FL = bakeSlate(PW, BH, 81, true);
const TILE = grainTile();
const PAT = mx.createPattern(TILE, 'repeat');

const WIPE = { t0: T.wipe0, t1: T.wipe1, w: 470, path: catmull([[1960, 300], [3120, 340], [3100, 620], [1950, 590], [1930, 880], [3120, 920], [3090, 1200], [1950, 1160], [1940, 1450], [3130, 1500]], 12) };
const wipeFront = t => {
  if (t <= WIPE.t0) return -1;
  const n = Math.max(2, Math.round(WIPE.path.length * clamp((t - WIPE.t0) / (WIPE.t1 - WIPE.t0))));
  return n;
};
const wipePath = t => {
  if (t <= WIPE.t0) return null;
  const P = WIPE.path, n = Math.max(2, Math.round(P.length * clamp((t - WIPE.t0) / (WIPE.t1 - WIPE.t0))));
  const p = new Path2D(); P.slice(0, n).forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); return p;
};

// ---------------------------------------------------------------- kamera
const CAM = [
  { t0: 0, t1: 3.15, a: [2850, 900, 1.12], b: [2760, 860, 1.18] },
  { t0: 3.15, t1: 6.45, a: [2600, 700, 1.70], b: [2600, 720, 1.74] },
  { t0: 6.45, t1: 12.41, a: [2600, 720, 1.74], b: [2595, 770, 1.62] },
  { t0: 12.41, t1: 18.72, a: [2600, 880, 1.55], b: [2600, 950, 1.62] },
  { t0: 18.72, t1: 24.62, a: [2600, 1010, 1.58], b: [2600, 1060, 1.66] },
  { t0: 24.62, t1: 30.10, a: [2600, 560, 1.78], b: [2600, 610, 1.68] },
  { t0: 30.10, t1: 33.82, a: [2600, 680, 1.66], b: [2600, 720, 1.62] },
  { t0: 33.82, t1: 46.50, a: [2600, 760, 1.60], b: [2600, 820, 1.46] },
  { t0: 46.50, t1: DUR + 1, a: [2680, 880, 1.30], b: [2680, 900, 1.26] },
];
function camAt(t) {
  let i = 0; while (i + 1 < CAM.length && t >= CAM[i + 1].t0) i++;
  const c = CAM[i], u = eio(clamp((t - c.t0) / (c.t1 - c.t0)));
  return { cx: lerp(c.a[0], c.b[0], u), cy: lerp(c.a[1], c.b[1], u), s: lerp(c.a[2], c.b[2], u), shot: i };
}
const viewOf = c => {
  const s = c.s * KS;
  const m = [s, 0, 0, s, W / 2 - c.cx * s, H / 2 - c.cy * s];
  return { ...c, s, m, W, H, toScreen: (x, y) => [W / 2 + (x - c.cx) * s, H / 2 + (y - c.cy) * s] };
};

// ---------------------------------------------------------------- subtitle
const SUB_FONT = 44;
function wrapSub(text, maxW, font) {
  sx.font = font; const words = text.split(/\s+/); const lines = []; let line = '';
  for (const w of words) {
    const tryL = line ? line + ' ' + w : w;
    if (sx.measureText(tryL).width <= maxW || !line) line = tryL; else { lines.push(line); line = w; }
  }
  if (line) lines.push(line); return lines;
}
function drawSubs(t) {
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, W, H);
  const q = CUES.find(c => t >= c.t0 && t < c.t1); if (!q) return;
  const font = `400 ${SUB_FONT}px SubHand`;
  const lines = wrapSub(q.text, W - 150, font);
  const lh = Math.round(SUB_FONT * 1.18), padX = 34, padY = 22;
  sx.font = font; const tw = Math.max(...lines.map(l => sx.measureText(l).width));
  const bw = tw + padX * 2, bh = lines.length * lh + padY * 2;
  const bx = (W - bw) / 2, by = H - 96 - bh;
  const a = Math.min(1, (t - q.t0) / 0.12, (q.t1 - t) / 0.12);
  sx.globalAlpha = a * 0.66; sx.fillStyle = '#07100b';
  sx.beginPath(); sx.roundRect(bx, by, bw, bh, 14); sx.fill();
  sx.globalAlpha = a; sx.fillStyle = '#f4f0e2'; sx.textAlign = 'center'; sx.textBaseline = 'alphabetic'; sx.font = font;
  lines.forEach((l, i) => sx.fillText(l, W / 2, by + padY + lh * i + SUB_FONT * 0.82));
  sx.globalAlpha = 1;
}
function drawLogo(t) {
  if (t < T.logo) return;
  const a = clamp((t - T.logo) / 0.6);
  const sz = Math.round(200 * Math.min(1, W / 1080));
  sx.save(); sx.globalAlpha = a; sx.globalCompositeOperation = 'screen';
  sx.drawImage(logo, (W - sz) / 2, H - 96 - sz, sz, sz);
  sx.restore();
}

// ---------------------------------------------------------------- gambar satu frame
function frame(t, c) {
  const v = viewOf(c);
  mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.globalAlpha = 1; mx.filter = 'none';
  mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H);
  mx.setTransform(...v.m); mx.imageSmoothingQuality = 'high';
  mx.drawImage(WALLI.cv, -1500, -1500, 9400, 4900);
  mx.drawImage(BACK.cv, -BACK.m, 0, BACK.cv.width, BH);
  mx.drawImage(FR.cv, PW - FR.m, 0, FR.cv.width, BH);
  mx.drawImage(FL.cv, -FL.m, 0, FL.cv.width, BH);

  // tulisan sebelum dihapus
  const wp = wipePath(t);
  if (t < WIPE.t1) {
    if (!wp) {
      for (const s of S) if (s.layer === 'FL' && s.phase === 'pre' && t > s.t0) drawStroke(mx, s, t);
    } else {
      const la = new OffscreenCanvas(W, H), lx = la.getContext('2d');
      lx.setTransform(...v.m);
      for (const s of S) if (s.layer === 'FL' && s.phase === 'pre' && t > s.t0) drawStroke(lx, s, t);
      lx.globalCompositeOperation = 'destination-out'; lx.filter = `blur(${Math.max(1, 16 * v.s)}px)`;
      lx.lineCap = 'round'; lx.lineJoin = 'round'; lx.lineWidth = WIPE.w; lx.strokeStyle = '#000';
      lx.stroke(wp); lx.globalCompositeOperation = 'source-over'; lx.filter = 'none';
      mx.save(); mx.setTransform(1, 0, 0, 1, 0, 0); mx.drawImage(la, 0, 0); mx.restore();
    }
  }
  // tulisan sesudah dihapus
  mx.setTransform(...v.m);
  for (const s of S) if (s.layer === 'FL' && s.phase === 'post' && t > s.t0) drawStroke(mx, s, t);

  // butir kapur di ujung tulisan yang sedang berjalan
  for (const s of S) {
    if (t <= s.t0 || t >= s.t1) continue;
    const f = s.prog(t), p = s.at(f * s.len);
    drawFront(mx, t, v, p[0], p[1], s.color, Math.min(s.w, 11), 0.5);
  }
  // cahaya kelas: redup di kanan, hangat di kiri
  mx.setTransform(...v.m);
  const lg = mx.createLinearGradient(-1500, 0, 7900, 0);
  lg.addColorStop(0, 'rgb(255,250,240)'); lg.addColorStop(.45, 'rgb(236,236,232)'); lg.addColorStop(1, 'rgb(196,198,200)');
  mx.globalCompositeOperation = 'multiply'; mx.fillStyle = lg; mx.fillRect(-1500, -1500, 9400, 4900);
  mx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- kontrak halaman
window.DUR = DUR;
window.render = t => {
  const c = camAt(t);
  frame(t, c);
  drawSubs(t);
  drawLogo(t);
};
window.TEXTS = t => {
  const v = viewOf(camAt(t)); const out = [];
  for (const q of TX) {
    if (t < q.t0 || t >= q.t1) continue;
    const [a, b] = v.toScreen(q.box[0], q.box[1]), [d, e] = v.toScreen(q.box[2], q.box[3]);
    out.push({ id: q.id, text: q.text, x0: a, y0: b, x1: d, y1: e });
  }
  return out;
};

// ---------------------------------------------------------------- event suara
EV.push({ t: T.vo1, type: 'vo', id: 'vo1' }, { t: T.vo2, type: 'vo', id: 'vo2' }, { t: T.vo3, type: 'vo', id: 'vo3' },
  { t: T.vo4, type: 'vo', id: 'vo4' }, { t: T.vo5, type: 'vo', id: 'vo5' }, { t: T.vo6, type: 'vo', id: 'vo6' },
  { t: T.vo7, type: 'vo', id: 'vo7' }, { t: T.vo8, type: 'vo', id: 'vo8' }, { t: T.vo9, type: 'vo', id: 'vo9' },
  { t: T.vo10, type: 'vo', id: 'vo10' });
for (const q of CUES) EV.push({ t: +q.t0.toFixed(3), type: 'sub', t1: +q.t1.toFixed(3), text: q.text });
for (const s of S) {
  if (s.t1 <= 0 || s.t0 >= DUR) continue;
  const c = camAt((s.t0 + s.t1) / 2), p = s.at(s.len / 2);
  const sxr = (p[0] - c.cx) * c.s * KS / W * 2;
  if (Math.abs(sxr) > 1.3) continue;
  EV.push({ t: +s.t0.toFixed(3), type: 'chalk', d: +(s.t1 - s.t0).toFixed(3), len: Math.round(s.len * c.s), color: s.color, pan: +clamp(sxr * .6, -.7, .7).toFixed(2), big: s.w > 12 ? 1 : 0 });
}
EV.push({ t: T.wipe0, type: 'wipe', d: T.wipe1 - T.wipe0 }, { t: T.logo, type: 'logo' });
EV.sort((a, b) => a.t - b.t);
window.EV = EV;

window.render(0);
window.READY = true;
