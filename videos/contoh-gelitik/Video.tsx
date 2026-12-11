// 3D PENUH (gaya HD "kampung"): "Kenapa kita tidak bisa menggelitik diri sendiri?"
// Ruang tamu rumah: dinding krem berplester, lantai ubin, sofa, karpet, jendela, lampu gantung.
// Tokoh Nyasar Lab jadi pelakunya: dia mencoba menggelitik diri sendiri (tidak geli),
// lalu temannya masuk dan menggelitiknya (geli). Otak kecil memprediksi sentuhan sendiri.
import React from "react";
import {random} from "remotion";
import {FONT, PAL, Show, Sfx, Flash, WordPop, Grain, W, at, clamp, ease, fit, useSec, useShake, useSpringAt, useTween} from "../kit";
import type {Meta} from "../kit";
import {Bola, Kamera, Kotak, Pipa, Stage3D, Tabung, useTex} from "../kit3d";
import {Awan, Debu, Kain, Lampu, PohonRimbun, Rumah, Tanaman, Tokoh, usePlester, useRumput, useUbin} from "../kit3d-hiasan";

export const meta: Meta = {
  tailSec: 3,
  subtitles: {top: 1450, bg: PAL.krem, color: PAL.ink, accent: PAL.koral},
};

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
type K = {t: number; p: V3; l: V3};
const camAt = (t: number, ks: K[]): {p: V3; l: V3} => {
  if (t <= ks[0].t) return {p: ks[0].p, l: ks[0].l};
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i];
    const b = ks[i + 1];
    if (t <= b.t) {
      const u = ease.inOut(clamp((t - a.t) / Math.max(b.t - a.t, 0.001)));
      return {p: lerp3(a.p, b.p, u), l: lerp3(a.l, b.l, u)};
    }
  }
  const z = ks[ks.length - 1];
  return {p: z.p, l: z.l};
};

