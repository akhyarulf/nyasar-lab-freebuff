// KIT NYASAR LAB (3D): perkakas untuk videos/<slug>/Video.tsx.
// Semua video Nyasar Lab adalah 3D low-poly. Kit ini menyediakan panggung 3D (cahaya + kamera),
// gerak kamera dari waktu, muncul dengan pegas, material datar, dan palet warna channel.
import React from "react";
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import {loadFont} from "@remotion/google-fonts/Poppins";
import {locatePhrase} from "./engine/timing.mjs";
import {FPS, H, W} from "./engine/config";
import {getTimeline} from "./engine/store";
import type {Word} from "./engine/store";

export {W, H, FPS};

// ---------------------------------------------------------------- font
const {fontFamily} = loadFont("normal", {weights: ["500", "600", "700", "800"], subsets: ["latin"]});
export const FONT = `${fontFamily}, 'Segoe UI', system-ui, sans-serif`;

/** Palet inti Nyasar Lab. Pakai ini, jangan menulis hex sendiri. */
export const PAL = {
  ink: "#2B2A4C",
  krem: "#FFF4E0",
  krem2: "#FFE6BD",
  koral: "#FF6B5B",
  teal: "#1FA99B",
  sun: "#FFC145",
  pink: "#F6A6B2",
};

// ---------------------------------------------------------------- opsi video (export const meta)
export type SubtitleOptions = {
  top?: number; // jarak dari atas (px). Bawaan 1390.
  bottom?: number; // kalau diisi, dipakai menggantikan top
  maxWidth?: number;
  size?: number;
  weight?: number;
  color?: string;
  accent?: string; // warna kata yang sedang diucapkan
  bg?: string; // warna kotak; "none" untuk tanpa kotak
  radius?: number;
  maxWords?: number; // kata per baris subtitle
};

export type WatermarkOptions = {
  position?: "top-right" | "top-left" | "bottom-right" | "bottom-left";
  size?: number;
  opacity?: number;
};

export type Meta = {
  tailSec?: number; // detik hening setelah suara selesai (bawaan 3)
  subtitles?: false | SubtitleOptions; // false = matikan subtitle otomatis
  watermark?: false | WatermarkOptions; // false = matikan logo kecil
};

// ---------------------------------------------------------------- waktu dari naskah
const notFound = (fn: string, phrase: string, nth: number) =>
  new Error(
    `${fn}("${phrase}"${nth > 1 ? ", " + nth : ""}): frasa tidak ditemukan di naskah.txt ` +
      `(kemunculan ke-${nth}). Frasa harus sama persis dengan kata di naskah, tanpa peduli huruf besar/kecil dan tanda baca.`
  );

/** Detik saat frasa mulai diucapkan. nth = kemunculan ke berapa (bawaan 1). Panggil di dalam komponen. */
export const at = (phrase: string, nth = 1): number => {
  const hit = locatePhrase(getTimeline().words, phrase, nth);
  if (!hit) throw notFound("at", phrase, nth);
  return hit.start;
};

/** Detik saat frasa selesai diucapkan. */
export const atEnd = (phrase: string, nth = 1): number => {
  const hit = locatePhrase(getTimeline().words, phrase, nth);
  if (!hit) throw notFound("atEnd", phrase, nth);
  return hit.end;
};

// ---------------------------------------------------------------- waktu dan gerak
export const useSec = (): number => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};

export const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));

export const ease = {
  linear: (t: number) => t,
  out: Easing.out(Easing.cubic),
  in: Easing.in(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
  back: Easing.out(Easing.back(1.7)),
  bounce: Easing.out(Easing.bounce),
};

/** Nilai 0..1 yang naik mulai detik `startSec` selama `durSec`. Hook: panggil di tingkat atas komponen. */
export const useTween = (startSec: number, durSec = 0.6, easing: (t: number) => number = ease.out): number => {
  const t = useSec();
  return easing(clamp((t - startSec) / Math.max(durSec, 0.001)));
};

/** Nilai pegas (0 sampai sekitar 1, sedikit melenting) mulai detik `startSec`. Hook. */
export const useSpringAt = (
  startSec: number,
  config: {damping?: number; stiffness?: number; mass?: number} = {damping: 14, stiffness: 140}
): number => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - startSec * fps, fps, config});
};

