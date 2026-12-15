// Uji gaya Blueprint (diadaptasi dari gaya "Blueprint" Lemo-Opuscar oleh Lemomo / LemoLab).
// Satu lembar kertas sianotipe potret, garis putih digambar dengan urutan juru gambar:
// garis tengah -> garis luar -> detail -> arsir -> dimensi -> label. Satu warna non-biru (cap merah) dipakai sekali.
// Semua waktu, kamera, teks, skor dan foley ada di timeline.mjs. VO: ke-mana-isi-klosetmu-pergi.mp3 (VO lama).
import React, {createContext, useContext} from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import {Sfx, clamp, ease, useSec} from "../kit";
import type {Meta} from "../kit";
import {loadFont as loadHand} from "@remotion/google-fonts/ArchitectsDaughter";
import {loadFont as loadTech} from "@remotion/google-fonts/B612";
import {loadFont as loadMono} from "@remotion/google-fonts/B612Mono";
// @ts-ignore berkas .mjs tanpa deklarasi tipe
import {COLS, CUES, DIM, EVENTS, HEAD, LABELS, NOTE_LINES, PARTS, SH, STAMP, SW, T, camAt} from "./timeline";

export const meta: Meta = {tailSec: 2.97, subtitles: false, watermark: false, music: false};

const HAND = `"${loadHand("normal", {weights: ["400"], subsets: ["latin"]}).fontFamily}", "Comic Sans MS", cursive`;
const TECH = `"${loadTech("normal", {weights: ["400", "700"], subsets: ["latin"]}).fontFamily}", "Segoe UI", sans-serif`;
const MONO = `"${loadMono("normal", {weights: ["400", "700"], subsets: ["latin"]}).fontFamily}", "Courier New", monospace`;
const FFS: Record<string, string> = {hand: HAND, tech: TECH, mono: MONO};

const LINE = "#E7F0F9";
const DIMLINE = "rgba(231,240,249,0.62)";
const RED = "#C63A2C";
const PAPER = staticFile("foto/kertas.png");

// ---------------------------------------------------------------- geometri lembar (satuan lembar 1200x2600)
const TANK = {x0: 420, y0: 880, x1: 840, y1: 1220, ix0: 448, iy0: 908, ix1: 812, iy1: 1192};
const WELL = {x0: 130, y0: 760, x1: 300, y1: 1560, ix0: 156, ix1: 274, wy: 1290, iy1: 1556};
const TRENCH = {x0: 880, y0: 1100, x1: 1120, y1: 1310};
const tankOuter = `M ${TANK.x0} ${TANK.y0} H ${TANK.x1} V ${TANK.y1} H ${TANK.x0} Z`;
const tankInner = `M ${TANK.ix0} ${TANK.iy0} H ${TANK.ix1} V ${TANK.iy1} H ${TANK.ix0} Z`;
const wellOuter = `M ${WELL.x0} ${WELL.y0} H ${WELL.x1} V ${WELL.y1} H ${WELL.x0} Z`;
const wellInner = `M ${WELL.ix0} 764 H ${WELL.ix1} V ${WELL.iy1} H ${WELL.ix0} Z`;
const trenchRect = `M ${TRENCH.x0} ${TRENCH.y0} H ${TRENCH.x1} V ${TRENCH.y1} H ${TRENCH.x0} Z`;

// ---------------------------------------------------------------- perkakas gambar
const K = createContext(1);

const Ln: React.FC<{d: string; t0: number; dur?: number; w?: number; c?: string; op?: number; dash?: string; fade?: number}> = ({
  d,
  t0,
  dur = 0.6,
  w = 2,
  c = LINE,
  op = 1,
  dash,
  fade = 0.2,
}) => {
  const t = useSec();
  const k = useContext(K);
  if (t < t0) return null;
  const p = clamp((t - t0) / Math.max(0.01, dur));
  const common = {fill: "none", stroke: c, strokeWidth: w * k, strokeLinecap: "round" as const, strokeLinejoin: "round" as const};
  if (dash) {
    return <path d={d} {...common} opacity={op * clamp((t - t0) / fade)} strokeDasharray={dash} />;
  }
  return <path d={d} {...common} opacity={op} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

// Penutup kertas (occluder): menutup arsir tanah di balik benda dengan tekstur kertas yang sama
const Oc: React.FC<{t0: number; x?: number; y?: number; w?: number; h?: number; d?: string; op?: number}> = ({t0, x = 0, y = 0, w = 0, h = 0, d, op = 1}) => {
  const t = useSec();
  if (t < t0) return null;
  return <path d={d ?? `M ${x} ${y} h ${w} v ${h} h ${-w} Z`} fill="url(#paper)" opacity={op} />;
};

const wave = (y: number, x0: number, x1: number, amp = 4, wl = 30, phase = 0) => {
  let d = `M ${x0} ${y.toFixed(2)}`;
  for (let x = x0; x < x1 - 0.5; x += wl / 2) {
    const nx = Math.min(x1, x + wl / 2);
    const cy = y + Math.sin(((x - x0) / wl) * Math.PI + phase) * amp;
    d += ` Q ${((x + nx) / 2).toFixed(1)} ${cy.toFixed(2)} ${nx.toFixed(1)} ${y.toFixed(2)}`;
  }
  return d;
};

const ptOn = (pts: number[][], u: number): [number, number] => {
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    seg.push(l);
    total += l;
  }
  let d = clamp(u) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) {
      const r = seg[i] ? clamp(d / seg[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r];
    }
    d -= seg[i];
  }
  return [pts[0][0], pts[0][1]];
};
const polyD = (pts: number[][]) => pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");

