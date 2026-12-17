// main.js — "Kenapa Ilmu Hitung Kita Sebut Algoritma?" gaya Stick-figure Explainer, mesin Lemo.
// Kertas hangat + orang stik even-hose + satu warna aksen (merah-oranye): Al-Khwarizmi dan namanya yang menjalar.
// Semua angka dan tulisan di layar memakai Jost; subtitle di kiri bawah dengan palang aksen, tanpa kotak.
// Kontrak halaman Lemo: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS(t).
import { T, CUES, DUR } from './timeline.mjs';

const W = innerWidth, H = innerHeight;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const g = cv.getContext('2d');
const M = 84;               // tepi kiri
const GY = 1500;            // garis sistem di layar (zoom 1)
const C = { paper: '#F3F0EA', ink: '#24242C', mute: '#9C978C', tint: '#E2DDD2', sig: '#EB4A2A' };
const EN = 'Jost';

await document.fonts.load(`400 40px ${EN}`);
await document.fonts.load(`500 40px ${EN}`);
await document.fonts.load(`600 40px ${EN}`);
const logoImg = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('logo gagal dimuat')); i.src = 'assets/logo.png'; });

// ---------------------------------------------------------------- bantu
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const eo = (x) => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const eio = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const bell = (t, a, b) => { const u = seg(t, a, b); return Math.sin(Math.PI * u) ** 2; };
const lerpZ = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hex(h) { return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); }
function mix(a, b, t) { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t)))).join(',') + ')'; }
function popS(tau, w = 17, z = .45) { if (tau <= 0) return 0; const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + z * w / wd * Math.sin(wd * tau)); }
function L2D(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; }
const V = { len: (a) => Math.hypot(a[0], a[1]), norm: (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; }, mul: (a, k) => [a[0] * k, a[1] * k], add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]] };

