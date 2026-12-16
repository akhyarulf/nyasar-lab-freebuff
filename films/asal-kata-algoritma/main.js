// main.js — "Kenapa Ilmu Hitung Kita Sebut Algoritma?" gaya Chalkboard, mesin Lemo.
// Alur gambar mengikuti demo Chalkboard: papan & dinding dibakar sekali, tiap goresan kapur dibakar ke sprite,
// lapisan kain basah yang mengering, satu kali hapus kain, kamera eases antarbidikan, lalu pass WebGL (blur gerak,
// vignette, grade, dither). Format vertikal 1080×1920: papan 6400×1700 dipotong jadi satu kolom tegak.
// Kontrak halaman Lemo: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS(t).
import { clamp, lerp, ss, eio } from '/core/lib.js';
import { Stroke, bake, drawStroke, catmull, n1, rng } from './js/chalk.js';
import { installDeposit, grainTile } from './js/r2d.js';
import { loadSvgFont, writeLatin, latinWidth } from './js/hand.js';
import { bakeWall, bakeSlate, WALL, PW, BH } from './js/stage.js';
import { drawFront } from './js/props.js';
import { Post } from './js/post.js';
import { T, CUES, DUR } from './timeline.mjs';

const W = innerWidth, H = innerHeight;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const sc = document.getElementById('s'); sc.width = W; sc.height = H;
const sx = sc.getContext('2d');
const KS = W / 1920;

await loadSvgFont('fonts/EMSDelight.svg');
await loadSvgFont('fonts/EMSCasualHand.svg', 'child');
await document.fonts.load('42px SubSans');
const logoImg = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('logo gagal dimuat')); i.src = 'assets/logo.png'; });
installDeposit();

// ---------------------------------------------------------------- tulisan papan (satu sumber: T di timeline.mjs)
const S = [], TX = [], EV = [];
const X0 = 1080;           // tepi kiri kolom tulisan (satuan papan)
const add = (arr, phase = 'pre') => { for (const s of arr) { s.layer = 'FL'; s.phase = phase; S.push(s); } return arr; };
const reg = (id, arr, text, t1 = DUR) => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of arr) for (const [x, y] of s.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  TX.push({ id, text, t0: arr[0].t0, t1, box: [x0 - 8, y0 - 8, x1 + 8, y1 + 8] });
};
// tulis satu baris; parts = [{txt, color}] supaya potongan yang dilacak bisa beda warna
function put(id, parts, by, cap, t, o = {}) {
  const arr = []; let x = o.x ?? X0, tt = t;
  for (const p of parts) {
    const st = writeLatin(p.txt, x, by, cap, tt, { lspeed: o.lspeed ?? 135, seed: (o.seed ?? 1) + arr.length * 3, color: p.color || 'white', hand: o.hand, ltrack: o.ltrack, lw: o.lw ?? (cap < 70 ? .085 : .068) });
    arr.push(...st); x = st.x; tt = st.end + (o.gap ?? 0.03);
  }
  add(arr, o.phase || 'pre');
  if (o.wiped) arr.forEach(s => { s.wiped = true; });
  if (id) reg(id, arr, parts.map(p => p.txt).join(''), o.t1 ?? DUR);
  return arr;
}
// catatan tangan anak (kapur kuning pucat) — sudah ada di papan sebelum film mulai, seperti demo
let NOTE_X = 0;
{
  const txt = 'dari nama orang?', cap = 58;
  NOTE_X = 2150 - latinWidth(txt, cap, 'child');
  const arr = writeLatin(txt, NOTE_X, 300, cap, -20, { hand: 'child', lspeed: 80, seed: 7, ltrack: 1, lw: .1, skip: .07, press: .96 });
  add(arr, 'pre'); reg('tanya', arr, txt);
}

