// main.js — film "Kenapa Bakso Disebut Bakso?" gaya Watercolor Brush (mesin Lemo).
// Semua gambar adalah sapuan kuas di atas satu lembar kertas; murni fungsi dari t (direktori seed tetap).
// Kontrak halaman Lemo: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS(t).
import { DUR, T, CUES, SECTIONS, PAGES, EVENTS, SCORE, AMB } from './timeline.mjs';

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
cv.width = W; cv.height = H;

// ------------------------------------------------------------------ palet
const C = {
  clay: '#c07a4d', clayL: '#d7a077', clayD: '#99583a',
  broth: '#d9b47a', brothL: '#ecd5a8',
  noodle: '#e2cd97', noodleD: '#c9ae70',
  meat: '#8a5a3c', meatD: '#6b4128', meatL: '#b7845c',
  green: '#7f9a5e', greenD: '#4e6e3c', greenL: '#9aae72',
  flour: '#eadfc4', flourD: '#d4c39e',
  blue: '#8fa9b6', blueD: '#5f7f93', blueL: '#b6c7ce',
  land: '#d7c79c', landD: '#b9a578', sage: '#9aab7a',
  wood: '#9b7549', woodD: '#6e5032', woodL: '#b89a6a',
  sambal: '#b8542f', sambalD: '#9c3e24',
  accent: '#cf4f2c', accentD: '#b8401f',
  steam: '#b5aa97',
};

// ------------------------------------------------------------------ util gambar
function ellArc(cx, cy, rx, ry, a0, a1, n = 18) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return pts;
}
function el(S) { return { S, spr: sprite(S) }; }
function paintEl(e, p) {
  if (p <= 0) return;
  if (p >= 1) { ctx.drawImage(e.spr.cv, e.spr.x0, e.spr.y0); return; }
  drawList(ctx, e.S, eio(p));
}

// satu bola bakso: beberapa sapuan melintang + cahaya + tepi tinta
function ballStrokes(S, x, y, r) {
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 4 + .3;
    S.push(mk(qcurve(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, rnd(-r * .25, r * .25), 10), r * .95, k % 2 ? C.meat : C.meatD, { prof: 'leaf', nb: 3, a: .5, rib: .5, rough: .3 }));
  }
  S.push(mk(qcurve(x - r * .45, y - r * .35, x - r * .05, y - r * .55, -r * .2, 6), r * .26, C.meatL, { prof: 'leaf', nb: 0, a: .55 }));
  S.push(mk(ellArc(x, y, r * .92, r * .92, -.2, Math.PI * .75, 12), Math.max(2, r * .10), C.ink || INK, { prof: 'even', nb: 0, a: .42, rough: .35 }));
}