// ---------------------------------------------------------------- kertas (dibuat sekali)
let paperC = null;
function paper() {
  if (!paperC) {
    paperC = document.createElement('canvas'); paperC.width = W; paperC.height = H;
    const x = paperC.getContext('2d'); x.fillStyle = C.paper; x.fillRect(0, 0, W, H);
    const id = x.getImageData(0, 0, W, H), d = id.data, r = mulberry(11);
    for (let i = 0; i < d.length; i += 4) { const n = (r() + r() - 1) * 3.0; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
    x.putImageData(id, 0, 0);
  }
  g.drawImage(paperC, 0, 0);
}

// ---------------------------------------------------------------- rangka orang (sama dengan gaya Stick-figure Explainer)
const GEO = { thigh: .215, shin: .215, hipH: .42, spine: .285, sh: .065, upper: .18, fore: .155, headR: .112, stance: .09 };
function rest() { return { hx: 0, hy: 0, lean: 0, bend: 0, head: 0, la: -.56, lb: .24, ra: .56, rb: -.24, lfx: 0, lfy: 0, rfx: 0, rfy: 0, hdx: 0, hdy: 0 }; }
const KEYS = Object.keys(rest());
const dirv = (a) => [Math.sin(a), Math.cos(a)];
function ik(Hp, F, L1, L2, side) {
  let dx = F[0] - Hp[0], dy = F[1] - Hp[1], d = Math.hypot(dx, dy); const m = (L1 + L2) * .9995;
  if (d > m) { F = [Hp[0] + dx / d * m, Hp[1] + dy / d * m]; dx = F[0] - Hp[0]; dy = F[1] - Hp[1]; d = m; }
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const px = Hp[0] + a * dx / d, py = Hp[1] + a * dy / d; let nx = -dy / d, ny = dx / d;
  if (nx * side < 0) { nx = -nx; ny = -ny; }
  return [[px + nx * h, py + ny * h], F];
}
function joints(f, p) {
  const S = f.S, bx = f.x, gy = f.gy;
  const Hp = [bx + p.hx * S, gy - (GEO.hipH - p.hy) * S];
  const sd = dirv(Math.PI - p.lean);
  const N = [Hp[0] + sd[0] * GEO.spine * S, Hp[1] + sd[1] * GEO.spine * S];
  const mid = [(Hp[0] + N[0]) / 2, (Hp[1] + N[1]) / 2], perp = [-sd[1], sd[0]];
  const Cc = [mid[0] + perp[0] * p.bend * S, mid[1] + perp[1] * p.bend * S];
  const u = 1 - GEO.sh / GEO.spine;
  const Sh = [(1 - u) * (1 - u) * Hp[0] + 2 * (1 - u) * u * Cc[0] + u * u * N[0], (1 - u) * (1 - u) * Hp[1] + 2 * (1 - u) * u * Cc[1] + u * u * N[1]];
  const lag = clamp(p.hdx / GEO.headR * .9, -.35, .35);
  const hd = dirv(Math.PI - (p.lean + p.head + lag)), hr = GEO.headR * S;
  const Hd = [N[0] + hd[0] * hr, N[1] + hd[1] * hr];
  const arm = (a, b) => { const e = dirv(a), E = [Sh[0] + e[0] * GEO.upper * S, Sh[1] + e[1] * GEO.upper * S]; const w = dirv(a + b); return [E, [E[0] + w[0] * GEO.fore * S, E[1] + w[1] * GEO.fore * S]]; };
  const st = GEO.stance;
  const footL = [bx + (-st + p.lfx) * S, gy - p.lfy * S], footR = [bx + (st + p.rfx) * S, gy - p.rfy * S];
  return { Hp, N, Cc, Sh, Hd, aL: arm(p.la, p.lb), aR: arm(p.ra, p.rb), lL: ik(Hp, footL, GEO.thigh * S, GEO.shin * S, -1), lR: ik(Hp, footR, GEO.thigh * S, GEO.shin * S, 1) };
}
const FIGA = { w: 8, head: 7.5, k: .8 };
function ctrl(A, B, E, k) { const m = [(A[0] + E[0]) / 2, (A[1] + E[1]) / 2]; return [B[0] + (B[0] - m[0]) * k, B[1] + (B[1] - m[1]) * k]; }
const qpt = (A, Q, E, t) => { const s = 1 - t; return [s * s * A[0] + 2 * s * t * Q[0] + t * t * E[0], s * s * A[1] + 2 * s * t * Q[1] + t * t * E[1]]; };
const qder = (A, Q, E, t) => [2 * (1 - t) * (Q[0] - A[0]) + 2 * t * (E[0] - Q[0]), 2 * (1 - t) * (Q[1] - A[1]) + 2 * t * (E[1] - Q[1])];
function figure(f, p) {
  const S = f.S, j = joints(f, p), col = f.col || C.ink, fill = f.fill || C.paper;
  const sc = (f.lws ?? clamp(Math.sqrt(S / 380), .6, 1.05)) * (f.lwk ?? 1);
  const Wd = (v, m = 3) => Math.max(m * (f.lwk ?? 1) * (f.lws ?? 1), v * sc);
  const w = Wd(FIGA.w, 5), head = Wd(FIGA.head, 5);
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  g.lineWidth = w; g.beginPath();
  for (const [K, F] of [j.lL, j.lR]) { const Q = ctrl(j.Hp, K, F, FIGA.k); g.moveTo(j.Hp[0], j.Hp[1]); g.quadraticCurveTo(Q[0], Q[1], F[0], F[1]); }
  g.moveTo(j.Hp[0], j.Hp[1]); g.quadraticCurveTo(j.Cc[0], j.Cc[1], j.N[0], j.N[1]);
  [[j.aL, f.noL], [j.aR, f.noR]].forEach(([[El, Hn], off]) => { if (off) return; const Q = ctrl(j.Sh, El, Hn, FIGA.k); g.moveTo(j.Sh[0], j.Sh[1]); g.quadraticCurveTo(Q[0], Q[1], Hn[0], Hn[1]); });
  g.stroke();
  g.beginPath(); g.arc(j.Hd[0], j.Hd[1], GEO.headR * S, 0, TAU); g.fillStyle = fill; g.fill();
  g.lineWidth = head; g.strokeStyle = col; g.beginPath(); g.arc(j.Hd[0], j.Hd[1], GEO.headR * S, 0, TAU); g.stroke();
  g.restore();
  return j;
}

// ---------------------------------------------------------------- orang, tautan, properti
const S_B = 450, S_AK = 470, S_T = 450, S_Y = 460;
const XS = [-2900, -2610, -2320, -2030, -1740, -1450, -1160, -870, -580, -290, 0]; // B1..B4, AK, T1..T4, T5, YOU
const AK = 4, YOU = 10;
const IDLE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9];
const APP = [T.b1, T.b2, T.b3, T.b4, T.khwarizmi, T.t1, T.t2, T.t3, T.t4, T.t5, T.kamu];
const SS = [S_B, S_B, S_B, S_B, S_AK, S_T, S_T, S_T, S_T, 440, S_Y];
function idle(seed, t) {
  const p = rest(), ph = seed * 1.93 + .4;
  p.hx += .004 * Math.sin(t * 1.25 + ph); p.lean += .012 * Math.sin(t * 1.05 + ph * 1.3);
  p.hy += .004 * (.5 + .5 * Math.sin(t * 2.1 + ph)); p.la -= .03 * Math.sin(t * 1.5 + ph); p.ra += .03 * Math.sin(t * 1.5 + ph + .7);
  p.head += .05 * Math.sin(t * .7 + ph * 2.1);
  return p;
}

