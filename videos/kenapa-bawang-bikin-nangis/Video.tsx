// 3D PENUH (gaya HD "kampung"): "Kenapa bawang bikin nangis?"
// Dapur rumah: dinding kuning berplester, lantai ubin, kipas berdiri, jendela hangat.
// Tokoh Nyasar Lab berdiri di balik meja, menunjuk bawang, lalu menunjuk mata dan otak.
// Bawang dibelah di talenan; senyawa belerang dan enzim bercampur; gas naik ke mata.
import React from "react";
import {random} from "remotion";
import {FONT, PAL, Show, Sfx, Flash, WordPop, Grain, W, at, clamp, ease, fit, useSec, useSpringAt, useTween} from "../kit";
import type {Meta} from "../kit";
import {Bola, Kamera, Kotak, Pipa, Stage3D, Tabung, useGaris, useTex} from "../kit3d";
import {Awan, BawangKecil, Botol, Debu, Kain, Lampu, PohonRimbun, Rumah, Tanaman, Tokoh, usePlester, useRumput, useUbin} from "../kit3d-hiasan";

export const meta: Meta = {
  tailSec: 2.5,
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

/* ---------------------------------------------------------------- dapur */
const Dapur: React.FC = () => {
  const ubin = useUbin("#ded3bd", "#c1b49b", 40, 67);
  const dinding = usePlester("#e0b24a", "#c99a35", 12, 73);
  const keramik = useTex("#dff0ea", ["#cfe4dc", "#ecf8f4", "#c4dcd4"], 700, 1.4, 2.4, 10, 79);
  const kayu = useGaris("#b07d4d", ["#9b6b3e", "#c08f5c", "#8a5c34"], 70, 2, 9);
  const rumput = useRumput("#6f9b3e", 7, 43);
  const t = useSec();
  const putar = t * 2.4;
  return (
    <>
      {/* lantai ubin + dinding kuning + ubin punggung meja */}
      <mesh position={[0, 0, -1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 22]} />
        <meshStandardMaterial map={ubin} color="#ffffff" roughness={0.55} metalness={0} />
      </mesh>
      <Kotak pos={[0, 3.2, -6.2]} size={[22, 6.4, 0.3]} color="#e0b24a" tex={dinding} radius={0.03} rough={0.9} />
      <Kotak pos={[-8.2, 3.2, -1.0]} size={[0.3, 6.4, 10.6]} color="#dcae46" tex={dinding} radius={0.03} rough={0.9} />
      <Kotak pos={[0, 1.05, -6.0]} size={[7.6, 1.6, 0.1]} color="#dff0ea" tex={keramik} radius={0.02} rough={0.2} />
      {/* jendela: kusen putih, kaca hangat, cahaya pagi */}
      <Kotak pos={[3.15, 3.1, -6.0]} size={[3.1, 2.1, 0.14]} color="#f7f2e6" radius={0.03} rough={0.6} />
      <Kotak pos={[3.15, 3.1, -5.94]} size={[2.8, 1.8, 0.06]} color="#e8f3ef" radius={0.02} rough={0.15} metal={0.1} />
      <Kotak pos={[3.15, 3.1, -5.88]} size={[0.08, 1.8, 0.05]} color="#f7f2e6" />
      <Kotak pos={[3.15, 3.1, -5.88]} size={[2.8, 0.08, 0.05]} color="#f7f2e6" />
      <Kotak pos={[3.15, 3.1, -6.25]} size={[3.3, 0.16, 0.3]} color="#f0e8d6" radius={0.04} />
      {/* rak atas + toples */}
      <Kotak pos={[-2.9, 3.35, -5.75]} size={[4.0, 0.16, 0.66]} color="#c08f5c" tex={kayu} radius={0.04} rough={0.75} />
      <Botol pos={[-4.1, 3.43, -5.72]} tinggi={0.62} warna="#cfe0a8" />
      <Botol pos={[-3.3, 3.43, -5.72]} tinggi={0.5} warna="#f6a6b2" tutup="#7f6a4a" />
      <Botol pos={[-2.2, 3.43, -5.72]} tinggi={0.56} warna="#ffdca8" tutup="#8a5c34" />
      {/* meja dapur: badan kabinet, papan atas, pintu, gagang */}
      <Kotak pos={[-0.4, 0.45, -3.2]} size={[7.4, 0.9, 1.4]} color="#e9e2d2" radius={0.05} rough={0.75} />
      <Kotak pos={[-0.4, 0.96, -3.2]} size={[7.8, 0.12, 1.62]} color="#3f4a52" radius={0.05} rough={0.35} metal={0.15} />
      {[-2.9, -1.6, -0.3, 1.0, 2.3].map((x, i) => (
        <group key={"kt" + i}>
          <Kotak pos={[x, 0.43, -2.46]} size={[1.2, 0.78, 0.06]} color="#efe8d8" radius={0.03} rough={0.7} />
          <Bola pos={[x, 0.64, -2.4]} r={0.035} color="#9aa3aa" rough={0.3} metal={0.6} />
        </group>
      ))}
      {/* cerek di ujung meja */}
      <group position={[3.0, 1.02, -3.5]}>
        <Tabung pos={[0, 0.14, 0]} r0={0.16} r1={0.13} h={0.28} color="#cfd8dc" seg={24} rough={0.3} metal={0.4} />
        <Tabung pos={[0, 0.3, 0]} r0={0.06} r1={0.05} h={0.08} color="#b9c6cb" seg={16} />
        <Pipa a={[0.12, 0.16, 0]} b={[0.3, 0.3, 0]} r={0.03} color="#b9c6cb" />
      </group>
      {/* talenan + bawang kecil di meja */}
      <Kotak pos={[-0.4, 1.0, -3.2]} size={[2.6, 0.08, 1.3]} color="#b07d4d" tex={kayu} radius={0.08} rough={0.7} />
      <BawangKecil pos={[2.05, 1.28, -3.35]} r={0.22} rot={[0, 0.4, 0]} />
      <BawangKecil pos={[-1.9, 1.28, -3.0]} r={0.19} rot={[0, -0.6, 0]} />
      <Kain pos={[0.9, 1.02, -2.9]} size={[0.9, 0.05, 0.6]} warna="#ffdca8" rot={[0, 0.35, 0]} />
      {/* lampu gantung */}
      <group position={[0.4, 4.4, -3.4]} scale={0.62}>
        <Lampu pos={[0, 0, 0]} warna={PAL.sun} />
      </group>
      {/* kipas berdiri di sudut, seperti di rumah sungguhan */}
      <group position={[-5.6, 0, -2.0]} rotation={[0, 0.5, 0]}>
        <Tabung pos={[0, 0.06, 0]} r0={0.46} r1={0.5} h={0.12} color="#3a3f46" seg={30} rough={0.7} />
        <Tabung pos={[0, 0.62, 0]} r0={0.06} r1={0.06} h={1.15} color="#c9d1d6" seg={16} rough={0.4} />
        <Tabung pos={[0, 1.28, 0]} r0={0.14} r1={0.14} h={0.16} color="#b9c2c8" seg={24} rough={0.45} />
        <group position={[0, 1.66, 0]} rotation={[0, 0, 0]}>
          <Tabung pos={[0, 0, 0]} r0={0.5} r1={0.5} h={0.22} color="#dfe7ea" seg={32} rough={0.35} />
          {[0, 1, 2].map((i) => (
            <group key={"bd" + i} rotation={[0, (i / 3) * Math.PI * 2 + putar, 0]}>
              <Kotak pos={[0.26, 0, 0]} size={[0.5, 0.16, 0.02]} color="#f4f8f9" radius={0.05} rough={0.45} rot={[0, 0, 0.22]} />
            </group>
          ))}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.5, 0.018, 8, 40]} />
            <meshStandardMaterial color="#cfd8dc" roughness={0.4} />
          </mesh>
        </group>
      </group>
      <Tanaman pos={[5.3, 0, -3.6]} skala={0.8} pot="#c07a54" />
      <Debu n={20} luas={[12, 6, 8]} y={2.2} z={-1} warna="#fff8ea" />
      {/* latar luar jendela: rumah dan pohon, supaya kaca tidak kosong */}
      <Kotak pos={[3.15, -0.1, -12.0]} size={[18, 0.4, 10]} color="#6f9b3e" tex={rumput} radius={0.04} />
      <Rumah pos={[7.4, 0.2, -10.6]} lebar={6.2} dalam={4.0} tinggi={2.6} atap="#b9553b" dinding="#e6dcc6" rot={-0.22} />
      <PohonRimbun pos={[-0.6, 0.2, -9.4]} skala={1.1} />
      <Awan pos={[0, 11.0, -26]} skala={1.6} n={5} />
    </>
  );
};