// Teks pada lembar (HTML di dalam wadah kamera), "ditulis" kiri ke kanan seperti plotter
const Txt: React.FC<{
  x: number;
  y: number;
  size: number;
  text: string;
  font?: "hand" | "tech" | "mono";
  ls?: number;
  weight?: number;
  t0: number;
  dur?: number;
  c?: string;
  op?: number;
  center?: boolean;
  nib?: boolean;
}> = ({x, y, size, text, font = "hand", ls = 0, weight, t0, dur = 0.45, c = LINE, op = 1, center, nib}) => {
  const t = useSec();
  const p = clamp((t - t0) / Math.max(0.01, dur));
  if (t < t0) return null;
  const clip = p < 1 ? ({clipPath: `inset(-14% ${(1 - p) * 100}% -14% -3%)`, WebkitClipPath: `inset(-14% ${(1 - p) * 100}% -14% -3%)`} as React.CSSProperties) : {};
  const estW = [...text].length * (0.56 * size + ls) + 6;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          fontFamily: FFS[font],
          fontSize: size,
          fontWeight: weight,
          lineHeight: 1.02,
          letterSpacing: ls,
          color: c,
          whiteSpace: "nowrap",
          opacity: op,
          transform: center ? "translateX(-50%)" : undefined,
          ...clip,
        }}
      >
        {text}
      </div>
      {nib && p < 1 ? (
        <div
          style={{
            position: "absolute",
            left: x + p * estW - 5,
            top: y + size * 0.42,
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "#FFFFFF",
            boxShadow: "0 0 10px 4px rgba(214,232,255,0.85)",
            opacity: 0.95,
          }}
        />
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------- subtitle: catatan gambar (layar, bukan lembar)
const Subtitle: React.FC<{t: number}> = ({t}) => {
  const c = CUES.find((x) => t >= x.t0 && t <= x.t1);
  if (!c) return null;
  const p = clamp((t - c.t0) / 0.35);
  const b = c.box;
  return (
    <div style={{position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h}}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: b.w,
          height: b.h,
          background: "rgba(9,21,50,0.72)",
          border: "2.5px solid rgba(233,242,251,0.95)",
          boxShadow: "inset 0 0 0 2.5px rgba(9,21,50,0.9), inset 0 0 0 4px rgba(233,242,251,0.62)",
          borderRadius: 3,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 88,
          height: b.h,
          borderRight: "1.5px solid rgba(233,242,251,0.8)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: LINE,
          fontFamily: MONO,
          lineHeight: 1,
        }}
      >
        <div style={{fontSize: 12, letterSpacing: 1.6, opacity: 0.85, marginBottom: 7}}>NOTE</div>
        <div style={{fontSize: 27, fontWeight: 700}}>{String(c.n).padStart(2, "0")}</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 104,
          top: 20,
          width: b.w - 104 - 24,
          height: b.h - 40,
          color: "#F2F8FE",
          fontFamily: HAND,
          fontSize: 32,
          lineHeight: "44px",
          whiteSpace: "pre",
          clipPath: p < 1 ? `inset(-6% ${(1 - p) * 100}% -6% -1%)` : undefined,
          WebkitClipPath: p < 1 ? `inset(-6% ${(1 - p) * 100}% -6% -1%)` : undefined,
        }}
      >
        {c.lines.join("\n")}
      </div>
      <div style={{position: "absolute", left: 22, top: b.h - 1, width: 2, height: 16, background: "rgba(233,242,251,0.85)"}} />
      <div style={{position: "absolute", left: 22, top: b.h + 14, width: 26, height: 2, background: "rgba(233,242,251,0.85)"}} />
    </div>
  );
};

// ---------------------------------------------------------------- efek suara pratinjau (versi final memakai mix.wav dari scripts/campur.py)
const SFX_MAP: Record<string, {kind: "pop" | "whoosh" | "tick" | "impact" | "riser"; vol: number}> = {
  stamp: {kind: "impact", vol: 0.85},
  click: {kind: "tick", vol: 0.5},
  tick: {kind: "tick", vol: 0.34},
  slide: {kind: "whoosh", vol: 0.26},
  suck: {kind: "whoosh", vol: 0.28},
  splash: {kind: "pop", vol: 0.4},
  rattle: {kind: "whoosh", vol: 0.2},
  squeak: {kind: "tick", vol: 0.3},
  wet: {kind: "whoosh", vol: 0.2},
};