// waktu tiap orang tersentuh denyut aksen di penutup (dari Al-Khwarizmi ke dua arah)
const ACC = [45.0, 44.7, 44.4, 44.1, -1, 44.1, 44.4, 44.7, 45.0, 45.3, 45.6];
const FIG = XS.map((x, i) => ({
  x, S: SS[i], appear: APP[i], lwk: 1,
  col: i === AK ? () => C.sig : (t) => mix(C.ink, C.sig, ss(seg(t, ACC[i], ACC[i] + .18))),
  fill: i === AK ? () => C.sig : (t) => mix(C.paper, C.sig, ss(seg(t, ACC[i], ACC[i] + .18))),
  pose: (t) => {
    const p = idle(IDLE[i] + 3, t);
    // AK mengangguk saat nama mendarat dan saat tiap buku tiba
    if (i === AK) {
      p.hy += .016 * bell(t, 10.16, 10.5); p.head += .05 * bell(t, 10.16, 10.55);
      for (const ta of [15.55, 16.05, 16.55, 17.05]) { p.hy += .014 * bell(t, ta - .04, ta + .28); p.head += .05 * bell(t, ta - .04, ta + .34); }
      p.lean += .04 * ss(seg(t, 18.9, 19.5)) * (1 - ss(seg(t, 24.2, 24.7)));
    }
    // penerjemah mengangguk saat buku tiba
    if (i >= 5 && i <= 8) { const ta = [25.6, 25.9, 26.2, 26.5][i - 5]; p.hy += .016 * bell(t, ta - .04, ta + .28); p.head += .05 * bell(t, ta - .04, ta + .34); }
    // langkah hitung di S6: T3, T4, T5, YOU
    if (i === 7) { p.hy += .018 * bell(t, 34.46, 34.78); p.head += .06 * bell(t, 34.46, 34.85); }
    if (i === 8) { p.hy += .018 * bell(t, 34.81, 35.13); p.head += .06 * bell(t, 34.81, 35.2); }
    if (i === 9) { p.hy += .018 * bell(t, 35.16, 35.48); p.head += .06 * bell(t, 35.16, 35.55); }
    if (i === YOU) { p.hy += .018 * bell(t, 35.51, 35.83); p.head += .06 * bell(t, 35.51, 35.9); }
    return p;
  },
}));
// jenis pose khusus: penerjemah dan T5 baru muncul belakangan, tapi idle sudah jalan (tidak masalah)

function wJ(e, t) {
  const sc = popS(t - e.appear); if (sc <= .01) return null;
  const S = e.S * sc, p = e.pose(t);
  const j = joints({ x: 0, gy: 0, S }, p);
  const map = (q) => [e.x + q[0], q[1]];
  return { S, sc, p, Sh: map(j.Sh), aL: [map(j.aL[0]), map(j.aL[1])], aR: [map(j.aR[0]), map(j.aR[1])], head: map(j.Hd), down: [0, 1] };
}
function elbowD(Sh, Hn, L1, L2, down) {
  let dx = Hn[0] - Sh[0], dy = Hn[1] - Sh[1], d = Math.hypot(dx, dy) || 1e-6;
  if (d >= L1 + L2) return [Sh[0] + dx * L1 / (L1 + L2), Sh[1] + dy * L1 / (L1 + L2)];
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  let nx = -dy / d, ny = dx / d; if (nx * down[0] + ny * down[1] < 0) { nx = -nx; ny = -ny; }
  return [Sh[0] + a * dx / d + nx * h, Sh[1] + a * dy / d + ny * h];
}

