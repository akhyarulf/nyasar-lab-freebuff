// Uji gaya Sketchnote (diadaptasi dari gaya "Sketchnote" Lemo-Opuscar oleh Lemomo/LemoLab).
// Satu halaman catatan visual di kertas dot-grid: pena fineliner menulis dan menggambar langsung,
// spidol abu untuk bayangan, satu kuning untuk satu utas (gas -> mata -> otak -> air mata).
// Kamera bergerak di atas halaman yang sama dan berakhir dengan tarik mundur ke seluruh halaman.
// Semua 2D (SVG + HTML), VO bawang lama dipakai ulang.
import React from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import {FONT, Sfx, at, atEnd, clamp, ease, useSec} from "../kit";
import type {Meta} from "../kit";
import {loadFont as loadKalam} from "@remotion/google-fonts/Kalam";
import {loadFont as loadPatrick} from "@remotion/google-fonts/PatrickHand";

export const meta: Meta = {tailSec: 3.0, subtitles: false, watermark: false};

const KALAM = `${loadKalam("normal", {weights: ["700"], subsets: ["latin"]}).fontFamily}, 'Comic Sans MS', cursive`;
const PATRICK = `${loadPatrick("normal", {weights: ["400"], subsets: ["latin"]}).fontFamily}, 'Comic Sans MS', cursive`;
const UI = FONT;

// ---- palet gaya
const PAPER = "#FBFAF6";
const INK = "#1E1E22";
const NOTE = "#5B5852";
const GREY1 = "rgba(100,100,110,0.16)";
const GREY2 = "rgba(80,80,92,0.28)";
const GREY3 = "rgba(52,52,64,0.45)";
const YEL = "rgba(255,205,40,0.80)";
const YEL_D = "#F5AA00";
const DOT = "#CFCBC0";

const PW = 1080;
const PH = 2270;

type Pt = [number, number];

// ---------------------------------------------------------------- bentuk bantu
const TAU = Math.PI * 2;
const ell = (cx: number, cy: number, rx: number, ry: number, n = 44, a0 = 0, a1 = TAU): Pt[] =>
  Array.from({length: n + 1}, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt;
  });

