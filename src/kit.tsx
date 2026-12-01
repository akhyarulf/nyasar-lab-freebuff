// KIT NYASAR LAB (3D): perkakas untuk videos/<slug>/Video.tsx.
// Semua video Nyasar Lab adalah 3D low-poly. Kit ini menyediakan panggung 3D (cahaya + kamera),
// gerak kamera dari waktu, muncul dengan pegas, material datar, dan palet warna channel.
import React from "react";
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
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

export type MusicOptions = {
  volume?: number; // kekuatan musik latar, bawaan 0.12 (selalu jauh di bawah suara)
};

export type Meta = {
  tailSec?: number; // detik hening setelah suara selesai (bawaan 3)
  subtitles?: false | SubtitleOptions; // false = matikan subtitle otomatis
  watermark?: false | WatermarkOptions; // false = matikan logo kecil
  music?: false | MusicOptions; // false = tanpa musik walau music.mp3 ada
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
export const Mat: React.FC<{color: string; opacity?: number; rough?: number}> = ({color, opacity = 1, rough = 0.85}) => (
  <meshStandardMaterial color={color} flatShading roughness={rough} metalness={0} transparent={opacity < 1} opacity={opacity} />
);

/**
 * Benda 3D bergaya ilustrasi: mesh + garis tepi ink + bayangan.
 * `outline` = tebal garis sebagai pecahan ukuran benda (0 = tanpa garis, bawaan 0.04).
 * Pakai untuk benda utama (tangki, rumah, kloset, pipa, sumur). Butiran kecil seperti bakteri,
 * kerikil, dan tetesan cukup <mesh> + <Mat> supaya jumlah mesh tetap wajar.
 */
export const Obj: React.FC<{
  pos?: V3;
  rot?: V3;
  scale?: number | V3;
  color: string;
  opacity?: number;
  outline?: number;
  outlineColor?: string;
  rough?: number;
  shadow?: boolean;
  children?: React.ReactNode;
}> = ({
  pos = [0, 0, 0],
  rot = [0, 0, 0],
  scale = 1,
  color,
  opacity = 1,
  outline = 0.04,
  outlineColor = PAL.ink,
  rough = 0.9,
  shadow = true,
  children,
}) => (
  <group position={pos} rotation={rot} scale={scale}>
    <mesh castShadow={shadow} receiveShadow={shadow}>
      {children}
      <Mat color={color} opacity={opacity} rough={rough} />
    </mesh>
    {outline > 0 && opacity >= 0.99 ? (
      <mesh scale={1 + outline}>
        {children}
        <meshBasicMaterial color={outlineColor} side={THREE.BackSide} />
      </mesh>
    ) : null}
  </group>
);

/**
 * Pipa atau batang yang menyambung dua titik 3D (a ke b). Panjang dan putarannya dihitung otomatis.
 * Pakai untuk pipa, selang, tali, dan lengan yang menghubungkan dua benda.
 */
export const Tube: React.FC<{a: V3; b: V3; r?: number; color: string; outline?: number; shadow?: boolean}> = ({
  a,
  b,
  r = 0.18,
  color,
  outline = 0.08,
  shadow = true,
}) => {
  const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = Math.max(dir.length(), 0.0001);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return (
    <Obj pos={mid} rot={[e.x, e.y, e.z] as V3} color={color} outline={outline} shadow={shadow}>
      <cylinderGeometry args={[r, r, len, 8]} />
    </Obj>
  );
};

// Bayangan: shadow map diaktifkan langsung di renderer (tanpa prop, supaya aman di semua versi).
const GLSetup: React.FC = () => {
  const {gl} = useThree();
  React.useLayoutEffect(() => {
    const g = gl as any;
    g.shadowMap.enabled = true;
    g.shadowMap.type = THREE.PCFSoftShadowMap;
  }, [gl]);
  return null;
};

// Lampu utama: satu cahaya directional yang membuang bayangan, dengan cakupan kamera bayangan.
const KeyLight: React.FC = () => {
  const ref = React.useRef<any>(null);
  React.useLayoutEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024);
    l.shadow.bias = -0.0009;
    l.shadow.normalBias = 0.02;
    l.shadow.radius = 3;
    const c = l.shadow.camera;
    c.left = -14;
    c.right = 14;
    c.top = 14;
    c.bottom = -14;
    c.near = 0.5;
    c.far = 45;
    c.updateProjectionMatrix();
  }, []);
  return <directionalLight ref={ref} position={[6, 10, 8]} intensity={2.0} color={PAL.krem} />;
};

/**
 * Panggung 3D: latar solid, cahaya tiga arah (utama + isi + tepi) dengan bayangan, kanvas 1080x1920.
 * Taruh <Rig> dan semua benda 3D sebagai anak. Teks HTML (Show, Pop, div) dipasang SETELAH <Scene3D>, bukan di dalamnya.
 * `flat` mematikan bayangan dan kembali ke satu lampu datar (untuk video lama).
 */
