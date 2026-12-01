import React from "react";
import {AbsoluteFill, random} from "remotion";
import {FONT, W, H, Show, at, useSec, useTween, useSpringAt, ease, clamp, fit} from "../kit";
import type {Meta} from "../kit";

const NAVY = "#0B3C5D", BLUE = "#1D84B5", CREAM = "#F6F1E3", SUN = "#FFB703", CORAL = "#E63946";

export const meta: Meta = {
  tailSec: 1.2,
  subtitles: {top: 1450, bg: NAVY, accent: SUN, color: CREAM, radius: 28},
};

/* ---------- perkakas kecil ---------- */

// Teks yang muncul dengan pegas, opsional hilang di detik "to"
const Txt: React.FC<{text: string; from: number; to?: number; y: number; color: string; size?: number; w?: number; x?: number}> = ({
  text, from, to, y, color, size = 110, w = 940, x = 0,
}) => {
  const t = useSec();
  const s = useSpringAt(from);
  const out = to === undefined ? 1 : clamp((to - t) / 0.25);
  return (
    <div
      style={{
        position: "absolute", left: (W - w) / 2 + x, top: y, width: w, textAlign: "center",
        fontFamily: FONT, fontWeight: 800, lineHeight: 1.1, whiteSpace: "nowrap", color,
        fontSize: fit(text, size, w), opacity: clamp(s * 3) * out,
        transform: `translateY(${(1 - s) * 70}px) scale(${0.85 + 0.15 * s})`,
      }}
    >
      {text}
    </div>
  );
};

const Crystal: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 45, s = 1}) => (
  <rect x={-17} y={-17} width={34} height={34} rx={6} fill={CREAM} stroke={NAVY} strokeWidth={6}
    transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />
);

const water = (x0: number, x1: number, top: number, bot: number, t: number, amp = 8) => {
  const p: string[] = [];
  for (let x = x0; x <= x1; x += 20) p.push(`${x},${top + Math.sin(x / 45 + t * 3) * amp}`);
  p.push(`${x1},${bot}`, `${x0},${bot}`);
  return p.join(" ");
};

const mound = (x1: number, x2: number, base: number, h: number) => {
  const m = (x1 + x2) / 2, q = (x2 - x1) / 4;
  return `${x1},${base} ${m - q},${base - h * 0.7} ${m},${base - h} ${m + q},${base - h * 0.7} ${x2},${base}`;
};

const Tank: React.FC<{salt: number; tr?: string; children?: React.ReactNode}> = ({salt, tr = "", children}) => {
  const t = useSec();
  return (
    <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
      <g transform={tr}>
        <polygon points={water(280, 800, 950, 1290, t)} fill={BLUE} />
        {salt > 2 && <polygon points={mound(330, 750, 1290, salt)} fill={CREAM} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />}
        <rect x={270} y={800} width={540} height={500} rx={40} fill="none" stroke={CREAM} strokeWidth={20} />
        {children}
      </g>
    </svg>
  );
};

// Tirai gelombang datar yang menyapu layar, penuh tepat di detik "mid"
const Wipe: React.FC<{mid: number}> = ({mid}) => {
  const t = useSec();
  const p = clamp((t - (mid - 0.5)) / 1.0);
  if (p <= 0 || p >= 1) return null;
  const x = W - ease.inOut(p) * (2 * W + 400);
  const sheet = (color: string, dx: number) => (
    <svg width={W + 400} height={H} style={{position: "absolute", top: 0, left: x + dx}}>
      <rect x={90} y={0} width={W + 310} height={H} fill={color} />
      {Array.from({length: 14}, (_, k) => <circle key={k} cx={90} cy={k * 150} r={90} fill={color} />)}
    </svg>
  );
  return <AbsoluteFill>{sheet(BLUE, -130)}{sheet(NAVY, 0)}</AbsoluteFill>;
};

/* ---------- adegan A: dua gelas ---------- */

const Glass: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <svg width={400} height={600} viewBox="0 0 400 600">
    <polygon points="52,200 348,200 320,560 80,560" fill={BLUE} />
    {children}
    <polygon points="40,40 360,40 320,560 80,560" fill="none" stroke={NAVY} strokeWidth={14} strokeLinejoin="round" />
  </svg>
);