// tautan: a (tangan kanan) memegang b (tangan kiri)
const LEFT_LINKS = [[3, 4, T.claspL[0], 1], [2, 3, T.claspL[1], 2], [1, 2, T.claspL[2], 3], [0, 1, T.claspL[3], 4]];
const RIGHT_LINKS = [[4, 5, T.claspR[0], 1], [5, 6, T.claspR[1], 2], [6, 7, T.claspR[2], 3], [7, 8, T.claspR[3], 4], [8, 9, T.claspS6[0], 5], [9, 10, T.claspS6[1], 6]];
const LINKS = [
  ...LEFT_LINKS.map(([a, b, c, k]) => ({ a, b, c, side: 'L', pulseK: k, overs: [{ t0: T.pulse2 + (k - 1) * .30, t1: T.pulse2 + k * .30, rev: true }] })),
  ...RIGHT_LINKS.map(([a, b, c, k]) => ({ a, b, c, side: 'R', pulseK: k, overs: [{ t0: T.pulse2 + (k - 1) * .30, t1: T.pulse2 + k * .30 }] })),
];
// denyut langkah di S6: T3-T4, T4-T5, T5-YOU
const S6_PULSE = { 3: [34.5, 34.85], 4: [34.85, 35.2], 5: [35.2, 35.55] }; // k = 3,4,5 (R)
for (const L of LINKS) if (L.side === 'R' && S6_PULSE[L.pulseK]) L.s6 = { t0: S6_PULSE[L.pulseK][0], t1: S6_PULSE[L.pulseK][1], f0: 35.8, f1: 36.1 };
const engaged = (L, t) => t >= L.c - .3 && !!(popS(t - FIG[L.a].appear) > .01) && !!(popS(t - FIG[L.b].appear) > .01);
function linkGeoW(L, t, A, B) {
  const c = L.c;
  let r = seg(t, c - .3, c); r = r < .3 ? -.10 * Math.sin(Math.PI * r / .3) : ss((r - .3) / .7);
  const joined = t >= c;
  const down = [0, 1], S = (A.S + B.S) / 2;
  const tc = t - c, bounce = tc > 0 && joined ? .045 * Math.exp(-tc * 6) * Math.sin(tc * 21) : 0;
  const mid = [(A.Sh[0] + B.Sh[0]) / 2, (A.Sh[1] + B.Sh[1]) / 2];
  const Pc = [mid[0], mid[1] + (.17 + bounce) * S];
  const hi = L2D(A.aR[1], Pc, r), hj = L2D(B.aL[1], Pc, r);
  const Ei = elbowD(A.Sh, hi, GEO.upper * A.S, GEO.fore * A.S, down), Ej = elbowD(B.Sh, hj, GEO.upper * B.S, GEO.fore * B.S, down);
  let Qi = ctrl(A.Sh, Ei, hi, FIGA.k), Qj = ctrl(B.Sh, Ej, hj, FIGA.k);
  const jw = joined ? ss(seg(t, c, c + .14)) : 0;
  if (jw > 0) {
    const d = V.norm(V.sub(Qj, Qi)), li = V.len(V.sub(Pc, Qi)), lj = V.len(V.sub(Qj, Pc));
    Qi = L2D(Qi, V.sub(Pc, V.mul(d, li)), jw); Qj = L2D(Qj, V.add(Pc, V.mul(d, lj)), jw);
  }
  return { Si: A.Sh, Qi, hi, Sj: B.Sh, Qj, hj, Pc, joined };
}
function quadPts(A, Q, E, n = 16) { const o = []; for (let i = 0; i <= n; i++) o.push(qpt(A, Q, E, i / n)); return o; }
function polyLen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
function strokePoly(P, upto) {
  g.beginPath(); g.moveTo(P[0][0], P[0][1]); let L = 0;
  for (let i = 1; i < P.length; i++) { const s = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (L + s >= upto) { const u = (upto - L) / s; g.lineTo(lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)); break; }
    g.lineTo(P[i][0], P[i][1]); L += s; }
  g.stroke();
}
function pathOf(G) { return quadPts(G.Si, G.Qi, G.hi).concat(quadPts(G.hj, G.Qj, G.Sj).slice(1)); }
function alongPath(pts, u) {
  const len = polyLen(pts); let target = clamp(u) * len, L = 0;
  for (let i = 1; i < pts.length; i++) { const s = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (L + s >= target) { const k = s > 1e-6 ? (target - L) / s : 0; return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; }
    L += s; }
  return pts[pts.length - 1];
}

let Z_NOW = 1;
function drawGroup(P, Ls, t) {
  const J = P.map((e) => wJ(e, t));
  const lwsNow = clamp(3.8 / (FIGA.w * Z_NOW), 1.0, 1.5);
  const lwOf = (e, j) => Math.max(1.2, FIGA.w * lwsNow * clamp(j.sc * 1.6));
  const G = [];
  for (const L of Ls) {
    const A = J[L.a], B = J[L.b];
    if (!A || !B || !engaged(L, t)) continue;
    const geo = linkGeoW(L, t, A, B); G.push([L, geo]);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = P[L.a].col(t); g.lineWidth = lwOf(P[L.a], A);
    g.beginPath(); g.moveTo(geo.Si[0], geo.Si[1]); g.quadraticCurveTo(geo.Qi[0], geo.Qi[1], geo.hi[0], geo.hi[1]); g.stroke();
    g.strokeStyle = P[L.b].col(t); g.lineWidth = lwOf(P[L.b], B);
    g.beginPath(); g.moveTo(geo.hj[0], geo.hj[1]); g.quadraticCurveTo(geo.Qj[0], geo.Qj[1], geo.Sj[0], geo.Sj[1]); g.stroke();
  }
  for (const [L, geo] of G) {
    if (!geo.joined) continue;
    const pts = pathOf(geo), len = polyLen(pts);
    const ovs = [];
    if (L.s6) ovs.push(L.s6);
    if (L.overs) ovs.push(...L.overs);
    for (const ov of ovs) {
      const f = seg(t, ov.t0, ov.t1); if (f <= 0) continue;
      const vis = 1 - ss(seg(t, ov.f0 ?? 1e9, ov.f1 ?? 1e9 + 1)); if (vis <= .01) continue;
      g.strokeStyle = mix(C.ink, C.sig, vis); g.lineWidth = lwOf(P[L.a], J[L.a]) + .6; g.lineCap = 'round'; g.lineJoin = 'round';
      strokePoly(ov.rev ? pts.slice().reverse() : pts, f * len);
    }
  }
  P.forEach((e, i) => {
    const j = J[i]; if (!j) return;
    let noL = false, noR = false;
    for (const L of Ls) { if (!engaged(L, t) || !J[L.a] || !J[L.b]) continue; if (L.a === i) noR = true; if (L.b === i) noL = true; }
    g.save(); g.translate(e.x, 0);
    figure({ x: 0, gy: 0, S: j.S, col: e.col(t), fill: e.fill(t), lwk: clamp(j.sc * 1.6), lws: lwsNow, noL, noR }, j.p);
    g.restore();
  });
  return J;
}

