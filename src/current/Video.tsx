// 2D bergaya ilustrasi: "Ke mana isi klosetmu pergi?" — penampang rumah-tangki-resapan-sumur
// digambar sebagai SATU peta 2D datar (isian warna rata, garis ink, bayangan keras tanpa blur),
// lalu kamera hanya pan/zoom dengan viewBox. Tidak ada perspektif, jadi bentuknya selalu terbaca.
// Satuan dunia = meter. y positif = makin dalam ke tanah. Semua waktu dirujuk dari frasa naskah.
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {
  PAL,
  Show,
  Sfx,
  Flash,
  Wipe,
  WordPop,
  Grain,
  FONT,
  W,
  H,
  at,
  clamp,
  ease,
  fit,
  useSec,
  useShake,
  useSpringAt,
  useTween,
} from "../kit";
import type {Meta} from "../kit";

export const meta: Meta = {
  tailSec: 3,
  subtitles: {top: 1450, bg: PAL.ink, color: PAL.krem, accent: PAL.sun},
};

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/* ---------------------------------------------------------------- kamera 2D */
// Satu key = titik dunia yang ada di tengah layar (x,y) dan skala (z = piksel per meter).
type C2 = {t: number; x: number; y: number; z: number};

const card2 = (t: number, ks: C2[]): C2 => {
  if (t <= ks[0].t) return ks[0];
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i];
    const b = ks[i + 1];
    if (t <= b.t) {
      const u = ease.inOut(clamp((t - a.t) / Math.max(b.t - a.t, 0.001)));
      return {t, x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u)};
    }
  }
  return ks[ks.length - 1];
};

// Kamera digambar lewat viewBox (bukan transform skala): bentuk lebar tidak rusak di Chrome.
const Scene2D: React.FC<{cam: C2; children?: React.ReactNode}> = ({cam, children}) => {
  const w = W / cam.z;
  const h = H / cam.z;
  return (
    <AbsoluteFill style={{background: PAL.krem}}>
      <svg
        width={W}
        height={H}
        viewBox={`${cam.x - w / 2} ${cam.y - 0.47 * h} ${w} ${h}`}
        preserveAspectRatio="none"
        style={{position: "absolute", left: 0, top: 0}}
      >
        {children}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- bentuk dasar */
const L = 0.05; // tebal garis utama (meter): ±7 px saat kamera 140 px/m
const LT = 0.032; // garis tipis

const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  r?: number;
  sw?: number;
  line?: string | null;
  shadow?: number;
  opacity?: number;
}> = ({x, y, w, h, fill, r = 0.06, sw = L, line = PAL.ink, shadow = 0, opacity = 1}) => (
  <g opacity={opacity}>
    {shadow > 0 ? <rect x={x + shadow} y={y + shadow} width={w} height={h} rx={r} fill={PAL.ink} opacity={0.16} /> : null}
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={line ?? "none"} strokeWidth={sw} />
  </g>
);

const Poly: React.FC<{pts: number[][]; fill: string; sw?: number; shadow?: number; line?: string}> = ({
  pts,
  fill,
  sw = L,
  shadow = 0,
  line = PAL.ink,
}) => {
  const s = (dx = 0, dy = 0) => pts.map(([x, y]) => `${x + dx},${y + dy}`).join(" ");
  return (
    <g>
      {shadow > 0 ? <polygon points={s(shadow, shadow)} fill={PAL.ink} opacity={0.16} /> : null}
      <polygon points={s()} fill={fill} stroke={line} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
};

// Pipa: garis tebal berlapis (ink di luar, warna di dalam). `w` dalam meter.
const Pipe: React.FC<{pts: number[][]; w?: number; color?: string}> = ({pts, w = 0.34, color = PAL.krem2}) => {
  const s = pts.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <polyline points={s} stroke={PAL.ink} strokeWidth={w + 2 * L} />
      <polyline points={s} stroke={color} strokeWidth={w} />
    </g>
  );
};

const Dot: React.FC<{x: number; y: number; r: number; fill: string; line?: string | null; sw?: number; opacity?: number}> = ({
  x,
  y,
  r,
  fill,
  line = PAL.ink,
  sw = LT,
  opacity = 1,
}) => <circle cx={x} cy={y} r={r} fill={fill} stroke={line ?? "none"} strokeWidth={sw} opacity={opacity} />;

// Label di dalam peta: ukuran huruf dikunci ke piksel layar (dibagi skala kamera).
const Tag: React.FC<{x: number; y: number; z: number; text: string; bg?: string; color?: string; size?: number}> = ({
  x,
  y,
  z,
  text,
  bg = PAL.sun,
  color = PAL.ink,
  size = 44,
}) => {
  const w = text.length * size * 0.58 + size * 1.1;
  return (
    <g transform={`translate(${x},${y}) scale(${1 / z})`}>
      <rect
        x={-w / 2}
        y={-size * 0.86}
        width={w}
        height={size * 1.72}
        rx={size * 0.86}
        fill={bg}
        stroke={PAL.ink}
        strokeWidth={5}
      />
      <text x={0} y={size * 0.33} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={color}>
        {text}
      </text>
    </g>
  );
};

// Riak air: garis pendek berulang, bukan gradien, supaya permukaan terbaca sebagai cairan.
const Riak: React.FC<{x1: number; x2: number; y: number; n?: number; color?: string; opacity?: number}> = ({
  x1,
  x2,
  y,
  n = 6,
  color = PAL.krem,
  opacity = 0.55,
}) => (
  <g stroke={color} strokeWidth={LT} opacity={opacity} fill="none" strokeLinecap="round">
    {Array.from({length: n}, (_, i) => {
      const x = x1 + ((x2 - x1) * i) / n;
      const len = ((x2 - x1) / n) * 0.45;
      const dy = 0.035 * Math.sin(i * 1.9 + y * 3);
      return <line key={i} x1={x} y1={y + dy} x2={x + len} y2={y + dy} />;
    })}
  </g>
);

const along = (pts: number[][], u: number): number[] => {
  const seg: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    seg.push(d);
    total += d;
  }
  let want = clamp(u) * total;
  for (let i = 0; i < seg.length; i++) {
    if (want <= seg[i] || i === seg.length - 1) {
      const k = seg[i] > 0 ? want / seg[i] : 0;
      return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)];
    }
    want -= seg[i];
  }
  return pts[pts.length - 1];
};