const SceneA: React.FC = () => {
  const t = useSec();
  const gl = useSpringAt(0.2);
  const gr = useSpringAt(at("padahal sungai") - 0.3);
  const q = useSpringAt(at("sungai yang mengalir"));
  const asin = at("kenapa air laut asin") + 1.0;
  const tawar = at("padahal sungai") + 1.3;
  const glass = (s: number, left: number, ph: number, kids?: React.ReactNode) => (
    <div style={{position: "absolute", left, top: 430 + Math.sin(t * 2.2 + ph) * 14, opacity: clamp(s * 3),
      transform: `scale(${0.7 + 0.3 * s}) rotate(${Math.sin(t * 2 + ph) * 3}deg)`}}>
      <Glass>{kids}</Glass>
    </div>
  );
  return (
    <AbsoluteFill style={{background: SUN}}>
      {glass(gl, 70, 0, Array.from({length: 7}, (_, i) => (
        <Crystal key={i} x={110 + ((i * 53) % 180) + 10} y={270 + ((i * 71) % 240) + Math.sin(t * 2 + i) * 12} r={i * 20 + t * 30} />
      )))}
      {glass(gr, 610, 1.5)}
      <div style={{position: "absolute", left: 695, top: 230, width: 230, height: 230, borderRadius: "50%", background: CORAL,
        opacity: clamp(q * 3), transform: `scale(${q}) rotate(${Math.sin(t * 3) * 6}deg)`}} />
      <Txt text="?" from={at("sungai yang mengalir")} y={235} x={270} w={300} size={200} color={CREAM} />
      <Txt text="ASIN" from={asin} y={1090} x={-270} w={440} size={100} color={NAVY} />
      <Txt text="TAWAR" from={tawar} y={1090} x={270} w={440} size={100} color={NAVY} />
    </AbsoluteFill>
  );
};

/* ---------- adegan B: hulu sungai ---------- */

const P = [[450, 700], [580, 790], [760, 900], [1100, 1000]];
const bez = (u: number) => {
  const a = 1 - u;
  const f = (k: number) => a * a * a * P[0][k] + 3 * a * a * u * P[1][k] + 3 * a * u * u * P[2][k] + u * u * u * P[3][k];
  return {x: f(0), y: f(1)};
};
const DROPS = Array.from({length: 14}, (_, i) => ({x: 215 + random(`rx${i}`) * 260, s: random(`rs${i}`)}));
const VEINS = [[200, 790], [320, 745], [400, 775], [260, 850]];

const SceneB: React.FC = () => {
  const t = useSec();
  const m = at("melarutkan mineral");
  const rain = at("Waktu hujan mengalir");
  const cl = useSpringAt(rain - 0.4);
  const pulse = 1 + 0.25 * Math.sin(t * 6) * clamp((t - m) / 0.3);
  return (
    <AbsoluteFill style={{background: CREAM}}>
      <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
        <polygon points="0,1380 0,860 160,740 330,650 470,700 620,830 800,930 1080,1000 1080,1380" fill={NAVY} />
        <path d="M450 700 C580 790 760 900 1100 1000" fill="none" stroke={BLUE} strokeWidth={60} strokeLinecap="round" />
        {VEINS.map(([x, y], i) => (
          <rect key={i} x={-20} y={-20} width={40} height={40} rx={6} fill={CORAL} transform={`translate(${x} ${y}) rotate(45) scale(${pulse})`} />
        ))}
        {Array.from({length: 6}, (_, i) => {
          const u = (t - (m + i * 0.8)) / 3.2;
          if (u <= 0 || u >= 1) return null;
          const c = bez(u);
          return <Crystal key={i} x={c.x} y={c.y - 4} r={u * 200} s={clamp(u * 12)} />;
        })}
        <g transform={`translate(${(1 - cl) * -600} 0)`} opacity={clamp(cl * 3)}>
          <rect x={190} y={330} width={300} height={70} rx={35} fill={BLUE} />
          <circle cx={290} cy={325} r={70} fill={BLUE} />
          <circle cx={390} cy={308} r={85} fill={BLUE} />
        </g>
        {DROPS.map((d, i) => {
          const o = clamp((t - rain) / 0.3);
          const y = 410 + ((t * 1.1 + d.s) % 1) * 330;
          return <rect key={i} x={d.x} y={y} width={14} height={46} rx={7} fill={BLUE} opacity={o} transform={`rotate(-8 ${d.x} ${y})`} />;
        })}
      </svg>
      <Txt text="TERNYATA ADA GARAMNYA" from={at("Ternyata air sungai") + 0.4} to={rain - 0.3} y={290} color={NAVY} size={110} w={940} />
      <Txt text="SEDIKIT SEKALI" from={at("sangat sedikit")} y={1150} color={CREAM} size={110} />
    </AbsoluteFill>
  );
};