// BABAK 1 — pertanyaan, tokoh, tempat, buku (nanti dihapus satu kali)
put('title', [{ txt: 'Algor', color: 'orange' }, { txt: 'itma?', color: 'white' }], 490, 120, T.title, { lspeed: 105, seed: 11 });
put('sebelum', [{ txt: 'sebelum komputer' }], 620, 46, T.sebelum, { lspeed: 150, seed: 12, wiped: true });
put('baghdad', [{ txt: 'Baghdad' }], 760, 58, T.baghdad, { lspeed: 140, seed: 13, wiped: true });
put('khwarizmi', [{ txt: 'Al-Khwarizmi', color: 'orange' }], 945, 96, T.khwarizmi, { lspeed: 100, seed: 14, wiped: true });
put('baitul', [{ txt: 'Baitul Hikmah' }], 1090, 60, T.baitul, { lspeed: 120, seed: 15, wiped: true });
put('rumah', [{ txt: 'rumah ilmu' }], 1165, 42, T.rumah, { lspeed: 130, seed: 16, wiped: true });
put('india', [{ txt: 'angka India' }], 1330, 66, T.india, { lspeed: 125, seed: 17, wiped: true });
put('nol', [{ txt: '0' }], 1332, 100, T.nol, { lspeed: 120, seed: 18, wiped: true, x: X0 + latinWidth('angka India', 66) + 70 });
// rak buku (kapur putih) di kanan "Baitul Hikmah": buku-buku dari banyak bangsa
{
  const BK = [];
  const seg = (pts, t0, dur, sd, wd = 6.5) => {
    const st = new Stroke(pts, { kind: 'write', w: wd, color: 'white', taper: .08, taperLen: .14, land: .8, wob: 1.0, wav: 120, skip: .08, endSpecks: true, specks: .5, seed: sd });
    st.t0 = t0; st.t1 = t0 + dur; return st;
  };
  const pile = (L, R, yb, Tp, dx, t0, sd) => {     // satu buku berdiri; dx > 0 = miring ke kanan
    let tt = t0;
    const one = (pts, dur, wd) => { BK.push(seg(pts, tt, dur, sd++, wd)); tt += dur + .03; };
    one([[L, yb], [L + dx, Tp]], .2); one([[L + dx, Tp], [R + dx, Tp - 2]], .1); one([[R + dx, Tp - 2], [R, yb]], .2); one([[L + dx + 5, Tp + 24], [R + dx - 5, Tp + 22]], .09, 5.5);
  };
  BK.push(seg([[1806, 1162], [2118, 1158]], T.buku, .3, 431, 7.5));
  const tb = T.buku + .3;
  pile(1824, 1872, 1158, 1040, 0, tb, 441);
  pile(1878, 1924, 1158, 1020, 0, tb + .28, 451);
  pile(1930, 1982, 1158, 1036, 0, tb + .56, 461);
  pile(1988, 2038, 1158, 1016, 0, tb + .84, 471);
  pile(2050, 2094, 1158, 1032, 26, tb + 1.12, 481);
  add(BK, 'pre'); BK.forEach(s => { s.wiped = true; });
  reg('buku', BK, 'rak buku', T.wipe0);
}

// BABAK 2 — satu kali hapus, lalu nama itu berubah bentuk di tempat yang sama
const wipeTime = T.wipe1;
const lat = put('latin', [{ txt: 'bahasa Latin' }], 660, 48, T.latin, { lspeed: 150, seed: 21 });
const alg1 = put('algoritmi', [{ txt: 'Algor', color: 'orange' }, { txt: 'itmi', color: 'white' }], 870, 118, T.algoritmi, { lspeed: 110, seed: 22, phase: 'post' });
const alg2 = put('algorisme', [{ txt: 'Algor', color: 'orange' }, { txt: 'isme', color: 'white' }], 1090, 118, T.algorisme, { lspeed: 110, seed: 23, phase: 'post' });
put('arti', [{ txt: 'artinya: cara berhitung' }], 1196, 42, T.arti, { lspeed: 145, seed: 25, phase: 'post', lw: .085 });
const alg3 = put('algoritma', [{ txt: 'Algor', color: 'orange' }, { txt: 'itma', color: 'white' }], 1372, 128, T.algoritma, { lspeed: 110, seed: 24, phase: 'post' });
// garis bawah oranye hanya di bawah "Algor" (komponen yang dilacak)
{
  const wA = latinWidth('Algor', 128);
  const ul = new Stroke([[X0 - 6, 1409], [X0 + wA + 4, 1405]], { kind: 'write', w: 9, color: 'orange', taper: .05, taperLen: .2, land: .6, wob: 1.2, wav: 9, skip: .1, endSpecks: true, specks: .8, seed: 77 });
  ul.t0 = T.garis; ul.t1 = T.garis + 0.55;
  add([ul], 'post');
  reg('garis', [ul], 'garis bawah', DUR);
}
// centang putih di kiri catatan anak: jawabannya "ya"
{
  const st = new Stroke([[NOTE_X - 112, 268], [NOTE_X - 76, 308], [NOTE_X - 16, 218]], { kind: 'write', w: 12, color: 'white', taper: .12, taperLen: .2, land: .8, wob: 0.6, wav: 80, skip: .08, endSpecks: true, specks: .5, seed: 78 });
  st.t0 = T.centang; st.t1 = T.centang + 0.32;
  add([st], 'post');
}
for (const s of S) bake(s, 2);