const rrect = (x: number, y: number, w: number, h: number, r = 18): Pt[] => {
  const pts: Pt[] = [];
  const corners: [number, number, number][] = [
    [x + w - r, y + r, -Math.PI / 2],
    [x + w - r, y + h - r, 0],
    [x + r, y + h - r, Math.PI / 2],
    [x + r, y + r, Math.PI],
  ];
  for (const [cx, cy, a0] of corners) {
    for (let i = 0; i <= 6; i++) {
      const a = a0 + (i * Math.PI) / 12;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return pts;
};

// Bawang: bulat gondrong dengan ujung atas runcing.
const bulb = (cx: number, cy: number, w: number, h: number, n = 44): Pt[] =>
  Array.from({length: n + 1}, (_, i) => {
    const a = (i / n) * TAU;
    const k = 0.58 + 0.42 * Math.pow(Math.abs(Math.sin(a)), 0.6);
    return [cx + (w / 2) * Math.sin(a) * k, cy - (h / 2) * Math.cos(a)] as Pt;
  });

// Mata: bentuk kacang almond, ujung kiri-kanan lancip.
const eyeShape = (cx: number, cy: number, rx: number, ry: number, n = 48): Pt[] =>
  Array.from({length: n + 1}, (_, i) => {
    const a = (i / n) * TAU;
    return [cx + Math.cos(a) * rx, cy + ry * Math.sin(a) * Math.pow(Math.abs(Math.sin(a)), 0.55)] as Pt;
  });

// Tetes air: ujung atas, bawah bulat.
const dropPts = (cx: number, cy: number, r: number): Pt[] => [
  [cx, cy - r * 1.65],
  ...ell(cx, cy + r * 0.35, r, r, 20, -0.75, Math.PI + 0.75),
];

// Awan gas: lingkaran bergelombang.
const cloudPts = (cx: number, cy: number, rx: number, ry: number, n = 64): Pt[] =>
  Array.from({length: n + 1}, (_, i) => {
    const a = (i / n) * TAU;
    const k = 1 + 0.13 * Math.sin(5 * a + 0.6) + 0.07 * Math.sin(8 * a + 1.9);
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as Pt;
  });

const brainPts = (cx: number, cy: number, rx: number, ry: number, n = 60): Pt[] =>
  Array.from({length: n + 1}, (_, i) => {
    const a = (i / n) * TAU;
    const k = 1 + 0.1 * Math.sin(6 * a + 0.3) + 0.06 * Math.sin(11 * a + 1.1);
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as Pt;
  });

// ---------------------------------------------------------------- pena fineliner
const rnd = (seed: number): number => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Ubah titik-titik jadi jalur pena dengan goyangan halus; seed tetap supaya tidak berubah tiap frame.
const wob = (points: Pt[], seed: number, amp: number, closed: boolean, boil: number): string => {
  const src = closed ? [...points, points[0]] : points;
  const out: Pt[] = [];
  let acc = 0;
  for (let i = 0; i < src.length - 1; i++) {
    const [x1, y1] = src[i];
    const [x2, y2] = src[i + 1];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const n = Math.max(1, Math.round(len / 7));
    for (let k = 0; k < n; k++) {
      const u = k / n;
      const s = acc + len * u;
      const off =
        (Math.sin(s * 0.07 + seed * 1.3 + boil) * 0.6 +
          Math.sin(s * 0.19 + seed * 2.1) * 0.3 +
          Math.sin(s * 0.53 + seed * 3.7 + boil * 1.7) * 0.25) *
        amp;
      out.push([x1 + dx * u - (dy / len) * off, y1 + dy * u + (dx / len) * off]);
    }
    acc += len;
  }
  out.push(src[src.length - 1]);
  return out.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
};

const BOIL = [0, 1.9, 3.4];

const Garis: React.FC<{
  pts: Pt[];
  t0: number;
  dur: number;
  seed: number;
  w?: number;
  color?: string;
  closed?: boolean;
  fill?: string | null;
  amp?: number;
  dash?: string;
  mul?: boolean;
}> = ({pts, t0, dur, seed, w = 4.2, color = INK, closed = false, fill = null, amp = 2, dash, mul}) => {
  const t = useSec();
  const boil = BOIL[Math.floor(t * 15) % 3];
  const p = clamp((t - t0) / Math.max(dur, 0.01));
  if (p <= 0) return null;
  const d1 = wob(pts, seed, amp, closed, boil);
  const d2 = wob(pts, seed + 13, amp * 1.5, closed, boil + 1.2);
  const sw = w * (0.85 + 0.3 * rnd(seed));
  const reveal = dash ? {} : {pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p};
  return (
    <g style={mul ? {mixBlendMode: "multiply"} : undefined}>
      {fill ? <path d={d1} fill={fill} fillOpacity={clamp((p - 0.5) / 0.3)} stroke="none" /> : null}
      <path
        d={d1}
        fill="none"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={dash ? clamp(p * 1.5) : 1}
        {...(dash ? {strokeDasharray: dash} : reveal)}
      />
      {dash ? null : (
        <path
          d={d2}
          fill="none"
          stroke={color}
          strokeWidth={sw * 0.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.45}
          {...reveal}
        />
      )}
    </g>
  );
};

// Tempelan spidol (blend multiply): muncul dengan cepat, tanpa goyang.
const Cat: React.FC<{t0: number; dur?: number; color: string; opacity?: number; children?: React.ReactNode}> = ({
  t0,
  dur = 0.45,
  color,
  opacity = 1,
  children,
}) => {
  const t = useSec();
  const p = clamp((t - t0) / Math.max(dur, 0.01));
  if (p <= 0) return null;
  return (
    <g style={{mixBlendMode: "multiply"}} opacity={p * opacity} fill={color}>
      {children}
    </g>
  );
};

// ---------------------------------------------------------------- tulisan tangan
const Tulisan: React.FC<{
  text: string;
  x: number;
  y: number;
  size: number;
  font?: "kalam" | "patrick";
  color?: string;
  t0: number;
  dur?: number;
  align?: "left" | "center" | "right";
  seed?: number;
}> = ({text, x, y, size, font = "kalam", color = INK, t0, dur, align = "center", seed = 1}) => {
  const t = useSec();
  const chars = Array.from(text);
  const total = dur ?? Math.max(0.35, chars.length * 0.045);
  const step = total / chars.length;
  if (t < t0) return null;
  const tx = align === "center" ? "-50%" : align === "right" ? "-100%" : "0";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${tx}, -50%)`,
        fontFamily: font === "kalam" ? KALAM : PATRICK,
        fontSize: size,
        fontWeight: font === "kalam" ? 700 : 400,
        color,
        whiteSpace: "pre",
        lineHeight: 1,
        letterSpacing: 0.4,
        textAlign: align,
      }}
    >
      {chars.map((c, i) => {
        const ci = clamp((t - t0 - i * step) / 0.07);
        if (ci <= 0)
          return (
            <span key={i} style={{display: "inline-block", opacity: 0}}>
              {c === " " ? "\u00A0" : c}
            </span>
          );
        const tilt = (rnd(seed + i * 3.1) - 0.5) * 3.2;
        const dy = (rnd(seed + i * 7.7) - 0.5) * size * 0.05;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: Math.min(1, ci * 1.4),
              transform: `translateY(${(1 - ci) * size * 0.16 + dy}px) rotate(${tilt}deg)`,
            }}
          >
            {c === " " ? "\u00A0" : c}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- kamera di atas halaman
type Key = [number, number, number, number, string?];
const EASES: Record<string, (u: number) => number> = {
  linear: (u) => u,
  inOut: (u) => ease.inOut(u),
  out: (u) => ease.out(u),
  whip: (u) => 1 - Math.pow(1 - u, 5),
};
const camAt = (t: number, keys: Key[]): {x: number; y: number; z: number} => {
  if (t <= keys[0][0]) return {x: keys[0][1], y: keys[0][2], z: keys[0][3]};
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const u = clamp((t - a[0]) / Math.max(b[0] - a[0], 0.001));
      const e = EASES[b[4] || "inOut"](u);
      return {
        x: a[1] + (b[1] - a[1]) * e,
        y: a[2] + (b[2] - a[2]) * e,
        z: a[3] * Math.pow(b[3] / a[3], e),
      };
    }
  }
  const l = keys[keys.length - 1];
  return {x: l[1], y: l[2], z: l[3]};
};

// ---------------------------------------------------------------- potongan catatan (subtitle di slip kertas)
const CUES: {a: string; b: string; text: string}[] = [
  {a: "Kenapa mata kita perih", b: "dan menangis", text: "Kenapa mata kita perih dan menangis"},
  {a: "cuma gara-gara", b: "mengiris bawang", text: "cuma gara-gara mengiris bawang?"},
  {a: "Ternyata di dalam", b: "sel bawang", text: "Ternyata di dalam sel bawang"},
  {a: "ada senyawa belerang", b: "senyawa belerang", text: "ada senyawa belerang."},
  {a: "Di sel yang sama", b: "yang sama", text: "Di sel yang sama,"},
  {a: "ada juga enzim", b: "tersimpan terpisah", text: "ada juga enzim yang tersimpan terpisah."},
  {a: "Pas kamu mengirisnya", b: "mengirisnya", text: "Pas kamu mengirisnya,"},
  {a: "sel-sel itu pecah", b: "sel-sel itu pecah", text: "sel-sel itu pecah"},
  {a: "dan keduanya", b: "bercampur", text: "dan keduanya bercampur."},
  {a: "Hasilnya", b: "terbentuk gas", text: "Hasilnya, terbentuk gas"},
  {a: "yang mudah menguap", b: "melayang ke atas", text: "yang mudah menguap dan melayang ke atas."},
  {a: "Gas itu mengenai", b: "mengenai mata kamu", text: "Gas itu mengenai mata kamu"},
  {a: "dan memicu saraf", b: "permukaan mata", text: "dan memicu saraf peka di permukaan mata."},
  {a: "Saraf itu langsung", b: "sinyal ke otak", text: "Saraf itu langsung mengirim sinyal ke otak,"},
  {a: "Ada yang mengganggu", b: "Ada yang mengganggu", text: "“Ada yang mengganggu!”"},
  {a: "Otak pun menyuruh", b: "mengeluarkan air mata", text: "Otak pun menyuruh mata mengeluarkan air mata"},
  {a: "untuk membilasnya", b: "untuk membilasnya", text: "untuk membilasnya."},
  {a: "Jadi, kamu menangis", b: "bukan karena sedih", text: "Jadi, kamu menangis bukan karena sedih,"},
  {a: "tapi karena matamu", b: "membela diri", text: "tapi karena matamu sedang membela diri."},
];

const Slip: React.FC = () => {
  const t = useSec();
  const cues = CUES.map((c) => ({s: at(c.a), e: atEnd(c.b), text: c.text}));
  let idx = -1;
  for (let i = 0; i < cues.length; i++) if (t >= cues[i].s - 0.06) idx = i;
  if (idx < 0) return null;
  const c = cues[idx];
  const next = cues[idx + 1];
  const until = next ? next.s - 0.06 : c.e + 0.45;
  if (t > until) return null;
  const p = clamp((t - (c.s - 0.06)) / 0.2);
  const size = c.text.length > 42 ? 40 : 46;
  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        top: 1582,
        width: 968,
        height: 100,
        background: PAPER,
        transform: `translateY(${(1 - p) * 6}px) rotate(-0.6deg)`,
        opacity: p,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 5px 0 rgba(30,30,34,0.07)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 28,
          top: -13,
          width: 104,
          height: 28,
          background: "rgba(120,120,130,0.32)",
          transform: "rotate(-7deg)",
          opacity: 0.85,
        }}
      />
      <div
        style={{
          fontFamily: PATRICK,
          fontSize: size,
          color: INK,
          whiteSpace: "nowrap",
          letterSpacing: 0.3,
        }}
      >
        {c.text}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- video
const Video: React.FC = () => {
  const t = useSec();

  const s = {
    hook: at("Kenapa mata kita perih"),
    sel: at("Ternyata di dalam sel bawang"),
    belerang: at("senyawa belerang"),
    selSama: at("Di sel yang sama"),
    enzim: at("enzim"),
    iris: at("Pas kamu mengirisnya"),
    pecah: at("sel-sel itu pecah"),
    campur: at("bercampur"),
    hasil: at("Hasilnya"),
    gas: at("terbentuk gas"),
    uap: at("mudah menguap"),
    layang: at("melayang ke atas"),
    mata: at("Gas itu mengenai"),
    saraf: at("memicu saraf peka"),
    sinyal: at("Saraf itu langsung"),
    otak: at("Otak pun menyuruh"),
    bilas: at("mengeluarkan air mata"),
    jadi: at("Jadi, kamu menangis"),
    sedih: at("bukan karena sedih"),
    bela: at("membela diri"),
  };

  const keys: Key[] = [
    [0, 540, 250, 1.42],
    [s.sel - 0.45, 540, 250, 1.54],
    [s.sel + 0.15, 528, 600, 1.68],
    [s.enzim - 0.5, 528, 600, 1.72],
    [s.enzim + 0.2, 528, 630, 1.72],
    [s.iris - 0.45, 528, 630, 1.72],
    [s.iris + 0.2, 558, 995, 1.74],
    [s.pecah - 0.3, 558, 995, 1.76],
    [s.gas - 0.45, 558, 995, 1.76],
    [s.gas + 0.2, 540, 1350, 1.76],
    [s.uap + 0.1, 540, 1350, 1.8],
    [s.mata - 0.45, 540, 1350, 1.8],
    [s.mata + 0.2, 540, 1725, 1.6],
    [s.sinyal + 0.3, 540, 1725, 1.68],
    [s.jadi - 0.4, 540, 1725, 1.66],
    [s.jadi + 0.15, 540, 2025, 1.66],
    [s.bela - 0.25, 540, 2025, 1.72],
    [s.bela + 0.75, 540, 1135, 0.84],
    [50, 540, 1135, 0.84],
  ];
  const cam = camAt(t, keys);

  // Titik kuning (utusan gas/sinyal) pindah dari sel ke awan gas.
  const dotP = ease.inOut(clamp((t - (s.hasil + 0.15)) / 1.15));
  const showDot = t >= s.hasil + 0.15 && t < s.gas + 0.55;
  const dotX = 352 + 36 * dotP + 48 * Math.sin(Math.PI * dotP);
  const dotY = 1005 + (1350 - 1005) * dotP;

  // Awan gas
  const cloud = cloudPts(388, 1362, 112, 72);

  // Kepingan gas naik dan garis uap
  const bubbles: [number, number, number][] = [
    [336, 1262, 7],
    [390, 1240, 9],
    [440, 1266, 6],
  ];
  const wavy = [332, 388, 444].map((x, i) => ({
    x,
    pts: [
      [x, 1310],
      [x + 8, 1290],
      [x - 8, 1270],
      [x + 6, 1250],
      [x, 1232],
    ] as Pt[],
    t0: s.layang + i * 0.12,
  }));

  // Saraf peka di permukaan mata
  const nerves: [number, number][] = [
    [237, 1716],
    [261, 1704],
    [287, 1698],
    [313, 1702],
    [337, 1712],
  ];

  // Jalur sinyal mata -> otak
  const signalPts: Pt[] = [
    [420, 1740],
    [465, 1722],
    [522, 1716],
    [580, 1721],
    [634, 1729],
    [684, 1737],
  ];
  const chevrons: [number, number][] = [
    [472, 1722],
    [530, 1717],
    [595, 1724],
  ];

  // Jalur perintah otak -> mata
  const backPts: Pt[] = [
    [688, 1806],
    [626, 1824],
    [540, 1826],
    [462, 1810],
    [428, 1790],
  ];

  // Tetes air mata
  const drops: [number, number, number, number][] = [
    [307, 1846, 11, 0.1],
    [345, 1866, 9, 0.5],
    [277, 1872, 8, 0.85],
  ];

  return (
    <AbsoluteFill style={{background: PAPER}}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: PW,
          height: PH,
          transformOrigin: "0 0",
          transform: `translate(${540 - cam.x * cam.z}px, ${960 - cam.y * cam.z}px) scale(${cam.z})`,
        }}
      >
        {/* Kertas dot-grid diperluas ke luar halaman supaya tepi layar tidak pernah kosong. */}
        <div
          style={{
            position: "absolute",
            left: -1800,
            top: -1800,
            width: PW + 3600,
            height: PH + 4200,
            background: PAPER,
            backgroundImage: `radial-gradient(${DOT} 1.5px, transparent 1.6px)`,
            backgroundSize: "26px 26px",
            backgroundPosition: "1800px 1800px",
          }}
        />
        {/* ============================================== GAMBAR (SVG, satuan halaman) */}
        <svg
          width={PW}
          height={PH}
          viewBox={`0 0 ${PW} ${PH}`}
          style={{position: "absolute", left: 0, top: 0, overflow: "visible"}}
        >
          {/* ---------- JUDUL: pita kuning ---------- */}
          {/* ekor pita */}
          <Garis closed pts={[[240, 112], [186, 112], [214, 152], [186, 192], [240, 192]]} t0={0.5} dur={0.45} seed={3} w={3.6} fill={GREY2} />
          <Garis closed pts={[[840, 112], [894, 112], [866, 152], [894, 192], [840, 192]]} t0={0.62} dur={0.45} seed={4} w={3.6} fill={GREY2} />
          <Garis pts={rrect(240, 112, 600, 80, 8)} t0={0.22} dur={0.8} seed={2} w={4.6} closed fill={PAPER} />
          <Cat t0={s.hook + 0.65} dur={0.5} color={YEL}>
            <rect x={246} y={116} width={588} height={72} rx={6} />
          </Cat>

          {/* ---------- BAWANG + PISAU ---------- */}
          <Garis pts={bulb(285, 288, 150, 176)} t0={0.75} dur={0.9} seed={5} w={4.6} closed fill={PAPER} />
          <Cat t0={1.45} dur={0.4} color={GREY2}>
            <ellipse cx={315} cy={300} rx={24} ry={54} />
          </Cat>
          <Garis pts={[[285, 205], [261, 262], [257, 312], [273, 360]]} t0={1.3} dur={0.45} seed={6} w={3} amp={1.6} />
          <Garis pts={[[285, 205], [307, 262], [313, 312], [299, 360]]} t0={1.55} dur={0.45} seed={7} w={3} amp={1.6} />
          <Garis pts={[[285, 202], [281, 176], [271, 162]]} t0={1.1} dur={0.35} seed={8} w={4} />
          <Garis pts={[[285, 202], [291, 178], [303, 166]]} t0={1.25} dur={0.35} seed={9} w={4} />
          {/* garis iris */}
          <Garis pts={[[237, 302], [297, 320]]} t0={2.55} dur={0.22} seed={10} w={3.4} />
          <Garis pts={[[241, 332], [289, 346]]} t0={2.72} dur={0.22} seed={11} w={3.4} />
          {/* pisau */}
          <Garis pts={[[375, 194], [353, 240]]} t0={1.95} dur={0.3} seed={12} w={9} />
          <Garis closed pts={[[357, 234], [383, 224], [437, 356], [411, 374]]} t0={2.1} dur={0.5} seed={13} w={3.6} fill={GREY1} />
          {/* tetes perih */}
          <Garis closed pts={dropPts(590, 248, 12)} t0={3.2} dur={0.35} seed={14} w={3.4} fill={GREY2} />
          <Garis closed pts={dropPts(620, 320, 9)} t0={3.42} dur={0.35} seed={15} w={3.4} fill={GREY2} />

          {/* ---------- 1. SEL BAWANG ---------- */}
          <Cat t0={s.sel + 0.08} dur={0.3} color={YEL}>
            <ellipse cx={268} cy={472} rx={25} ry={25} />
          </Cat>
          <Garis pts={ell(268, 472, 25, 25, 24)} t0={s.sel + 0.05} dur={0.4} seed={20} w={3.6} closed />
          <Cat t0={s.sel + 1.05} dur={0.5} color={GREY1}>
            <ellipse cx={532} cy={640} rx={46} ry={82} />
          </Cat>
          <Garis pts={ell(412, 625, 168, 116)} t0={s.sel + 0.65} dur={1.0} seed={22} w={4.6} closed fill={PAPER} />
          {/* gumpalan belerang (kuning = utas) */}
          <Cat t0={s.belerang - 0.1} dur={0.25} color={YEL}>
            <circle cx={340} cy={612} r={16} />
            <circle cx={366} cy={606} r={10} />
            <circle cx={362} cy={634} r={10} />
            <circle cx={332} cy={638} r={9} />
          </Cat>
          <Garis pts={ell(340, 612, 16, 16, 18)} t0={s.belerang - 0.1} dur={0.28} seed={24} w={3.2} closed />
          <Garis pts={ell(366, 606, 10, 10, 14)} t0={s.belerang - 0.02} dur={0.24} seed={25} w={3} closed />
          <Garis pts={ell(362, 634, 10, 10, 14)} t0={s.belerang + 0.06} dur={0.24} seed={26} w={3} closed />
          <Garis pts={ell(332, 638, 9, 9, 14)} t0={s.belerang + 0.14} dur={0.24} seed={27} w={3} closed />
          <Garis pts={[[382, 604], [495, 585], [600, 575]]} t0={s.belerang + 0.35} dur={0.45} seed={30} w={2.6} color={NOTE} amp={1.4} />
          {/* pemisah */}
          <Garis pts={[[448, 532], [448, 720]]} t0={s.selSama + 0.1} dur={0.5} seed={31} w={3.2} color={NOTE} dash="11 11" />
          {/* enzim */}
          <Garis pts={ell(532, 618, 34, 30)} t0={s.enzim - 0.05} dur={0.45} seed={32} w={3.4} closed fill={GREY1} />
          <Garis pts={[[520, 606], [532, 618], [522, 632]]} t0={s.enzim + 0.2} dur={0.25} seed={33} w={3} />
          <Garis pts={[[568, 626], [586, 650], [604, 670]]} t0={s.enzim + 0.3} dur={0.35} seed={34} w={2.6} color={NOTE} amp={1.4} />

          {/* ---------- 2. DIIRIS ---------- */}
          <Cat t0={s.iris + 0.08} dur={0.3} color={YEL}>
            <ellipse cx={268} cy={840} rx={25} ry={25} />
          </Cat>
          <Garis pts={ell(268, 840, 25, 25, 24)} t0={s.iris + 0.05} dur={0.4} seed={38} w={3.6} closed />
          <Cat t0={s.iris + 1.15} dur={0.5} color={GREY1}>
            <ellipse cx={520} cy={1000} rx={44} ry={80} />
          </Cat>
          <Garis pts={ell(425, 990, 172, 116)} t0={s.iris + 0.22} dur={0.75} seed={40} w={4.6} closed fill={PAPER} />
          <Cat t0={s.iris + 0.7} dur={0.25} color={YEL}>
            <circle cx={360} cy={985} r={14} />
            <circle cx={384} cy={980} r={9} />
            <circle cx={379} cy={1004} r={9} />
          </Cat>
          <Garis pts={ell(360, 985, 14, 14, 16)} t0={s.iris + 0.7} dur={0.25} seed={41} w={3} closed />
          <Garis pts={ell(384, 980, 9, 9, 12)} t0={s.iris + 0.78} dur={0.22} seed={42} w={2.8} closed />
          <Garis pts={ell(379, 1004, 9, 9, 12)} t0={s.iris + 0.86} dur={0.22} seed={43} w={2.8} closed />
          <Garis pts={ell(507, 1002, 30, 26)} t0={s.iris + 0.85} dur={0.35} seed={44} w={3.2} closed fill={GREY1} />
          {/* bilah pisau menembus sel */}
          <Garis pts={[[307, 872], [281, 846]]} t0={s.iris + 0.5} dur={0.22} seed={45} w={9} />
          <Garis closed pts={[[297, 880], [331, 862], [543, 1080], [509, 1102]]} t0={s.iris + 0.6} dur={0.45} seed={46} w={3.6} fill={GREY1} />
          {/* retakan */}
          <Garis pts={[[337, 928], [323, 944], [335, 958]]} t0={s.pecah} dur={0.28} seed={47} w={3.4} />
          <Garis pts={[[383, 1058], [371, 1074], [383, 1088]]} t0={s.pecah + 0.08} dur={0.28} seed={48} w={3.4} />
          <Garis pts={[[495, 926], [509, 914], [521, 926]]} t0={s.pecah + 0.16} dur={0.28} seed={49} w={3.4} />
          <Garis pts={[[539, 1040], [555, 1050], [541, 1062]]} t0={s.pecah + 0.24} dur={0.28} seed={50} w={3.4} />
          {/* panah gemuk kuning: bercampur */}
          <Cat t0={s.campur + 0.1} dur={0.4} color={YEL}>
            <path d={wob([[558, 984], [616, 984], [616, 966], [644, 996], [616, 1026], [616, 1008], [558, 1008]], 52, 1.6, true, 0)} />
          </Cat>
          <Garis closed pts={[[558, 984], [616, 984], [616, 966], [644, 996], [616, 1026], [616, 1008], [558, 1008]]} t0={s.campur + 0.08} dur={0.45} seed={52} w={3.4} />

          {/* ---------- 3. GAS ---------- */}
          <Cat t0={s.gas + 0.08} dur={0.3} color={YEL}>
            <ellipse cx={268} cy={1220} rx={25} ry={25} />
          </Cat>
          <Garis pts={ell(268, 1220, 25, 25, 24)} t0={s.gas + 0.02} dur={0.4} seed={54} w={3.6} closed />
          <Garis pts={cloud} t0={s.gas + 0.05} dur={0.85} seed={55} w={4.6} closed fill={PAPER} />
          <Cat t0={s.gas + 0.5} dur={0.55} color={YEL}>
            <path d={wob(cloud, 55, 2.2, true, 0)} />
          </Cat>
          <Cat t0={s.gas + 1.0} dur={0.4} color={GREY1}>
            <ellipse cx={388} cy={1392} rx={78} ry={26} />
          </Cat>
          {wavy.map((w, i) => (
            <Garis key={i} pts={w.pts} t0={w.t0} dur={0.5} seed={60 + i} w={3.2} amp={1.8} />
          ))}
          {bubbles.map(([bx, by, br], i) => (
            <React.Fragment key={i}>
              <Cat t0={s.uap + 0.05 + i * 0.14} dur={0.25} color={YEL}>
                <circle cx={bx} cy={by} r={br} />
              </Cat>
              <Garis pts={ell(bx, by, br, br, 14)} t0={s.uap + 0.05 + i * 0.14} dur={0.28} seed={66 + i} w={3} closed />
            </React.Fragment>
          ))}

          {/* ---------- titik kuning pindah dari sel ke awan ---------- */}
          {showDot ? (
            <g opacity={clamp((t - (s.hasil + 0.15)) / 0.25) * (1 - clamp((t - (s.gas + 0.3)) / 0.25))}>
              <circle cx={dotX} cy={dotY} r={11} fill={YEL} stroke={INK} strokeWidth={3.4} />
            </g>
          ) : null}

          {/* ---------- 4. MATA & OTAK ---------- */}
          <Cat t0={s.mata + 0.1} dur={0.3} color={YEL}>
            <ellipse cx={254} cy={1592} rx={25} ry={25} />
          </Cat>
          <Garis pts={ell(254, 1592, 25, 25, 24)} t0={s.mata + 0.05} dur={0.4} seed={70} w={3.6} closed />
          {/* mata */}
          <Garis pts={eyeShape(320, 1740, 98, 68)} t0={s.mata + 0.35} dur={0.8} seed={71} w={4.6} closed fill={PAPER} />
          <Garis pts={ell(320, 1740, 42, 42)} t0={s.mata + 0.95} dur={0.45} seed={72} w={3.4} closed fill={GREY1} />
          <Cat t0={s.mata + 1.3} dur={0.3} color={GREY3}>
            <ellipse cx={333} cy={1752} rx={26} ry={26} />
          </Cat>
          <Cat t0={s.mata + 1.45} dur={0.25} color={INK}>
            <circle cx={320} cy={1740} r={15} />
          </Cat>
          {/* saraf peka */}
          {nerves.map(([nx, ny], i) => (
            <React.Fragment key={i}>
              <Garis
                pts={[[nx, ny], [nx + (320 - nx) * 0.22, ny + (1740 - ny) * 0.22]]}
                t0={s.saraf + 0.12 + i * 0.07}
                dur={0.2}
                seed={75 + i}
                w={3.2}
              />
              <circle cx={nx} cy={ny} r={4} fill={INK} opacity={clamp((t - (s.saraf + 0.12 + i * 0.07)) / 0.15)} />
            </React.Fragment>
          ))}
          <Garis pts={[[256, 1664], [268, 1682], [278, 1692]]} t0={s.saraf + 0.3} dur={0.35} seed={80} w={2.6} color={NOTE} amp={1.4} />
          {/* jalur sinyal kuning + panah */}
          <Garis pts={signalPts} t0={s.sinyal} dur={0.95} seed={82} w={24} color={YEL} amp={2.6} mul />
          {chevrons.map(([cx, cy], i) => (
            <Garis key={i} pts={[[cx - 11, cy - 9], [cx + 2, cy], [cx - 11, cy + 9]]} t0={s.sinyal + 0.25 + i * 0.2} dur={0.2} seed={84 + i} w={4} />
          ))}
          {/* otak */}
          <Garis pts={brainPts(772, 1742, 75, 74)} t0={s.sinyal + 0.6} dur={0.85} seed={88} w={4.6} closed fill={PAPER} />
          <Cat t0={s.sinyal + 1.35} dur={0.45} color={GREY1}>
            <ellipse cx={798} cy={1766} rx={32} ry={32} />
          </Cat>
          <Garis pts={[[738, 1732], [754, 1752], [742, 1772]]} t0={s.sinyal + 1.3} dur={0.3} seed={89} w={3} color={NOTE} amp={1.4} />
          <Garis pts={[[774, 1716], [790, 1734], [776, 1752], [790, 1770]]} t0={s.sinyal + 1.42} dur={0.35} seed={90} w={3} color={NOTE} amp={1.4} />
          <Garis pts={[[810, 1722], [822, 1744], [808, 1764]]} t0={s.sinyal + 1.54} dur={0.3} seed={91} w={3} color={NOTE} amp={1.4} />
          {/* perintah otak -> mata */}
          <Garis pts={backPts} t0={s.otak + 0.25} dur={0.9} seed={93} w={16} color={YEL} amp={2.2} mul />
          <Garis pts={backPts} t0={s.otak + 0.25} dur={0.9} seed={94} w={3.2} color={INK} amp={2} />
          <Garis pts={[[498, 1824], [482, 1814], [480, 1834]]} t0={s.otak + 0.8} dur={0.22} seed={95} w={3.6} />
          <Garis pts={[[454, 1812], [436, 1802], [434, 1822]]} t0={s.otak + 0.98} dur={0.22} seed={96} w={3.6} />
          {/* air mata */}
          {drops.map(([dx, dy, dr, dd], i) => (
            <Garis key={i} closed pts={dropPts(dx, dy, dr)} t0={s.bilas + dd} dur={0.35} seed={100 + i} w={3.4} fill={GREY2} />
          ))}

          {/* ---------- 5. KESIMPULAN ---------- */}
          <Cat t0={s.jadi + 0.45} dur={0.45} color={GREY2}>
            <rect x={258} y={1916} width={596} height={244} rx={24} />
          </Cat>
          <Garis pts={rrect(244, 1900, 600, 250, 22)} t0={s.jadi + 0.2} dur={0.85} seed={110} w={4.6} closed fill={PAPER} />
          <Cat t0={s.sedih + 0.35} dur={0.5} color={YEL}>
            <rect x={280} y={2038} width={516} height={46} rx={12} />
          </Cat>
          {/* lingkaran kuning penutup di sekitar "membela diri" */}
          <Garis
            pts={ell(610, 2064, 156, 40, 46)}
            t0={s.bela + 0.3}
            dur={0.75}
            seed={114}
            w={8}
            color={YEL_D}
            closed
            amp={3.2}
            mul
          />

          {/* ---------- FOOTER HALAMAN ---------- */}
          <Garis pts={[[102, 2168], [978, 2168]]} t0={s.bela + 0.95} dur={0.6} seed={120} w={3} color={NOTE} dash="14 12" amp={1.4} />
        </svg>

        {/* ============================================== TULISAN TANGAN (HTML, di atas gambar) */}
        <Tulisan text="KENAPA BAWANG BIKIN NANGIS?" x={540} y={156} size={34} t0={1.0} dur={1.75} seed={3} />
        <Tulisan text="diiris" x={446} y={258} size={34} font="patrick" color={NOTE} t0={2.65} dur={0.5} align="left" seed={5} />
        <Tulisan text="mata perih" x={618} y={252} size={36} t0={3.05} dur={0.85} align="left" seed={6} />
        <Tulisan text="menangis" x={658} y={320} size={36} t0={3.85} dur={0.75} align="left" seed={7} />

        {/* 1. sel bawang */}
        <Tulisan text="1" x={268} y={470} size={36} t0={s.sel + 0.3} dur={0.2} seed={8} />
        <Tulisan text="SEL BAWANG" x={306} y={472} size={44} t0={s.sel + 0.28} dur={0.8} align="left" seed={9} />
        <Tulisan text="senyawa" x={606} y={556} size={40} t0={s.belerang + 0.5} dur={0.5} align="left" seed={10} />
        <Tulisan text="belerang" x={606} y={602} size={40} t0={s.belerang + 0.9} dur={0.55} align="left" seed={11} />
        <Tulisan text="enzim" x={606} y={678} size={42} t0={s.enzim + 0.4} dur={0.45} align="left" seed={12} />
        <Tulisan text="tersimpan terpisah" x={606} y={726} size={28} font="patrick" color={NOTE} t0={s.enzim + 0.9} dur={0.8} align="left" seed={13} />

        {/* 2. diiris */}
        <Tulisan text="2" x={268} y={838} size={36} t0={s.iris + 0.3} dur={0.2} seed={14} />
        <Tulisan text="DIIRIS" x={306} y={840} size={44} t0={s.iris + 0.1} dur={0.6} align="left" seed={15} />
        <Tulisan text="bercampur" x={648} y={996} size={38} t0={s.campur + 0.3} dur={0.7} align="left" seed={16} />

        {/* 3. gas */}
        <Tulisan text="3" x={268} y={1218} size={36} t0={s.gas + 0.02} dur={0.2} seed={17} />
        <Tulisan text="GAS" x={306} y={1220} size={44} t0={s.gas - 0.3} dur={0.45} align="left" seed={18} />
        <Tulisan text="gas" x={650} y={1340} size={74} t0={s.gas + 0.5} dur={0.45} align="left" seed={19} />
        <Tulisan text="mudah menguap" x={610} y={1402} size={32} font="patrick" t0={s.uap} dur={0.6} align="left" seed={20} />
        <Tulisan text="melayang ke atas" x={590} y={1446} size={32} font="patrick" color={NOTE} t0={s.layang} dur={0.7} align="left" seed={21} />

        {/* 4. mata & otak */}
        <Tulisan text="4" x={254} y={1590} size={36} t0={s.mata + 0.3} dur={0.2} seed={22} />
        <Tulisan text="MATA & OTAK" x={292} y={1592} size={40} t0={s.mata + 0.15} dur={0.75} align="left" seed={23} />
        <Tulisan text="saraf" x={252} y={1650} size={32} color={NOTE} t0={s.saraf + 0.45} dur={0.45} align="left" seed={24} />
        <Tulisan text="“Ada yang mengganggu!”" x={600} y={1634} size={32} t0={s.sinyal + 1.15} dur={0.8} seed={25} />
        <Tulisan text="sinyal" x={545} y={1676} size={36} t0={s.sinyal + 0.5} dur={0.45} seed={26} />
        <Tulisan text="otak" x={772} y={1860} size={42} t0={s.otak - 0.2} dur={0.4} seed={27} />
        <Tulisan text="air mata" x={388} y={1858} size={40} color={NOTE} t0={s.bilas + 0.1} dur={0.55} align="left" seed={28} />

        {/* 5. kesimpulan */}
        <Tulisan text="JADI, MENANGIS" x={544} y={1946} size={42} t0={s.jadi + 0.55} dur={0.7} seed={30} />
        <Tulisan text="BUKAN KARENA SEDIH," x={544} y={2000} size={40} t0={s.sedih} dur={0.8} seed={31} />
        <Tulisan text="MATA MEMBELA DIRI" x={544} y={2064} size={46} t0={s.sedih + 0.75} dur={0.9} seed={32} />

        {/* footer: logo lama + kredit gaya */}
        <Img
          src={staticFile("nyasarlab-logo.png")}
          style={{
            position: "absolute",
            left: 96,
            top: 2182,
            width: 84,
            height: 84,
            borderRadius: 42,
            objectFit: "cover",
            opacity: clamp((t - (s.bela + 1.1)) / 0.4),
          }}
        />
        <Tulisan text="Nyasar Lab" x={202} y={2208} size={32} t0={s.bela + 1.1} dur={0.45} align="left" seed={34} />
        <Tulisan text="Fakta dapur, tanpa drama." x={202} y={2242} size={27} font="patrick" color={NOTE} t0={s.bela + 1.35} dur={0.65} align="left" seed={35} />
        <Tulisan
          text="Gaya Sketchnote · Lemo-Opuscar oleh Lemomo (LemoLab), diubah."
          x={978}
          y={2206}
          size={19}
          font="patrick"
          color={NOTE}
          t0={s.bela + 1.45}
          dur={0.85}
          align="right"
          seed={36}
        />
      </div>

      {/* Slip subtitle di layar (tidak ikut kamera halaman). */}
      <Slip />

      {/* Butiran kertas tipis di layar. */}
      <AbsoluteFill style={{pointerEvents: "none", opacity: 0.05, backgroundImage: `radial-gradient(${INK} 0.5px, transparent 0.6px)`, backgroundSize: "7px 7px, 11px 11px", backgroundPosition: "0 0, 3px 5px"}} />

      {/* Efek suara: ketukan pena & sapuan kamera. */}
      <Sfx kind="tick" at={0.3} />
      <Sfx kind="tick" at={0.9} volume={0.28} />
      <Sfx kind="whoosh" at={s.sel - 0.32} volume={0.4} />
      <Sfx kind="tick" at={s.sel + 0.8} />
      <Sfx kind="tick" at={s.belerang + 0.5} volume={0.3} />
      <Sfx kind="tick" at={s.enzim + 0.42} volume={0.3} />
      <Sfx kind="whoosh" at={s.iris - 0.32} volume={0.4} />
      <Sfx kind="tick" at={s.iris + 0.3} />
      <Sfx kind="tick" at={s.pecah + 0.1} volume={0.32} />
      <Sfx kind="whoosh" at={s.gas - 0.32} volume={0.4} />
      <Sfx kind="pop" at={s.gas + 0.4} volume={0.34} />
      <Sfx kind="tick" at={s.uap + 0.2} volume={0.3} />
      <Sfx kind="whoosh" at={s.mata - 0.32} volume={0.4} />
      <Sfx kind="tick" at={s.mata + 0.4} volume={0.3} />
      <Sfx kind="tick" at={s.sinyal + 0.25} volume={0.32} />
      <Sfx kind="pop" at={s.otak + 0.3} volume={0.32} />
      <Sfx kind="whoosh" at={s.jadi - 0.28} volume={0.4} />
      <Sfx kind="tick" at={s.jadi + 0.5} volume={0.32} />
      <Sfx kind="pop" at={s.bela + 0.3} volume={0.3} />
      <Sfx kind="riser" at={s.bela + 0.05} volume={0.22} />
      <Sfx kind="whoosh" at={s.bela + 0.72} volume={0.45} />
      <Sfx kind="tick" at={s.bela + 1.2} volume={0.3} />
      {/* font UI tidak dipakai untuk teks halaman; impor FONT dicek mesin */}
      <div style={{display: "none", fontFamily: UI}} />
    </AbsoluteFill>
  );
};

export default Video;