/* ---------------------------------------------------------------- geometri dunia */
const G = 0; // garis tanah
const TANK = {l: -3.3, r: 2.3, top: 0.15, bot: 2.75}; // tertanam di bawah lantai rumah
const WALL = 0.38;
const AIR = 0.85; // permukaan cairan (sedikit di bawah pipa keluar)
const LUMPUR = 2.0; // permukaan lumpur di dasar
const RESAP = {l: 4.0, r: 7.2, top: 2.4, bot: 3.0};
const SUMUR = {l: 9.3, r: 10.5, top: -1.0, bot: 3.4};
const AIRSUMUR = 1.4;

const Rumput: React.FC<{x: number; seed: string}> = ({x, seed}) => (
  <g stroke={PAL.teal} strokeWidth={0.05} strokeLinecap="round" fill="none">
    {[0, 1, 2].map((i) => {
      const dx = (random(seed + "x" + i) - 0.5) * 0.42;
      const h = 0.26 + 0.26 * random(seed + "h" + i);
      const lean = (random(seed + "l" + i) - 0.5) * 0.26;
      return <polyline key={i} points={`${x + dx - 0.06},${G + 0.02} ${x + dx + lean},${G - h}`} />;
    })}
  </g>
);

const Bakteri2: React.FC<{start: number; x: number; y0: number; y1: number; color: string; seed: string; size?: number}> = ({
  start,
  x,
  y0,
  y1,
  color,
  seed,
  size = 0.15,
}) => {
  const t = useSec();
  const p = useSpringAt(start);
  const u = (random(seed) * 4 + t * 0.4) % 1;
  const s = Math.max(p * size, 0.0001);
  const px = x + 0.12 * Math.sin(t * 2.1 + random(seed + "w") * 6);
  const py = lerp(y0, y1, u);
  const rot = (t * 50 + random(seed + "r") * 120) % 360;
  return (
    <ellipse
      cx={px}
      cy={py}
      rx={s}
      ry={s * 0.72}
      fill={color}
      stroke={PAL.ink}
      strokeWidth={LT * 0.7}
      transform={`rotate(${rot.toFixed(1)} ${px} ${py})`}
    />
  );
};

/* ---------------------------------------------------------------- adegan 1: kloset 2D */
const Kloset2: React.FC<{start: number; simple?: boolean}> = ({start, simple = false}) => {
  const t = useSec();
  const p = useSpringAt(start);
  const s = 0.55 + 0.45 * p;
  const bob = simple ? 0 : 0.03 * Math.sin(t * 1.4);
  return (
    <g transform={`${simple ? "" : "translate(0.1,0) "}translate(0,${bob}) scale(${Math.max(s, 0.0001)})`}>
      {/* lantai */}
      {simple ? null : <Box x={-1.6} y={0.84} w={3.2} h={0.24} fill={PAL.krem2} line={PAL.ink} shadow={0.06} r={0.04} />}
      {/* dudukan */}
      <Box x={-0.4} y={0.24} w={0.8} h={0.62} fill={PAL.krem} r={0.1} />
      {/* mangkuk */}
      <Box x={-0.64} y={0.02} w={1.28} h={0.34} fill={PAL.krem} r={0.17} />
      <Box x={-0.5} y={0.11} w={1.0} h={0.14} fill={PAL.sun} r={0.07} line={null} />
      {/* bibir duduk */}
      <Box x={-0.7} y={-0.08} w={1.4} h={0.12} fill={PAL.krem2} r={0.06} />
      {/* tutup terlipat di belakang bibir */}
      <Box x={-0.58} y={-0.24} w={1.16} h={0.1} fill={PAL.krem2} r={0.05} line={PAL.ink} />
      {/* tabung air */}
      <Box x={0.26} y={-0.78} w={0.76} h={0.68} fill={PAL.krem} r={0.09} shadow={0.07} />
      <Box x={0.38} y={-0.66} w={0.52} h={0.09} fill={PAL.krem2} r={0.045} line={null} />
      <Dot x={0.64} y={-0.52} r={0.07} fill={PAL.sun} />
      <Box x={0.44} y={-0.12} w={0.16} h={0.2} fill={PAL.krem2} r={0.04} line={null} />

    </g>
  );
};