// ---------------------------------------------------------------- papan dan dinding (dibakar sekali)
const WALLI = bakeWall();
const BACK = bakeSlate(PW, BH, 61);
const FR = bakeSlate(PW, BH, 71, true);
const FL = bakeSlate(PW, BH, 81, true);
const TILE = grainTile();

// kain basah di pojok kanan atas, mengering selama pembuka (satuan panel depan)
const WET = { x0: 1650, y0: 110, y1: 350, xEnd: 2210, bx0: 1670, t0: 0.25, t1: 2.5 };
const wetC = new OffscreenCanvas(W, H), wx = wetC.getContext('2d');
const WETN = (() => {
  const o = new OffscreenCanvas(320, 60), c = o.getContext('2d'), img = c.createImageData(320, 60);
  for (let y = 0; y < 60; y++) for (let x = 0; x < 320; x++) { const v = n1(x / 9 + n1(y / 7, 2) * 3, 1) * .6 + n1(x / 3.2 + y * 1.7, 5) * .4; const q = 4 * (y * 320 + x); img.data[q] = img.data[q + 1] = img.data[q + 2] = 0; img.data[q + 3] = Math.round(clamp((v - .35) * 1.6) * 255); }
  c.putImageData(img, 0, 0); return o;
})();

function drawWet(ctx, t, v) {
  const w = WET; if (t > w.t1 + .3) return;
  const u = clamp((t - w.t0) / (w.t1 - w.t0)), front = lerp(w.bx0, w.xEnd + 20, 1 - Math.pow(1 - u, 1.5));
  const mid = (w.y0 + w.y1) / 2, half = (w.y1 - w.y0) / 2;
  const bx = y => front + (n1(y / 70, 3) - .5) * 28 + (n1(y / 16, 4) - .5) * 8;
  const top = x => w.y0 + (n1(x / 160, 9) - .5) * 24, bot = x => w.y1 + (n1(x / 150, 11) - .5) * 26;
  const xe = y => w.xEnd - 40 * Math.pow(clamp(Math.abs(y - mid) / half), 3) + (n1(y / 40, 7) - .5) * 18;
  const fade = 1 - ss((t - w.t1) / .3);
  wx.setTransform(1, 0, 0, 1, 0, 0); wx.clearRect(0, 0, W, H); wx.globalCompositeOperation = 'source-over';
  wx.setTransform(...v.m); wx.filter = `blur(${Math.max(2, 7 * v.s)}px)`; wx.fillStyle = '#fff';
  const ys = []; for (let y = w.y0 - 30; y <= w.y1 + 30; y += 2) ys.push(y);
  const region = new Path2D(); ys.forEach((y, i) => { const x = Math.max(bx(y), w.x0); i ? region.lineTo(x, y) : region.moveTo(x, y); }); ys.slice().reverse().forEach(y => region.lineTo(Math.max(bx(y), xe(y)), y)); region.closePath();
  const band = new Path2D(); band.moveTo(w.x0, top(w.x0)); for (let x = w.x0; x <= w.xEnd + 80; x += 20) band.lineTo(x, top(x)); for (let x = w.xEnd + 80; x >= w.x0; x -= 20) band.lineTo(x, bot(x)); band.closePath();
  wx.save(); wx.clip(band); wx.fill(region); wx.restore(); wx.filter = 'none';
  { wx.globalCompositeOperation = 'destination-in'; const fg = wx.createLinearGradient(0, w.y0 - 25, 0, w.y1 + 25);
    fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(.2, 'rgba(0,0,0,1)'); fg.addColorStop(.8, 'rgba(0,0,0,1)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
    wx.fillStyle = fg; wx.fillRect(w.x0 - 100, w.y0 - 60, w.xEnd - w.x0 + 300, w.y1 - w.y0 + 120); wx.globalCompositeOperation = 'source-over'; }
  wx.globalCompositeOperation = 'source-in'; wx.setTransform(1, 0, 0, 1, 0, 0);
  wx.fillStyle = 'rgba(0,12,7,.44)'; wx.fillRect(0, 0, W, H);
  wx.globalCompositeOperation = 'source-atop'; wx.setTransform(...v.m);
  wx.globalAlpha = .28; wx.drawImage(WETN, w.x0, w.y0 - 40, w.xEnd - w.x0 + 80, w.y1 - w.y0 + 80); wx.globalAlpha = 1;
  const sh = wx.createLinearGradient(0, w.y0 - 20, 0, w.y1 + 20);
  sh.addColorStop(0, 'rgba(185,215,200,.26)'); sh.addColorStop(.22, 'rgba(185,215,200,.1)'); sh.addColorStop(.6, 'rgba(185,215,200,0)'); sh.addColorStop(1, 'rgba(185,215,200,.04)');
  wx.globalCompositeOperation = 'source-atop'; wx.fillStyle = sh; wx.fillRect(w.x0, w.y0 - 60, w.xEnd - w.x0 + 120, w.y1 - w.y0 + 120); wx.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = fade; ctx.drawImage(wetC, 0, 0); ctx.restore();
}

// hapus kain satu kali: jalur zig-zag menutup seluruh kolom babak 1, dari baris "sebelum komputer" sampai "0"
const WIPE = { t0: T.wipe0, t1: T.wipe1, w: 330, path: catmull([[1030, 700], [1640, 710], [2150, 700], [2145, 860], [1640, 870], [1030, 860], [1030, 1020], [1640, 1025], [2150, 1030], [2145, 1180], [1640, 1185], [1030, 1190], [1030, 1310], [1640, 1320], [2150, 1315]], 10) };
function wipePath(t) {
  if (t <= WIPE.t0) return null;
  const P = WIPE.path, n = Math.max(2, Math.round(P.length * clamp((t - WIPE.t0) / (WIPE.t1 - WIPE.t0))));
  const p = new Path2D(); P.slice(0, n).forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); return p;
}