// satu mangkuk bakso (asal lokal: titik tengah rim di 0,0; r = jari-jari rim)
function makeBowl(r, opt = {}) {
  const S = [], rr = r;
  // rim belakang
  S.push(mk(ellArc(0, 0, rr, rr * .30, Math.PI, Math.PI * 2, 18), rr * .07, C.clay, { prof: 'even', nb: 3, a: .62 }));
  // kuah
  for (let i = 0; i < 4; i++) {
    const y = lerp(-rr * .09, rr * .10, i / 3);
    S.push(mk(qcurve(-rr * .80, y, rr * .80, y, rnd(-8, 8), 10), rr * .17, i % 2 ? C.broth : C.brothL, { prof: 'leaf', nb: 2, a: .34, rib: .5 }));
  }
  // mie
  for (let i = 0; i < 11; i++) {
    const y = rnd(-rr * .11, rr * .13), x0 = rnd(-rr * .68, -rr * .1), L = rnd(rr * .4, rr * .9);
    S.push(mk(qcurve(x0, y, Math.min(rr * .78, x0 + L), y + rnd(-6, 6), rnd(-14, 14), 10), Math.max(2, rnd(rr * .018, rr * .028)), i % 3 ? C.noodle : C.noodleD, { prof: 'leaf', nb: 0, a: rnd(.75, .95) }));
  }
  // daun
  clump(S, 0, rr * .00, rr * .42, 10, [C.green, C.greenD, C.greenL], { dir: -Math.PI / 2, spread: .9, l0: rr * .05, l1: rr * .11, w0: rr * .03, w1: rr * .055, a0: .6, a1: .9, sy: .3 });
  // bakso
  const balls = opt.balls || [[-rr * .46, -rr * .02, rr * .17], [rr * .0, -rr * .08, rr * .19], [rr * .44, -rr * .01, rr * .165], [-rr * .22, rr * .07, rr * .145], [rr * .24, rr * .08, rr * .15]];
  for (const [bx, by, br] of balls) ballStrokes(S, bx, by, br);
  // rim depan
  const rimFt = ellArc(0, 0, rr, rr * .30, 0, Math.PI, 18);
  S.push(mk(rimFt, rr * .085, C.clay, { prof: 'even', nb: 4, a: .66 }));
  S.push(mk(rimFt.map(([x, y]) => [x * .995, y + rr * .035]), rr * .022, INK, { prof: 'even', nb: 0, a: .55, rough: .4 }));
  // badan mangkuk: isi dulu dengan sapuan mendatar tipis, lalu kontur
  for (let i = 0; i < 5; i++) {
    const yy = rr * (.20 + i * .11), half = rr * (.82 - i * .13);
    S.push(mk(qcurve(-half, yy, half, yy, rnd(-6, 6), 12), rr * .15, i % 2 ? C.clayL : C.clay, { prof: 'even', nb: 4, a: .28, rough: .3 }));
  }
  for (let k = 0; k < 4; k++) {
    const sp = k / 3;
    const pts = qctrl(-rr * (.94 - sp * .06), rr * (.05 + sp * .02), 0, rr * (1.46 - sp * .06), rr * (.94 - sp * .06), rr * (.05 + sp * .02), 26);
    S.push(mk(pts, rr * (.20 - sp * .03), k % 2 ? C.clay : C.clayL, { prof: 'even', nb: 5, a: .46, rough: .25 }));
  }
  // tepi tinta badan mangkuk
  const edge = qctrl(-rr * .96, rr * .10, 0, rr * 1.50, rr * .96, rr * .10, 28);
  S.push(mk(edge, rr * .026, INK, { prof: 'even', nb: 0, a: .5, rough: .35 }));
  // kaki mangkuk
  S.push(mk(qcurve(-rr * .34, rr * .76, rr * .34, rr * .76, 0, 10), rr * .11, C.clayD, { prof: 'even', nb: 3, a: .62 }));
  S.push(mk(qcurve(-rr * .30, rr * .80, rr * .30, rr * .80, 0, 10), rr * .05, INK, { prof: 'even', nb: 0, a: .5 }));
  return S;
}

function makeFlour() {
  const S = [];
  S.push(mk(ellArc(0, 46, 152, 34, Math.PI, Math.PI * 2, 20), 10, C.clayD, { prof: 'even', nb: 3, a: .55 }));
  for (let i = 0; i < 6; i++) {
    const y = -34 + i * 12;
    S.push(mk(qcurve(-138 + i * 14, y + 24, 138 - i * 14, y + 24, -58 - i * 4, 14), 44, i % 2 ? C.flour : C.flourD, { prof: 'leaf', nb: 4, a: .62, rough: .28 }));
  }
  S.push(mk(ellArc(0, 46, 152, 34, 0, Math.PI, 20), 14, C.clay, { prof: 'even', nb: 4, a: .68 }));
  S.push(mk(ellArc(0, 46, 152, 34, 0, Math.PI, 20).map(([x, y]) => [x * .98, y + 12]), 4, INK, { prof: 'even', nb: 0, a: .5, rough: .35 }));
  for (let i = 0; i < 12; i++) {
    const x = rnd(-90, 90), y = rnd(-46, 16);
    S.push(mk(qcurve(x, y, x + rnd(4, 9), y + rnd(-3, 3), 0, 4), 5, PAPER, { prof: 'leaf', nb: 0, a: .85 }));
  }
  return S;
}

function makeSambal() {
  const S = [];
  S.push(mk(ellArc(0, 0, 78, 22, Math.PI, Math.PI * 2, 16), 9, C.clay, { prof: 'even', nb: 3, a: .66 }));
  for (let i = 0; i < 3; i++) S.push(mk(qctrl(-80, 4 + i * 5, 0, 84 - i * 8, 80, 4 + i * 5, 18), 26 - i * 3, i % 2 ? C.clay : C.clayD, { prof: 'even', nb: 4, a: .5 }));
  for (let k = 0; k < 4; k++) S.push(mk(qcurve(-34 + k * 8, -4 + k * 3, 36 - k * 6, -6 + k * 4, rnd(-10, 10), 8), 26 - k * 3, k % 2 ? C.sambal : C.sambalD, { prof: 'leaf', nb: 2, a: .62, rib: .6 }));
  S.push(mk(ellArc(0, 0, 78, 22, 0, Math.PI, 16), 10, C.clayD, { prof: 'even', nb: 3, a: .7 }));
  return S;
}