/* ---------------------------------------------------------------- peta penampang */
const Dunia: React.FC<{
  sDasar: number;
  sBak: number;
  sKerak: number;
  sPenuh: number;
  sKedap: number;
  sJarak: number;
  sResap: number;
  sBakteri: number;
  sTahun: number;
  sSedot: number;
  sCair: number;
  z: number;
}> = ({sDasar, sBak, sKerak, sPenuh, sKedap, sJarak, sResap, sBakteri, sTahun, sSedot, sCair, z}) => {
  const t = useSec();
  const settle = useTween(sDasar, 1.3, ease.inOut);
  const up = useTween(sKerak, 1.3, ease.out);
  const full = useTween(sPenuh, 1.5, ease.inOut);
  const yKerak = lerp(LUMPUR - 0.12 - 1.1 * up, 0.0, full);
  const hKerak = 0.26 + 1.05 * full;
  const kedap = clamp((t - sKedap) / 0.4) * clamp((sJarak + 0.8 - t) / 0.4);
  const kerakLbl = clamp((t - sKerak) / 0.3) * clamp((sCair + 0.5 - t) / 0.3);
  const dim = clamp((t - sJarak) / 0.45) * clamp((sTahun + 0.4 - t) / 0.4);
  const murky = useTween(sBakteri, 1.2, ease.inOut);

  const OUT = [
    [TANK.r, 0.8],
    [3.45, 0.8],
    [3.45, RESAP.top + 0.03],
  ];

  return (
    <g>
      {/* ---- tanah */}
      <rect x={-40} y={G} width={80} height={40} fill={PAL.teal} />
      <rect x={-40} y={G} width={80} height={0.52} fill={PAL.krem2} />
      <line x1={-40} y1={G} x2={40} y2={G} stroke={PAL.ink} strokeWidth={L} />
      <line x1={-40} y1={G + 0.52} x2={40} y2={G + 0.52} stroke={PAL.ink} strokeWidth={LT} opacity={0.2} />
      <line x1={-40} y1={1.9} x2={40} y2={1.9} stroke={PAL.ink} strokeWidth={LT} opacity={0.1} strokeDasharray="0.5 0.34" />
      <line x1={-40} y1={4.4} x2={40} y2={4.4} stroke={PAL.ink} strokeWidth={LT} opacity={0.14} />
      <line x1={-40} y1={6.1} x2={40} y2={6.1} stroke={PAL.ink} strokeWidth={LT} opacity={0.1} strokeDasharray="0.5 0.34" />
      {/* batu di dalam tanah */}
      {[
        [-11.4, 1.9],
        [-9.6, 3.4],
        [-8.2, 2.6],
        [-6.4, 4.0],
        [-5.2, 2.2],
        [-4.6, 1.7],
        [-6.9, 5.6],
        [-2.6, 4.4],
        [-1.0, 5.6],
        [-3.9, 6.3],
        [0.4, 4.9],
        [2.4, 5.7],
        [3.2, 3.4],
        [4.6, 4.6],
        [5.6, 4.2],
        [7.4, 5.2],
        [8.4, 3.0],
        [10.2, 4.4],
        [11.6, 1.9],
        [12.8, 4.6],
        [13.9, 2.8],
        [9.1, 6.1],
        [6.4, 6.8],
        [-8.6, 6.6],
      ].map(([px, py], i) => (
        <Dot key={"b" + i} x={px} y={py} r={0.08 + 0.07 * random("bs" + i)} fill={PAL.krem2} line={null} opacity={0.85} />
      ))}

      {/* ---- rumput permukaan */}
      {[-9.4, -8.2, -5.1, -4.4, 3.1, 3.7, 8.2, 8.9, 11.4, 12.3].map((x, i) => (
        <Rumput key={"r" + i} x={x} seed={"g" + i} />
      ))}

      {/* ---- pohon kiri */}
      <Box x={-7.2} y={-2.0} w={0.32} h={2.0} fill={PAL.krem2} r={0.06} />
      <Dot x={-7.05} y={-2.5} r={0.95} fill={PAL.teal} />
      <Dot x={-6.2} y={-2.9} r={0.62} fill={PAL.teal} />

      {/* ---- rumah (belah samping) */}
      {/* dinding rumah pakai krem2 (lebih gelap dari langit krem) supaya siluetnya tidak menyatu dengan latar */}
      <Box x={-3.9} y={-2.95} w={6.6} h={2.95} fill={PAL.krem2} r={0.04} shadow={0.12} />
      <Poly pts={[[-4.35, -2.9], [-0.5, -4.05], [3.0, -2.9]]} fill={PAL.koral} shadow={0.12} />
      <Box x={-2.7} y={-2.0} w={0.85} h={2.0} fill={PAL.ink} r={0.05} line={null} />
      <Dot x={-2.1} y={-1.0} r={0.05} fill={PAL.sun} line={null} />
      <Box x={0.1} y={-2.55} w={1.15} h={0.95} fill={PAL.sun} shadow={0.05} />
      <line x1={0.68} y1={-2.5} x2={0.68} y2={-1.65} stroke={PAL.ink} strokeWidth={0.04} />
      <line x1={0.15} y1={-2.08} x2={1.2} y2={-2.08} stroke={PAL.ink} strokeWidth={0.04} />

      {/* pipa dari rumah ke tangki (berhenti di bibir tangki, jangan tertutup badan tangki) */}
      <Pipe pts={[[-1.45, -0.02], [-1.45, TANK.top + 0.05]]} w={0.3} color={PAL.teal} />
      {/* kloset di dalam rumah (potongan), jadi jelas dari mana isinya datang */}
      <g transform="translate(-1.45,-0.36) scale(0.42)">
        <Kloset2 start={0.2} simple />
      </g>

      {/* ---- tangki septik (dinding dibelah, isi terlihat) */}
      <Box x={TANK.l} y={TANK.top} w={TANK.r - TANK.l} h={TANK.bot - TANK.top} fill={PAL.krem2} r={0.12} shadow={0.1} />
      {/* rongga di dalam tangki: krem polos, supaya dinding beton terbaca */}
      <rect
        x={TANK.l + WALL}
        y={TANK.top + 0.16}
        width={TANK.r - TANK.l - 2 * WALL}
        height={TANK.bot - WALL - TANK.top - 0.16}
        fill={PAL.krem}
      />
      <rect x={TANK.l + WALL} y={AIR} width={TANK.r - TANK.l - 2 * WALL} height={LUMPUR - AIR} fill={PAL.sun} />
      {/* permukaan cairan: garis level + riak, supaya tidak terbaca sebagai blok warna */}
      <line
        x1={TANK.l + WALL}
        y1={AIR}
        x2={TANK.r - WALL}
        y2={AIR}
        stroke={PAL.ink}
        strokeWidth={LT}
        opacity={0.4}
      />
      <Riak x1={TANK.l + WALL + 0.1} x2={TANK.r - WALL - 0.1} y={AIR + 0.3} n={7} />
      <Riak x1={TANK.l + WALL + 0.1} x2={TANK.r - WALL - 0.1} y={AIR + 0.62} n={5} opacity={0.38} />
      <Riak x1={TANK.l + WALL + 0.1} x2={TANK.r - WALL - 0.1} y={AIR + 0.92} n={6} opacity={0.3} />
      <rect
        x={TANK.l + WALL}
        y={LUMPUR}
        width={TANK.r - TANK.l - 2 * WALL}
        height={TANK.bot - WALL - LUMPUR}
        fill={PAL.koral}
      />
      {/* partikel lumpur yang mengendap */}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = useSpringAt(sDasar + 0.08 * i);
        const x = lerp(-2.0, 1.0, random("ex" + i));
        const y = lerp(1.0, LUMPUR + 0.12, settle) + 0.05 * Math.sin(t * 3 + i);
        return <Dot key={"e" + i} x={x} y={y} r={Math.max(p * (0.13 + 0.06 * random("es" + i)), 0.0001)} fill={PAL.koral} />;
      })}
      {/* bakteri di dalam air */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Bakteri2
          key={"bk" + i}
          start={sBak + 0.09 * i}
          x={lerp(-2.0, 1.2, random("bx" + i))}
          y0={LUMPUR - 0.2}
          y1={AIR + 0.15}
          seed={"tk" + i}
          color={i % 2 ? PAL.koral : PAL.pink}
        />
      ))}
      {/* kerak terapung: baru muncul saat dibahas, naik ke permukaan lalu menebal kalau penuh */}
      {t >= sKerak - 0.05 ? (
        <rect
          x={TANK.l + WALL}
          y={yKerak}
          width={TANK.r - TANK.l - 2 * WALL}
          height={hKerak}
          fill={PAL.pink}
          stroke={PAL.ink}
          strokeWidth={LT}
        />
      ) : null}
      {t >= sKerak - 0.05 ? (
        <line
          x1={TANK.l + WALL}
          y1={yKerak + 0.12}
          x2={TANK.r - WALL}
          y2={yKerak + 0.12}
                    stroke={PAL.koral}
          strokeWidth={LT}
          opacity={0.65}
        />
      ) : null}
      {/* label KERAK duduk tepat di atas lapisannya (bukan melayang di langit), jadi jelas apa yang ditunjuk */}
      {kerakLbl > 0.01 ? (
        <g opacity={kerakLbl}>
          <Tag x={0.62} y={0.52} z={z} text="KERAK" size={34} bg={PAL.pink} />
        </g>
      ) : null}

      {/* dinding + bibir atas */}
      <rect x={TANK.l} y={TANK.top + 0.18} width={WALL} height={TANK.bot - TANK.top - 0.36 - WALL} fill={PAL.krem2} />
      <rect x={TANK.r - WALL} y={TANK.top + 0.18} width={WALL} height={TANK.bot - TANK.top - 0.36 - WALL} fill={PAL.krem2} />
      <Box x={TANK.l - 0.12} y={TANK.top} w={WALL + 0.24} h={0.2} fill={PAL.krem} r={0.04} />
      <Box x={TANK.r - WALL - 0.12} y={TANK.top} w={WALL + 0.24} h={0.2} fill={PAL.krem} r={0.04} />
      <Box x={TANK.l} y={TANK.bot - WALL} w={TANK.r - TANK.l} h={WALL} fill={PAL.krem2} r={0.06} />
      {/* lubang periksa (di kanan, jauh dari kloset, supaya selang sedot tidak menembus kloset) */}
      <Box x={0.9} y={TANK.top - 0.22} w={1.1} h={0.26} fill={PAL.krem} r={0.06} shadow={0.05} />
      {/* garis "wajib kedap" */}
      {kedap > 0.01 ? (
        <rect
          x={TANK.l - 0.22}
          y={TANK.top - 0.3}
          width={TANK.r - TANK.l + 0.44}
          height={TANK.bot - TANK.top + 0.5}
          rx={0.16}
          fill="none"
          stroke={PAL.sun}
          strokeWidth={0.16}
          opacity={kedap}
        />
      ) : null}

      {/* ---- pipa keluar + bidang resapan */}
      <Pipe pts={OUT} w={0.34} />
      <Box x={RESAP.l} y={RESAP.top} w={RESAP.r - RESAP.l} h={RESAP.bot - RESAP.top} fill={PAL.krem2} r={0.1} shadow={0.08} />
      <rect x={RESAP.l + 0.12} y={RESAP.top + 0.12} width={RESAP.r - RESAP.l - 0.24} height={RESAP.bot - RESAP.top - 0.24} fill={PAL.krem} />
      {/* kerikil: batu kecil di dalam kotak resapan */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <Dot
          key={"gr" + i}
          x={lerp(RESAP.l + 0.3, RESAP.r - 0.3, random("gpx" + i))}
          y={lerp(RESAP.top + 0.2, RESAP.bot - 0.2, random("gpy" + i))}
          r={0.095}
          fill={PAL.teal}
          line={null}
        />
      ))}
      {/* rumpun penanda di atas bidang resapan */}
      {[4.4, 5.2, 6.0, 6.8].map((x, i) => (
        <Rumput key={"rr" + i} x={x} seed={"fr" + i} />
      ))}
      {/* tetesan merembes */}
      {t >= sResap
        ? [0, 1, 2].map((i) => {
            const u = ((t - sResap) * 0.5 + i * 0.33) % 1;
            return <Dot key={"dr" + i} x={4.7 + i * 0.8} y={RESAP.bot + 0.55 * u} r={0.1} fill={PAL.teal} line={null} />;
          })
        : null}
      {/* aliran di dalam pipa keluar */}
      {t >= sResap
        ? [0, 1, 2, 3].map((i) => {
            const u = (t * 0.5 + i * 0.25) % 1;
            const [px, py] = along(OUT, u);
            const solid = t >= sPenuh && i % 2 === 0;
            return <Dot key={"of" + i} x={px} y={py} r={0.085} fill={solid ? PAL.koral : PAL.sun} line={null} />;
          })
        : null}

      {/* ---- sumur air */}
      <rect x={SUMUR.l} y={SUMUR.top} width={SUMUR.r - SUMUR.l} height={SUMUR.bot - SUMUR.top} fill={PAL.krem2} />
      <rect
        x={SUMUR.l + 0.12}
        y={AIRSUMUR}
        width={SUMUR.r - SUMUR.l - 0.24}
        height={SUMUR.bot - 0.12 - AIRSUMUR}
        fill={PAL.sun}
      />
      {murky > 0.01 ? (
        <rect
          x={SUMUR.l + 0.12}
          y={AIRSUMUR}
          width={SUMUR.r - SUMUR.l - 0.24}
          height={SUMUR.bot - 0.12 - AIRSUMUR}
          fill={PAL.koral}
          opacity={0.35 * murky}
        />
      ) : null}
      {[0.3, 1.35, 2.4].map((y, i) => (
        <line key={"sg" + i} x1={SUMUR.l + 0.1} y1={y} x2={SUMUR.r - 0.1} y2={y} stroke={PAL.ink} strokeWidth={LT} opacity={0.22} />
      ))}
      <rect
        x={SUMUR.l}
        y={SUMUR.top}
        width={SUMUR.r - SUMUR.l}
        height={SUMUR.bot - SUMUR.top}
        rx={0.1}
        fill="none"
        stroke={PAL.ink}
        strokeWidth={L}
      />
      {/* bibir sumur: dua lapis beton, supaya jelas ini sumur dan bukan tabung */}
      <Box x={SUMUR.l - 0.26} y={SUMUR.top - 0.3} w={SUMUR.r - SUMUR.l + 0.52} h={0.24} fill={PAL.krem} r={0.06} shadow={0.07} />
      <Box x={SUMUR.l - 0.14} y={SUMUR.top - 0.08} w={SUMUR.r - SUMUR.l + 0.28} h={0.2} fill={PAL.krem2} r={0.04} shadow={0.05} />
      {/* tali + ember yang tergantung di dalam sumur */}
      {(() => {
        const cx = (SUMUR.l + SUMUR.r) / 2;
        const by = SUMUR.top + 1.06 + 0.06 * Math.sin(t * 1.6);
        return (
          <g>
            <line x1={cx} y1={SUMUR.top - 0.16} x2={cx} y2={by - 0.02} stroke={PAL.ink} strokeWidth={0.035} />
            <path
              d={`M ${cx - 0.24} ${by + 0.03} Q ${cx} ${by - 0.24} ${cx + 0.24} ${by + 0.03}`}
              fill="none"
              stroke={PAL.ink}
              strokeWidth={0.035}
            />
            <Box x={cx - 0.25} y={by} w={0.5} h={0.36} fill={PAL.krem} r={0.05} />
            <line x1={cx - 0.25} y1={by + 0.12} x2={cx + 0.25} y2={by + 0.12} stroke={PAL.ink} strokeWidth={0.025} opacity={0.35} />
          </g>
        );
      })()}
      {/* label sumur, supaya garis 10 meter punya tujuan yang jelas */}
      <Tag x={11.5} y={0.35} z={z} text="SUMUR" size={40} bg={PAL.krem} />
      {/* bakteri masuk ke sumur */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Bakteri2
          key={"wb" + i}
          start={sBakteri + 0.12 * i}
          x={(SUMUR.l + SUMUR.r) / 2 + (random("wx" + i) - 0.5) * 0.7}
          y0={SUMUR.bot - 0.4}
          y1={AIRSUMUR + 0.1}
          seed={"wl" + i}
          color={PAL.koral}
          size={0.13}
        />
      ))}

      {/* ---- selang penyedot */}
      <Sedot2 sSedot={sSedot} />

      {/* ---- garis ukur 10 meter */}
      {dim > 0.01 ? (
        <g opacity={dim}>
          <line x1={5.6} y1={-0.9} x2={SUMUR.l - 0.05} y2={-0.9} stroke={PAL.ink} strokeWidth={0.07} />
          {[5.6, SUMUR.l - 0.05].map((x, i) => (
            <line key={"t" + i} x1={x} y1={-1.3} x2={x} y2={-0.5} stroke={PAL.ink} strokeWidth={0.07} />
          ))}
          <polygon points="5.6,-0.9 6.15,-0.66 6.15,-1.14" fill={PAL.ink} />
          <polygon points={`${SUMUR.l - 0.05},-0.9 ${SUMUR.l - 0.6},-0.66 ${SUMUR.l - 0.6},-1.14`} fill={PAL.ink} />
          <line x1={7.4} y1={-0.92} x2={7.4} y2={-1.5} stroke={PAL.ink} strokeWidth={0.05} />
          <Tag x={7.4} y={-2.0} z={z} text="10 meter" size={54} />
        </g>
      ) : null}
    </g>
  );
};

