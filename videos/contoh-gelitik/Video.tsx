// 3D PENUH: "Kenapa kita tidak bisa menggelitik diri sendiri?"
// Konsep: badan kapsul teal digelitik tangan. Otak menebak dulu lewat "bayangan sentuhan"
// kuning yang mendahului tangan sendiri. Bevel, smooth shading, satu matahari, bayangan lembut.
import React from "react";
import {random} from "remotion";
import {FONT, PAL, Pop3, Show, at, atEnd, clamp, ease, fit, useSec, useTween} from "../kit";
import type {Meta} from "../kit";
import {Bola, Kamera, Lantai, Stage3D, Tabung, useTex} from "../kit3d";
import {Bantal, Bingkai, BolaMainan, Buku, Debu, Dinding, Kain, Lampu, Tanaman, Tokoh} from "../kit3d-hiasan";

type V3 = [number, number, number];
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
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

export const meta: Meta = {
  tailSec: 3,
  subtitles: {top: 1450, bg: PAL.krem, color: PAL.ink, accent: PAL.koral},
};

const Z = 0.55; // kedalaman tangan (sedikit di depan badan)

// ---------------------------------------------------------------- benda dasar
const Badan: React.FC<{wob?: number; squash?: number}> = ({wob = 0, squash = 1}) => {
  const t = useSec();
  return (
    <group position={[0, 0.35 + Math.sin(t * 1.6) * 0.06, 0]} rotation={[0, 0, wob]} scale={[squash, 1 / squash, squash]}>
      {/* badan kapsul: satu permukaan halus, bukan tumpukan bola */}
      <mesh castShadow receiveShadow>
        <capsuleGeometry args={[0.9, 1.6, 12, 40]} />
        <meshStandardMaterial color={PAL.teal} roughness={0.42} metalness={0} />
      </mesh>
      {/* muka: dua mata dan pipi, supaya badannya punya arah pandang */}
      <Bola pos={[-0.32, 1.05, 0.68]} r={0.19} color="#FFF7EA" rough={0.2} />
      <Bola pos={[0.32, 1.05, 0.68]} r={0.19} color="#FFF7EA" rough={0.2} />
      <Bola pos={[-0.3, 1.04, 0.83]} r={0.09} color="#141422" rough={0.1} />
      <Bola pos={[0.34, 1.04, 0.83]} r={0.09} color="#141422" rough={0.1} />
      <Bola pos={[-0.62, 0.82, 0.6]} r={0.12} color={PAL.pink} rough={0.55} />
      <Bola pos={[0.62, 0.82, 0.6]} r={0.12} color={PAL.pink} rough={0.55} />
    </group>
  );
};