/* ---------------------------------------------------------------- bawang */
const Bawang: React.FC<{sCut: number; sBreak: number; sOut: number}> = ({sCut, sBreak, sOut}) => {
  const t = useSec();
  const kulit = useGaris("#F6A6B2", ["#e88f9d", "#ffc6cd", "#d97c8c"], 140, 6, 5);
  const open = useTween(sBreak, 0.8, ease.out);
  const muncul = clamp((t - 0.4) / 0.5);
  const shake = t > sCut - 0.1 && t < sBreak ? 0.015 * Math.sin(t * 46) : 0;
  if (t < 0.4 || t > sOut) return null;
  const gap = 0.02 + 0.62 * open;
  const tilt = 0.3 * open;
  return (
    <group position={[-0.4, 1.54 + 0.012 * Math.sin(t * 2), -3.2]} scale={(Math.max(muncul, 0.0001) + shake) * 0.84}>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * gap, 0, 0]} rotation={[0, side * 0.24 * open, -side * tilt]}>
          {/* belahan bawang: permukaan luar berlapis */}
          <Bola r={0.6} scale={[0.46, 1.0, 1]} color="#F6A6B2" tex={kulit} rough={0.55} />
          <Bola pos={[-side * 0.01, 0, 0]} r={0.57} scale={[0.44, 0.96, 0.97]} color="#FFE6BD" rough={0.5} />
          {/* muka potong krem dengan cincin lapisan, hanya terlihat setelah dibelah */}
          {open > 0.02 ? (
            <>
              <mesh position={[-side * 0.28, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <circleGeometry args={[0.56, 40]} />
                <meshStandardMaterial color="#FFF6E2" roughness={0.55} side={2} />
              </mesh>
              {[0.2, 0.32, 0.44].map((r, i) => (
                <mesh key={i} position={[-side * 0.29, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[r, 0.012, 6, 30]} />
                  <meshStandardMaterial color="#f0ddb6" roughness={0.6} />
                </mesh>
              ))}
            </>
          ) : null}
          {/* tunas hijau di puncak */}
          <Tabung pos={[0, 0.62, 0]} r0={0.1} r1={0.01} h={0.44} rot={[0, 0, -side * 0.34]} color="#8fae5a" seg={10} />
        </group>
      ))}
    </group>
  );
};