const Sedot2: React.FC<{sSedot: number}> = ({sSedot}) => {
  const t = useSec();
  const down = useTween(sSedot - 0.35, 0.9, ease.out);
  const pop = useSpringAt(sSedot - 0.3);
  if (down <= 0.001) return null;
  // Selang masuk lewat lubang periksa: pangkalnya di pelat lubang, tidak melayang di atas tanah.
  const x = 1.45;
  const yTop = TANK.top + 0.03;
  const yHead = lerp(TANK.top + 0.62, LUMPUR + 0.02, down);
  return (
    <g opacity={clamp(pop * 2)}>
      <Pipe pts={[[x, yTop], [x, yHead]]} w={0.3} />
      {/* ring di badan selang: memberi kesan selang lentur, bukan tiang */}
      {[0.28, 0.58, 0.88].map((u, i) => (
        <line
          key={"sr" + i}
          x1={x - 0.16}
          y1={lerp(yTop + 0.12, yHead - 0.12, u)}
          x2={x + 0.16}
          y2={lerp(yTop + 0.12, yHead - 0.12, u)}
          stroke={PAL.ink}
          strokeWidth={LT}
          opacity={0.4}
        />
      ))}
      {/* kepala penyedot: lebar dan gelap, jadi langsung terbaca sebagai alat sedot */}
      <Box x={x - 0.44} y={yHead} w={1.0} h={0.28} fill={PAL.ink} r={0.08} line={null} />
      <Box x={x - 0.3} y={yHead + 0.22} w={0.72} h={0.1} fill={PAL.ink} r={0.05} line={null} opacity={0.8} />
      {/* isi tangki tersedot naik lewat selang (bukan turun) */}
      {[0, 1, 2, 3].map((i) => {
        const u = (t * 0.8 + i * 0.25) % 1;
        return (
          <Dot key={"sd" + i} x={x} y={lerp(yHead - 0.08, yTop + 0.22, u)} r={0.085} fill={PAL.pink} line={null} opacity={0.9} />
        );
      })}
    </g>
  );
};