export const Scene3D: React.FC<{
  bg: string;
  fov?: number;
  camera?: V3;
  flat?: boolean;
  children?: React.ReactNode;
}> = ({bg, fov = 40, camera = [0, 1.2, 12], flat = false, children}) => (
  <AbsoluteFill style={{background: bg}}>
    <ThreeCanvas width={W} height={H} camera={{fov, position: camera}}>
      {!flat && <GLSetup />}
      {!flat && <hemisphereLight args={[PAL.krem, PAL.teal, 0.35]} />}
      <ambientLight intensity={flat ? 0.9 : 0.5} color={PAL.krem} />
      {flat ? (
        <directionalLight position={[4, 8, 6]} intensity={1.4} />
      ) : (
        <>
          <KeyLight />
          <directionalLight position={[-8, 4, 7]} intensity={0.45} color={PAL.teal} />
          <directionalLight position={[-4, 8, -9]} intensity={0.8} color={PAL.sun} />
        </>
      )}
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
  // Perkecil huruf kalau kelompok kata ini kepanjangan, supaya subtitle tidak pernah
  // melewati tepi layar (dulu kalimat panjang terpotong di kanan).
  const inner = maxWidth - (boxed ? 68 : 0);
  const need = (sz: number) => c.reduce((n, w) => n + w.text.length * 0.56 * sz, 0) + (c.length - 1) * sz * 0.3;
  let fs = size;
  while (fs > 26 && need(fs) > inner) fs -= 2;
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
          fontSize: fs,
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
                // Jangan pakai scale: kata yang membesar memakan jarak antar kata sampai
                // terlihat menempel ("perginyaisi"). Naik-turun sedikit saja sudah cukup.
                transform: `translateY(${on ? -fs * 0.05 : 0}px)`,
                marginRight: i < c.length - 1 ? fs * 0.3 : 0,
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

// ================================================================ SUARA

/** Efek suara yang tersedia di public/sfx/ (dibuat sendiri oleh scripts/gen-sfx.mjs). */
export type SfxKind = "pop" | "whoosh" | "tick" | "impact" | "riser";

const SFX_VOLUME: Record<SfxKind, number> = {pop: 0.5, whoosh: 0.55, tick: 0.4, impact: 0.6, riser: 0.4};

/**
 * Efek suara pada detik tertentu, biasanya tepat di kata kunci: <Sfx kind="whoosh" at={s2} />.
 * Musik latar dipasang mesin kalau ada videos/<slug>/music.mp3, jadi jangan pakai <Audio>.
 */
export const Sfx: React.FC<{kind: SfxKind; at: number; volume?: number}> = ({kind, at: t0, volume}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence from={Math.max(0, Math.round(t0 * fps))} layout="none" name={`sfx ${kind}`}>
      <Audio src={staticFile(`sfx/${kind}.wav`)} volume={volume ?? SFX_VOLUME[kind]} />
    </Sequence>
  );
};

// ================================================================ TRANSISI

/** Kilatan warna layar penuh. Cara termurah menyembunyikan potongan tajam antar adegan. */
export const Flash: React.FC<{at: number; dur?: number; color?: string; peak?: number}> = ({
  at: t0,
  dur = 0.24,
  color = "#FFFFFF",
  peak = 0.8,
}) => {
  const t = useSec();
  const u = (t - t0) / Math.max(dur, 0.001);
  if (u < 0 || u > 1) return null;
  return <AbsoluteFill style={{background: color, opacity: Math.sin(Math.PI * u) * peak, pointerEvents: "none"}} />;
};

/**
 * Panel warna yang menyapu layar. Letakkan potongan adegan di tengah sapuan:
 * scene lama menghilang di `at + dur/2`, scene baru muncul di detik yang sama.
 */
export const Wipe: React.FC<{at: number; dur?: number; color?: string; dir?: "left" | "right" | "up" | "down"}> = ({
  at: t0,
  dur = 0.5,
  color = PAL.krem,
  dir = "left",
}) => {
  const t = useSec();
  const u = clamp((t - t0) / Math.max(dur, 0.001));
  if (t < t0 || u > 1) return null;
  const e = ease.inOut(u);
  const tx = dir === "left" ? W - 2 * W * e : dir === "right" ? -W + 2 * W * e : 0;
  const ty = dir === "up" ? H - 2 * H * e : dir === "down" ? -H + 2 * H * e : 0;
  return <AbsoluteFill style={{background: color, transform: `translate(${tx}px, ${ty}px)`, pointerEvents: "none"}} />;
};