function makeCart() {
  const S = [];
  for (const wx of [-120, 120]) {
    S.push(mk(ellArc(wx, 150, 62, 62, 0, Math.PI * 2, 22), 12, C.woodD, { prof: 'even', nb: 3, a: .8 }));
    S.push(mk(ellArc(wx, 150, 62, 62, 0, Math.PI * 2, 22), 3.5, INK, { prof: 'even', nb: 0, a: .5, rough: .3 }));
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI / 3 + .2;
      S.push(mk(qcurve(wx - Math.cos(a) * 56, 150 - Math.sin(a) * 56, wx + Math.cos(a) * 56, 150 + Math.sin(a) * 56, 0, 8), 3.5, C.woodD, { prof: 'even', nb: 0, a: .55 }));
    }
  }
  for (let i = 0; i < 4; i++) {
    const y = -52 + i * 36;
    S.push(mk(qcurve(-205, y, 205, y, rnd(-5, 5), 14), 40, i % 2 ? C.wood : C.woodL, { prof: 'even', nb: 4, a: .5, rough: .25 }));
  }
  S.push(mk(qcurve(-225, -78, 225, -78, 0, 16), 20, C.woodD, { prof: 'even', nb: 4, a: .75 }));
  S.push(mk(qcurve(-220, -68, 220, -68, 0, 16), 4, INK, { prof: 'even', nb: 0, a: .5 }));
  S.push(mk(qcurve(-208, -82, -208, 100, 0, 8), 12, C.woodD, { prof: 'even', nb: 3, a: .7 }));
  S.push(mk(qcurve(208, -82, 208, 100, 0, 8), 12, C.woodD, { prof: 'even', nb: 3, a: .7 }));
  S.push(mk(qcurve(-196, -84, -206, -320, 4, 10), 9, C.woodD, { prof: 'even', nb: 2, a: .75 }));
  S.push(mk(qcurve(196, -84, 206, -320, -4, 10), 9, C.woodD, { prof: 'even', nb: 2, a: .75 }));
  for (let i = 0; i < 5; i++) {
    const x = -230 + i * 92;
    S.push(mk(qcurve(x, -345, x + 90, -345, 0, 6), 74, i % 2 ? C.clay : C.brothL, { prof: 'even', nb: 4, a: .62, rough: .22 }));
  }
  S.push(mk(qcurve(-236, -312, 236, -312, 0, 18), 16, C.clayD, { prof: 'even', nb: 3, a: .55 }));
  // panci di atas gerobak (kiri)
  S.push(mk(ellArc(-80, -140, 72, 22, Math.PI, Math.PI * 2, 14), 10, INK2, { prof: 'even', nb: 3, a: .75 }));
  S.push(mk(qctrl(-150, -136, -80, -40, -10, -136, 20), 80, C.blueD, { prof: 'even', nb: 5, a: .5 }));
  S.push(mk(qctrl(-150, -136, -80, -34, -10, -136, 20), 4, INK, { prof: 'even', nb: 0, a: .5, rough: .3 }));
  S.push(mk(ellArc(-80, -140, 72, 22, 0, Math.PI, 14), 10, INK2, { prof: 'even', nb: 3, a: .78 }));
  // tumpukan mangkuk di kanan
  for (let i = 0; i < 3; i++) {
    const y = -128 - i * 26;
    S.push(mk(ellArc(110, y, 52, 15, 0, Math.PI, 12), 10, C.clay, { prof: 'even', nb: 2, a: .7 }));
    S.push(mk(qcurve(60, y, 160, y, 0, 8), 5, INK, { prof: 'even', nb: 0, a: .45 }));
  }
  return S;
}

function makeBoat() {
  const S = [];
  S.push(mk(qctrl(-120, 0, 0, 78, 120, -6, 18), 40, C.woodD, { prof: 'even', nb: 4, a: .72 }));
  S.push(mk(qctrl(-116, 8, 0, 86, 116, 2, 18), 5, INK, { prof: 'even', nb: 0, a: .55 }));
  S.push(mk(qcurve(0, 6, 2, -210, 0, 10), 10, C.woodD, { prof: 'even', nb: 2, a: .8 }));
  for (let i = 0; i < 5; i++) {
    const y = -195 + i * 36;
    S.push(mk(qcurve(-10, y, 96 - i * 6, y + 4, 0, 8), 38, i % 2 ? C.brothL : C.noodle, { prof: 'even', nb: 4, a: .62, rough: .24 }));
    S.push(mk(qcurve(-14, y + 12, 94 - i * 6, y + 16, 0, 8), 3.2, INK, { prof: 'even', nb: 0, a: .5 }));
  }
  for (let i = 0; i < 4; i++) {
    const y = -170 + i * 38;
    S.push(mk(qcurve(-8, y, -74 + i * 5, y + 2, 0, 8), 30, i % 2 ? C.broth : C.brothL, { prof: 'even', nb: 3, a: .6, rough: .24 }));
    S.push(mk(qcurve(-10, y + 11, -72 + i * 5, y + 13, 0, 8), 3, INK, { prof: 'even', nb: 0, a: .45 }));
  }
  return S;
}