const Partikel: React.FC<{start: number; x0: number; x1: number; y0: number; y1: number; warna: string; seed: string; kotak?: boolean}> = ({
  start,
  x0,
  x1,
  y0,
  y1,
  warna,
  seed,
  kotak = false,
}) => {
  const t = useSec();
  const p = useSpringAt(start);
  if (t < start) return null;
  const u = clamp((t - start) / 1.4);
  return (
    <group position={[lerp(x0, x1, ease.out(u)), lerp(y0, y1, ease.out(u)), -3.15 + (random(seed) - 0.5) * 0.5]} scale={Math.max(p, 0.0001)}>
      {kotak ? (
        <mesh castShadow>
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color={warna} roughness={0.3} emissive="#6b4b00" emissiveIntensity={0.3} />
        </mesh>
      ) : (
        <Bola r={0.085} color={warna} rough={0.3} />
      )}
    </group>
  );
};

const Irisan: React.FC<{s3: number}> = ({s3}) => {
  const t = useSec();
  const down = useTween(s3 - 0.15, 0.32, ease.in);
  const up = useTween(s3 + 0.18, 0.45, ease.out);
  if (t < s3 - 0.2 || up >= 1) return null;
  const y = 2.9 - 1.12 * down + 1.5 * up;
  return (
    <group position={[-0.4, y, -3.2]} rotation={[0, 0.35, 0]}>
      <Kotak size={[0.06, 1.1, 0.55]} color="#c7d2dc" radius={0.02} rough={0.18} metal={0.75} />
      <Kotak pos={[0, 0.85, -0.55]} size={[0.14, 0.62, 0.2]} color={PAL.koral} radius={0.05} rough={0.35} />
    </group>
  );
};