// ---------------------------------------------------------------- properti: buku dan tumpukan
function drawBook(px, py, w, rot = 0, alpha = 1, sc = 1) {
  if (sc <= .01 || alpha <= 0) return;
  const ww = w * sc, h = ww * .72;
  g.save(); g.translate(px, py); g.rotate(rot); g.globalAlpha = alpha;
  g.lineWidth = Math.max(2.4, ww * .06); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = C.paper; g.strokeStyle = C.ink;
  g.beginPath(); g.roundRect(-ww / 2, -h / 2, ww, h, ww * .08); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-ww * .34, -h / 2); g.lineTo(-ww * .34, h / 2); g.stroke();
  g.lineWidth = Math.max(2, ww * .05);
  g.beginPath(); g.moveTo(-ww * .16, -h * .12); g.lineTo(ww * .32, -h * .12); g.moveTo(-ww * .16, h * .10); g.lineTo(ww * .14, h * .10); g.stroke();
  g.restore();
}
const chest = (j) => [j.Sh[0], j.Sh[1] + j.S * .22];
const claspPt = (A, B) => { const S = (A.S + B.S) / 2; return [(A.Sh[0] + B.Sh[0]) / 2, (A.Sh[1] + B.Sh[1]) / 2 + .17 * S]; };
function chainPts(J, seq) {
  if (!J[seq[0]]) return null;
  const pts = [chest(J[seq[0]])];
  for (let k = 0; k < seq.length - 1; k++) {
    const A = J[seq[k]], B = J[seq[k + 1]]; if (!A || !B) return null;
    pts.push(claspPt(A, B)); pts.push(chest(B));
  }
  return pts;
}