// Tangan = telapak + empat jari + ibu jari. Ujung lengan masuk dari tepi layar.
const Tangan: React.FC<{x: number; y?: number; side: -1 | 1; color: string; size?: number}> = ({x, y = 0.2, side, color, size = 1}) => {
  const edge = side * 14;
  const len = Math.max(Math.abs(edge - x), 0.01);
  return (
    <group visible={size > 0.001}>
      <group position={[x, y, Z]} scale={Math.max(size, 0.0001)}>
        <Bola r={0.5} scale={[1.15, 0.9, 0.7]} color={color} rough={0.55} />
        {[-0.3, -0.1, 0.1, 0.3].map((off, i) => (
          <group key={i} position={[off * side, 0.42 - Math.abs(off) * 0.35, 0]} rotation={[0, 0, -off * 1.4 * side]}>
            <Tabung pos={[0, 0.2, 0]} r0={0.1} r1={0.085} h={0.42} color={color} rough={0.55} seg={16} />
          </group>
        ))}
        <group position={[-0.42 * side, -0.12, 0.1]} rotation={[0, 0, 0.9 * side]}>
          <Tabung pos={[0, -0.16, 0]} r0={0.11} r1={0.09} h={0.36} color={color} rough={0.55} seg={16} />
        </group>
      </group>
      <mesh position={[(x + edge) / 2, y, Z]} rotation={[0, 0, Math.PI / 2]} scale={[1, len, 1]} castShadow>
        <cylinderGeometry args={[0.2, 0.24, 1, 16]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
    </group>
  );
};

const Otak: React.FC<{start: number; tilt: number}> = ({start, tilt}) => {
  const t = useSec();
  const pulse = 1 + 0.1 * Math.sin(t * 5);
  return (
    <Pop3 start={start} position={[0, 3.1, 0]} rotation={[0, Math.sin(t * 0.8) * 0.25, tilt]}>
      <Bola pos={[-0.46, 0, 0]} r={0.82} color={PAL.pink} rough={0.36} />
      <Bola pos={[0.46, 0, 0]} r={0.82} color={PAL.pink} rough={0.36} />
      {[[-0.7, 0.4, 0.55], [0, 0.58, 0.62], [0.7, 0.4, 0.55], [-0.5, -0.3, 0.66], [0.5, -0.3, 0.66]].map((q, i) => (
        <Bola key={i} pos={[q[0], q[1], q[2]]} r={0.26} color="#f9bcc5" rough={0.4} />
      ))}
      <Bola pos={[0, -0.55, -0.6]} r={0.38 * pulse} color={PAL.sun} rough={0.25} />
    </Pop3>
  );
};

// Percik: segi delapan terbang keluar dari titik sentuhan.
const Percik: React.FC<{start: number; px: number; py: number; n?: number; power?: number}> = ({start, px, py, n = 7, power = 1.6}) => {
  const p = useTween(start, 0.9, ease.out);
  if (p <= 0 || p >= 1) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`pc${i}`) * 0.5;
        const d = power * (0.6 + random(`pd${i}`) * 0.8) * p;
        return (
          <mesh key={i} position={[px + Math.cos(a) * d, py + Math.sin(a) * d, Z + 0.3]} rotation={[p * 4, p * 3, 0]} scale={Math.max(0.28 * (1 - p), 0.0001)} castShadow>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={i % 2 ? PAL.sun : PAL.koral} roughness={0.3} />
          </mesh>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- teks HTML di atas kanvas
const Kata: React.FC<{start: number; end: number; top: number; color: string; size?: number; rot?: number; children: string}> = ({
  start,
  end,
  top,
  color,
  size = 110,
  rot = 0,
  children,
}) => {
  const p = useTween(start, 0.5, ease.back);
  return (
    <Show from={start} to={end} fade={0.2}>
      <div style={{position: "absolute", top, width: 1080, display: "flex", justifyContent: "center"}}>
        <div
          style={{
            background: color,
            color: PAL.ink,
            padding: "10px 46px 14px",
            borderRadius: 70,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: fit(children, size, 820),
            boxShadow: `0 12px 0 ${PAL.ink}`,
            transform: `rotate(${rot}deg) scale(${0.6 + 0.4 * p})`,
          }}
        >
          {children}
        </div>
      </div>
    </Show>
  );
};

// ---------------------------------------------------------------- video
const Video: React.FC = () => {
  const t = useSec();
  const lantai = useTex("#e9dcc2", ["#e0d1b4", "#f3e8d2", "#d6c6a6"], 1400, 1, 3, 4, 5);
  const karpet = useTex("#cfe3dc", ["#c2d8d0", "#dcece6", "#b6cdc5"], 1600, 2, 4, 6, 43);
  const sB = at("Padahal kalau orang lain");
  const sC = at("Rahasianya ada di otak kecil");
  const sD = at("Saat kamu menggerakkan tangan");
  const sE = at("Karena sudah ketebak");
  const sF = at("Tapi kalau sentuhannya datang");
  const sG = at("dari orang lain");
  const end = atEnd("Dan geli pun terasa");

  // A: tangan sendiri menyentuh, badan tenang
  const ownA = t < sB ? -(1.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 3.2))) : null;
  // B: tangan orang lain menggelitik
  const inB = useTween(sB + 0.3, 0.5, ease.out);
  const outB = useTween(sC, 0.5, ease.in);
  const hitB = t > sB + 0.8 && t < sC + 0.3;
  const otherB = 5 - inB * 3.55 + outB * 6;
  const wobB = hitB ? Math.sin(t * 22) * 0.08 : 0;
  // D/E: tangan sendiri pelan, bayangan sentuhan mendahului
  const handD = useTween(sD, 2.7, ease.inOut);
  const ownD = t >= sD && t < sF ? -(9 - handD * 7.6) : null;
  const ghostGo = useTween(sD + 0.5, 0.8, ease.inOut);
  const ghostOut = useTween(sF, 0.3, ease.in);
  const gx = ghostGo * -1.0;
  const gy = 2.4 - ghostGo * 2.2 + Math.sin(ghostGo * Math.PI) * 1.2;
  const gz = -0.6 + ghostGo * (Z + 0.85);
  const ghostScale = (t >= sD + 0.5 ? 1 : 0) * (1 - ghostOut) * (1 + 0.1 * Math.sin(t * 9));
  // E: sentuhan diredam
  const ring = useTween(sE + 0.9, 0.9, ease.out);
  // F/G: sentuhan mendadak, otak bingung
  const inG = useTween(sG - 0.1, 0.18, ease.out);
  const handG = t >= sF ? 9 - inG * 7.55 : null;
  const hitG = t > sG + 0.1;
  const wobG = hitG ? Math.sin(t * 24) * 0.1 * Math.max(0, 1 - (t - sG) / 4) : 0;
  const tilt = t >= sF ? Math.sin((t - sF) * 3) * 0.18 : 0;
  const bodySquash = t > sG + 0.1 ? 1 + 0.04 * Math.sin(t * 24) : 1;

  // Tokoh channel: berjalan masuk saat "orang lain" disebut, lalu menunjuk badan kapsul.
  const langkahMasuk = clamp((t - (sB + 0.1)) / 1.0);
  const xTokoh = lerp(-3.3, -1.45, ease.out(langkahMasuk));
  const langkahTokoh = t > sB + 0.1 && t < sB + 1.1 ? 1 : 0;
  const tunjukGeli = clamp((t - sB + 0.45) / 0.4) * clamp((sC + 0.3 - t) / 0.4);
  const tunjukLain = clamp((t - sG - 0.1) / 0.35);
  const tunjukTokoh = Math.max(tunjukGeli, tunjukLain, 0);

  const cam = camAt(t, [
    {t: 0, p: [0, 0.5, 12.4], l: [0, 0.1, 0]},
    {t: sB, p: [1.3, 0.5, 11.9], l: [0, 0.1, 0]},
    // shot dekat tokoh yang menunjuk badan kapsul
    {t: sB + 0.25, p: [0.1, 0.1, 7.2], l: [-0.5, 0.1, 1.0]},
    {t: sC - 0.2, p: [0, 0.5, 12.3], l: [0, 0.1, 0]},
    {t: sC + 0.8, p: [0, 3.1, 9.4], l: [0, 2.6, 0]},
    {t: sD, p: [0, 1.2, 13.8], l: [0, 0.8, 0]},
    {t: sF, p: [-1.6, 1.2, 13.5], l: [0, 0.8, 0]},
    {t: sG, p: [3.1, 1.1, 12.5], l: [0, 0.7, 0]},
    {t: end, p: [2.3, 1.0, 13.3], l: [0, 0.75, 0]},
  ]);

  return (
    <>
      <Stage3D sky="#d8e8f4" fog={{color: "#d8e8f4", near: 26, far: 60}} sun={[6, 12, 10]} area={14}>
        <Kamera pos={cam.p} look={cam.l} fov={40} />
        {/* lantai + dinding latar: bayangan jatuh ke permukaan, bukan ke udara */}
        <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#e9dcc2" map={lantai} roughness={0.92} />
        </mesh>

        {/* ------- ruang tamu: dinding, karpet, dan perabot di sekeliling ------- */}
        <Dinding z={-9} warna="#eadfcd" garis={["#e3d7c2", "#f2e9d8", "#dccfb8"]} />
        <Lantai pos={[0, -1.33, 0.4]} size={[30, 24]} color="#cfe3dc" tex={karpet} />
        <Bantal pos={[-3.5, -0.86, -1.5]} size={[2.6, 0.72, 2.1]} rot={[0, 0.34, 0.05]} />
        <Bantal pos={[3.6, -0.96, -1.1]} size={[2.1, 0.6, 1.8]} warna={PAL.sun} rot={[0, -0.42, -0.04]} />
        <Tanaman pos={[5.3, -1.35, -3.2]} skala={1.05} />
        <Tanaman pos={[-5.4, -1.35, -3.6]} skala={0.82} pot="#c07a54" daun="#4f9a63" />
        <Buku pos={[2.15, -1.22, -2.5]} rot={-0.3} />
        <BolaMainan pos={[1.5, -0.98, -0.9]} r={0.42} warna={PAL.teal} />
        <BolaMainan pos={[-2.05, -1.1, -0.2]} r={0.28} warna={PAL.sun} />
        <BolaMainan pos={[4.3, -1.04, -1.5]} r={0.34} warna={PAL.koral} />
        <Kain pos={[-4.6, -1.3, -0.2]} size={[2.6, 0.12, 1.8]} rot={[0, 0.6, 0]} warna="#ffdca8" />
        <Bingkai pos={[-3.4, 3.4, -8.8]} size={[2, 2.6]} isi="#7ec4b8" rotZ={0.03} />
        <Bingkai pos={[3.3, 3.9, -8.8]} size={[1.7, 1.7]} isi={PAL.pink} rotZ={-0.05} />
        <Lampu pos={[0, 6.4, -4.6]} />
        <Debu n={26} luas={[16, 9, 10]} y={2.6} warna="#fff8ea" />

        <Tokoh pos={[xTokoh, -1.33, 1.3]} rot={-0.5} langkah={langkahTokoh} tunjuk={tunjukTokoh} />

        <Badan wob={wobB + wobG} squash={bodySquash} />
        {ownA !== null && <Tangan x={ownA} side={-1} color={PAL.krem2} />}
        {t >= sB + 0.3 && t < sC + 0.6 && <Tangan x={otherB} side={1} color={PAL.koral} />}
        <Percik start={sB + 0.85} px={1.0} py={0.5} power={1.2} />
        <Otak start={sC + 0.3} tilt={tilt} />
        {ownD !== null && <Tangan x={ownD} side={-1} color={PAL.krem2} />}
        <Bola pos={[gx, gy, gz]} r={Math.max(ghostScale * 0.5, 0.0001)} color={PAL.sun} rough={0.2} opacity={0.5} />
        <group position={[-1.0, 0.2, Z + 0.2]} scale={0.6 + ring * 1.2} visible={t >= sE + 0.9 && ring < 1}>
          <mesh>
            <torusGeometry args={[0.8, 0.07, 12, 40]} />
            <meshStandardMaterial color={PAL.sun} roughness={0.3} transparent opacity={Math.max(0.0, 1 - ring)} />
          </mesh>
        </group>
        {handG !== null && <Tangan x={handG} side={1} color={PAL.koral} />}
        <Percik start={sG + 0.1} px={1.0} py={0.5} n={9} power={1.5} />
      </Stage3D>

      <Kata start={0.2} end={sB} top={260} color={PAL.krem} rot={-3}>
        Gelitik diri sendiri?
      </Kata>
      <Kata start={sB + 0.9} end={sC} top={1190} color={PAL.sun} size={150} rot={4}>
        HAHAHA!
      </Kata>
      <Kata start={sC + 0.9} end={sD} top={290} color={PAL.pink} size={120}>
        Otak kecil
      </Kata>
      <Kata start={sD + 1.2} end={sE} top={1190} color={PAL.sun} size={96}>
        Otak menebak dulu
      </Kata>
      <Kata start={sE + 0.6} end={sF} top={1190} color={PAL.teal} size={130} rot={-2}>
        DIREDAM
      </Kata>
      <Kata start={sG + 0.1} end={end + 5} top={1190} color={PAL.koral} size={150} rot={-4}>
        GELI!
      </Kata>
    </>
  );
};

export default Video;