// ---------------------------------------------------------------- kamera (diatur untuk bingkai 1920 lebar; diskalakan KS)
const SH = [
  { t0: 0, keys: [[0, 1600, 560, 1.72], [1.7, 1600, 575, 1.70], [3.42, 1600, 620, 1.68]] },
  { t0: 3.42, keys: [[3.42, 1600, 600, 1.66], [6.65, 1600, 760, 1.64]] },
  { t0: 6.65, keys: [[6.65, 1600, 820, 1.66], [8.3, 1610, 870, 1.70], [10.6, 1605, 930, 1.68], [12.65, 1600, 960, 1.64]] },
  { t0: 12.65, keys: [[12.65, 1600, 980, 1.64], [15.2, 1620, 1060, 1.70], [18.9, 1600, 1120, 1.66]] },
  { t0: 18.9, keys: [[18.9, 1600, 1140, 1.66], [21.5, 1600, 1220, 1.70], [22.7, 1620, 1230, 1.70], [25.42, 1620, 1240, 1.70]] },
  { t0: 25.42, keys: [[25.42, 1620, 1240, 1.70], [26.5, 1600, 760, 1.66], [27.6, 1610, 820, 1.68], [30.55, 1600, 900, 1.66]] },
  { t0: 30.55, keys: [[30.55, 1600, 900, 1.66], [31.8, 1610, 1040, 1.70], [34.1, 1600, 1120, 1.70], [36.85, 1600, 1160, 1.72]] },
  { t0: 36.85, keys: [[36.85, 1600, 1160, 1.72], [38.8, 1600, 1145, 1.72], [41.5, 1600, 1135, 1.70], [46.25, 1600, 1120, 1.68]] },
  { t0: 46.25, keys: [[46.25, 1600, 1120, 1.68], [47.5, 1600, 1100, 0.86], [DUR + 1, 1600, 1100, 0.85]] },
];
SH.forEach((s, i) => { s.t1 = i + 1 < SH.length ? SH[i + 1].t0 : 1e9; });
function camAt(t) {
  let i = 0; while (i + 1 < SH.length && t >= SH[i + 1].t0) i++;
  const sh = SH[i], K = sh.keys;
  let k = 0; while (k + 1 < K.length - 1 && t > K[k + 1][0]) k++;
  const a = K[k], b = K[Math.min(K.length - 1, k + 1)], u = b[0] > a[0] ? eio(clamp((t - a[0]) / (b[0] - a[0]))) : 1;
  return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), s: lerp(a[3], b[3], u), shot: i };
}
const viewOf = c => {
  const s = c.s * KS;
  return { ...c, s, m: [s, 0, 0, s, W / 2 - c.cx * s, H / 2 - c.cy * s], W, H, toScreen: (x, y) => [W / 2 + (x - c.cx) * s, H / 2 + (y - c.cy) * s] };
};