/* ---------------------------------------------------------------- ruang tamu */
const RuangTamu: React.FC = () => {
  const ubin = useUbin("#e3d7c0", "#c8bb9f", 34, 61);
  const dinding = usePlester("#efe5d2", "#ded2bb", 12, 71);
  const kayu = useTex("#b07d4d", ["#9b6b3e", "#c08f5c", "#8a5c34"], 700, 1, 3, 2, 12);
  const rumput = useRumput("#6f9b3e", 7, 43);
  return (
    <>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial map={ubin} color="#ffffff" roughness={0.6} />
      </mesh>
      <Kotak pos={[0, 3.0, -5.2]} size={[17, 6.0, 0.3]} color="#efe5d2" tex={dinding} radius={0.03} rough={0.92} />
      <Kotak pos={[-6.4, 3.0, -0.6]} size={[0.3, 6.0, 9.6]} color="#e9dfca" tex={dinding} radius={0.03} rough={0.92} />
      {/* plint dinding */}
      <Kotak pos={[0, 0.11, -5.02]} size={[17, 0.22, 0.16]} color="#fbf6ea" radius={0.03} rough={0.7} />
      {/* jendela + pemandangan luar */}
      <Kotak pos={[3.2, 2.55, -5.0]} size={[2.9, 2.0, 0.12]} color="#f8f3e7" radius={0.03} rough={0.6} />
      <Kotak pos={[3.2, 2.55, -4.94]} size={[2.6, 1.7, 0.06]} color="#dff0ee" radius={0.02} rough={0.1} />
      <Kotak pos={[3.2, 2.55, -4.88]} size={[0.07, 1.7, 0.05]} color="#f8f3e7" />
      <Kotak pos={[3.2, 2.55, -4.88]} size={[2.6, 0.07, 0.05]} color="#f8f3e7" />
      <Kotak pos={[0.4, 2.55, -5.0]} size={[0.5, 2.0, 0.12]} color="#f8f3e7" radius={0.03} rough={0.6} />
      <Kotak pos={[0.4, 2.55, -4.94]} size={[0.36, 1.7, 0.06]} color="#f7e7c8" radius={0.02} rough={0.15} />
      <Kotak pos={[3.2, 0.05, -8.0]} size={[12, 0.3, 6]} color="#6f9b3e" tex={rumput} radius={0.04} />
      <PohonRimbun pos={[4.6, 0.2, -7.2]} skala={0.85} />
      <Rumah pos={[-1.0, 0.2, -8.4]} lebar={5.0} dalam={3.4} tinggi={2.4} atap="#b9553b" dinding="#e6dcc6" rot={0.2} />
      <Awan pos={[2, 9.0, -20]} skala={1.2} n={4} />
      {/* sofa */}
      <group position={[-3.4, 0, -3.55]} rotation={[0, 0.12, 0]}>
        <Kotak pos={[0, 0.34, 0]} size={[3.2, 0.42, 1.5]} color="#6fa8a0" radius={0.14} rough={0.9} />
        <Kotak pos={[0, 0.82, -0.6]} size={[3.2, 0.86, 0.4]} color="#5f9a92" radius={0.14} rough={0.9} />
        <Kotak pos={[-1.48, 0.66, 0]} size={[0.26, 0.52, 1.5]} color="#5f9a92" radius={0.12} rough={0.9} />
        <Kotak pos={[1.48, 0.66, 0]} size={[0.26, 0.52, 1.5]} color="#5f9a92" radius={0.12} rough={0.9} />
        {[-0.62, 0.62].map((x, i) => (
          <Kotak key={i} pos={[x, 0.58, 0.04]} size={[1.15, 0.16, 1.24]} color={i ? "#79b3ab" : "#84bdb5"} radius={0.1} rough={0.95} />
        ))}
        <Kotak pos={[-0.9, 0.78, -0.42]} size={[0.42, 0.42, 0.16]} color={PAL.sun} radius={0.1} rough={0.9} rot={[0, 0, 0.2]} />
      </group>
      {/* meja kecil + cangkir */}
      <group position={[2.9, 0, -3.2]}>
        <Tabung pos={[0, 0.32, 0]} r0={0.34} r1={0.3} h={0.06} color="#b07d4d" tex={kayu} seg={26} />
        <Pipa a={[0, 0.3, 0]} b={[0, 0.02, 0]} r={0.05} color="#8a5c34" />
        <Tabung pos={[0, 0.38, 0]} r0={0.14} r1={0.12} h={0.14} color="#fbf6ea" seg={22} rough={0.4} />
      </group>
      {/* karpet + bantal lantai + buku */}
      <Kain pos={[-0.4, 0.015, -1.4]} size={[5.0, 0.04, 3.6]} warna="#cfe3dc" rot={[0, 0.03, 0]} />
      <Kain pos={[2.2, 0.03, -1.0]} size={[1.3, 0.1, 1.1]} warna="#ffdca8" rot={[0, 0.5, 0]} />
      <Kotak pos={[-2.6, 0.06, -1.0]} size={[1.0, 0.12, 0.7]} color={PAL.koral} radius={0.03} rough={0.9} rot={[0, 0.3, 0]} />
      <Kotak pos={[-2.6, 0.18, -1.0]} size={[0.9, 0.1, 0.64]} color={PAL.teal} radius={0.03} rough={0.9} rot={[0, 0.18, 0]} />
      {/* rak dinding + buku + pot */}
      <Kotak pos={[-2.4, 2.9, -4.9]} size={[3.4, 0.14, 0.6]} color="#c08f5c" tex={kayu} radius={0.04} rough={0.8} />
      {[-3.5, -3.05, -2.6, -2.15].map((x, i) => (
        <Kotak key={i} pos={[x, 3.15, -4.86]} size={[0.26, 0.42, 0.3]} color={[PAL.teal, PAL.koral, PAL.sun, PAL.pink][i]} radius={0.03} rough={0.85} />
      ))}
      <Tanaman pos={[-1.4, 3.0, -4.88]} skala={0.28} pot="#d98a5f" />
      {/* bingkai di dinding */}
      <Kotak pos={[-4.6, 2.9, -4.95]} size={[1.5, 1.15, 0.1]} color="#f8f3e7" radius={0.04} rough={0.7} />
      <Kotak pos={[-4.6, 2.9, -4.88]} size={[1.24, 0.9, 0.05]} color="#7ec4b8" radius={0.02} rough={0.6} />
      {/* tanaman sudut + lampu lantai */}
      <Tanaman pos={[5.4, 0, -3.9]} skala={1.0} pot="#c07a54" />
      <group position={[-5.4, 0, -3.6]}>
        <Tabung pos={[0, 0.03, 0]} r0={0.28} r1={0.3} h={0.06} color="#3a3f46" seg={24} />
        <Pipa a={[0, 0.05, 0]} b={[0, 1.85, 0]} r={0.035} color="#b9c2c8" />
        <Tabung pos={[0, 1.95, 0]} r0={0.32} r1={0.22} h={0.34} color={PAL.sun} seg={26} rough={0.5} />
        <mesh position={[0, 1.9, 0]}>
          <sphereGeometry args={[0.13, 18, 14]} />
          <meshStandardMaterial color="#fff6e0" emissive="#ffd48a" emissiveIntensity={1.6} roughness={0.3} />
        </mesh>
      </group>
      <group position={[0.6, 4.5, -2.2]} scale={0.55}>
        <Lampu pos={[0, 0, 0]} warna={PAL.krem2} />
      </group>
      <Debu n={22} luas={[13, 6, 8]} y={2.2} z={-1} warna="#fff8ea" />
    </>
  );
};