/* ---------- adegan C: air masuk ke laut ---------- */

const SceneC: React.FC = () => {
  const t = useSec();
  const a = at("Sungai membawa semuanya");
  const sunT = at("air menguap ke langit");
  const salt = 55 * ease.out(clamp((t - a - 1.2) / 4));
  const slide = useTween(a, 0.7, ease.out);
  const sun = useSpringAt(sunT);
  const vis = clamp((t - sunT) / 0.6);
  return (
    <AbsoluteFill style={{background: NAVY, transform: `translateY(${(1 - slide) * -H}px)`}}>
      <Tank salt={salt}>
        <path d="M -20 520 L 400 520 L 400 780" fill="none" stroke={BLUE} strokeWidth={64} strokeLinejoin="round" />
        {Array.from({length: 7}, (_, i) => {
          const s0 = a + 0.3 + i * 0.65;
          const u = (t - s0) / 1.0, v = (t - s0 - 1.0) / 0.9;
          if (u <= 0 || v >= 1) return null;
          const x = u < 1 ? -20 + u * 420 : 400 + ((i % 3) - 1) * 18;
          const y = u < 1 ? 520 : 520 + ease.in(clamp(v)) * 740;
          return <Crystal key={i} x={x} y={y} r={u * 160} />;
        })}
        {Array.from({length: 9}, (_, i) => {
          const p = (t * 0.28 + i * 0.37) % 1;
          return <circle key={i} cx={330 + i * 55 + Math.sin(p * 9 + i) * 22} cy={930 - p * 520} r={14 + (i % 3) * 6}
            fill={CREAM} opacity={vis * Math.sin(p * Math.PI)} />;
        })}
        <g transform={`translate(900 620) scale(${sun}) rotate(${t * 20})`}>
          <circle r={80} fill={SUN} />
          {Array.from({length: 8}, (_, i) => <rect key={i} x={-12} y={-130} width={24} height={40} rx={10} fill={SUN} transform={`rotate(${i * 45})`} />)}
        </g>
      </Tank>
      <Txt text="KE LAUT" from={a} to={sunT - 0.2} y={270} color={CREAM} />
      <Txt text="AIR NAIK" from={sunT} to={at("tapi garamnya") - 0.1} y={270} color={CREAM} />
      <Txt text="GARAM TINGGAL" from={at("tapi garamnya")} y={270} color={SUN} />
    </AbsoluteFill>
  );
};

/* ---------- adegan D: jutaan tahun ---------- */

const SceneD: React.FC = () => {
  const t = useSec();
  const d = at("Proses ini berlangsung");
  const e = at("Sungai sendiri");
  const shrink = useTween(d, 0.9, ease.inOut);
  const sc = 1 - 0.28 * shrink;
  const tr = `translate(540 1300) scale(${sc}) translate(-540 -1300)`;
  const salt = 55 + 150 * ease.inOut(clamp((t - d) / (e - d - 0.3)));
  const ph = (t - d) * 0.42, idx = Math.floor(ph), f = ph - idx;
  const sx = 90 + f * 900, sy = 800 - Math.sin(f * Math.PI) * 260;
  const card = at("sampai tiap");
  const cs = useSpringAt(card);
  const big = at("mengandung sekitar") + 0.5;
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <svg width={W} height={H} style={{position: "absolute", left: 0, top: 0}}>
        <g transform={`translate(${sx} ${sy})`}>
          {idx % 2 === 0 ? (
            <g transform={`rotate(${t * 30})`}>
              <circle r={70} fill={SUN} />
              {Array.from({length: 8}, (_, i) => <rect key={i} x={-10} y={-115} width={20} height={34} rx={9} fill={SUN} transform={`rotate(${i * 45})`} />)}
            </g>
          ) : (
            <g><circle r={66} fill={CREAM} /><circle r={54} cx={26} cy={-14} fill={NAVY} /></g>
          )}
        </g>
      </svg>
      <Tank salt={salt} tr={tr} />
      <Txt text="JUTAAN TAHUN" from={at("jutaan tahun")} to={card - 0.1} y={300} color={SUN} />
      <div style={{position: "absolute", left: 90, top: 250, width: 900, height: 400, borderRadius: 56, background: CREAM,
        opacity: clamp(cs * 3), transform: `scale(${0.85 + 0.15 * cs})`}} />
      <Txt text="1.000 GRAM AIR LAUT" from={card} y={290} w={860} size={80} color={NAVY} />
      <Txt text="35 GRAM GARAM" from={big} y={400} w={860} size={120} color={CORAL} />
      <Txt text="Rata-rata global. Sumber: NOAA, USGS" from={big} y={570} w={860} size={38} color={NAVY} />
    </AbsoluteFill>
  );
};