/** Getaran kamera mulai detik `at`. Tambahkan hasilnya ke posisi kamera di `Rig fn`. */
export const useShake = (at: number, dur = 0.4, amp = 0.3): [number, number, number] => {
  const t = useSec();
  const dt = t - at;
  if (dt < 0 || dt > dur) return [0, 0, 0];
  const k = Math.pow(1 - dt / dur, 2) * amp;
  return [k * Math.sin(dt * 47), k * Math.sin(dt * 61 + 1.7), k * 0.6 * Math.sin(dt * 37)];
};

// ================================================================ TEKS BERGERAK

const WordIn: React.FC<{word: string; start: number; color?: string}> = ({word, start, color}) => {
  const p = useSpringAt(start);
  return (
    <span
      style={{
        display: "inline-block",
        opacity: Math.min(1, p * 1.6),
        transform: `translateY(${(1 - p) * 40}px) scale(${0.85 + 0.15 * p})`,
        color,
      }}
    >
      {word}
    </span>
  );
};

/** Teks yang muncul kata per kata. Paling terasa untuk hook pembuka dan penekanan. */
export const WordPop: React.FC<{text: string; at: number; stagger?: number; color?: string; style?: React.CSSProperties}> = ({
  text,
  at: t0,
  stagger = 0.09,
  color,
  style,
}) => {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div style={{display: "flex", flexWrap: "wrap", gap: "0 18px", justifyContent: "center", ...style}}>
      {words.map((w, i) => (
        <WordIn key={i} word={w} start={t0 + i * stagger} color={color} />
      ))}
    </div>
  );
};

/** Angka yang menghitung naik. Jangan tampilkan angka tanpa sumber (lihat panduan). */
export const Counter: React.FC<{
  to: number;
  at: number;
  dur?: number;
  from?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  style?: React.CSSProperties;
}> = ({to, at: t0, dur = 0.9, from = 0, decimals = 0, prefix = "", suffix = "", style}) => {
  const t = useSec();
  const u = clamp((t - t0) / Math.max(dur, 0.001));
  const v = from + (to - from) * ease.out(u);
  const shown = decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString("id-ID");
  return (
    <div style={{fontVariantNumeric: "tabular-nums", fontFamily: FONT, ...style}}>
      {prefix}
      {shown}
      {suffix}
    </div>
  );
};

/** Garis bawah yang tumbuh dari kiri. Taruh di dalam pembungkus teks, tepat di bawah kata. */
export const Underline: React.FC<{at: number; dur?: number; color?: string; thickness?: number; style?: React.CSSProperties}> = ({
  at: t0,
  dur = 0.5,
  color = PAL.sun,
  thickness = 10,
  style,
}) => {
  const p = useTween(t0, dur, ease.out);
  return (
    <div
      style={{
        height: thickness,
        background: color,
        borderRadius: thickness,
        transform: `scaleX(${p})`,
        transformOrigin: "left center",
        ...style,
      }}
    />
  );
};

/** Teks yang diketik huruf per huruf (dengan kursor). */
export const Typed: React.FC<{text: string; at: number; cps?: number; cursor?: boolean; style?: React.CSSProperties}> = ({
  text,
  at: t0,
  cps = 18,
  cursor = true,
  style,
}) => {
  const t = useSec();
  const n = Math.floor(clamp((t - t0) * cps, 0, text.length));
  const done = n >= text.length;
  const blink = Math.floor(t * 2.5) % 2 === 0;
  return (
    <div style={{whiteSpace: "pre-wrap", fontFamily: FONT, ...style}}>
      {text.slice(0, n)}
      {cursor && (!done || blink) ? <span style={{opacity: done ? 0.35 : 0.9}}>|</span> : null}
    </div>
  );
};

// ================================================================ AKSEN 2D (SVG di atas 3D)

const OVERLAY: React.CSSProperties = {position: "absolute", left: 0, top: 0, width: W, height: H, pointerEvents: "none"};

