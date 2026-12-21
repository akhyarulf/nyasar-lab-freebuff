// Tokoh film "Kenapa Jawa Padat?": Danu, pemandu remaja bergaya Mid-century Cartoon.
// Diadaptasi dari presenter demo Lemo-Opuscar (chars.js, June): bentuk kepala telur dengan hidung menyatu
// garis wajah, tangan empat jari, badan gambar tahan. Yang diubah: peci hitam, rambut pendek, kemeja
// mustard lengan pendek bermotif turquoise, sandal jepit, dan tongkat kayu penunjuk ujung coral.
// pose: { x, y, s, dir(1 kanan / -1 kiri), view:'q'|'front'|'side', face, armB:{a1,a2}, armF:{a1,a2},
//         handB/handF:'open'|'point'|'grip'|'flat', blink(0..1), look:[dx,dy], prop:{kind:'stick', ang?, len?} }
// Satuan: kaki di (0,0); puncak peci ≈ -586. Sudut: 0 = kanan, π/2 = bawah (layar).
import { shape, ink, ellipse, spline, xform, move, rrect, rect, TAU, clamp, text, sparkle, reg, path } from './engine.js';

export const DANU = {
  skin: '#F2C7A0', skinD: '#DDA37C', hair: '#2a2420', peci: '#241f1c', peciHi: '#3A322D',
  shirt: '#d9a441', shirtD: '#B8852C', motif: '#3e9c98', navy: '#3B4766', navyD: '#2A3350',
  stick: '#efe0c2', stickD: '#CDBB98', tip: '#d9573f', tipD: '#B8452B',
  ink: '#2a2420', white: '#FBF6EA', mouth: '#B8452B',
};

const UA = 100, FA = 92, STICK = 330;
export function armJoints(pose, which) {
  const view = pose.view || 'q';
  const sh = view === 'front' ? [which === 'F' ? 46 : -46, -384] : (which === 'F' ? [40, -384] : [-36, -386]);
  const rest = view === 'front' ? (which === 'F' ? { a1: 1.36, a2: 1.5 } : { a1: 1.78, a2: 1.64 }) : (which === 'F' ? { a1: 1.3, a2: 1.52 } : { a1: 1.86, a2: 1.7 });
  const arm = pose[which === 'F' ? 'armF' : 'armB'] || rest;
  const el = [sh[0] + Math.cos(arm.a1) * UA, sh[1] + Math.sin(arm.a1) * UA];
  const ha = [el[0] + Math.cos(arm.a2) * FA, el[1] + Math.sin(arm.a2) * FA];
  return { sh, el, ha, a2: arm.a2 };
}

// tangan empat jari gaya UPA (sama dengan mesin Lemo). kind: open, flat, point, grip. side ±1 = sisi jempol.
export function drawHand(ctx, x, y, a, kind = 'open', side = 1, k = 1, skin = DANU.skin) {
  const parts = [], seps = [];
  const E = (cx, cy, rx, ry, rot = 0) => parts.push(ellipse(cx, cy, rx, ry, 18, 0, TAU, rot));
  E(12, 0, 15, 13.5);
  if (kind === 'open') {
    [-0.62, 0, 0.62].forEach(r => E(12 + Math.cos(r) * 25, Math.sin(r) * 25, 12, 5, r));
    E(4, -15 * side, 10, 5, -1.35 * side);
  } else if (kind === 'flat') {
    [-10, 0, 10].forEach((dy, i) => E(34 + (i === 1 ? 3 : 0), dy, 13, 4.8));
    E(10, -15 * side, 9, 5, -0.9 * side);
    seps.push([[24, -5], [40, -5]], [[24, 5], [40, 5]]);
  } else if (kind === 'point' || kind === 'one') {
    E(38, -5 * side, 19, 4.8); E(25, 5 * side, 7, 6); E(20, 11 * side, 6, 5.5); E(8, -14 * side, 8.5, 5, -1.0 * side);
  } else if (kind === 'two' || kind === 'three') {
    E(38, -9, 19, 4.8); E(38, 0, 19, 4.8);
    if (kind === 'three') E(36, 9, 17, 4.6);
    E(22, 13 * side, 9, 6.5); E(10, -14 * side, 8.5, 5, -1.0 * side);
  } else { E(26, -8, 6.5, 6.5); E(28, 1, 6.5, 6.5); E(25, 10, 6, 6); E(12, -14 * side, 9, 5.5, -0.4 * side); seps.push([[22, -3.5], [30, -3.5]], [[22, 5.5], [29, 5.5]]); }
  const P = parts.map(p => xform(p, x, y, a, k));
  ctx.save(); ctx.strokeStyle = DANU.ink; ctx.lineWidth = 6 * k; ctx.lineJoin = 'round';
  for (const p of P) { path(ctx, p); ctx.stroke(); }
  const o = reg(77, 0.6); ctx.fillStyle = skin;
  for (const p of P) { path(ctx, move(p, o[0] * 0.5, o[1] * 0.5)); ctx.fill(); }
  ctx.lineWidth = 2.4 * k; ctx.lineCap = 'round';
  for (const s2 of seps) { const q = xform(s2, x, y, a, k); ctx.beginPath(); ctx.moveTo(...q[0]); ctx.lineTo(...q[1]); ctx.stroke(); }
  ctx.restore();
}