// ---------------------------------------------------------------- satu bingkai: Canvas 2D, lalu pass WebGL
const post = new Post(cv, W, H);
const main = new OffscreenCanvas(W, H), mx = main.getContext('2d');
const la = new OffscreenCanvas(W, H), lx = la.getContext('2d');
const PAT = mx.createPattern(TILE, 'repeat');
const PLAQUE = { x: 1600, y: 2640, sz: 440 };

function drawPlaque(ctx) {
  ctx.save();
  ctx.filter = `blur(${26 * KS * 2}px)`; ctx.fillStyle = 'rgba(10,14,10,.42)';
  ctx.beginPath(); ctx.arc(PLAQUE.x + 10, PLAQUE.y + 20, PLAQUE.sz * .44, 0, 6.29); ctx.fill();
  ctx.filter = 'none';
  ctx.drawImage(logoImg, PLAQUE.x - PLAQUE.sz / 2, PLAQUE.y - PLAQUE.sz / 2, PLAQUE.sz, PLAQUE.sz);
  ctx.restore();
}

function frame(t) {
  const c = camAt(t), v = viewOf(c);
  mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.globalAlpha = 1; mx.filter = 'none';
  mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H);
  mx.setTransform(...v.m); mx.imageSmoothingQuality = 'high';
  mx.drawImage(WALLI.cv, WALL[0], WALL[1], WALL[2], WALL[3]);
  mx.drawImage(BACK.cv, -BACK.m, 0, BACK.cv.width, BH);
  mx.drawImage(FR.cv, PW - FR.m, 0, FR.cv.width, BH);
  mx.drawImage(FL.cv, -FL.m, 0, FL.cv.width, BH);
  drawWet(mx, t, v);

  // goresan yang dihapus: digambar di lapisan sendiri, lalu kain menghapusnya
  const hp = wipePath(t);
  if (t < WIPE.t1) {
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H); lx.filter = 'none'; lx.globalCompositeOperation = 'source-over';
    lx.setTransform(...v.m);
    for (const s of S) if (s.layer === 'FL' && s.phase === 'pre' && s.wiped && t > s.t0) drawStroke(lx, s, t);
    if (hp) {
      lx.globalCompositeOperation = 'destination-out'; lx.filter = `blur(${Math.max(1, 16 * v.s)}px)`; lx.lineCap = 'round'; lx.lineJoin = 'round'; lx.lineWidth = WIPE.w; lx.strokeStyle = '#000';
      lx.stroke(hp); lx.globalCompositeOperation = 'source-over'; lx.filter = 'none';
    }
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.drawImage(la, 0, 0);
    if (hp) {
      mx.save(); mx.setTransform(...v.m); mx.filter = `blur(${Math.max(1, 12 * v.s)}px)`;
      mx.strokeStyle = 'rgba(160,176,168,.024)'; mx.lineCap = 'round'; mx.lineJoin = 'round'; mx.lineWidth = WIPE.w * .9; mx.stroke(hp); mx.restore();
    }
  }
  // goresan yang tetap (judul, catatan anak) dan goresan babak 2
  mx.setTransform(...v.m);
  for (const s of S) if (s.layer === 'FL' && s.phase === 'pre' && !s.wiped && t > s.t0) drawStroke(mx, s, t);
  for (const s of S) if (s.layer === 'FL' && s.phase === 'post' && t > s.t0) drawStroke(mx, s, t);

  // papan nama kanal di dinding bawah papan: baru masuk bingkai saat kamera mundur di penutup
  drawPlaque(mx);

  // butir kapur di ujung tulisan yang sedang berjalan
  for (const s of S) {
    if (t <= s.t0 || t >= s.t1) continue;
    const f = s.prog(t), p = s.at(f * s.len);
    drawFront(mx, t, v, p[0], p[1], s.color, Math.min(s.w, 9), .5);
  }
  // butir halus slate di dekat kamera
  if (v.s / KS > .6) {
    mx.save(); mx.beginPath(); mx.rect(0, 0, 6400, BH); mx.clip();
    PAT.setTransform(new DOMMatrix([.25, 0, 0, .25, 0, 0])); mx.globalCompositeOperation = 'soft-light'; mx.globalAlpha = Math.min(.2, (v.s / KS - .6) * .3);
    mx.fillStyle = PAT; mx.fillRect(0, 0, 6400, BH); mx.restore();
  }
  // cahaya pagi dari jendela kiri: gradasi lembut dan bercak hangat di kiri bawah
  mx.save(); mx.setTransform(...v.m);
  const lg = mx.createLinearGradient(-1500, 0, 7900, 0);
  lg.addColorStop(0, 'rgb(255,250,240)'); lg.addColorStop(.45, 'rgb(236,236,232)'); lg.addColorStop(1, 'rgb(196,198,200)');
  mx.globalCompositeOperation = 'multiply'; mx.fillStyle = lg; mx.fillRect(-1500, -1500, 9400, 4900);
  mx.globalCompositeOperation = 'screen'; mx.filter = `blur(${Math.max(3, 40 * v.s)}px)`;
  const pane = (x, y, w, h, a) => { mx.fillStyle = `rgba(255,212,150,${a})`; mx.beginPath(); mx.moveTo(x, y); mx.lineTo(x + w, y + w * .28); mx.lineTo(x + w, y + w * .28 + h); mx.lineTo(x, y + h); mx.closePath(); mx.fill(); };
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) pane(-260 + i * 400, 1060 + j * 330 + i * 400 * .28, 360, 300, .07 - i * .018);
  mx.restore();
  return c;
}