/* ---------- adegan E: sungai dibilas vs laut menumpuk ---------- */

const SceneE: React.FC = () => {
  const t = useSec();
  const e = at("Sungai sendiri");
  const f = at("Laut itu ibarat");
  const tin = useSpringAt(e);
  const bin = useSpringAt(e + 0.25);
  const flip = useSpringAt(f);
  const h = 60 + 150 * clamp((t - e) / 9);
  return (
    <AbsoluteFill style={{background: SUN}}>
      {/* panel atas: sungai */}
      <svg x={0} y={0} width={W} height={H} style={{position: "absolute", left: (1 - tin) * -1100, top: 0}}>
        <svg x={60} y={240} width={960} height={520}>
          <rect width={960} height={520} rx={50} fill={CREAM} />
          <rect y={200} width={960} height={110} fill={BLUE} />
          {Array.from({length: 4}, (_, i) => (
            <rect key={i} x={((t * 600 + i * 260) % 1100) - 100} y={225 + (i % 2) * 50} width={120} height={14} rx={7} fill={CREAM} />
          ))}
          {Array.from({length: 7}, (_, i) => (
            <Crystal key={i} x={((t * 520 + i * 140) % 1100) - 70} y={255 + Math.sin(i * 2 + t * 4) * 18} r={t * 200 + i * 30} />
          ))}
          {Array.from({length: 9}, (_, i) => (
            <rect key={i} x={40 + i * 105} y={20 + ((t * 1.4 + i * 0.23) % 1) * 170} width={14} height={46} rx={7} fill={BLUE} />
          ))}
        </svg>
      </svg>
      {/* panel bawah: laut */}
      <svg x={0} y={0} width={W} height={H} style={{position: "absolute", left: (1 - bin) * 1100, top: 0}}>
        <svg x={60} y={800} width={960} height={520}>
          <rect width={960} height={520} rx={50} fill={NAVY} />
          <polygon points={water(0, 960, 150, 520, t)} fill={BLUE} />
          <polygon points={mound(250, 710, 520, h)} fill={CREAM} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
          {Array.from({length: 5}, (_, j) => {
            const pj = Math.max(0, (t - e) / 1.6 + j * 0.2), ph = pj % 1;
            const x = 300 + random(`dx${j}-${Math.floor(pj)}`) * 360;
            const y = -20 + ease.in(ph) * (520 - h - 10);
            return <Crystal key={j} x={x} y={y} r={ph * 200} />;
          })}
        </svg>
      </svg>
      <div style={{position: "absolute", left: 60, top: 240, width: 960, height: 520, borderRadius: 50, background: CORAL,
        opacity: clamp(flip * 3), transform: `scale(${0.9 + 0.1 * flip})`}} />
      <Txt text="DIBILAS TERUS" from={at("dibilas hujan baru")} to={f} y={625} color={NAVY} size={100} />
      <Txt text="NUMPUK DI LAUT" from={at("sempat menumpuk")} y={830} color={CREAM} size={100} />
      <Txt text="TEMPAT KUMPUL" from={f + 0.15} y={340} w={860} size={110} color={CREAM} />
      <Txt text="GARAM" from={f + 0.3} y={470} w={860} size={170} color={CREAM} />
    </AbsoluteFill>
  );
};

/* ---------- gabungan ---------- */

const Video: React.FC = () => {
  const tB = at("Ternyata air sungai");
  const tC = at("Sungai membawa semuanya");
  const tD = at("Proses ini berlangsung");
  const tE = at("Sungai sendiri");
  return (
    <AbsoluteFill style={{background: CREAM}}>
      <Show to={tB} fade={0.1}><SceneA /></Show>
      <Show from={tB} to={tC} fade={0.1}><SceneB /></Show>
      <Show from={tC} to={tD} fade={0.1}><SceneC /></Show>
      <Show from={tD} to={tE} fade={0.1}><SceneD /></Show>
      <Show from={tE} fade={0.1}><SceneE /></Show>
      <Wipe mid={tB} />
    </AbsoluteFill>
  );
};

export default Video;