/* ---------------------------------------------------------------- tangan penggelitik */
const Tangan: React.FC<{x: number; y?: number; side: -1 | 1; warna?: string; lengan?: string; skala?: number; ghost?: boolean}> = ({
  x,
  y = 0.98,
  side,
  warna = "#F0C6A0",
  lengan = PAL.teal,
  skala = 1,
  ghost = false,
}) => {
  const edge = side * 2.6;
  const len = Math.max(Math.abs(edge - x), 0.01);
  const op = ghost ? 0.36 : 1;
  return (
    <group>
      <group position={[x, y, 0.35]} scale={Math.max(skala, 0.0001)}>
        <Bola r={0.14} scale={[1.15, 0.95, 0.75]} color={warna} rough={0.5} opacity={op} shadow={!ghost} />
        {[-0.085, -0.03, 0.03, 0.085].map((off, i) => (
          <group key={i} position={[off * side, 0.1 - Math.abs(off) * 0.6, 0]} rotation={[0, 0, -off * 1.8 * side]}>
            <Tabung pos={[0, 0.08, 0]} r0={0.028} r1={0.024} h={0.16} color={warna} rough={0.5} seg={14} opacity={op} />
          </group>
        ))}
        <group position={[-0.12 * side, -0.04, 0.03]} rotation={[0, 0, 0.9 * side]}>
          <Tabung pos={[0, -0.04, 0]} r0={0.032} r1={0.026} h={0.13} color={warna} rough={0.5} seg={14} opacity={op} />
        </group>
      </group>
      {/* lengan dari sisi kanan/kiri ke pergelangan, dengan manset baju */}
      <mesh position={[(x + edge) / 2, y, 0.55]} rotation={[0, 0, Math.PI / 2]} scale={[1, len, 1]} castShadow={!ghost}>
        <cylinderGeometry args={[0.06, 0.075, 1, 16]} />
        <meshStandardMaterial color={lengan} roughness={0.65} transparent={ghost} opacity={op} />
      </mesh>
      {!ghost ? <Tabung pos={[x + 0.2 * side, y, 0.5]} r0={0.075} r1={0.075} h={0.09} color={PAL.krem} seg={18} rot={[Math.PI / 2, 0, 0]} rough={0.8} /> : null}
    </group>
  );
};