/* ---------------------------------------------------------------- teks */
const StickerInner: React.FC<{from: number; top: number; text: string; bg: string}> = ({from, top, text, bg}) => {
  const p = useSpringAt(from);
  return (
    <div style={{position: "absolute", left: 0, top, width: W, display: "flex", justifyContent: "center"}}>
      <div
        style={{
          background: bg,
          color: PAL.ink,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: fit(text, 76, 820),
          padding: "10px 40px",
          borderRadius: 999,
          whiteSpace: "nowrap",
          boxShadow: `0 8px 0 ${PAL.ink}`,
          transform: `scale(${Math.max(p, 0.0001)}) rotate(${(1 - clamp(p)) * -5}deg)`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Sticker: React.FC<{from: number; to: number; top: number; text: string; bg: string}> = ({from, to, top, text, bg}) => (
  <Show from={from} to={to} fade={0.1}>
    <StickerInner from={from} top={top} text={text} bg={bg} />
  </Show>
);

const Sumber: React.FC = () => (
  <div style={{position: "absolute", top: 1300, left: 0, width: W, display: "flex", justifyContent: "center"}}>
    <div
      style={{
        fontFamily: FONT,
        fontSize: 32,
        fontWeight: 700,
        color: PAL.ink,
        background: "rgba(247,241,226,0.88)",
        padding: "6px 20px",
        borderRadius: 999,
      }}
    >
      Sumber angka: SNI 2398:2017
    </div>
  </div>
);

/* ---------------------------------------------------------------- video utama */
const Video: React.FC = () => {
  const t = useSec();

  const sHook = at("perginya isi klosetmu");
  const sNih = at("di bawah rumahmu");
  const sTank = at("tangki septik");
  const sDasar = at("kotoran mengendap");
  const sBak = at("diurai bakteri");
  const sKerak = at("Yang naik ke atas");
  const sCair = at("tetap cair");
  const sResap = at("merembes keluar");
  const sBidang = at("bidang resapan");
  const sSyarat = at("Tapi ada syaratnya");
  const sKedap = at("harus kedap");
  const sJarak = at("sepuluh meter");
  const sTahun = at("Tiap dua sampai lima tahun");
  const sSedot = at("lumpurnya juga wajib disedot");
  const sKalau = at("Kalau tidak");
  const sPenuh = at("tangki penuh");
  const sBakteri = at("kemasukan bakteri");

  const keys: C2[] = [
    {t: 0, x: 0.1, y: 0.15, z: 340},
    {t: sHook + 0.2, x: 0.1, y: 0.15, z: 370},
    {t: sNih - 0.5, x: 0.1, y: 0.15, z: 372},
    {t: sNih, x: -0.6, y: -0.5, z: 112},
    {t: sTank + 0.3, x: -0.4, y: 1.25, z: 155},
    {t: sDasar + 0.4, x: -0.3, y: 1.65, z: 172},
    {t: sBak + 0.4, x: -0.1, y: 1.5, z: 172},
    {t: sKerak + 0.4, x: -0.2, y: 1.2, z: 160},
    {t: sCair + 0.1, x: -0.15, y: 1.5, z: 172},
    {t: sResap - 0.35, x: 4.6, y: 1.75, z: 195},
    {t: sBidang + 0.3, x: 5.4, y: 2.0, z: 215},
    {t: sSyarat + 0.1, x: 7.2, y: 2.0, z: 150},
    {t: sKedap + 0.4, x: -0.3, y: 1.2, z: 155},
    {t: sJarak - 0.25, x: 7.4, y: 1.0, z: 105},
    {t: sJarak + 1.4, x: 7.4, y: 1.0, z: 105},
    {t: sTahun - 0.3, x: -0.2, y: 1.2, z: 145},
    {t: sSedot + 0.3, x: -0.3, y: 1.5, z: 160},
    {t: sKalau - 0.15, x: -0.2, y: 1.2, z: 145},
    {t: sPenuh + 0.5, x: -0.2, y: 1.0, z: 140},
    {t: sBakteri - 0.3, x: 9.9, y: 2.3, z: 180},
    {t: sBakteri + 1.4, x: 9.9, y: 2.5, z: 195},
  ];

  const sh = useShake(sTank, 0.45, 0.4);
  const sh2 = useShake(sBakteri, 0.5, 0.3);
  const c = card2(t, keys);
  const cam: C2 = {
    t,
    x: c.x + 0.35 * (sh[0] + sh2[0]) + 0.05 * Math.sin(t * 0.6),
    y: c.y + 0.35 * (sh[1] + sh2[1]) + 0.04 * Math.cos(t * 0.47),
    z: c.z + 0.35 * sh[2],
  };

  return (
    <>
      <Show from={-1} to={sNih - 0.5} fade={0.2}>
        <Scene2D cam={{t, x: 0.1, y: 0.15, z: lerp(340, 372, clamp(t / Math.max(sHook, 0.1)))}}>
          <Kloset2 start={0.05} />
        </Scene2D>
      </Show>

      <Show from={sNih - 0.6} to={Infinity} fade={0.3}>
        <Scene2D cam={cam}>
          <Dunia
            sDasar={sDasar}
            sBak={sBak}
            sKerak={sKerak}
            sPenuh={sPenuh}
            sKedap={sKedap}
            sJarak={sJarak}
            sResap={sResap}
            sBakteri={sBakteri}
            sTahun={sTahun}
            sSedot={sSedot}
            sCair={sCair}
            z={cam.z}
          />
        </Scene2D>
      </Show>

      <Grain opacity={0.12} vignette={0.2} />

      <Show from={0.1} to={sNih - 0.55} fade={0.15}>
        <div style={{position: "absolute", top: 220, left: 0, width: W, display: "flex", justifyContent: "center"}}>
          <WordPop
            text="KE MANA PERGI?"
            at={0.12}
            color={PAL.ink}
            style={{fontFamily: FONT, fontWeight: 800, fontSize: fit("KE MANA PERGI?", 122, 900), textAlign: "center"}}
          />
        </div>
      </Show>

      <Sticker from={sTank} to={sDasar - 0.15} top={300} text="TANGKI SEPTIK" bg={PAL.sun} />
      <Sticker from={sDasar} to={sBak - 0.15} top={1160} text="MENGENDAP" bg={PAL.koral} />
      <Sticker from={sBak} to={sKerak - 0.15} top={300} text="BAKTERI TANPA OKSIGEN" bg={PAL.teal} />
      <Sticker from={sCair} to={sResap + 0.2} top={300} text="TETAP CAIR" bg={PAL.sun} />
      <Sticker from={sBidang} to={sSyarat - 0.1} top={300} text="BIDANG RESAPAN" bg={PAL.teal} />
      <Sticker from={sKedap} to={sJarak - 0.2} top={300} text="WAJIB KEDAP" bg={PAL.pink} />
      <Show from={sJarak} to={sTahun - 0.15} fade={0.2}>
        <Sumber />
      </Show>
      <Sticker from={sSedot - 0.3} to={sKalau - 0.1} top={300} text="SEDOT TIAP 2-5 TAHUN" bg={PAL.koral} />
      <Show from={sSedot} to={sKalau - 0.15} fade={0.2}>
        <Sumber />
      </Show>
      <Sticker from={sPenuh} to={sBakteri - 0.4} top={300} text="TANGKI PENUH" bg={PAL.koral} />
      <Sticker from={sBakteri - 0.3} to={999} top={1120} text="AIR SUMUR KENA BAKTERI" bg={PAL.koral} />

      <Sfx kind="pop" at={sNih - 0.5} />
      <Sfx kind="impact" at={sTank} />
      <Sfx kind="whoosh" at={sResap - 0.3} />
      <Sfx kind="tick" at={sJarak} />
      <Sfx kind="impact" at={sBakteri - 0.1} />

      <Flash at={sNih - 0.12} color={PAL.krem} dur={0.26} />
      <Flash at={sJarak - 0.12} color={PAL.krem} dur={0.26} />
      <Wipe at={sSyarat - 0.25} dur={0.5} dir="left" color={PAL.teal} />
      <Flash at={sKalau - 0.1} color={PAL.koral} dur={0.3} peak={0.65} />
    </>
  );
};

export default Video;