function makeSea() {
  const S = [];
  for (let i = 0; i < 14; i++) {
    const y = 640 + i * 64 + rnd(-18, 18);
    S.push(mk(qcurve(-40, y, W + 40, y + rnd(-30, 30), rnd(-26, 26), 16), rnd(52, 92), i % 3 === 0 ? C.blueD : i % 3 === 1 ? C.blue : C.blueL, { prof: 'even', nb: 5, a: .30, rough: .25 }));
  }
  for (let i = 0; i < 16; i++) {
    const y = rnd(660, 1500), x = rnd(60, 880), L = rnd(70, 160);
    S.push(mk(qcurve(x, y, x + L, y + rnd(-6, 6), rnd(-12, 12), 8), rnd(3, 5), C.blueD, { prof: 'leaf', nb: 0, a: rnd(.25, .5) }));
  }
  return S;
}
function makeLand(cx, cy, rx, ry, cols) {
  const S = [];
  for (let i = 0; i < 8; i++) {
    const yy = cy + (i / 7 - .5) * ry * 1.7;
    const half = rx * Math.sqrt(Math.max(.08, 1 - Math.pow((yy - cy) / ry, 2)));
    S.push(mk(qcurve(cx - half, yy, cx + half, yy + rnd(-8, 8), rnd(-14, 14), 12), rnd(46, 74), pick(cols), { prof: 'even', nb: 4, a: .42, rough: .28 }));
  }
  S.push(mk(ellArc(cx, cy, rx * 1.02, ry * 1.04, 0, Math.PI * 2, 30), 4.5, INK2, { prof: 'even', nb: 0, a: .4, rough: .3 }));
  return S;
}
function routePt(u) {
  const x = (1 - u) * (1 - u) * 230 + 2 * (1 - u) * u * 640 + u * u * 800;
  const y = (1 - u) * (1 - u) * 690 + 2 * (1 - u) * u * 860 + u * u * 1310;
  return [x, y];
}

// ------------------------------------------------------------------ uap (dihitung ulang tiap bingkai, seed tetap)
function drawSteam(cx, baseY, h, t, a = 1, seed = 5) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 4; i++) {
    const x = cx + (i - 1.5) * h * .22, ph = i * 1.7;
    const y0 = baseY - (i % 2) * h * .12 - Math.sin(t * 1.1 + ph) * 5;
    withSeed(seed + i, () => {
      const s = mk(qctrl(x, y0, x + Math.sin(t * .8 + ph) * 26, y0 - h * .5, x + Math.cos(t * .6 + ph) * 18, y0 - h, 14), Math.max(8, h * .06), C.steam, { prof: 'leaf', nb: 3, a: .34, rough: .3 });
      drawS(ctx, s, 1);
    });
  }
  ctx.restore();
}

// ------------------------------------------------------------------ teks & kotak TEXTS
let TXT = null, TXT_END = 1e9;
const reg = (id, text, x0, y0, x1, y1, pass) => {
  if (TXT) TXT.push({ id, text, x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1), ...(pass ? { pass: true } : {}) });
};

function serifText(id, txt, x, y, size, t, ta, tb, o = {}) {
  const p = seg(t, ta, tb); if (p <= 0) return;
  ctx.save();
  ctx.font = `${o.italic === false ? '' : 'italic '}${o.w ?? 500} ${size}px "Cormorant Garamond"`;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
  const tw = ctx.measureText(txt).width;
  const x0 = o.align === 'left' ? x : o.align === 'right' ? x - tw : x - tw / 2;
  ctx.beginPath(); ctx.rect(x0 - 12, y - size * 1.05, (tw + 24) * eio(p), size * 1.45); ctx.clip();
  ctx.fillStyle = rgba(o.col || INK, o.a ?? .95);
  ctx.fillText(txt, x, y);
  ctx.restore();
  if (p >= 1 && t <= TXT_END) reg(id, txt, x0, y - size * .95, x0 + tw, y + size * .3);
}