function sleeve(ctx, J, seed) {
  const half = [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2];
  const P = spline([J.sh, half, J.el, [(J.el[0] + J.ha[0]) / 2, (J.el[1] + J.ha[1]) / 2], J.ha], false, 6);
  const S = spline([J.sh, half, J.el], false, 6);
  ink(ctx, P, 24, { seed, taper: false, wob: 0.08 });
  const o = reg(seed, 1);
  ink(ctx, move(P, o[0] * 0.6, o[1] * 0.6), 15.5, { seed: seed + 1, taper: false, wob: 0.05, color: DANU.skin });
  // lengan pendek: kain mustard sampai siku, dengan garis manset
  ink(ctx, move(S, o[0] * 0.6, o[1] * 0.6), 15.5, { seed: seed + 2, taper: false, wob: 0.05, color: DANU.shirt });
  const a = J.a2, ex = J.el[0], ey = J.el[1];
  const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  ink(ctx, [[ex - dx * 6 + nx * 12, ey - dy * 6 + ny * 12], [ex - dx * 6 - nx * 12, ey - dy * 6 - ny * 12]], 3, { seed: seed + 3, taper: false, color: DANU.shirtD });
}

export function drawStick(ctx, x, y, ang, len = STICK) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  shape(ctx, rrect(4, -5.5, len - 52, 11, 4), { fill: DANU.stick, line: 3.2, seed: 210, grain: 0.2, breaks: 0.1, shade: [{ pts: rect(4, 1, len - 52, 6), color: DANU.stickD, alpha: 0.55 }] });
  shape(ctx, rrect(len - 58, -7.5, 58, 15, 6), { fill: DANU.tip, line: 3.2, seed: 211, grain: 0.15, breaks: 0 });
  shape(ctx, ellipse(-2, 0, 6, 6, 14), { fill: DANU.stick, line: 3, seed: 212, grain: 0.1 });
  ctx.restore();
}

function drawArm(ctx, pose, which, seed) {
  const J = armJoints(pose, which);
  const prop = pose.prop && (pose.prop.hand || 'F') === which ? pose.prop : null;
  sleeve(ctx, J, seed);
  if (prop && prop.kind === 'stick') drawStick(ctx, J.ha[0], J.ha[1], prop.ang ?? J.a2, prop.len ?? STICK);
  const hk = pose[which === 'F' ? 'handF' : 'handB'] || 'open';
  drawHand(ctx, J.ha[0], J.ha[1], J.a2, hk, which === 'F' ? -1 : 1);
  return J;
}