/* ---------------------------------------------------------------- otak kecil */
const OtakKecil: React.FC<{start: number; sh: number}> = ({start, sh}) => {
  const t = useSec();
  const p = useSpringAt(start);
  if (p <= 0.001) return null;
  const kick = sh > 0.01 ? 0.06 * Math.sin(t * 20) : 0;
  return (
    <group position={[0.55, 2.55, -1.4]} scale={p * (1 + kick)}>
      {/* otak besar */}
      <Bola pos={[-0.16, 0.06, 0]} r={0.27} color={PAL.pink} rough={0.4} />
      <Bola pos={[0.16, 0.06, 0]} r={0.27} color={PAL.pink} rough={0.4} />
      {[[-0.22, 0.16, 0.16], [0, 0.2, 0.2], [0.22, 0.16, 0.16], [-0.12, -0.1, 0.22], [0.14, -0.1, 0.22]].map((q, i) => (
        <Bola key={i} pos={[q[0], q[1], q[2]]} r={0.09} color="#f9bcc5" rough={0.45} />
      ))}
      {/* otak kecil: bola kecil bergaris di bawah belakang */}
      <Bola pos={[0, -0.26, -0.12]} r={0.15} color={PAL.teal} rough={0.35} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, -0.26, -0.12]} rotation={[Math.PI / 2, 0, (i * Math.PI) / 3]}>
          <torusGeometry args={[0.15, 0.008, 6, 24]} />
          <meshStandardMaterial color="#168a7f" roughness={0.4} />
        </mesh>
      ))}
      <Tabung pos={[0, -0.4, 0]} r0={0.06} r1={0.05} h={0.12} color="#e8a1ac" seg={12} />
      {/* piringan penanda diagram */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.48, 40]} />
        <meshStandardMaterial color={PAL.sun} roughness={0.5} transparent opacity={0.5} side={2} />
      </mesh>
      {/* jalur sinyal ke tangan */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={"s" + i} position={[-0.35 - i * 0.16, -0.32 - i * 0.06, 0.16]} rotation={[0, 0, 0.6]}>
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshStandardMaterial color={PAL.sun} emissive="#7a5500" emissiveIntensity={0.6} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------------------------------------------------------------- percik geli */
const Percik: React.FC<{start: number; n?: number}> = ({start, n = 8}) => {
  const p = useTween(start, 0.9, ease.out);
  if (p <= 0 || p >= 1) return null;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + random("pa" + i) * 0.5;
        const d = 0.85 * (0.6 + 0.8 * random("pd" + i)) * p;
        return (
          <mesh
            key={i}
            position={[-0.05 + Math.cos(a) * d, 1.05 + Math.sin(a) * d, 0.25]}
            rotation={[p * 4, p * 3, 0]}
            scale={Math.max(0.09 * (1 - p), 0.0001)}
            castShadow
          >
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={i % 2 ? PAL.sun : PAL.koral} roughness={0.3} />
          </mesh>
        );
      })}
    </>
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
          fontSize: fit(text, 74, 820),
          padding: "10px 40px",
          borderRadius: 999,
          whiteSpace: "nowrap",
          boxShadow: `0 10px 0 ${PAL.ink}`,
          transform: `scale(${Math.max(p, 0.0001)}) rotate(${(1 - clamp(p)) * -5}deg)`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Sticker: React.FC<{from: number; to: number; top: number; text: string; bg: string}> = ({from, to, top, text, bg}) => (
  <Show from={from} to={to} fade={0.12}>
    <StickerInner from={from} top={top} text={text} bg={bg} />
  </Show>
);