// ---------------------------------------------------------------- komponen dasar
/** Lapisan layar penuh yang hanya tampil antara detik `from` dan `to` (dengan fade). */
export const Show: React.FC<{
  from?: number;
  to?: number;
  fade?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({from = 0, to = Infinity, fade = 0.25, style, children}) => {
  const t = useSec();
  if (t < from || t > to + fade) return null;
  const fin = clamp((t - from) / Math.max(fade, 0.001));
  const fout = to === Infinity ? 1 : clamp(1 - (t - to) / Math.max(fade, 0.001));
  return (
    <div style={{position: "absolute", left: 0, top: 0, width: W, height: H, opacity: Math.min(fin, fout), ...style}}>
      {children}
    </div>
  );
};

/** Muncul dengan efek pegas mulai detik `start` (untuk elemen HTML). */
export const Pop: React.FC<{
  start: number;
  from?: "bottom" | "top" | "left" | "right" | "none";
  dist?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({start, from = "bottom", dist = 40, style, children}) => {
  const p = useSpringAt(start);
  const dx = from === "left" ? -(1 - p) * dist : from === "right" ? (1 - p) * dist : 0;
  const dy = from === "top" ? -(1 - p) * dist : from === "bottom" ? (1 - p) * dist : 0;
  return (
    <div style={{opacity: Math.min(1, p * 1.5), transform: `translate(${dx}px, ${dy}px) scale(${0.92 + 0.08 * p})`, ...style}}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- 3D
type V3 = [number, number, number];

/** Material datar: warna solid + flatShading (tampilan low-poly). Pakai untuk SEMUA benda 3D. */
export const Mat: React.FC<{color: string; opacity?: number}> = ({color, opacity = 1}) => (
  <meshStandardMaterial color={color} flatShading roughness={1} metalness={0} transparent={opacity < 1} opacity={opacity} />
);

/**
 * Panggung 3D: latar solid, satu cahaya ambient + satu directional, kanvas 1080x1920.
 * Taruh <Rig> dan semua benda 3D sebagai anak. Teks HTML (Show, Pop, div) dipasang SETELAH <Scene3D>, bukan di dalamnya.
 */
export const Scene3D: React.FC<{
  bg: string;
  fov?: number;
  camera?: V3;
  children?: React.ReactNode;
}> = ({bg, fov = 40, camera = [0, 1.2, 12], children}) => (
  <AbsoluteFill style={{background: bg}}>
    <ThreeCanvas width={W} height={H} camera={{fov, position: camera}}>
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 8, 6]} intensity={1.4} />
      {children}
    </ThreeCanvas>
  </AbsoluteFill>
);

export type CamKey = {t: number; pos?: V3; look?: V3; fov?: number};

/** Posisi di lingkaran: titik kamera yang mengorbit titik `center` pada sudut `angle` (radian). */
export const orbit = (angle: number, radius: number, height: number, center: V3 = [0, 0, 0]): V3 => [
  center[0] + Math.sin(angle) * radius,
  center[1] + height,
  center[2] + Math.cos(angle) * radius,
];

/**
 * Kamera 3D yang digerakkan dari waktu (tanpa useFrame). Tiap key = posisi kamera (pos), titik yang dipandang (look),
 * dan sudut pandang (fov) pada detik t. Di antara dua key bergerak halus. Nilai yang tidak diisi mengikuti key sebelumnya.
 * Atau pakai `fn`: fungsi dari detik ke {pos, look, fov} untuk gerak bebas (misalnya orbit).
 * Letakkan di dalam <Scene3D>.
 */
export const Rig: React.FC<{
  keys?: CamKey[];
  fn?: (t: number) => {pos: V3; look: V3; fov?: number};
  easing?: (t: number) => number;
}> = ({keys = [], fn, easing = ease.inOut}) => {
  const t = useSec();
  const {camera} = useThree();
  let pos: V3 = [0, 1.2, 12];
  let look: V3 = [0, 1, 0];
  let fov: number | undefined;
  if (fn) {
    const r = fn(t);
    pos = r.pos;
    look = r.look;
    fov = r.fov;
  } else if (keys.length) {
    const ks = [...keys].sort((a, b) => a.t - b.t);
    const ts: number[] = [];
    const P: V3[] = [];
    const L: V3[] = [];
    const F: number[] = [];
    ks.forEach((k, i) => {
      ts.push(i > 0 && k.t <= ts[i - 1] ? ts[i - 1] + 0.001 : k.t);
      P.push(k.pos ?? (i > 0 ? P[i - 1] : pos));
      L.push(k.look ?? (i > 0 ? L[i - 1] : look));
      F.push(k.fov ?? (i > 0 ? F[i - 1] : 40));
    });
    const v = (arr: number[]): number =>
      arr.length === 1 ? arr[0] : interpolate(t, ts, arr, {easing, extrapolateLeft: "clamp", extrapolateRight: "clamp"});
    pos = [v(P.map((p) => p[0])), v(P.map((p) => p[1])), v(P.map((p) => p[2]))];
    look = [v(L.map((p) => p[0])), v(L.map((p) => p[1])), v(L.map((p) => p[2]))];
    fov = v(F);
  }
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  const pc = camera as any;
  if (fov != null && pc.isPerspectiveCamera && Math.abs(pc.fov - fov) > 0.001) {
    pc.fov = fov;
    pc.updateProjectionMatrix();
  }
  return null;
};

/** Memunculkan benda 3D dengan pegas (membesar dari nol, sedikit melenting) mulai detik `start`. Anak boleh banyak mesh. */
export const Pop3: React.FC<{
  start: number;
  position?: V3;
  rotation?: V3;
  scale?: number;
  children?: React.ReactNode;
}> = ({start, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, children}) => {
  const p = useSpringAt(start);
  const s = Math.max(p * scale, 0.0001);
  return (
    <group position={position} rotation={rotation} scale={s} visible={p > 0.001}>
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- bantuan teks
/** Ukuran font yang mengecil otomatis supaya teks muat di lebar tertentu. k = perkiraan lebar huruf per ukuran font. */
export const fit = (text: string, base: number, width: number, k = 0.6): number =>
  Math.min(base, Math.floor(width / Math.max(1, text.length * k)));

// ---------------------------------------------------------------- logo dan subtitle
export const Logo: React.FC<{size?: number; style?: React.CSSProperties}> = ({size = 120, style}) => (
  <Img
    src={staticFile("nyasarlab-logo.png")}
    style={{width: size, height: size, borderRadius: size / 2, objectFit: "cover", ...style}}
  />
);

type Chunk = Word[];

const chunkWords = (ws: Word[], max: number): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: Chunk = [];
  for (const w of ws) {
    cur.push(w);
    const punct = /[.?!,]$/.test(w.text);
    if (cur.length >= max || (punct && cur.length >= 2)) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
  return chunks;
};

/** Subtitle per kelompok kata, kata yang sedang diucapkan disorot. Dipasang otomatis oleh Stage (lihat Meta.subtitles). */
export const Subtitles: React.FC<SubtitleOptions> = ({
  top = 1390,
  bottom,
  maxWidth = 940,
  size = 60,
  weight = 700,
  color = "#FFFFFF",
  accent = "#FFD23F",
  bg = "rgba(0,0,0,0.6)",
  radius = 30,
  maxWords = 4,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const words = getTimeline().words;
  const chunks = React.useMemo(() => chunkWords(words, maxWords), [words, maxWords]);
  let idx = -1;
  for (let i = 0; i < chunks.length; i++) {
    if (t >= chunks[i][0].start) idx = i;
  }
  if (idx < 0) return null;
  const c = chunks[idx];
  if (idx === chunks.length - 1 && t > c[c.length - 1].end + 0.5) return null;
  const since = f - c[0].start * fps;
  const pop = spring({frame: since, fps, config: {damping: 15, stiffness: 200}});
  const boxed = bg !== "none";
  const pos: React.CSSProperties = bottom != null ? {bottom} : {top};
  return (
    <div style={{position: "absolute", left: 0, right: 0, display: "flex", justifyContent: "center", ...pos}}>
      <div
        style={{
          transform: `scale(${0.9 + 0.1 * pop})`,
          opacity: Math.min(1, pop * 2),
          maxWidth,
          textAlign: "center",
          background: boxed ? bg : "transparent",
          padding: boxed ? "18px 34px" : "0",
          borderRadius: radius,
          fontFamily: FONT,
          fontSize: size,
          fontWeight: weight,
          lineHeight: 1.15,
          color,
        }}
      >
        {c.map((w, i) => {
          const on = t >= w.start && t < w.end;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: on ? accent : color,
                transform: `scale(${on ? 1.08 : 1})`,
                marginRight: i < c.length - 1 ? 14 : 0,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