function handText(id, txt, x, y, size, t, ta, tb, o = {}) {
  const p = seg(t, ta, tb); if (p <= 0) return;
  ctx.save();
  const align = o.align || 'center';
  ctx.font = `${o.w ?? 600} ${size}px Caveat`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(txt).width;
  const x0 = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x;
  ctx.beginPath(); ctx.rect(x0 - 12, y - size * .72, (tw + 24) * eo(p), size * 1.44); ctx.clip();
  ctx.shadowColor = rgba(PAPER, .96); ctx.shadowBlur = 14;
  ctx.fillStyle = rgba(o.col || INK, o.a ?? .92);
  ctx.fillText(txt, x, y); ctx.fillText(txt, x, y);
  ctx.restore();
  if (p >= 1 && t <= TXT_END) reg(id, txt, x0, y - size * .72, x0 + tw, y + size * .62);
}

function monoText(id, txt, x, y, size, t, ta, tb, o = {}) {
  const p = eo(seg(t, ta, tb)); if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = p * (o.a ?? .8);
  ctx.font = `400 ${size}px "IBM Plex Mono"`; ctx.letterSpacing = `${o.track ?? 4}px`;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = o.col || INK;
  const tw = ctx.measureText(txt).width;
  ctx.fillText(txt, x, y);
  ctx.letterSpacing = '0px'; ctx.restore();
  if (p >= .98) {
    const x0 = o.align === 'left' ? x : o.align === 'right' ? x - tw : x - tw / 2;
    reg(id, txt, x0, y - size, Math.min(W - 1, x0 + tw), y + 4, o.pass);
  }
}

function lead(x0, y0, x1, y1, p, bend = 24, a = .6) {
  if (p <= 0) return;
  const pts = qcurve(x0, y0, x1, y1, bend, 18), m = Math.max(1, Math.round(18 * clamp(p)));
  ctx.save(); ctx.beginPath();
  for (let i = 0; i <= m; i++) i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = rgba(INK, a); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke();
  if (p >= 1) { ctx.beginPath(); ctx.arc(x1, y1, 4.5, 0, 7); ctx.fillStyle = rgba(INK, a); ctx.fill(); }
  ctx.restore();
}