// ---------------------------------------------------------------- film
export default function Video() {
  const t = useSec();
  const cam = camAt(t);
  const k = Math.pow(cam.z, -0.35);
  const tx = 540 - cam.x * cam.z + cam.bx;
  const ty = 960 - cam.y * cam.z + cam.by;

  // potongan tangki
  const sweep = clamp((t - T.sapuPotong) / (T.potongSelesai - T.sapuPotong)) * (TANK.ix1 - TANK.ix0);
  const sweepShow = t >= T.sapuPotong && t < T.potongSelesai + 0.45;
  const sweepOp = t < T.potongSelesai ? 1 : clamp(1 - (t - T.potongSelesai) / 0.45);

  // arsir tanah tumbuh dari atas
  const hp = ease.inOut(clamp((t - T.arsirTanah) / 1.9));
  const hatchH = hp * 940;

  // muka lumpur
  let top = 1128;
  if (t >= T.turunLumpur) top = 1128 + 40 * ease.inOut(clamp((t - T.turunLumpur) / (T.turunSelesai - T.turunLumpur)));
  if (t >= T.lumpurNaik) top = 1168 + (990 - 1168) * ease.in(clamp((t - T.lumpurNaik) / (T.lumpurPenuh - T.lumpurNaik)));

  const waterOn = t >= 26.15;
  const waterWave = wave(WELL.wy, WELL.ix0 + 2, WELL.ix1 - 2, 3.2, 26, t * 1.7);
  const waterWave2 = wave(WELL.wy + 16, WELL.ix0 + 14, WELL.ix1 - 14, 2.2, 26, -t * 1.2 + 1);

  // jalur pipa keluar & jalur cemaran
  const OUT_PATH = [
    [786, 1030],
    [786, 1017],
    [903, 1017],
    [903, 1163],
    [1108, 1163],
  ];
  const BAD_PATH = [
    [1004, 1312],
    [1004, 1392],
    [764, 1420],
    [528, 1440],
    [332, 1450],
    [274, 1462],
    [232, 1472],
  ];
  const badP = clamp((t - T.rambat) / (T.masukSumur - T.rambat));

  // partikel
  const flows: React.ReactNode[] = [];
  if (t >= T.aliran && t <= 23.7) {
    const op = clamp((t - T.aliran) / 0.3) * clamp((23.7 - t) / 0.4);
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.42 + i / 6) % 1;
      const [x, y] = ptOn(OUT_PATH, u);
      flows.push(<circle key={`f${i}`} cx={x} cy={y} r={3.1} fill={LINE} opacity={0.85 * op} />);
    }
  }
  const solids: React.ReactNode[] = [];
  if (t >= T.lolos && t <= 37.9) {
    for (let i = 0; i < 14; i++) {
      const u = clamp((t - (T.lolos + i * 0.055)) / 0.95);
      if (u <= 0 || u >= 1) continue;
      const [x, y] = ptOn(OUT_PATH, u * 0.98);
      solids.push(<circle key={`s${i}`} cx={x + Math.sin(i * 2.3) * 2} cy={y + Math.cos(i * 1.7) * 2} r={3.4} fill={LINE} opacity={0.95 * Math.sin(Math.PI * u) ** 0.4} />);
    }
  }
  const settle: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const u = clamp((t - (12.55 + i * 0.065)) / 0.6);
    if (u <= 0 || u >= 1) continue;
    const x0 = 468 + ((i * 53) % 326);
    const y0 = 990 + ((i * 37) % 110);
    const y = y0 + (top - 8 - y0) * ease.in(u);
    settle.push(<circle key={`d${i}`} cx={x0 + Math.sin(u * 6 + i) * 3} cy={y} r={2.3} fill={LINE} opacity={0.75 * Math.sin(Math.PI * clamp(u * 0.95 + 0.05))} />);
  }
  const bact: React.ReactNode[] = [];
  if (t >= T.bakteri) {
    for (let i = 0; i < 9; i++) {
      const a = clamp((t - (T.bakteri + i * 0.05)) / 0.3);
      const x = 472 + ((i * 47) % 310) + Math.sin(t * 3 + i * 1.3) * 2.2;
      const y = Math.min(1184, top + 14 + ((i * 11) % 26)) + Math.cos(t * 2.4 + i) * 1.4;
      bact.push(
        <g key={`b${i}`} opacity={a} transform={`translate(${x} ${y}) rotate(${(i * 37) % 60 - 30})`}>
          <line x1={-5} y1={0} x2={5} y2={0} stroke={LINE} strokeWidth={2.1 * k} strokeLinecap="round" />
          <circle cx={0} cy={0} r={2.2} fill={LINE} />
        </g>
      );
    }
  }
  const plume: React.ReactNode[] = [];
  if (t >= T.masukSumur) {
    for (let i = 0; i < 18; i++) {
      const a = clamp((t - (T.masukSumur + i * 0.055)) / 0.45);
      if (a <= 0) continue;
      const x = 166 + ((i * 41) % 100) + Math.sin(t * 1.6 + i * 1.9) * 5;
      const y = 1304 + ((i * 29) % 236) + Math.cos(t * 1.1 + i) * 4;
      if (i % 3 === 0) {
        plume.push(
          <g key={`p${i}`} opacity={0.9 * a} transform={`translate(${x} ${y}) rotate(${(i * 53) % 70 - 35})`}>
            <line x1={-4.5} y1={0} x2={4.5} y2={0} stroke={LINE} strokeWidth={2 * k} strokeLinecap="round" />
          </g>
        );
      } else {
        plume.push(<circle key={`p${i}`} cx={x} cy={y} r={2.6} fill={LINE} opacity={0.8 * a} />);
      }
    }
  }
  const blobs = [0, 1, 2, 3, 4].map((i) => {
    const bx = 466 + i * 68;
    const by = 918 + (i % 2) * 8 + Math.sin(t * 0.9 + i * 1.7) * 2.2;
    return <ellipse key={`k${i}`} cx={bx} cy={by} rx={26 - (i % 2) * 5} ry={9 - (i % 2) * 1.5} fill="none" stroke={LINE} strokeWidth={1.6 * k} opacity={0.8} />;
  });

  const noteVisible = NOTE_LINES.filter((n) => t >= n.t0) as typeof NOTE_LINES;
  const partsOn = t >= 1.6;
  const tbOn = t >= 0.7;

  return (
    <AbsoluteFill style={{background: "radial-gradient(120% 95% at 50% 35%, #1a222b 0%, #10151b 55%, #0b0f14 100%)", overflow: "hidden"}}>
      {/* lembar + kamera */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: SW,
          height: SH,
          transformOrigin: "0 0",
          transform: `translate(${tx}px, ${ty}px) scale(${cam.z})`,
          boxShadow: "0 26px 80px rgba(0,0,0,0.62), 0 4px 14px rgba(0,0,0,0.5)",
          borderRadius: 12,
          overflow: "hidden",
          background: "#1b3a74",
        }}
      >
        <Img src={PAPER} style={{position: "absolute", left: 0, top: 0, width: SW, height: SH}} />
        <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{position: "absolute", left: 0, top: 0}}>
          <defs>
            <pattern id="paper" patternUnits="userSpaceOnUse" x="0" y="0" width={SW} height={SH}>
              <image href={PAPER} x="0" y="0" width={SW} height={SH} />
            </pattern>
            <pattern id="hatch" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="26" stroke={LINE} strokeWidth="1.5" opacity="0.5" />
            </pattern>
            <pattern id="concrete" width="22" height="22" patternUnits="userSpaceOnUse">
              <path d="M0 0 L22 22 M22 0 L0 22" stroke={LINE} strokeWidth="1.1" opacity="0.42" />
              <circle cx="4" cy="4" r="1.1" fill={LINE} opacity="0.5" />
            </pattern>
            <pattern id="kerak" width="34" height="14" patternUnits="userSpaceOnUse">
              <line x1="0" y1="7" x2="19" y2="7" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" opacity="0.62" />
              <line x1="24" y1="12" x2="32" y2="12" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
            </pattern>
            <pattern id="endapan" width="14" height="12" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1.7" fill={LINE} opacity="0.68" />
              <circle cx="10" cy="8" r="1.3" fill={LINE} opacity="0.55" />
              <line x1="8" y1="2" x2="12" y2="3" stroke={LINE} strokeWidth="1.2" strokeLinecap="round" opacity="0.45" />
            </pattern>
            <pattern id="kerikil" width="30" height="28" patternUnits="userSpaceOnUse">
              <circle cx="7" cy="8" r="3.1" fill="none" stroke={LINE} strokeWidth="1.4" opacity="0.6" />
              <circle cx="21" cy="6" r="2.2" fill="none" stroke={LINE} strokeWidth="1.2" opacity="0.5" />
              <circle cx="14" cy="20" r="3.4" fill="none" stroke={LINE} strokeWidth="1.4" opacity="0.55" />
              <circle cx="26" cy="22" r="1.9" fill="none" stroke={LINE} strokeWidth="1.1" opacity="0.45" />
            </pattern>
            <pattern id="air" width="40" height="13" patternUnits="userSpaceOnUse">
              <line x1="0" y1="7" x2="22" y2="7" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" opacity="0.42" />
            </pattern>
            <clipPath id="hatchClip">
              <rect x="64" y="760" width="1072" height={hatchH} />
            </clipPath>
            <clipPath id="cutClip">
              <rect x={TANK.ix0} y={TANK.iy0} width={Math.max(0, sweep)} height={TANK.iy1 - TANK.iy0} />
            </clipPath>
            <clipPath id="wellWaterClip">
              <rect x={WELL.ix0} y={WELL.wy} width={WELL.ix1 - WELL.ix0} height={WELL.iy1 - WELL.wy} />
            </clipPath>
          </defs>

          <K.Provider value={k}>
            {/* ---- bingkai lembar */}
            <Ln d="M 38 38 H 1162 V 2562 H 38 Z" t0={0.0} dur={0.55} w={2.2} op={0.9} />
            <Ln d="M 50 50 H 1150 V 2550 H 50 Z" t0={0.15} dur={0.6} w={0.9} op={0.6} />
            {["A", "B", "C", "D", "E", "F", "G", "H"].map((ch, i) => (
              <g key={ch} opacity={clamp((t - 0.35) / 0.4) * 0.55}>
                <text x={42} y={212 + i * 300} fill={LINE} fontFamily={MONO} fontSize={14} textAnchor="middle" transform={`rotate(-90 42 ${212 + i * 300})`}>{ch}</text>
                <text x={1158} y={212 + i * 300} fill={LINE} fontFamily={MONO} fontSize={14} textAnchor="middle" transform={`rotate(90 1158 ${212 + i * 300})`}>{ch}</text>
              </g>
            ))}
            {[1, 2, 3, 4, 5, 6].map((n, i) => (
              <g key={n} opacity={clamp((t - 0.35) / 0.4) * 0.55}>
                <text x={150 + i * 180} y={48} fill={LINE} fontFamily={MONO} fontSize={14} textAnchor="middle">{n}</text>
                <text x={150 + i * 180} y={2552} fill={LINE} fontFamily={MONO} fontSize={14} textAnchor="middle">{n}</text>
              </g>
            ))}
            <Ln d="M 104 400 H 1136" t0={0.3} dur={0.6} w={1.4} op={0.7} />
            <Ln d="M 76 1734 H 1136" t0={1.5} dur={0.6} w={1.2} op={0.55} />

            {/* ---- arsir tanah (potongan) */}
            <g clipPath="url(#hatchClip)" opacity={hp > 0 ? 1 : 0}>
              <rect x="64" y="760" width="1072" height="940" fill="url(#hatch)" />
            </g>

            {/* ---- rumah & kloset */}
            <Ln d="M 536 590 L 825 466 L 1100 590" t0={1.75} dur={0.5} w={3} />
            <Ln d="M 574 583 L 825 486 L 1064 583" t0={1.95} dur={0.5} w={1.6} op={0.85} />
            <Ln d="M 540 590 H 1096" t0={2.3} dur={0.35} w={2.4} />
            <Ln d="M 580 590 V 760" t0={2.15} dur={0.35} w={3} />
            <Ln d="M 1060 590 V 760" t0={2.25} dur={0.35} w={3} />
            <Ln d="M 654 760 V 648 H 716 V 760" t0={2.45} dur={0.45} w={2} />
            <Ln d="M 896 618 H 984 V 680 H 896 Z" t0={2.6} dur={0.45} w={2} />
            <Ln d="M 940 618 V 680 M 896 649 H 984" t0={2.8} dur={0.3} w={1.4} op={0.85} />
            {/* kloset */}
            <Ln d="M 600 664 H 636 V 712 H 600 Z" t0={T.toilet} dur={0.35} w={2.4} />
            <Ln d="M 636 700 H 700 C 700 724 686 740 668 744 H 648 C 640 736 636 720 636 700 Z" t0={T.toilet + 0.18} dur={0.45} w={2.6} />
            <Ln d="M 644 706 H 694" t0={T.toilet + 0.4} dur={0.2} w={1.4} op={0.85} />
            <Ln d="M 652 744 L 648 760 M 676 744 L 680 760" t0={T.toilet + 0.45} dur={0.22} w={2} />
            {/* garis tanah */}
            <Ln d="M 64 760 H 1136" t0={T.tanah} dur={0.8} w={3.2} />

            {/* ---- pipa masuk (kloset -> tangki) */}
            <Oc t0={T.pipa} x={646} y={760} w={16} h={148} />
            <Ln d="M 646 760 V 908" t0={T.pipa} dur={1.2} w={2.4} />
            <Ln d="M 662 760 V 908" t0={T.pipa} dur={1.2} w={2.4} />

            {/* ---- tangki septik */}
            <Ln d="M 630 852 V 1248" t0={T.tengahTangki} dur={0.45} w={1.2} op={0.6} dash="34 8 8 8" />
            <Ln d="M 392 1050 H 868" t0={T.tengahTangki + 0.2} dur={0.45} w={1.2} op={0.6} dash="34 8 8 8" />
            <Oc t0={T.kotakTangki} d={tankOuter} />
            <Oc t0={T.kotakTangki} d={tankInner} />
            <path d={`${tankOuter} ${tankInner}`} fill="url(#concrete)" fillRule="evenodd" opacity={clamp((t - T.dindingBeton) / 0.4)} />
            <Ln d={tankOuter} t0={T.kotakTangki} dur={1.4} w={3.2} />
            <Ln d={tankInner} t0={T.kotakTangki + 0.7} dur={1.1} w={2} />
            {/* tutup periksa */}
            <Oc t0={T.kotakTangki + 1.0} x={716} y={862} w={90} h={30} />
            <Ln d="M 716 892 V 862 H 806 V 892" t0={T.kotakTangki + 1.0} dur={0.5} w={2.4} />
            <Ln d="M 744 866 H 778" t0={T.kotakTangki + 1.3} dur={0.25} w={1.4} op={0.8} />

            {/* ---- isi tangki, terbuka oleh garis potong A-A */}
            <g clipPath="url(#cutClip)">
              {/* kerak */}
              <rect x={TANK.ix0} y={TANK.iy0} width={TANK.ix1 - TANK.ix0} height={42} fill="url(#kerak)" />
              {blobs}
              <path d={wave(950, TANK.ix0, TANK.ix1, 4.5, 36, 0.4)} fill="none" stroke={LINE} strokeWidth={1.7 * k} opacity={0.9} />
              {/* cairan */}
              <path d={wave(1006, 466, 640, 4, 30, 0.2 + t * 0.6)} fill="none" stroke={LINE} strokeWidth={1.3 * k} opacity={0.32} />
              <path d={wave(1052, 560, 760, 4, 30, 1.1 - t * 0.5)} fill="none" stroke={LINE} strokeWidth={1.3 * k} opacity={0.32} />
              <path d={wave(1098, 470, 660, 3.4, 30, 2.0 + t * 0.55)} fill="none" stroke={LINE} strokeWidth={1.3 * k} opacity={0.28} />
              {/* endapan (muka bergerak) */}
              <rect x={TANK.ix0} y={top} width={TANK.ix1 - TANK.ix0} height={Math.max(0, TANK.iy1 - top)} fill="url(#endapan)" />
              <path d={wave(top, TANK.ix0, TANK.ix1, 3.6, 32, 1.3)} fill="none" stroke={LINE} strokeWidth={1.8 * k} opacity={0.92} />
            </g>
            {sweepShow ? (
              <g opacity={sweepOp}>
                <line x1={TANK.ix0 + sweep} y1={872} x2={TANK.ix0 + sweep} y2={1232} stroke="#FFFFFF" strokeWidth={3.4 * k} strokeLinecap="round" />
                <line x1={TANK.ix0 + sweep - 14} y1={872} x2={TANK.ix0 + sweep + 14} y2={872} stroke="#FFFFFF" strokeWidth={3 * k} strokeLinecap="round" />
                <line x1={TANK.ix0 + sweep - 14} y1={1232} x2={TANK.ix0 + sweep + 14} y2={1232} stroke="#FFFFFF" strokeWidth={3 * k} strokeLinecap="round" />
                <text x={TANK.ix0 + sweep + 20} y={884} fill={LINE} fontFamily={MONO} fontSize={22} fontWeight={700}>A</text>
                <text x={TANK.ix0 + sweep + 20} y={1252} fill={LINE} fontFamily={MONO} fontSize={22} fontWeight={700}>A</text>
                <circle cx={TANK.ix0 + sweep} cy={950} r={4} fill="#FFFFFF" />
                <circle cx={TANK.ix0 + sweep} cy={1190} r={4} fill="#FFFFFF" />
              </g>
            ) : null}
            {settle}
            {bact}
            {/* aliran cairan ke pipa keluar */}
            {t >= 20.0 ? (
              <g opacity={clamp((t - 20.0) / 0.4) * 0.75}>
                <line x1={600} y1={966} x2={748} y2={966} stroke={LINE} strokeWidth={1.8 * k} strokeDasharray="12 9" strokeDashoffset={-((t * 46) % 21)} strokeLinecap="round" />
                <path d="M 748 958 L 762 966 L 748 974" fill="none" stroke={LINE} strokeWidth={2.2 * k} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ) : null}

            {/* ---- kedap (dinding ganda + sudut terkunci) */}
            {t >= T.kedap ? (
              <g opacity={clamp((t - T.kedap) / 0.5) * (0.75 + 0.2 * Math.sin(t * 5))}>
                <Ln d={tankOuter} t0={T.kedap} dur={0.55} w={5.5} />
                <Ln d={`M 408 902 L 420 880 M 852 902 L 840 880 M 408 1198 L 420 1220 M 852 1198 L 840 1220`} t0={T.kedap + 0.2} dur={0.35} w={2.2} />
              </g>
            ) : null}

            {/* ---- pipa keluar (dari dalam tangki ke bidang resapan) */}
            <Oc t0={20.0} x={774} y={935} w={24} h={94} />
            <Ln d="M 774 935 V 1029 M 798 935 V 1029" t0={20.0} dur={0.45} w={2.4} />
            <Ln d="M 774 935 H 798" t0={20.15} dur={0.2} w={2.4} />
            <Oc t0={20.25} x={774} y={1005} w={141} h={24} />
            <Ln d="M 798 1005 H 915 M 798 1029 H 915" t0={20.25} dur={0.5} w={2.4} />

            {/* ---- bidang resapan */}
            <Oc t0={T.resapan} d={trenchRect} />
            <path d={trenchRect} fill="url(#kerikil)" opacity={clamp((t - T.resapan) / 1.4) * 0.9} />
            <Ln d={trenchRect} t0={T.resapan} dur={0.8} w={3} />
            <Ln d={`M 880 1100 L 880 1310`} t0={T.resapan} dur={0.8} w={3} />

            {/* ---- pipa turun + pipa berlubang di dalam kerikil */}
            <Oc t0={20.6} x={891} y={1029} w={24} h={147} />
            <Ln d="M 891 1029 V 1152 M 915 1029 V 1152" t0={20.6} dur={0.45} w={2.4} />
            <Oc t0={T.resapan} x={891} y={1152} w={221} h={24} />
            <Ln d="M 891 1152 H 1112" t0={21.4} dur={0.5} w={2.4} />
            <Ln d="M 891 1176 H 1112" t0={21.6} dur={0.5} w={2.4} dash="16 10" />
            <Ln d="M 1112 1152 V 1176" t0={21.9} dur={0.2} w={2.4} />

            {/* panah rembesan dari bidang resapan ke tanah */}
            {[930, 985, 1040, 1095].map((x, i) => {
              const t0 = 22.55 + i * 0.12;
              const p = clamp((t - t0) / 0.4);
              if (t < t0) return null;
              const y1 = 1312 + p * 52;
              return (
                <g key={`seep${i}`} opacity={0.8}>
                  <line x1={x} y1={1314} x2={x} y2={y1} stroke={LINE} strokeWidth={1.8 * k} strokeDasharray="6 7" strokeLinecap="round" />
                  {p > 0.6 ? <path d={`M ${x - 6} ${y1 - 8} L ${x} ${y1 + 2} L ${x + 6} ${y1 - 8}`} fill="none" stroke={LINE} strokeWidth={2 * k} strokeLinecap="round" strokeLinejoin="round" /> : null}
                </g>
              );
            })}

            {/* ---- sumur air bersih */}
            <Oc t0={T.sumur} d={wellOuter} />
            <Oc t0={T.sumur} d={wellInner} />
            <path d={`${wellOuter} ${wellInner}`} fill="url(#concrete)" fillRule="evenodd" opacity={clamp((t - 25.95) / 0.5) * 0.8} />
            <Ln d={wellOuter} t0={T.sumur} dur={0.9} w={3} />
            <Ln d={wellInner} t0={T.sumur + 0.15} dur={0.8} w={2} />
            <Oc t0={T.sumur + 0.1} x={118} y={742} w={194} h={22} />
            <Ln d="M 118 764 V 742 H 312 V 764" t0={T.sumur + 0.1} dur={0.45} w={2.6} />
            <Oc t0={26.15} x={WELL.ix0} y={764} w={WELL.ix1 - WELL.ix0} h={WELL.iy1 - 764} />
            {/* air sumur */}
            {waterOn ? (
              <g>
                <rect x={WELL.ix0 + 2} y={WELL.wy} width={WELL.ix1 - WELL.ix0 - 4} height={WELL.iy1 - WELL.wy - 2} fill="url(#air)" opacity={clamp((t - 26.15) / 0.4)} />
                <path d={waterWave} fill="none" stroke={LINE} strokeWidth={2.2 * k} opacity={0.9} />
                <path d={waterWave2} fill="none" stroke={LINE} strokeWidth={1.2 * k} opacity={0.35} />
              </g>
            ) : null}
            <g clipPath="url(#wellWaterClip)">{plume}</g>

            {/* ---- garis pondasi sumur di tanah */}
            <Ln d="M 118 764 H 312" t0={T.sumur} dur={0.4} w={3} />

            {/* ---- pipa aliran & benda padat yang lolos */}
            {flows}
            {solids}

            {/* ---- jalur cemaran di tanah */}
            {t >= T.rambat ? (
              <g>
                <path
                  d={polyD(BAD_PATH)}
                  fill="none"
                  stroke={LINE}
                  strokeWidth={2.6 * k}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.8}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - badP}
                />
                {badP < 1 ? (() => {
                  const [hx, hy] = ptOn(BAD_PATH, badP);
                  return (
                    <>
                      <circle cx={hx} cy={hy} r={6} fill="#FFFFFF" opacity={0.95} />
                      <circle cx={hx} cy={hy} r={13} fill="none" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.5} />
                    </>
                  );
                })() : null}
              </g>
            ) : null}

            {/* ---- dimensi 10,00 m */}
            <Ln d={`M 300 768 V 860`} t0={T.dimMulai} dur={0.35} w={1.4} op={0.85} />
            <Ln d={`M 880 768 V 860`} t0={T.dimMulai + 0.05} dur={0.35} w={1.4} op={0.85} />
            <Ln d={`M 300 842 H 880`} t0={T.dimMulai} dur={0.625} w={1.8} op={0.95} />
            {t >= T.dimMulai + 0.5 ? (
              <g opacity={clamp((t - T.dimMulai - 0.5) / 0.12)}>
                <path d="M 300 842 L 318 834 L 318 850 Z" fill={LINE} />
                <path d="M 880 842 L 862 834 L 862 850 Z" fill={LINE} />
              </g>
            ) : null}

            {/* ---- garis pemimpin label */}
            {LABELS.map((l) => {
              const across = l.id === "lbl-tercemar";
              return (
                <g key={l.id}>
                  <Ln d={polyD(l.leader)} t0={l.t0} dur={0.32} w={1.6} op={0.9} />
                  {t >= l.t0 + 0.22 ? (
                    <>
                      <circle cx={l.anchor[0]} cy={l.anchor[1]} r={5} fill={LINE} />
                      <circle cx={l.anchor[0]} cy={l.anchor[1]} r={10 + (across ? 0 : 0)} fill="none" stroke={LINE} strokeWidth={1.2} opacity={0.55} />
                    </>
                  ) : null}
                </g>
              );
            })}

            {/* ---- blok judul (bingkai) */}
            {tbOn ? (
              <g opacity={clamp((t - 0.7) / 0.4)}>
                <path d="M 700 2290 H 1136 V 2540 H 700 Z" fill="none" stroke={LINE} strokeWidth={2.4 * k} />
                <line x1={712} y1={2364} x2={1136} y2={2364} stroke={LINE} strokeWidth={1.3 * k} opacity={0.8} />
                <line x1={712} y1={2414} x2={1136} y2={2414} stroke={LINE} strokeWidth={1.3 * k} opacity={0.8} />
                <line x1={832} y1={2364} x2={832} y2={2414} stroke={LINE} strokeWidth={1.1 * k} opacity={0.7} />
                <line x1={954} y1={2364} x2={954} y2={2414} stroke={LINE} strokeWidth={1.1 * k} opacity={0.7} />
                <line x1={1010} y1={2414} x2={1010} y2={2540} stroke={LINE} strokeWidth={1.2 * k} opacity={0.75} />
              </g>
            ) : null}

            {/* ---- cap merah (satu-satunya warna non-biru) */}
            {t >= STAMP.t0 ? (
              (() => {
                const dt = t - STAMP.t0;
                const sc = 1 + 0.5 * Math.exp(-dt * 26);
                const op = clamp(dt / 0.06);
                return (
                  <g transform={`translate(${STAMP.cx} ${STAMP.cy}) rotate(${STAMP.rot}) scale(${sc})`} opacity={op}>
                    <rect x={-148} y={-34} width={296} height={68} rx={7} fill="rgba(198,58,44,0.10)" stroke={RED} strokeWidth={3.2} opacity={0.92} />
                    <rect x={-141} y={-27} width={282} height={54} rx={4} fill="none" stroke={RED} strokeWidth={1.3} opacity={0.8} />
                    <text x={0} y={14} textAnchor="middle" fill={RED} fontFamily={TECH} fontWeight={700} fontSize={38} letterSpacing={0.6} opacity={0.95}>
                      {STAMP.text}
                    </text>
                  </g>
                );
              })()
            ) : null}
          </K.Provider>
        </svg>

        {/* ---- teks pada lembar */}
        {HEAD.map((h) => (
          <Txt key={h.id} x={h.x} y={h.y} size={h.size} text={h.text} font={h.font as "hand" | "tech" | "mono"} ls={h.ls || 0} t0={h.t0} dur={h.dur} nib={!h.ls} />
        ))}
        {COLS.map((c) => (
          <Txt key={c.id} x={c.x} y={c.y} size={c.size} text={c.text} font={(c.font as "hand" | "mono") || "hand"} t0={c.t0} dur={c.dur} nib={!c.font} />
        ))}
        {LABELS.map((l) => (
          <React.Fragment key={l.id}>
            <Txt x={l.x} y={l.y} size={l.size} text={l.text} t0={l.t0} dur={l.dur} nib />
            {l.spec ? <Txt x={l.specX} y={l.specY} size={15} text={l.spec} font="mono" ls={0.8} t0={l.t0 + l.dur + 0.25} dur={0.4} op={0.85} /> : null}
          </React.Fragment>
        ))}
        <Txt x={DIM.x} y={DIM.y} size={DIM.size} text={DIM.text} font="mono" weight={700} center t0={T.dimTeks} dur={DIM.dur} />
        <Txt x={DIM.sx} y={DIM.sy} size={DIM.ss} text={DIM.source} font="mono" center t0={DIM.st0} dur={0.35} op={0.9} />

        {/* ---- kolom catatan umum: seluruh subtitle ditulis ulang sebagai catatan gambar */}
        <Txt x={76} y={1700} size={20} text="CATATAN UMUM  (GENERAL NOTES)" font="mono" ls={2.4} t0={1.2} dur={0.9} op={0.9} />
        {noteVisible.map((n) => {
          const p = clamp((t - n.t0) / n.dur);
          return (
            <React.Fragment key={n.n}>
              <Txt x={78} y={n.y} size={19} text={`${n.n}.`} font="mono" weight={700} t0={n.t0} dur={0.2} />
              <div
                style={{
                  position: "absolute",
                  left: 110,
                  top: n.y,
                  color: LINE,
                  fontFamily: HAND,
                  fontSize: 24,
                  lineHeight: "31px",
                  whiteSpace: "pre",
                  clipPath: p < 1 ? `inset(-8% ${(1 - p) * 100}% -8% -2%)` : undefined,
                  WebkitClipPath: p < 1 ? `inset(-8% ${(1 - p) * 100}% -8% -2%)` : undefined,
                  opacity: 0.94,
                }}
              >
                {n.lines.join("\n")}
              </div>
            </React.Fragment>
          );
        })}

        {/* ---- daftar bagian */}
        {partsOn ? (
          <>
            <Txt x={PARTS.x} y={1700} size={20} text={PARTS.title} font="mono" ls={2.4} t0={1.6} dur={0.7} op={0.9} />
            {PARTS.rows.map(([bagian, nama], i) => (
              <React.Fragment key={bagian}>
                <Txt x={PARTS.x} y={1750 + i * 38} size={19} text={bagian} font="mono" weight={700} t0={1.9 + i * 0.12} dur={0.2} />
                <Txt x={PARTS.x + 34} y={1744 + i * 38} size={24} text={nama as string} t0={1.95 + i * 0.12} dur={0.35} />
              </React.Fragment>
            ))}
          </>
        ) : null}

        {/* ---- blok judul: teks */}
        {tbOn ? (
          <>
            <Txt x={712} y={2300} size={12} text="JUDUL" font="mono" ls={2} t0={0.85} dur={0.3} op={0.85} />
            <Txt x={712} y={2320} size={27} text="KE MANA ISI KLOSETMU PERGI?" t0={0.95} dur={0.8} />
            <Txt x={712} y={2374} size={11} text="NO. GAMBAR" font="mono" ls={1.5} t0={1.0} dur={0.3} op={0.8} />
            <Txt x={712} y={2388} size={18} text="NL-05" font="mono" t0={1.05} dur={0.3} />
            <Txt x={844} y={2374} size={11} text="SKALA" font="mono" ls={1.5} t0={1.1} dur={0.3} op={0.8} />
            <Txt x={844} y={2388} size={18} text="1:50" font="mono" t0={1.15} dur={0.3} />
            <Txt x={966} y={2374} size={11} text="LEMBAR" font="mono" ls={1.5} t0={1.2} dur={0.3} op={0.8} />
            <Txt x={966} y={2388} size={18} text="1 / 1" font="mono" t0={1.25} dur={0.3} />
            <Txt x={712} y={2424} size={12} text="STATUS" font="mono" ls={2} t0={1.3} dur={0.3} op={0.85} />
            <Txt x={712} y={2520} size={14} text="DIGAMBAR: NYASAR LAB" font="mono" ls={1} t0={1.35} dur={0.4} op={0.8} />
          </>
        ) : null}
        {t >= 1.2 ? (
          <div style={{position: "absolute", left: 1018, top: 2426, width: 104, height: 104, opacity: clamp((t - 1.2) / 0.5) * 0.9, mixBlendMode: "screen"}}>
            <Img
              src={staticFile("nyasarlab-logo.png")}
              style={{width: 104, height: 104, objectFit: "contain", filter: "invert(1) grayscale(1) brightness(1.5) contrast(1.2)"}}
            />
          </div>
        ) : null}
      </div>

      {/* subtitle layar: catatan gambar */}
      <Subtitle t={t} />

      {/* pratinjau bunyi (versi final memakai mix.wav) */}
      {EVENTS.filter((e) => SFX_MAP[e.type]).map((e, i) => (
        <Sfx key={i} kind={SFX_MAP[e.type].kind} at={e.t} volume={SFX_MAP[e.type].vol} />
      ))}
    </AbsoluteFill>
  );
}