// ---------------------------------------------------------------- subtitle (piring gelap, huruf bersih B612)
const SUB_FONT = 42;
function wrapSub(text, maxW) {
  sx.font = `400 ${SUB_FONT}px SubSans`;
  const words = text.split(/\s+/), lines = []; let line = '';
  for (const w of words) {
    const tryL = line ? line + ' ' + w : w;
    if (sx.measureText(tryL).width <= maxW || !line) line = tryL; else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  return lines;
}
function subtitle(t) {
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, W, H);
  const q = CUES.find(c => t >= c.t0 && t < c.t1); if (!q) return;
  const font = `400 ${SUB_FONT}px SubSans`;
  const lines = wrapSub(q.text, W - 150);
  const lh = Math.round(SUB_FONT * 1.22), padX = 32, padY = 20;
  sx.font = font; const tw = Math.max(...lines.map(l => sx.measureText(l).width));
  const bw = tw + padX * 2, bh = lines.length * lh + padY * 2, bx = (W - bw) / 2, by = H - 96 - bh;
  const a = Math.min(1, (t - q.t0) / .12, (q.t1 - t) / .12);
  sx.globalAlpha = a * .64; sx.fillStyle = '#0a0f0c';
  sx.beginPath(); sx.roundRect(bx, by, bw, bh, 12); sx.fill();
  sx.globalAlpha = a; sx.fillStyle = '#f3efe4'; sx.textAlign = 'center'; sx.textBaseline = 'alphabetic'; sx.font = font;
  lines.forEach((l, i) => sx.fillText(l, W / 2, by + padY + lh * i + SUB_FONT * 0.82));
  sx.globalAlpha = 1;
}

// ---------------------------------------------------------------- kontrak halaman
window.DUR = DUR;
window.render = t => {
  const c = frame(t);
  const tp = t - .5 / 30, pc = camAt(tp).shot === c.shot ? camAt(tp) : c, k = pc.s / c.s;
  const bl = [k, 0, 0, 0, k, 0, W / 2 - k * W / 2 + pc.s * KS * (c.cx - pc.cx), H / 2 - k * H / 2 + pc.s * KS * (c.cy - pc.cy), 1];
  post.draw(main, bl, t, .30);
  subtitle(t);
};
window.TEXTS = t => {
  const v = viewOf(camAt(t)), out = [];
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
  EV.push({ t: +s.t0.toFixed(3), type: 'chalk', d: +(s.t1 - s.t0).toFixed(3), len: Math.round(s.len * c.s * KS), color: s.color, pan: +clamp(sxr * .6, -.7, .7).toFixed(2), big: s.w > 12 ? 1 : 0 });
}
EV.push({ t: T.wipe0, type: 'wipe', d: T.wipe1 - T.wipe0 }, { t: T.logo, type: 'logo' });
EV.sort((a, b) => a.t - b.t);
window.EV = EV;

window.render(0);
window.READY = true;