// ---------------------------------------------------------------- teks dan HUD
let TXT = null, T_NOW = 0;
function text(s, x, y, o = {}) {
  const { size = 28, w = 500, col = C.ink, align = 'left', track = 0, a = 1, id = null, pass = false } = o;
  if (a <= .02) return;
  g.save(); g.globalAlpha = clamp(a); g.font = `${w} ${size}px ${EN}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'alphabetic';
  g.letterSpacing = track + 'px'; g.fillText(s, x, y);
  if (TXT) {
    const m = g.measureText(s), x0 = align === 'left' ? x : align === 'right' ? x - m.width : x - m.width / 2;
    const box = { id: id ?? s, text: s, x0, y0: y - size * .82, x1: x0 + m.width, y1: y + size * .26, pass };
    if (box.x0 >= -1 && box.y0 >= -1 && box.x1 <= W + 1 && box.y1 <= H + 1) TXT.push(box);
  }
  g.restore();
}
function hud(id, s, x, y, o, tin, tout = 1e9, dy = 14, pass = false) {
  const a = eo(seg(T_NOW, tin, tin + .4)) * (1 - ss(seg(T_NOW, tout, tout + .3)));
  if (a <= 0) return;
  const rise = dy * (1 - eo(seg(T_NOW, tin, tin + .45)));
  text(s, x, y + rise, { ...o, a, id, pass });
}
function measure(s, size, w, track = 0) { g.save(); g.font = `${w} ${size}px ${EN}`; g.letterSpacing = track + 'px'; const m = g.measureText(s).width; g.restore(); return m; }
// satu kata dua warna (bagian yang dilacak memakai aksen)
function rich(id, parts, x, y, o, tin, tout = 1e9) {
  const { size = 86, w = 600, track = -1.5, align = 'left' } = o;
  const a = eo(seg(T_NOW, tin, tin + .4)) * (1 - ss(seg(T_NOW, tout, tout + .3)));
  if (a <= 0) return;
  const full = parts.map((p) => p.s).join('');
  const total = measure(full, size, w, track);
  const x0 = align === 'center' ? x - total / 2 : x;
  const rise = 14 * (1 - eo(seg(T_NOW, tin, tin + .45)));
  g.save(); g.font = `${w} ${size}px ${EN}`; g.letterSpacing = track + 'px'; g.textBaseline = 'alphabetic'; g.fillStyle = C.ink; g.globalAlpha = a;
  let xx = x0; for (const p of parts) { g.fillStyle = p.col || C.ink; g.fillText(p.s, xx, y + rise); xx += g.measureText(p.s).width; }
  g.restore();
  if (TXT) { const box = { id, text: full, x0, y0: y - size * .82, x1: x0 + total, y1: y + size * .26 }; if (box.x0 >= -1 && box.y0 >= -1 && box.x1 <= W + 1 && box.y1 <= H + 1) TXT.push(box); }
}
function worldText(id, s, wx, wy, o, tin, tout = 1e9, pass = false) {
  const c = camAt(T_NOW);
  const sx = W / 2 + (wx - c.x) * c.z, sy = GY + wy * c.z;
  const a = eo(seg(T_NOW, tin, tin + .4)) * (1 - ss(seg(T_NOW, tout, tout + .3)));
  if (a <= 0) return;
  const rise = 14 * c.z * (1 - eo(seg(T_NOW, tin, tin + .45)));
  text(s, sx, sy + rise, { ...o, a, id, pass });
}

// ---------------------------------------------------------------- kamera
const CAMK = [
  [0.00, 0, 1.02], [3.30, 0, 1.02], [T.panDuluEnd, -820, 0.82], [6.35, -820, 0.82],
  [T.panBaghdadEnd, -1740, 1.03], [12.35, -1740, 1.06], [T.panS3End, -2320, 0.70],
  [T.panS4, -2320, 0.72], [T.panS4End, -1900, 0.90], [T.panS5, -1900, 0.93],
  [T.panS5End, -1160, 0.72], [T.panS6, -1160, 0.74], [T.panS6End, -435, 0.80],
  [T.panS7, -435, 0.82], [T.panS7End, -1450, 0.33], [DUR + 2, -1465, 0.325],
];
function camAt(t) {
  if (t <= CAMK[0][0]) return { x: CAMK[0][1], z: CAMK[0][2] };
  for (let i = 0; i < CAMK.length - 1; i++) {
    const a = CAMK[i], b = CAMK[i + 1];
    if (t <= b[0]) { const u = eio(seg(t, a[0], b[0])); return { x: lerp(a[1], b[1], u), z: lerpZ(a[2], b[2], u) }; }
  }
  const L = CAMK[CAMK.length - 1]; return { x: L[1], z: L[2] };
}

// ---------------------------------------------------------------- dunia
function drawGround(t) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = C.tint; g.lineWidth = 6;
  const u = eio(seg(t, 0.35, 1.7));
  if (u > 0) { g.beginPath(); g.moveTo(0, 0); g.lineTo(-3200 * u, 0); g.stroke(); }
  g.restore();
}
function drawNodes(t) {
  for (const L of LINKS) {
    if (t < L.c) continue;
    const on = popS(t - L.c, 20, .5); if (on <= 0) continue;
    const x = (XD[L.a] + XD[L.b]) / 2;
    let red = 0, bump = 0;
    const pulses = [];
    if (L.s6) pulses.push(L.s6);
    if (L.overs) pulses.push(...L.overs);
    for (const ov of pulses) { const tp = (ov.t0 + ov.t1) / 2, f = ov.f0 != null ? 1 - ss(seg(t, ov.f0, ov.f1)) : 1; red = Math.max(red, ss(seg(t, tp - .02, tp + .08)) * f); bump = Math.max(bump, bell(t, tp - .02, tp + .3) * f); }
    g.beginPath(); g.arc(x, 0, (11 + 5 * bump) * on, 0, TAU); g.fillStyle = mix(C.tint, C.sig, red); g.fill();
  }
}
const XD = XS;
function drawProps(t, J) {
  // tumpukan buku di samping Al-Khwarizmi (S3, tetap sampai S4)
  const stA = 1 - ss(seg(t, 24.3, 24.6));
  if (stA > 0) {
    for (let j = 0; j < 4; j++) {
      const arr = T.bukuJalan[j][1];
      const sc = popS(t - arr);
      if (sc <= 0) continue;
      drawBook(XS[AK] + 112, -32 - j * 44, 76, [-.05, .04, .03, -.04][j], stA, clamp(sc, 0, 1.4));
    }
  }
  // buku besar di tangan Al-Khwarizmi (S4)
  {
    const sc = popS(t - T.nulis), al = 1 - ss(seg(t, 24.3, 24.6));
    if (sc > 0 && al > 0 && J[AK]) { const cJ = chest(J[AK]); drawBook(cJ[0], cJ[1] - 6, 128, -.06, al, clamp(sc, 0, 1.3)); }
  }
  // buku-buku dari banyak bangsa (S3): muncul di dada tiap orang, lalu menyeberang lewat tangan ke Al-Khwarizmi
  for (let idx = 0; idx < 4; idx++) {
    const s = 3 - idx;                                  // B4, B3, B2, B1
    const tp = T.bukuPop[idx], [a, b] = T.bukuJalan[idx];
    if (t < tp) continue;
    const sc = popS(t - tp);
    if (t < a) { if (J[s]) { const cJ = chest(J[s]); drawBook(cJ[0], cJ[1], 74, -.04, 1, clamp(sc, 0, 1.3)); } }
    else if (t < b) {
      const seq = []; for (let k = s; k <= AK; k++) seq.push(k);
      const pts = chainPts(J, seq);
      if (pts) { const u = eio(seg(t, a, b)), p = alongPath(pts, u); drawBook(p[0], p[1], 74, -.05 + .10 * Math.sin(u * Math.PI), 1, 1); }
    }
  }
  // buku yang diterjemahkan (S5): dari Al-Khwarizmi lewat penerjemah sampai T4
  {
    const tp = 24.6, [a, b] = T.bookGo;
    if (t >= tp) {
      const sc = popS(t - tp);
      const al = 1 - ss(seg(t, 27.15, 27.45));
      if (al > 0) {
        let p = null, u = 0;
        if (t < a) { if (J[AK]) p = chest(J[AK]); }
        else if (t < b) { const pts = chainPts(J, [AK, 5, 6, 7, 8]); if (pts) { u = eio(seg(t, a, b)); p = alongPath(pts, u); } }
        else if (t < 27.45 && J[8]) p = chest(J[8]);
        if (p) drawBook(p[0], p[1], 86, t < a || t > b ? -.05 : -.05 + .08 * Math.sin(u * Math.PI), al, clamp(sc, 0, 1.3));
      }
    }
  }
}

// ---------------------------------------------------------------- HUD
function drawHud(t) {
  // kicker tetap
  hud('kicker', 'SEJARAH KATA', M, 112, { size: 24, w: 500, col: C.mute, track: 3 }, T.kicker, 1e9, 8);

  // S1: pertanyaan
  const out1 = 6.05;
  hud('t1', 'Kenapa ilmu hitung', M, 270, { size: 82, w: 600, track: -2 }, T.title, out1);
  hud('t2', 'kita sebut', M, 364, { size: 82, w: 600, track: -2 }, T.title + .14, out1);
  hud('t3', 'algoritma?', M, 474, { size: 96, w: 600, col: C.sig, track: -2 }, T.title + .30, out1);
  hud('dulu', 'SEBELUM KOMPUTER', M, 830, { size: 26, w: 500, col: C.mute, track: 2.5 }, T.dulu - .05, out1, 10);

  // S2: Baghdad dan Al-Khwarizmi
  const out2 = 12.35;
  hud('baghdad', 'BAGHDAD, LEBIH DARI SERIBU TAHUN LALU', M, 250, { size: 28, w: 500, col: C.mute, track: 2 }, T.baghdad, out2, 10);
  hud('ahli', 'ahli matematika', M, 478, { size: 38, w: 500, col: C.ink }, T.ahli, out2);
  hud('nama', 'Al-Khwarizmi', M, 392, { size: 88, w: 600, col: C.sig, track: -1.5 }, T.nama, out2);

  // S3: Baitul Hikmah
  const out3 = 18.35;
  hud('baitul', 'Baitul Hikmah', M, 302, { size: 72, w: 600, track: -1.5 }, T.baitul, out3);
  hud('rumah', 'rumah ilmu', M, 362, { size: 36, w: 500, col: C.mute }, T.rumah, out3);
  hud('bangsa', 'buku dari banyak bangsa', M, 452, { size: 36, w: 500, col: C.ink }, T.bangsapop, 18.9);

  // S4: buku, angka dari India, nol
  const out4 = 24.45;
  hud('cara', 'cara berhitung', M, 302, { size: 76, w: 600, track: -1.5 }, T.cara, out4);
  hud('india', 'dengan angka dari India', M, 366, { size: 36, w: 500, col: C.mute }, T.india, 24.55);
  for (let n = 1; n <= 9; n++) hud('d' + n, String(n), M + (n - 1) * 64, 842, { size: 60, w: 500, col: C.ink }, T.angka + (n - 1) * .06, 24.55, 12);
  hud('nol', '0', 738, 812, { size: 230, w: 600, col: C.ink, track: -4 }, T.nol, 24.45, 22);
  hud('nolTeks', 'nol', 738, 922, { size: 34, w: 500, col: C.mute }, T.nolTeks, 24.55, 10);

  // S5: bahasa Latin, nama berubah ejaan
  hud('latin', 'bahasa Latin', M, 300, { size: 38, w: 500, col: C.mute }, T.latin, 30.25);
  hud('namax', 'Al-Khwarizmi', M, 404, { size: 88, w: 600, col: C.sig, track: -1.5 }, T.latin, 27.35);
  hud('namax', 'Algoritmi', M, 404, { size: 88, w: 600, col: C.sig, track: -1.5 }, 27.70, 30.45);

  // S6: algorisme, artinya, lalu algoritma
  const out6 = 37.95;
  rich('algorisme', [{ s: 'algor', col: C.sig }, { s: 'isme', col: C.ink }], M, 392, { size: 88, w: 600, track: -1.5 }, T.algorisme, 34.02);
  hud('arti', 'artinya: cara berhitung', M, 456, { size: 40, w: 500, col: C.ink }, T.arti, 36.95);
  rich('algoritma', [{ s: 'algor', col: C.sig }, { s: 'itma', col: C.ink }], M, 392, { size: 88, w: 600, track: -1.5 }, T.algoritma, out6);
  hud('langkah', 'langkah hitung yang runtut', M, 526, { size: 34, w: 500, col: C.mute }, T.langkah, out6);
  // nomor langkah di atas kepala: T3, T4, T5, YOU
  const stepT = [[7, 34.5, '1'], [8, 34.85, '2'], [9, 35.2, '3'], [10, 35.55, '4']];
  for (const [i, tin, s] of stepT) {
    if (t < tin) continue;
    const e = FIG[i], wy = -(GEO.hipH + GEO.spine + 2 * GEO.headR) * e.S - 20;
    worldText('step' + s, s, e.x, wy, { size: 66, w: 600, col: C.sig, align: 'center', track: -1 }, tin, out6);
  }

  // S7: penutup
  hud('aplikasi1', 'Tiap kali kamu', M, 640, { size: 56, w: 600, track: -1 }, T.aplikasi, 1e9);
  hud('aplikasi2', 'memakai aplikasi,', M, 708, { size: 56, w: 600, track: -1 }, T.aplikasi + .12, 1e9);
  hud('namaA', 'nama seorang ahli', M, 814, { size: 62, w: 600, col: C.sig, track: -1.5 }, T.namaA, 1e9);
  hud('namaB', 'dari Baghdad', M, 886, { size: 62, w: 600, col: C.sig, track: -1.5 }, T.namaB, 1e9);
  hud('bekerja', 'ikut bekerja di dalamnya.', M, 970, { size: 62, w: 600, col: C.ink, track: -1.5 }, T.bekerja, 1e9);

  // kredit kecil di bawah kiri
  hud('credit', 'Gaya Stick-figure Explainer, Lemo-Opuscar (CC BY-NC 4.0), diubah.', M, 1668, { size: 23, w: 500, col: C.mute, track: .4 }, T.credit, 1e9, 8, true);
}

function drawSubs(t) {
  const q = CUES.find((c) => t >= c.t0 && t < c.t1); if (!q) return;
  const keep = TXT; TXT = null;
  const a = ss(seg(t, q.t0, q.t0 + .12)) * (1 - ss(seg(t, q.t1 - .12, q.t1)));
  const SUB = 35, LH = 45, maxW = W - (M + 26) - 56;
  g.save(); g.font = `500 ${SUB}px ${EN}`;
  const words = q.text.split(/\s+/), lines = []; let line = '';
  for (const w of words) { const tryL = line ? line + ' ' + w : w; if (g.measureText(tryL).width <= maxW || !line) line = tryL; else { lines.push(line); line = w; } }
  if (line) lines.push(line);
  g.restore();
  const n = lines.length, x = M + 26, baseLast = H - 92;
  const base0 = baseLast - (n - 1) * LH;
  g.save(); g.globalAlpha = a; g.fillStyle = C.sig; g.fillRect(M, base0 - 30, 5, (n - 1) * LH + 40); g.restore();
  lines.forEach((l, i) => text(l, x, base0 + i * LH, { size: SUB, w: 500, col: C.ink, a }));
  TXT = keep;
}
function drawLogo(t) {
  const a = ss(seg(t, T.logo, T.logo + .5)); if (a <= 0) return;
  const sz = 150, x = W - M - sz, y = 92;
  g.save(); g.globalAlpha = a; g.drawImage(logoImg, x, y + 8 * (1 - eo(seg(t, T.logo, T.logo + .5))), sz, sz); g.restore();
}

// ---------------------------------------------------------------- satu bingkai
function render(t) {
  T_NOW = t;
  paper();
  const cam = camAt(t); Z_NOW = cam.z;
  g.save(); g.setTransform(cam.z, 0, 0, cam.z, W / 2 - cam.x * cam.z, GY);
  drawGround(t);
  drawNodes(t);
  const J = drawGroup(FIG, LINKS, t);
  drawProps(t, J);
  g.restore();
  drawHud(t);
  drawSubs(t);
  drawLogo(t);
}

// ---------------------------------------------------------------- kontrak halaman
window.DUR = DUR;
window.render = render;
window.TEXTS = (t) => { TXT = []; render(t); const o = TXT; TXT = null; return o; };
const EV = [];
for (const q of CUES) EV.push({ t: +q.t0.toFixed(3), type: 'sub', t1: +q.t1.toFixed(3), text: q.text });
for (const k of ['vo1', 'vo2', 'vo3', 'vo4', 'vo5', 'vo6', 'vo7', 'vo8', 'vo9', 'vo10']) EV.push({ t: T[k], type: 'vo', id: k });
window.EV = EV.sort((a, b) => a.t - b.t);

render(0);
window.READY = true;