export function drawDanu(ctx, pose, t = 0) {
  const view = pose.view || 'q', face = pose.face || 'neutral';
  ctx.save(); ctx.translate(pose.x, pose.y); ctx.scale((pose.s ?? 1) * (pose.dir ?? 1), pose.s ?? 1);
  if (pose.shadow !== false) { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = DANU.ink; ctx.beginPath(); ctx.ellipse(6, 2, 86, 10, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  const front = view === 'front';
  if (view !== 'back') drawArm(ctx, pose, 'B', 70);
  // kaki: celana navy, pergelangan, sandal jepit
  const legs = front ? [[[-44, -286], [-2, -286], [-8, -30], [-34, -30]], [[2, -286], [44, -286], [34, -30], [8, -30]]]
    : [[[-40, -286], [4, -286], [-4, -30], [-30, -30]], [[-2, -286], [44, -286], [34, -30], [10, -30]]];
  legs.forEach((L, i) => {
    const ax = (L[2][0] + L[3][0]) / 2;
    shape(ctx, rect(ax - 7, -34, 14, 20), { fill: DANU.skin, line: 0, seed: 40 + i, grain: 0 });
    shape(ctx, L, { fill: DANU.navy, line: 3.8, seed: 42 + i, grain: 0.3, breaks: 0.15, shade: i === 1 && !front ? [{ pts: [[26, -290], [60, -290], [60, 0], [22, 0]], color: DANU.navyD, alpha: 0.7 }] : null });
    // sandal jepit: sol + tali
    const fx = ax;
    shape(ctx, rrect(fx - 22, -10, front ? 44 : 46, 12, 5), { fill: DANU.ink, line: 0, off: [0, 0], grain: 0 });
    shape(ctx, ellipse(fx, -19, 13, 6.5, 14), { fill: DANU.skin, line: 3, seed: 46 + i, grain: 0.1, off: [0, 0] });
    ink(ctx, [[fx - 12, -20], [fx, -32], [fx + 12, -20]], 3, { seed: 48 + i, taper: false, color: DANU.tip });
  });
  // kemeja mustard lengan pendek
  const torso = spline([[-52, -380], [-40, -398], [40, -398], [52, -380], [44, -310], [46, -282], [-44, -282], [-46, -310]], true, 6);
  shape(ctx, torso, { fill: DANU.shirt, line: 4.2, seed: 50, grain: 0.35, breaks: 0.2,
    shade: front ? null : [{ pts: [[22, -400], [70, -400], [70, -270], [26, -270]], color: DANU.shirtD, alpha: 0.5 }] });
  // motif batik disederhanakan: titik dan bintang kecil turquoise
  ctx.save(); ctx.beginPath(); torso.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip();
  const mx = front ? 0 : 4;
  sparkle(ctx, mx - 22, -362, 11, { fill: DANU.motif });
  sparkle(ctx, mx + 16, -334, 12, { fill: DANU.motif });
  sparkle(ctx, mx - 8, -306, 10, { fill: DANU.motif });
  [[mx + 26, -372], [mx - 28, -330], [mx + 30, -306], [mx + 4, -348], [mx - 2, -290]].forEach(([x, y], i) => shape(ctx, ellipse(x, y, 4.2, 4.2, 10), { fill: DANU.motif, line: 0, grain: 0, off: [0, 0], seed: 55 + i }));
  ctx.restore();
  // garis tengah kemeja + kancing
  ink(ctx, [[front ? 0 : 6, -394], [front ? 0 : 4, -284]], 2.6, { seed: 51, taper: false, color: DANU.shirtD, breaks: 0.2 });
  [-372, -342, -312].forEach((y, i) => shape(ctx, ellipse(front ? 0 : 5, y, 3.4, 3.4, 10), { fill: DANU.shirtD, line: 0, grain: 0, off: [0, 0], seed: 52 + i }));
  // kerah
  shape(ctx, [[-22, -398], [0, -372], [22, -398]], { fill: DANU.white, line: 3.2, seed: 53, grain: 0.15, breaks: 0 });
  drawHead(ctx, pose, view, face, t);
  drawArm(ctx, pose, 'F', 60);
  ctx.restore();
}

function drawHead(ctx, pose, view, face, t) {
  const blink = pose.blink ?? 0, look = pose.look || [0, 0];
  if (view === 'front') {
    shape(ctx, ellipse(0, -478, 54, 64, 36), { fill: DANU.skin, line: 4, seed: 61, grain: 0.15, breaks: 0.25 });
    shape(ctx, spline([[-58, -500], [-50, -540], [-10, -556], [30, -552], [58, -520], [56, -492], [40, -512], [0, -520], [-40, -512]], true, 6), { fill: DANU.hair, line: 0, seed: 62, grain: 0.3 });
    peci(ctx, 'front');
    [-21, 21].forEach((x, i) => eye(ctx, x + look[0], -482 + look[1], face, blink, i));
    ink(ctx, spline([[2, -480], [-7, -456], [5, -453]], false, 4), 3.4, { seed: 64 });
    mouth(ctx, 0, -434, face);
    cheeks(ctx, [[-34, -456], [34, -456]]);
    return;
  }
  // 3/4 dan samping (menghadap +x): satu garis dari dahi, keluar ke ujung hidung, balik ke dagu
  const side = view === 'side';
  const chain = side ? [[48, -488], [46, -512], [30, -540], [-8, -552], [-46, -536], [-60, -496], [-56, -454], [-36, -424], [-4, -410], [24, -412], [40, -424], [44, -442], [50, -458]]
    : [[52, -488], [50, -512], [34, -538], [-6, -552], [-44, -536], [-60, -496], [-56, -454], [-38, -424], [-8, -410], [22, -412], [38, -424], [44, -442], [52, -458]];
  const tip = side ? [94, -470] : [88, -470];
  const head = [...spline(chain, false, 6), tip];
  shape(ctx, head, { fill: DANU.skin, line: 4, seed: 66, grain: 0.15, breaks: 0.12 });
  // rambut pendek: jambul di dahi dan cambang tipis
  shape(ctx, spline([[-52, -520], [-30, -556], [18, -560], [52, -534], [56, -510], [40, -520], [10, -522], [-24, -514]], true, 6), { fill: DANU.hair, line: 0, seed: 68, grain: 0.3 });
  ink(ctx, spline([[-56, -498], [-58, -470], [-50, -448]], false, 5), 9, { color: DANU.hair, seed: 69, taper: false });
  peci(ctx, 'q');
  const E = side ? [[30, -490]] : [[6, -488], [38, -491]];
  E.forEach(([x, y], i) => eye(ctx, x + look[0], y + look[1], face, blink, i, i === 1 ? 0.78 : 1));
  mouth(ctx, side ? 32 : 28, -430, face);
  cheeks(ctx, side ? [[2, -456]] : [[-14, -456]]);
}

// peci hitam: penutup kepala khas Danu
function peci(ctx, view) {
  if (view === 'front') {
    const p = [[-62, -524], [-56, -562], [-24, -584], [24, -586], [58, -568], [64, -530], [20, -514], [-22, -514]];
    shape(ctx, p, { fill: DANU.peci, line: 3.6, seed: 72, grain: 0.25, breaks: 0.08, shade: [{ pts: rect(-70, -590, 44, 80), color: DANU.peciHi, alpha: 0.55 }] });
    ink(ctx, spline([[-58, -536], [0, -522], [60, -540]], false, 6), 2.8, { color: DANU.peciHi, seed: 73, taper: false });
  } else {
    const p = [[-66, -512], [-60, -552], [-28, -580], [18, -586], [50, -566], [54, -534], [22, -514], [-24, -506]];
    shape(ctx, p, { fill: DANU.peci, line: 3.6, seed: 72, grain: 0.25, breaks: 0.08, shade: [{ pts: rect(-72, -590, 44, 84), color: DANU.peciHi, alpha: 0.55 }] });
    ink(ctx, spline([[-64, -532], [0, -522], [52, -542]], false, 6), 2.8, { color: DANU.peciHi, seed: 73, taper: false });
  }
}

function eye(ctx, x, y, face, blink, i, sx = 1) {
  if (face === 'happy' || blink > 0.5 || (face === 'wink' && i === 0)) {
    const up = face === 'happy' || face === 'wink';
    ink(ctx, up ? [[x - 8 * sx, y + 3], [x, y - 5], [x + 8 * sx, y + 3]] : [[x - 8 * sx, y], [x + 8 * sx, y]], 4, { seed: 80 + i, taper: false });
  } else {
    const r = face === 'wow' ? 8.5 : 6.8;
    shape(ctx, ellipse(x, y, r * 0.8 * sx, r * 1.3, 14), { fill: DANU.ink, line: 0, grain: 0, off: [0, 0] });
    shape(ctx, ellipse(x + 1.5, y - 3.5, 2.2, 2.6, 8), { fill: DANU.white, line: 0, grain: 0, off: [0, 0] });
  }
  const by = face === 'wow' || face === 'curious' ? y - 25 : face === 'focus' ? y - 14 : y - 19, tilt = face === 'focus' ? (i ? -3 : 3) : 0;
  ink(ctx, [[x - 9 * sx, by + tilt], [x + 9 * sx, by - tilt - 2]], 3.4, { seed: 90 + i, taper: true });
}
function mouth(ctx, x, y, face) {
  if (face === 'happy') shape(ctx, spline([[x - 16, y - 6], [x + 12, y - 8], [x + 4, y + 11], [x - 10, y + 9]], true, 6), { fill: DANU.tipD, line: 3.2, seed: 95, grain: 0, breaks: 0 });
  else if (face === 'wow' || face === 'curious') shape(ctx, ellipse(x - 2, y + 2, 7, 10, 16), { fill: DANU.tipD, line: 3.2, seed: 96, grain: 0, breaks: 0 });
  else if (face === 'focus') { ink(ctx, [[x - 12, y], [x + 8, y - 2]], 3.4, { seed: 97 }); }
  else if (face === 'wink') ink(ctx, spline([[x - 16, y - 4], [x - 3, y + 6], [x + 11, y - 6]], false, 5), 3.6, { seed: 99 });
  else ink(ctx, spline([[x - 12, y - 2], [x - 1, y + 4], [x + 9, y - 3]], false, 5), 3.4, { seed: 100 });
}
function cheeks(ctx, pts) { pts.forEach(([x, y], i) => shape(ctx, ellipse(x, y, 11, 7.5, 14), { fill: '#E8A98C', line: 0, grain: 0, seed: 101 + i, alpha: 0.8 })); }

// IK dua tulang: sudut lengan (a1,a2) supaya pergelangan tangan sampai di titik lokal target.
export function ikArm(pose, which, target, bend = -1) {
  const sh = armJoints({ ...pose, armF: { a1: 0, a2: 0 }, armB: { a1: 0, a2: 0 } }, which).sh;
  const dx = target[0] - sh[0], dy = target[1] - sh[1];
  const raw = Math.hypot(dx, dy), base = Math.atan2(dy, dx);
  if (raw >= UA + FA - 2) return { a1: base, a2: base }; // di luar jangkauan: lengan lurus menuju sasaran
  const d = Math.min(raw, UA + FA - 2);
  const a = Math.acos(clamp((UA * UA + d * d - FA * FA) / (2 * UA * d), -1, 1));
  const a1 = base + bend * a;
  const ex = Math.cos(a1) * UA, ey = Math.sin(a1) * UA;
  const tx = Math.cos(base) * d, ty = Math.sin(base) * d;
  const a2 = Math.atan2(ty - ey, tx - ex);
  return { a1, a2 };
}

// pose menunjuk: ujung tongkat (pegangan tangan depan) diarahkan ke titik layar [tx,ty].
// Mengembalikan pose lengkap dengan armF terisi. pose.x/y/s/dir dipakai untuk mengubah titik layar ke lokal.
export function aimStick(pose, target, stickLen = STICK, which = 'F', bend = -1) {
  const s = pose.s ?? 1, d = pose.dir ?? 1;
  const tx = (target[0] - pose.x) / (s * d), ty = (target[1] - pose.y) / s;
  let ang = Math.atan2(ty + 384, tx - 40);
  let arm = { a1: 1.0, a2: ang };
  for (let i = 0; i < 6; i++) {
    const wrist = [tx - Math.cos(ang) * stickLen, ty - Math.sin(ang) * stickLen];
    arm = ikArm(pose, which, wrist, bend);
    ang = arm.a2;
  }
  // arah ujung tongkat dihitung dari posisi tangan yang sebenarnya supaya ujungnya tepat di sasaran
  const trial = { ...pose, [which === 'F' ? 'armF' : 'armB']: arm, prop: { kind: 'none' } };
  const J = armJoints(trial, which);
  ang = Math.atan2(ty - J.ha[1], tx - J.ha[0]);
  const out = { ...pose, prop: { ...(pose.prop || {}), kind: 'stick', hand: which, ang, len: stickLen } };
  out[which === 'F' ? 'armF' : 'armB'] = arm;
  return out;
}

// ujung tongkat di layar (untuk memeriksa bidikan)
export function stickTip(pose, stickLen = STICK) {
  const J = armJoints(pose, 'F'), a = pose.prop?.ang ?? J.a2, len = pose.prop?.len ?? stickLen;
  const lx = J.ha[0] + Math.cos(a) * len, ly = J.ha[1] + Math.sin(a) * len;
  const s = pose.s ?? 1, d = pose.dir ?? 1;
  return [pose.x + lx * s * d, pose.y + ly * s];
}