function drawSeal(id, x, y, size, t, t0) {
  const p = seg(t, t0, t0 + .22); if (p <= 0) return;
  const pop = 1 + (1 - eo(p)) * .35;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.10); ctx.scale(pop, pop);
  ctx.globalAlpha = Math.min(1, p * 1.5);
  withSeed(77, () => {
    for (let k = 0; k < 3; k++) {
      const jx = rnd(-size * .025, size * .025), jy = rnd(-size * .025, size * .025);
      ctx.beginPath(); ctx.roundRect(-size / 2 + jx, -size * 0.32 + jy, size, size * 0.64, size * 0.10);
      ctx.fillStyle = rgba(C.accent, .36); ctx.fill();
    }
    ctx.lineWidth = size * .045; ctx.strokeStyle = rgba(C.accentD, .78);
    ctx.beginPath(); ctx.roundRect(-size / 2, -size * 0.32, size, size * 0.64, size * 0.10); ctx.stroke();
  });
  ctx.font = `600 ${size * .30}px "Cormorant Garamond"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = rgba(PAPER, .97);
  ctx.fillText('BAKSO', 0, size * 0.02);
  ctx.restore();
  if (p >= 1 && t <= TXT_END) reg(id, 'BAKSO', x - size * .55, y - size * .2, x + size * .55, y + size * .2);
}

// ------------------------------------------------------------------ kabut kertas (penghapus halaman)
function drawWipe(t, w0, w1) {
  const c = eio(seg(t, w0, w1)); if (c <= 0) return;
  for (const [lift, a] of [[150, .7], [0, 1]]) {
    const top = H + 160 - c * (H + 340) - lift;
    ctx.save(); ctx.beginPath(); ctx.moveTo(-10, H + 10);
    for (let x = -10; x <= W + 40; x += 36) {
      const y = top + (vnoise(x * .008 + lift * .02) - .5) * 130 + Math.sin(x * .012 + c * 8) * 14;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 10, H + 10); ctx.closePath(); ctx.clip();
    ctx.globalAlpha = a; ctx.drawImage(PAPER_IMG, 0, 0); ctx.restore();
  }
}

// ------------------------------------------------------------------ kamera: dorongan pelan tiap halaman
function pageTransform(t, p) {
  const k = 1 + 0.035 * eio(seg(t, p.t0, p.t1));
  ctx.translate(540, 960); ctx.scale(k, k); ctx.translate(-540, -960);
}

// ------------------------------------------------------------------ aset gambar (dibangun sekali)
const B = {};
function build() {
  withSeed(11, () => { B.bowlHero = el(makeBowl(300)); });
  withSeed(12, () => { B.bowlMed = el(makeBowl(225)); });
  withSeed(13, () => { B.bowl4 = el(makeBowl(245)); });
  withSeed(14, () => { B.flour = el(makeFlour()); });
  withSeed(15, () => { B.sambal = el(makeSambal()); });
  withSeed(16, () => { B.cart = el(makeCart()); });
  withSeed(17, () => { B.resto = el(makeBowl(95).concat([
    mk(ellArc(0, 88, 150, 30, 0, Math.PI, 20), 14, C.clay, { prof: 'even', nb: 4, a: .55 }),
    mk(ellArc(0, 88, 150, 30, 0, Math.PI, 20).map(([x, y]) => [x * .97, y + 11]), 4, INK, { prof: 'even', nb: 0, a: .45, rough: .3 }),
  ])); });
  withSeed(18, () => { B.boat = el(makeBoat()); });
  withSeed(19, () => { B.sea = el(makeSea()); });
  withSeed(20, () => { B.landL = el(makeLand(225, 480, 200, 162, [C.land, C.landD, C.sage])); });
  withSeed(21, () => { B.landR = el(makeLand(840, 1450, 222, 172, [C.sage, C.green, C.land])); });
}

// ------------------------------------------------------------------ halaman
function drawP1(t, p) {
  ctx.save(); pageTransform(t, p);
  ctx.translate(540, 1010); paintEl(B.bowlHero, seg(t, T.bowl1, T.bowl1End)); ctx.restore();
  drawSteam(540, 918, 165, t, ss(seg(t, T.steam1, T.steam1End)) * .9, 31);
  // teks
  monoText('p1-kicker', 'CATATAN LAPANGAN', 540, 330, 26, t, T.kicker, T.kicker + .25, { track: 5 });
  serifText('p1-title-a', 'Kenapa bakso', 540, 520, 122, t, T.titleA, T.titleA + .4);
  serifText('p1-title-b', 'disebut bakso?', 540, 662, 122, t, T.titleB, T.titleB + .4);
  drawSeal('p1-seal', 852, 762, 150, t, T.sealS);
}

function drawP2(t, p) {
  ctx.save(); pageTransform(t, p);
  ctx.translate(540, 805); paintEl(B.bowlMed, seg(t, T.bowl2, T.bowl2End)); ctx.restore();
  drawSteam(540, 705, 150, t, ss(seg(t, T.steam2, T.steam2End)) * .9, 41);
  monoText('p2-mono', 'BAHASA HOKKIEN', 540, 350, 26, t, T.p2mono, T.p2monoEnd, { track: 5 });
  handText('p2-bakso', 'bak-so', 540, 1185, 190, t, T.bakso, T.baksoEnd, { w: 600 });
  handText('p2-arti', 'daging giling', 540, 1330, 72, t, T.arti, T.artiEnd, { w: 600 });
}

function drawP3(t, p) {
  ctx.save(); pageTransform(t, p);
  paintEl(B.sea, eio(seg(t, T.sea, T.seaEnd)));
  paintEl(B.landL, eio(seg(t, T.landL, T.landLEnd)));
  paintEl(B.landR, eio(seg(t, T.landR, T.landREnd)));
  // rute putus-putus
  const rp = eio(seg(t, T.route, T.routeEnd));
  if (rp > 0) {
    ctx.save(); ctx.beginPath();
    const N = 40, m = Math.floor(N * rp);
    for (let i = 0; i <= m; i++) { const [x, y] = routePt(i / N); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.setLineDash([12, 16]); ctx.lineCap = 'round'; ctx.lineWidth = 3.4; ctx.strokeStyle = rgba(INK, .5); ctx.stroke();
    ctx.setLineDash([]); ctx.restore();
  }
  // perahu
  if (t >= T.boat) {
    const u = lerp(.06, .92, eio(seg(t, T.boatGo, T.boatGoEnd)));
    const [bx, by] = routePt(u);
    ctx.save(); ctx.translate(bx, by + Math.sin(t * 1.7) * 5); ctx.rotate(Math.sin(t * 1.5) * .04 - .06); ctx.scale(.95, .95);
    paintEl(B.boat, seg(t, T.boat, T.boatEndDraw)); ctx.restore();
  }
  ctx.restore();
  // teks + garis penunjuk
  handText('p3-tiongkok', 'Tiongkok', 85, 350, 78, t, T.tiongkok, T.tiongkokEnd, { align: 'left' });
  handText('p3-nusantara', 'Nusantara', 648, 1335, 78, t, T.nusantara, T.nusantaraEnd, { align: 'left' });
  handText('p3-resep', 'resep berubah', 150, 1580, 68, t, T.resep, T.resepEnd, { align: 'left' });
  lead(560, 1555, 720, 1335, eio(seg(t, T.resep + .15, T.resep + .65)), -42, .55);
}

function drawP4(t, p) {
  ctx.save(); pageTransform(t, p);
  ctx.translate(460, 930); paintEl(B.bowl4, seg(t, T.bowl4, T.bowl4End)); ctx.restore();
  ctx.save(); pageTransform(t, p);
  ctx.translate(770, 1290); paintEl(B.flour, seg(t, T.flour, T.flourEnd)); ctx.restore();
  lead(672, 690, 575, 920, eio(seg(t, T.sapiLead, T.sapiLeadEnd)), 22, .55);
  lead(770, 1158, 770, 1262, eio(seg(t, T.tapiokaLead, T.tapiokaLeadEnd)), 8, .55);
  handText('p4-sapi', 'daging sapi', 660, 640, 72, t, T.sapi, T.sapiEnd, { align: 'left' });
  handText('p4-tapioka', 'tepung tapioka', 770, 1120, 72, t, T.tapioka, T.tapiokaEnd, { align: 'center' });
}

function drawP5(t, p) {
  ctx.save(); pageTransform(t, p);
  ctx.translate(540, 930); paintEl(B.bowlHero, seg(t, T.bowl5, T.bowl5End)); ctx.restore();
  ctx.save(); pageTransform(t, p);
  ctx.translate(170, 1330); paintEl(B.sambal, seg(t, T.sambal, T.sambalEnd)); ctx.restore();
  drawSteam(540, 838, 175, t, ss(seg(t, T.steam5, T.steam5End)) * .9, 51);
  lead(310, 690, 338, 892, eio(seg(t, T.kuahLead, T.kuahLeadEnd)), 20, .55);
  lead(920, 822, 660, 905, eio(seg(t, T.mieLead, T.mieLeadEnd)), -24, .55);
  lead(170, 1228, 170, 1294, eio(seg(t, T.sambalLead, T.sambalLeadEnd)), 6, .55);
  handText('p5-kuah', 'kuah panas', 150, 640, 72, t, T.kuah, T.kuahEnd, { align: 'left' });
  handText('p5-mie', 'mie', 928, 790, 72, t, T.mie, T.mieEnd, { align: 'right' });
  handText('p5-sambal', 'sambal', 170, 1195, 72, t, T.sambalLbl, T.sambalLblEnd, { align: 'center' });
}

function drawP6(t, p) {
  ctx.save(); pageTransform(t, p);
  ctx.translate(450, 1200); paintEl(B.cart, seg(t, T.cart, T.cartEnd)); ctx.restore();
  ctx.save(); pageTransform(t, p);
  ctx.translate(820, 560); paintEl(B.resto, seg(t, T.resto, T.restoEnd)); ctx.restore();
  drawSteam(370, 1045, 120, t, ss(seg(t, T.steamCart, T.steamCartEnd)) * .9, 61);
  drawSteam(820, 462, 95, t, ss(seg(t, T.steamResto, T.steamRestoEnd)) * .85, 71);
  lead(330, 800, 300, 1080, eio(seg(t, T.gerobakLead, T.gerobakLeadEnd)), 30, .55);
  lead(820, 356, 820, 452, eio(seg(t, T.restoranLead, T.restoranLeadEnd)), 8, .55);
  handText('p6-gerobak', 'gerobak keliling', 110, 760, 68, t, T.gerobak, T.gerobakEnd, { align: 'left' });
  handText('p6-restoran', 'restoran', 820, 330, 68, t, T.restoran, T.restoranEnd, { align: 'center' });
}

function drawP7(t, p) {
  ctx.save(); pageTransform(t, p);
  ctx.translate(540, 990); paintEl(B.bowlHero, seg(t, T.bowl7, T.bowl7End)); ctx.restore();
  drawSteam(540, 898, 170, t, ss(seg(t, T.steam7, T.steam7End)) * .85, 81);
  handText('p7-note', 'dua budaya, satu mangkuk', 540, 1435, 74, t, T.note, T.noteEnd, { align: 'center' });

  // kartu penutup
  monoText('p7-kicker', 'SEBUAH CATATAN LAPANGAN', 540, 250, 25, t, T.endT - .15, T.endT + .05, { track: 5 });
  serifText('p7-title-a', 'Kenapa Bakso', 540, 375, 106, t, T.endT + .15, T.endT + .65);
  serifText('p7-title-b', 'Disebut Bakso?', 540, 488, 106, t, T.endT + .50, T.endT + 1.0);
  drawSeal('p7-seal', 842, 642, 200, t, T.sealB);
  // kredit kecil (tidak dihitung waktu baca)
  const cf = ss(seg(t, T.credit, T.credit + .4));
  if (cf > 0) {
    const txt = 'GAYA WATERCOLOR BRUSH · LEMO-OPUSCAR (CC BY-NC 4.0) · DIUBAH · NYASAR LAB';
    ctx.save(); ctx.globalAlpha = cf * .72; ctx.font = '400 15px "IBM Plex Mono"'; ctx.letterSpacing = '2px';
    ctx.textAlign = 'center'; ctx.fillStyle = INK;
    ctx.fillText(txt, 540, 1856);
    const tw = ctx.measureText(txt).width; ctx.letterSpacing = '0px'; ctx.restore();
    if (t <= TXT_END) reg('credit', txt, Math.max(0, 540 - tw / 2), 1856 - 15, Math.min(W - 1, 540 + tw / 2), 1860, true);
  }
  // logo lama Nyasar Lab
  const la = ss(seg(t, T.logo, T.logo + .5));
  if (la > 0) { ctx.save(); ctx.globalAlpha = la; ctx.drawImage(LOGO_IMG, 850, 72 + 8 * (1 - eo(seg(t, T.logo, T.logo + .5))), 140, 140); ctx.restore(); }
}

// ------------------------------------------------------------------ subtitle
function wrapSub(txt, maxW) {
  if (ctx.measureText(txt).width <= maxW) return [txt];
  const words = txt.split(' '); let best = null;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    const m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
    if (!best || m < best[0]) best = [m, a, b];
  }
  return [best[1], best[2]];
}
function drawSubs(t) {
  const q = CUES.find((c) => t >= c.t0 && t < c.t1); if (!q) return;
  const a = ss(seg(t, q.t0, q.t0 + .22)) * (1 - ss(seg(t, q.t1 - .28, q.t1)));
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = 'italic 500 46px "Cormorant Garamond"';
  const lines = wrapSub(q.text, 880);
  const LH = 56, baseLast = 1752, y0 = baseLast - (lines.length - 1) * LH;
  ctx.shadowColor = rgba(PAPER, 1); ctx.shadowBlur = 18;
  for (let k = 0; k < 2; k++) {
    ctx.fillStyle = rgba(INK, .92);
    lines.forEach((ln, i) => ctx.fillText(ln, 540, y0 + i * LH));
  }
  ctx.restore();
}

// ------------------------------------------------------------------ satu bingkai
let PAPER_IMG, LOGO_IMG;
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0;
  ctx.drawImage(PAPER_IMG, 0, 0);
  const p = PAGES.find((q) => t >= q.t0 && t < q.t1);
  if (p) {
    TXT_END = p.txtEnd;
    if (p.id === 1) drawP1(t, p);
    else if (p.id === 2) drawP2(t, p);
    else if (p.id === 3) drawP3(t, p);
    else if (p.id === 4) drawP4(t, p);
    else if (p.id === 5) drawP5(t, p);
    else if (p.id === 6) drawP6(t, p);
    else if (p.id === 7) drawP7(t, p);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  for (const q of PAGES) if (q.wipe && t >= q.wipe[0] && t <= q.wipe[1]) drawWipe(t, q.wipe[0], q.wipe[1]);
  drawSubs(t);
}

// ------------------------------------------------------------------ kontrak halaman
window.DUR = DUR;
window.render = render;
window.TEXTS = (t) => { TXT = []; render(t); const o = TXT; TXT = null; return o; };
const EV = [];
for (const q of CUES) EV.push({ t: +q.t0.toFixed(3), type: 'sub', t1: +q.t1.toFixed(3), text: q.text });
for (const k of Object.keys(T)) if (k.startsWith('vo')) EV.push({ t: T[k], type: 'vo', id: k });
window.EV = EV.sort((a, b) => a.t - b.t);

(async () => {
  PAPER_IMG = new Image(); PAPER_IMG.src = 'paper.jpg'; await PAPER_IMG.decode();
  LOGO_IMG = new Image(); LOGO_IMG.src = 'assets/logo.png'; await LOGO_IMG.decode();
  await Promise.all([
    'italic 500 122px "Cormorant Garamond"', '500 106px "Cormorant Garamond"',
    '600 72px Caveat', '600 190px Caveat', '400 26px "IBM Plex Mono"', '400 15px "IBM Plex Mono"',
  ].map((f) => document.fonts.load(f, 'Kenapa bakso disebut? BAKSO daging giling')));
  build();
  render(0);
  window.READY = true;
})();