/* ---------------------------------------------------------------- gas + mata + otak */
const Gas: React.FC<{start: number; toEye: number; out: number}> = ({start, toEye, out}) => {
  const t = useSec();
  const n = 9;
  if (t < start || t > out) return null;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const t0 = start + 0.09 * i;
        if (t < t0) return null;
        const rise = clamp((t - t0) / 2.0);
        const drift = clamp((t - toEye) / 1.6);
        const s = Math.max(Math.sin(Math.min(rise, 1) * Math.PI) * 0.9, 0.0001) * (1 - clamp((t - out + 0.5) / 0.5));
        const x = lerp(-0.4 + (random("gx" + i) - 0.5) * 0.7, -2.6, ease.inOut(drift));
        const y = lerp(1.55, 2.0, rise) + Math.sin(t * 3 + i) * 0.05;
        return <Bola key={i} pos={[x, y, lerp(-3.15, -3.0, drift)]} r={0.24 * s} color={PAL.koral} rough={0.25} opacity={0.55 * s} shadow={false} />;
      })}
    </>
  );
};

const Mata: React.FC<{tPop: number; tNerve: number; tTear: number; tWash: number; tShield: number}> = ({tPop, tNerve, tTear, tWash, tShield}) => {
  const t = useSec();
  const wGrow = useTween(tWash, 0.5, ease.out);
  const wShrink = useTween(tWash + 1.2, 0.5, ease.in);
  const film = Math.max(wGrow * (1 - wShrink), 0.0001);
  const pop = useSpringAt(tPop);
  if (t < tPop) return null;
  const blink = Math.sin(t * 1.6) * 0.02;
  return (
    <group position={[-2.6, 1.98, -3.2]} scale={Math.max(pop, 0.0001)}>
      {/* dudukan kayu: mata itu model di atas meja, bukan bola melayang */}
      <Kotak pos={[0, -0.82, 0]} size={[0.44, 0.34, 0.44]} color="#a9713f" radius={0.06} rough={0.7} />
      <Tabung pos={[0, -0.6, 0]} r0={0.06} r1={0.06} h={0.22} color="#8a5c34" seg={14} />
      <group rotation={[blink, 0.2 * Math.sin(t * 0.7), 0]}>
        <Bola r={0.66} scale={[1.12, 1, 1]} color="#FFF7EA" rough={0.2} />
        <Tabung pos={[0, 0, 0.58]} r0={0.31} h={0.12} rot={[Math.PI / 2, 0, 0]} color={PAL.teal} rough={0.12} seg={40} />
        <Tabung pos={[0, 0, 0.65]} r0={0.15} h={0.08} rot={[Math.PI / 2, 0, 0]} color="#10101c" rough={0.1} seg={32} />
        <Bola pos={[-0.1, 0.12, 0.69]} r={0.055} color="#ffffff" rough={0.05} />
        {/* saraf peka di permukaan mata */}
        {Array.from({length: 8}).map((_, k) => {
          const a = (k / 8) * Math.PI * 2;
          const g = clamp((t - (tNerve + 0.06 * k)) / 0.3);
          if (g <= 0) return null;
          return (
            <group key={k} position={[Math.cos(a) * 0.46, Math.sin(a) * 0.4, 0.5]} rotation={[0, 0, a - Math.PI / 2]} scale={g * (1 + 0.2 * Math.sin(t * 14 + k))}>
              <mesh castShadow>
                <coneGeometry args={[0.06, 0.22, 8]} />
                <meshStandardMaterial color={PAL.sun} roughness={0.35} emissive="#5a3a00" emissiveIntensity={0.5} />
              </mesh>
            </group>
          );
        })}
        {/* lapisan pelindung air mata */}
        {film > 0.02 ? <Bola r={0.76} scale={[film, film, film]} color="#6fd8e6" rough={0.06} opacity={0.28} shadow={false} /> : null}
        {/* air mata menetes */}
        {[-0.3, 0.0, 0.3].map((x, i) => {
          const t0 = tTear + 0.3 * i;
          if (t < t0) return null;
          const u = ((t - t0) % 2.2) / 2.2;
          return (
            <group key={i} position={[x, -0.62 - 1.6 * u * u, 0.55]} scale={0.35 * clamp((t - t0) / 0.25)}>
              <Bola r={0.14} color="#3fc4d8" rough={0.1} />
              <Tabung pos={[0, 0.2, 0]} r0={0.12} r1={0.01} h={0.32} color="#3fc4d8" rough={0.1} seg={14} />
            </group>
          );
        })}
        {/* cincin pelindung saat "membela diri" */}
        {t >= tShield ? (
          <mesh rotation={[0, 0, t * 0.4]} scale={clamp((t - tShield) / 0.5)}>
            <torusGeometry args={[0.95, 0.06, 10, 40]} />
            <meshStandardMaterial color={PAL.koral} roughness={0.35} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
};

const Otak: React.FC<{tIn: number; tAlert: number}> = ({tIn, tAlert}) => {
  const t = useSec();
  if (t < tIn) return null;
  const dt = t - tAlert;
  const flash = dt >= 0 && dt < 1.1 && Math.floor(dt * 9) % 2 === 0;
  const bc = flash ? PAL.koral : PAL.pink;
  return (
    <group position={[-2.6, 3.3, -4.3]} rotation={[0, Math.sin(t * 0.8) * 0.25, 0]}>
      <Bola pos={[-0.22, 0, 0]} r={0.34} scale={[1, 0.9, 1.05]} color={bc} rough={0.38} />
      <Bola pos={[0.22, 0, 0]} r={0.34} scale={[1, 0.9, 1.05]} color={bc} rough={0.38} />
      {[[-0.32, 0.14, 0.22], [0, 0.22, 0.24], [0.32, 0.14, 0.22], [-0.2, -0.14, 0.26], [0.2, -0.14, 0.26]].map((q, i) => (
        <Bola key={i} pos={[q[0], q[1], q[2]]} r={0.12} color={flash ? "#ff8a7a" : "#f9bcc5"} rough={0.42} />
      ))}
      <Tabung pos={[0, -0.34, 0]} r0={0.12} r1={0.09} h={0.26} color={PAL.teal} rough={0.5} />
      {/* piringan penanda "diagram" di bawah otak */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.5, 40]} />
        <meshStandardMaterial color={PAL.sun} roughness={0.5} transparent opacity={0.55} side={2} />
      </mesh>
      {/* tanda seru saat "ada yang mengganggu" */}
      {dt >= 0 && dt < 1.6 ? (
        <group position={[0, 0.55, 0.1]} scale={Math.max(clamp(dt / 0.2), 0.0001)}>
          <Kotak pos={[0, 0.16, 0]} size={[0.09, 0.34, 0.09]} color={PAL.sun} radius={0.03} rough={0.3} />
          <Bola pos={[0, -0.1, 0]} r={0.06} color={PAL.sun} rough={0.3} />
        </group>
      ) : null}
    </group>
  );
};

const Pulse: React.FC<{t0: number; dur: number; y0: number; y1: number; color: string}> = ({t0, dur, y0, y1, color}) => {
  const t = useSec();
  const u = clamp((t - t0) / dur);
  if (t < t0 || u >= 1) return null;
  return <Bola pos={[-2.6, lerp(y0, y1, ease.inOut(u)), -3.75]} r={0.08 * (0.9 + 0.3 * Math.sin(u * Math.PI))} color={color} rough={0.25} shadow={false} />;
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
          fontSize: fit(text, 72, 820),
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

  const sHurt = at("kita perih");
  const sCry = at("menangis cuma");
  const s2 = at("ternyata di dalam sel");
  const sSul = at("senyawa belerang");
  const sEnz = at("ada juga enzim");
  const s3 = at("pas kamu mengirisnya");
  const sBreak = at("itu pecah");
  const sMix = at("keduanya bercampur");
  const s4 = at("hasilnya terbentuk gas");
  const sVap = at("mudah menguap");
  const sUp = at("melayang ke atas");
  const sHit = at("gas itu mengenai");
  const sNerve = at("memicu saraf peka");
  const s6 = at("saraf itu langsung");
  const sBrain = at("sinyal ke otak");
  const sAlert = at("ada yang mengganggu");
  const s7 = at("otak pun menyuruh");
  const sTear = at("mengeluarkan air mata");
  const sWash = at("untuk membilasnya");
  const sNot = at("bukan karena sedih");
  const sShield = at("tapi karena matamu");
  const sMemb = at("membela diri");

  const keys: K[] = [
    {t: 0, p: [2.1, 2.15, 9.0], l: [0.7, 1.4, -3.5]},
    // dekat ke tokoh yang menunjuk bawang
    {t: sHurt + 0.15, p: [4.4, 1.75, 2.1], l: [1.9, 1.1, -3.8]},
    {t: sCry + 0.4, p: [4.1, 1.75, 2.6], l: [1.8, 1.1, -3.8]},
    {t: s2 - 0.35, p: [0.8, 1.9, 1.9], l: [-0.4, 1.6, -3.2]},
    {t: s3 - 0.25, p: [0.8, 1.95, 1.6], l: [-0.4, 1.6, -3.2]},
    {t: sMix + 0.6, p: [0.2, 1.9, 1.8], l: [-0.4, 1.6, -3.2]},
    {t: s4 + 0.5, p: [0.0, 2.3, 2.2], l: [-0.6, 2.0, -3.2]},
    {t: sVap + 0.4, p: [-0.8, 2.3, 2.4], l: [-1.3, 2.05, -3.2]},
    {t: sUp + 0.3, p: [-1.9, 2.2, 2.0], l: [-2.6, 1.98, -3.1]},
    {t: sNerve + 0.3, p: [-1.9, 2.2, 1.5], l: [-2.6, 1.98, -3.1]},
    {t: s6 + 0.15, p: [-2.0, 3.2, 0.8], l: [-2.6, 3.2, -4.2]},
    {t: sAlert + 0.3, p: [-2.0, 3.2, 0.6], l: [-2.6, 3.2, -4.2]},
    {t: s7 + 0.2, p: [-1.9, 2.2, 1.7], l: [-2.6, 1.98, -3.1]},
    {t: sNot - 0.2, p: [1.9, 2.2, 6.2], l: [0.2, 1.35, -3.2]},
    {t: sMemb + 0.4, p: [2.4, 2.2, 5.6], l: [0.5, 1.35, -3.2]},
  ];

  // Tokoh: jalan masuk di balik meja, lalu berdiri menghadap kamera sambil menunjuk.
  const masuk = ease.out(clamp((t - 0.1) / 1.4));
  const xTokoh = lerp(3.9, 2.2, masuk);
  const langkah = t > 0.1 && t < 1.5 ? 1 : 0;
  const tunjukBawang = clamp((t - sHurt - 0.3) / 0.4) * clamp((s3 - 0.35 - t) / 0.4);
  const tunjukMata = clamp((t - sUp - 0.1) / 0.4) * clamp((sMemb + 0.2 - t) / 0.4);
  const tunjuk = Math.max(tunjukBawang, tunjukMata, 0);

  const c = camAt(t, keys);

  return (
    <>
      <Stage3D sky="#d6e7f2" fog={{color: "#dbeaf4", near: 30, far: 80}} sun={[7, 13, 12]} area={20} sunPower={2.25} exposure={1.12}>
        <Kamera pos={c.p} look={c.l} fov={40} />

        <Dapur />

        <Tokoh pos={[xTokoh, 0, -4.9]} rot={0.18} langkah={langkah} tunjuk={tunjuk} />

        <Bawang sCut={s3} sBreak={sBreak} sOut={sHit + 0.4} />
        <Irisan s3={s3} />

        {/* senyawa belerang (kuning) dan enzim (teal) di dalam belahan bawang */}
        {[0, 1, 2, 3].map((i) => (
          <Partikel
            key={"su" + i}
            start={sSul + 0.08 * i}
            x0={-0.85 + i * 0.14}
            x1={-0.25 - i * 0.05}
            y0={1.5}
            y1={1.85 + 0.1 * i}
            warna={PAL.sun}
            seed={"su" + i}
            kotak
          />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Partikel
            key={"en" + i}
            start={sEnz + 0.08 * i}
            x0={-0.6 + i * 0.16}
            x1={-0.1 + i * 0.06}
            y0={1.35}
            y1={1.65 + 0.08 * i}
            warna={PAL.teal}
            seed={"en" + i}
          />
        ))}
        {t >= sMix ? <Bola pos={[-0.9, 1.75, -3.8]} r={0.12 + 0.05 * Math.sin(t * 6)} color={PAL.koral} rough={0.2} shadow={false} /> : null}

        <Gas start={s4 + 0.3} toEye={sUp} out={sWash} />
        <Mata tPop={sUp + 0.1} tNerve={sNerve} tTear={sTear} tWash={sWash} tShield={sShield} />
        <Otak tIn={s6 - 0.2} tAlert={sAlert} />

        {[0, 1, 2].map((k) => (
          <Pulse key={"up" + k} t0={s6 + 0.25 * k} dur={1.5} y0={2.0} y1={2.95} color={PAL.sun} />
        ))}
        {[0, 1, 2].map((k) => (
          <Pulse key={"dn" + k} t0={s7 + 0.12 * k} dur={1.2} y0={2.95} y1={2.0} color={PAL.koral} />
        ))}
      </Stage3D>

      <Grain opacity={0.08} vignette={0.2} />

      <Show from={0.2} to={s2 - 0.5} fade={0.2}>
        <div style={{position: "absolute", top: 430, left: 0, width: W, display: "flex", justifyContent: "center"}}>
          <div style={{background: PAL.sun, borderRadius: 44, padding: "12px 34px 18px", boxShadow: `0 12px 0 ${PAL.ink}`}}>
            <WordPop text="KENAPA PERIH?" at={0.24} color={PAL.ink} style={{fontFamily: FONT, fontWeight: 800, fontSize: 86}} />
          </div>
        </div>
      </Show>

      <Sticker from={sSul + 0.2} to={s3 - 0.15} top={330} text="SENYAWA BELERANG" bg={PAL.sun} />
      <Sticker from={sEnz + 0.2} to={s3 - 0.15} top={1210} text="ENZIM" bg={PAL.teal} />
      <Sticker from={sBreak + 0.1} to={s4 - 0.1} top={330} text="PECAH & CAMPUR" bg={PAL.koral} />
      <Sticker from={sVap + 0.2} to={sUp + 0.1} top={330} text="GAS MENGUAP" bg={PAL.koral} />
      <Sticker from={sNerve + 0.2} to={s6 - 0.15} top={300} text="SARAF PEKA" bg={PAL.sun} />
      <Sticker from={sTear + 0.2} to={sNot - 0.1} top={300} text="AIR MATA" bg={PAL.teal} />
      <Sticker from={sNot + 0.15} to={sShield + 0.2} top={300} text="BUKAN SEDIH" bg={PAL.pink} />
      <Sticker from={sMemb + 0.2} to={999} top={300} text="MATA MEMBELA DIRI" bg={PAL.sun} />

      <Sfx kind="whoosh" at={s2 - 0.3} />
      <Sfx kind="tick" at={s3} />
      <Sfx kind="pop" at={sBreak} />
      <Sfx kind="whoosh" at={sUp - 0.1} />
      <Sfx kind="impact" at={sHit} />
      <Flash at={s6 - 0.2} dur={0.26} color={PAL.krem} peak={0.5} />
      <Flash at={sNot - 0.2} dur={0.26} color={PAL.krem} peak={0.45} />
    </>
  );
};

export default Video;