/* ---------------------------------------------------------------- video utama */
const Video: React.FC = () => {
  const t = useSec();

  const sHook = at("Pernah gak sih");
  const sSelf = at("menggelitik diri sendiri");
  const sB = at("Padahal kalau orang lain");
  const sTawa = at("ketawa kegelian");
  const sC = at("Rahasianya ada di otak kecil");
  const sD = at("menggerakkan tangan");
  const sPred = at("sudah memprediksi sentuhannya");
  const sE = at("Karena sudah ketebak");
  const sRedam = at("sensasinya diredam");
  const sNot = at("Gak ada kejutan");
  const sF = at("Tapi kalau sentuhannya datang");
  const sG = at("dari orang lain");
  const sNebak = at("otak gak bisa menebaknya");
  const sGeli = at("geli pun terasa");

  const keys: K[] = [
    {t: 0, p: [0.5, 1.4, 6.8], l: [0, 1.15, -2.2]},
    {t: sSelf + 0.3, p: [-0.6, 1.35, 5.6], l: [-0.5, 1.1, -1.6]},
    {t: sB - 0.45, p: [1.0, 1.45, 6.9], l: [0.4, 1.1, -2.2]},
    // dekat ke dua tokoh
    {t: sB + 0.35, p: [1.4, 1.45, 5.9], l: [0.1, 1.05, -1.9]},
    {t: sTawa + 0.2, p: [1.1, 1.4, 5.4], l: [0.0, 1.05, -1.8]},
    {t: sC - 0.15, p: [0.6, 2.35, 4.6], l: [0.4, 2.35, -1.6]},
    {t: sD - 0.1, p: [-1.3, 1.45, 5.4], l: [-0.5, 1.1, -1.6]},
    {t: sPred, p: [-1.1, 1.35, 4.5], l: [-0.4, 1.05, -1.5]},
    {t: sE + 0.2, p: [1.7, 1.3, 3.4], l: [-0.2, 0.95, -0.5]},
    {t: sRedam + 0.2, p: [1.6, 1.3, 3.1], l: [-0.2, 0.95, -0.5]},
    {t: sF - 0.1, p: [2.9, 1.6, 6.4], l: [0.5, 1.05, -1.8]},
    {t: sG + 0.15, p: [2.5, 1.35, 3.8], l: [0.5, 1.05, -1.3]},
    {t: sGeli, p: [2.1, 1.4, 4.5], l: [0.3, 1.1, -1.6]},
  ];

  // Tokoh A: di tengah ruang tamu.
  const A: V3 = [-0.35, 0, -1.5];
  // Tokoh B (teman): masuk dari kanan saat "orang lain" disebut.
  const masuk = ease.out(clamp((t - (sB - 0.3)) / 1.3));
  const run = ease.out(clamp((t - (sF + 0.1)) / 0.9));
  const xB = lerp(5.0, 1.45, Math.max(masuk, run));
  const zB = lerp(-3.4, -1.5, Math.max(masuk, run));
  const langkahB = (t > sB - 0.3 && t < sB + 1.1) || (t > sF + 0.1 && t < sF + 1.0) ? 1 : 0;

  // Tangan sendiri: menyentuh lambung, tidak ada reaksi.
  const ownMasuk = ease.out(clamp((t - 0.9) / 1.1));
  const ownKeluar = ease.in(clamp((t - (sB - 0.4)) / 0.5));
  const ownX = t < sB ? lerp(-3.4, -0.62, ownMasuk) : -3.4;
  const ownAda = t > 0.9 && t < sB + 0.2;

  // Tangan teman: menggelitik dari kanan.
  const tickIn = ease.out(clamp((t - (sB + 0.2)) / 0.55));
  const tickOut = ease.in(clamp((t - (sC - 0.4)) / 0.4));
  const tickX = lerp(2.6, 0.06, tickIn) + tickOut * 2.4;
  const tickAda = t > sB + 0.2 && t < sC + 0.2;

  // Tangan sendiri pelan saat "menggerakkan tangan", dengan bayangan kuning mendahului.
  const slowIn = ease.inOut(clamp((t - sD) / 2.2));
  const slowOut = ease.in(clamp((t - sF + 0.2) / 0.35));
  const slowX = lerp(-3.4, -0.72, slowIn) + slowOut * 2.8;
  const slowAda = t >= sD && t < sF + 0.1;
  const ghostGo = ease.inOut(clamp((t - sD - 0.2) / 0.9));
  const ghostAda = t >= sD + 0.2 && t < sRedam + 0.2;
  const ghostX = lerp(-1.1, -0.34, ghostGo);

  // Tangan teman yang datang tiba-tiba di akhir.
  const suddenIn = ease.out(clamp((t - (sG - 0.05)) / 0.18));
  const suddenX = lerp(2.6, 0.04, suddenIn);
  const suddenAda = t >= sG - 0.05;

  const geliB = t > sB + 0.65 && t < sC;
  const geliG = t > sG + 0.05;
  const geli = geliB || geliG;
  const wob = geli ? 0.07 * Math.sin(t * 19) : 0.012 * Math.sin(t * 1.2);
  const lompat = geli ? 0.045 * Math.abs(Math.sin(t * 11)) : 0;

  const sh = useShake(sG + 0.05, 0.4, 0.25);
  const c = camAt(t, keys);
  const cam: V3 = [c.p[0] + 0.35 * sh[0], c.p[1] + 0.25 * sh[1] + lompat * 0.4, c.p[2] + 0.35 * sh[2]];

  const otakSh = geliG ? 1 : 0;

  return (
    <>
      <Stage3D sky="#e7dcc6" fog={{color: "#e7dcc6", near: 26, far: 60}} sun={[6, 12, 11]} area={16} sunPower={2.15} exposure={1.12}>
        <Kamera pos={cam} look={c.l} fov={40} />

        <RuangTamu />

        {/* Tokoh A: pelaku utama, ikut bergoyang saat digelitik */}
        <group position={[A[0], A[1] + lompat, A[2]]} rotation={[0, 0, wob]}>
          <Tokoh pos={[0, 0, 0]} rot={0.06} langkah={0} />
        </group>
        {/* Tokoh B: teman yang masuk dan menggelitik */}
        <Tokoh pos={[xB, 0, zB]} rot={1.28} langkah={langkahB} tunjuk={geliB ? 0.55 : 0} diam={geliB} />

        {/* tangan sendiri */}
        {ownAda ? <Tangan x={ownX} side={-1} warna="#F0C6A0" lengan={PAL.teal} /> : null}
        {/* tangan teman */}
        {tickAda ? <Tangan x={tickX} side={1} warna="#EBB68F" lengan={PAL.teal} /> : null}
        {suddenAda ? <Tangan x={suddenX} side={1} warna="#EBB68F" lengan={PAL.teal} /> : null}
        {/* tangan pelan + bayangan prediksi */}
        {slowAda ? <Tangan x={slowX} side={-1} warna="#F0C6A0" lengan={PAL.teal} /> : null}
        {ghostAda ? <Tangan x={ghostX} y={1.08} side={-1} warna={PAL.sun} lengan={PAL.sun} ghost skala={0.92} /> : null}

        <OtakKecil start={sC + 0.15} sh={otakSh} />

        {/* cincin sentuhan: diredam (teal) vs geli (koral) */}
        {t >= sRedam ? (
          <group position={[-0.15, 1.0, 0.05]}>
            {[0, 1].map((i) => {
              const u = clamp((t - sRedam - i * 0.45) / 1.2);
              if (u <= 0 || u >= 1) return null;
              return (
                <mesh key={i} rotation={[0, 0, 0]} scale={0.25 + u * 0.85}>
                  <torusGeometry args={[0.5, 0.03, 8, 36]} />
                  <meshStandardMaterial color={PAL.teal} roughness={0.4} transparent opacity={0.7 * (1 - u)} />
                </mesh>
              );
            })}
          </group>
        ) : null}
        <Percik start={sB + 0.7} />
        <Percik start={sG + 0.08} n={10} />
        {geli ? <Percik start={sTawa + 0.4} n={6} /> : null}
      </Stage3D>

      <Grain opacity={0.08} vignette={0.2} />

      <Show from={0.2} to={sB - 0.5} fade={0.2}>
        <div style={{position: "absolute", top: 420, left: 0, width: W, display: "flex", justifyContent: "center"}}>
          <div style={{background: PAL.krem, borderRadius: 44, padding: "12px 34px 18px", boxShadow: `0 12px 0 ${PAL.ink}`}}>
            <WordPop text="GELITIK DIRI?" at={0.24} color={PAL.ink} style={{fontFamily: FONT, fontWeight: 800, fontSize: 86}} />
          </div>
        </div>
      </Show>

      <Sticker from={sB + 0.55} to={sC - 0.1} top={1230} text="ORANG LAIN: GELI!" bg={PAL.sun} />
      <Sticker from={sC + 0.4} to={sD - 0.1} top={300} text="OTAK KECIL" bg={PAL.teal} />
      <Sticker from={sPred + 0.1} to={sRedam - 0.1} top={1230} text="OTAK MENDETEKSI DULU" bg={PAL.sun} />
      <Sticker from={sRedam + 0.2} to={sNot - 0.1} top={1230} text="SENSASI DIREDAM" bg={PAL.teal} />
      <Sticker from={sG - 0.05} to={sGeli - 0.1} top={300} text="TANGAN ORANG LAIN" bg={PAL.koral} />
      <Sticker from={sGeli + 0.15} to={999} top={300} text="GELI!" bg={PAL.sun} />

      <Sfx kind="pop" at={sB + 0.2} />
      <Sfx kind="whoosh" at={sC - 0.1} />
      <Sfx kind="tick" at={sRedam} />
      <Sfx kind="impact" at={sG} />
      <Flash at={sC - 0.2} dur={0.26} color={PAL.krem} peak={0.45} />
    </>
  );
};

export default Video;