/** Panah yang tergambar dari titik A ke B. Koordinat layar 1080x1920. `bend` melengkungkan. */
export const Arrow: React.FC<{
  from: {x: number; y: number};
  to: {x: number; y: number};
  at: number;
  dur?: number;
  color?: string;
  width?: number;
  head?: boolean;
  bend?: number;
}> = ({from: a, to: b, at: t0, dur = 0.45, color = PAL.sun, width = 12, head = true, bend = 0}) => {
  const p = useTween(t0, dur, ease.out);
  if (p <= 0.001) return null;
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / len) * bend;
  const cy = my + (dx / len) * bend;
  const ang = Math.atan2(b.y - cy, b.x - cx);
  const hs = width * 2.2;
  const hx = b.x - Math.cos(ang) * hs * 0.9;
  const hy = b.y - Math.sin(ang) * hs * 0.9;
  const nx = Math.sin(ang) * hs * 0.55;
  const ny = -Math.cos(ang) * hs * 0.55;
  return (
    <svg style={OVERLAY} viewBox={`0 0 ${W} ${H}`}>
      <path
        d={`M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
      {head && p > 0.15 ? (
        <polygon
          points={`${b.x},${b.y} ${hx + nx},${hy + ny} ${hx - nx},${hy - ny}`}
          fill={color}
          opacity={Math.min(1, (p - 0.15) * 2)}
        />
      ) : null}
    </svg>
  );
};

/** Lingkaran penanda (mis. “di sini”). Membesar dengan sedikit melenting. */
export const Ring: React.FC<{x: number; y: number; r?: number; at: number; dur?: number; color?: string; width?: number}> = ({
  x,
  y,
  r = 180,
  at: t0,
  dur = 0.45,
  color = PAL.koral,
  width = 12,
}) => {
  const p = useTween(t0, dur, ease.back);
  if (p <= 0.001) return null;
  return (
    <svg style={OVERLAY} viewBox={`0 0 ${W} ${H}`}>
      <circle
        cx={x}
        cy={y}
        r={r * (0.5 + 0.5 * p)}
        fill="none"
        stroke={color}
        strokeWidth={width}
        opacity={Math.min(1, p * 1.5)}
      />
    </svg>
  );
};

/**
 * Tekstur kertas + vignette di atas kanvas 3D: butiran halus dan sudut yang sedikit menggelap.
 * Ini yang membuat render terasa seperti ilustrasi cetak, bukan plastik mengkilap.
 * Pasang SEKALI, tepat setelah <Scene3D> (sebelum teks dan stiker).
 */
export const Grain: React.FC<{opacity?: number; vignette?: number}> = ({opacity = 0.16, vignette = 0.26}) => (
  <AbsoluteFill style={{pointerEvents: "none"}}>
    <AbsoluteFill
      style={{
        opacity,
        backgroundImage: `radial-gradient(${PAL.ink} 0.5px, transparent 0.6px), radial-gradient(${PAL.ink} 0.4px, transparent 0.5px)`,
        backgroundSize: "7px 7px, 11px 11px",
        backgroundPosition: "0 0, 3px 5px",
      }}
    />
    <AbsoluteFill style={{boxShadow: `inset 0 0 ${Math.round(H * 0.5)}px ${PAL.ink}`, opacity: vignette}} />
  </AbsoluteFill>
);

/**
 * Label penunjuk bergaya catatan ilustrasi: titik di benda, garis siku, lalu kapsul teks.
 * `x,y` = titik yang ditunjuk (koordinat layar), `tx,ty` = posisi tengah label.
 * Pasang setelah <Scene3D>, di zona aman.
 */
export const Callout: React.FC<{
  x: number;
  y: number;
  tx?: number;
  ty?: number;
  text: string;
  at: number;
  bg?: string;
  color?: string;
  size?: number;
  line?: string;
}> = ({x, y, tx, ty, text, at: t0, bg = PAL.sun, color = PAL.ink, size = 40, line = PAL.ink}) => {
  const p = useTween(t0, 0.35, ease.out);
  const q = useTween(t0 + 0.1, 0.4, ease.out);
  if (p <= 0.001) return null;
  const lx = tx ?? x;
  const ly = ty ?? y - 150;
  const mid = (y + ly) / 2;
  return (
    <>
      <svg style={OVERLAY} viewBox={`0 0 ${W} ${H}`}>
        <path
          d={`M ${x} ${y} L ${x} ${mid} L ${lx} ${mid} L ${lx} ${ly + size * 0.62}`}
          fill="none"
          stroke={line}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - q}
          opacity={0.75}
        />
        <circle cx={x} cy={y} r={11 * p} fill={line} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: lx,
          top: ly,
          transform: `translate(-50%, -50%) scale(${Math.max(p, 0.0001)})`,
          background: bg,
          color,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: fit(text, size, 520, 0.55),
          padding: "10px 26px",
          borderRadius: 999,
          border: `5px solid ${line}`,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </>
  );
};

/** Label kecil penunjuk (bukan stiker besar): teks pendek di dekat benda yang ditunjuk. */
export const Label: React.FC<{
  x: number;
  y: number;
  text: string;
  at: number;
  bg?: string;
  color?: string;
  size?: number;
  anchor?: "center" | "left" | "right";
}> = ({x, y, text, at: t0, bg = PAL.krem, color = PAL.ink, size = 42, anchor = "center"}) => {
  const p = useSpringAt(t0);
  if (p <= 0.001) return null;
  const tx = anchor === "center" ? "-50%" : anchor === "right" ? "-100%" : "0";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(${tx}, -50%) scale(${Math.max(p, 0.0001)})`,
        background: bg,
        color,
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: fit(text, size, 620, 0.55),
        padding: "8px 22px",
        borderRadius: 999,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};
