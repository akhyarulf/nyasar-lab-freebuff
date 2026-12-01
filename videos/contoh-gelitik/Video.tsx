// CONTOH 3D: "Kenapa kita tidak bisa menggelitik diri sendiri?"
// Konsep: kapsul teal (badan) digelitik tangan. Otak low-poly menebak dulu lewat "bayangan sentuhan" kuning.
// Latar INK, kamera berpindah dekat-jauh. Hanya contoh teknik; video baru sebaiknya punya metafora dan kamera sendiri.
import React from "react";
import {random} from "remotion";
import {Mat, PAL, Pop3, Rig, Scene3D, Show, FONT, at, atEnd, ease, fit, useSec, useTween} from "../kit";
import type {Meta} from "../kit";

export const meta: Meta = {
  tailSec: 3,
  subtitles: {top: 1450, bg: PAL.krem, color: PAL.ink, accent: PAL.koral},
};

const Z = 0.55; // kedalaman tangan (sedikit di depan badan)

// ---------------------------------------------------------------- benda dasar
const Badan: React.FC<{wob?: number; squash?: number}> = ({wob = 0, squash = 1}) => {
  const t = useSec();
  return (
    <group position={[0, Math.sin(t * 1.6) * 0.06, 0]} rotation={[0, 0, wob]} scale={[squash, 1 / squash, squash]}>
      <mesh>
        <cylinderGeometry args={[0.9, 0.9, 1.6, 10]} />
        <Mat color={PAL.teal} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.9, 10, 8]} />
        <Mat color={PAL.teal} />
      </mesh>
      <mesh position={[0, -0.8, 0]}>
        <sphereGeometry args={[0.9, 10, 8]} />
        <Mat color={PAL.teal} />
      </mesh>
    </group>
  );
};

// Tangan = bola di ujung lengan silinder yang datang dari tepi layar. side: -1 kiri, +1 kanan.
const Tangan: React.FC<{x: number; y?: number; side: -1 | 1; color: string; size?: number}> = ({x, y = 0.2, side, color, size = 1}) => {
  const edge = side * 14;
  const len = Math.max(Math.abs(edge - x), 0.01);
  return (
    <group visible={size > 0.001}>
      <mesh position={[x, y, Z]} scale={Math.max(size, 0.0001)}>
        <icosahedronGeometry args={[0.5, 1]} />
        <Mat color={color} />
      </mesh>
      <mesh position={[(x + edge) / 2, y, Z]} rotation={[0, 0, Math.PI / 2]} scale={[1, len, 1]}>
        <cylinderGeometry args={[0.2, 0.2, 1, 8]} />
        <Mat color={color} />
      </mesh>
    </group>
  );
};

const Otak: React.FC<{start: number; tilt: number}> = ({start, tilt}) => {
  const t = useSec();
  const pulse = 1 + 0.14 * Math.sin(t * 5);
  return (
    <Pop3 start={start} position={[0, 2.95, 0]} rotation={[0, Math.sin(t * 0.8) * 0.25, tilt]}>
      <mesh position={[-0.46, 0, 0]}>
        <icosahedronGeometry args={[0.8, 1]} />
        <Mat color={PAL.pink} />
      </mesh>
      <mesh position={[0.46, 0, 0]}>
        <icosahedronGeometry args={[0.8, 1]} />
        <Mat color={PAL.pink} />
      </mesh>
      <mesh position={[0, -0.55, -0.6]} scale={pulse}>
        <icosahedronGeometry args={[0.38, 0]} />
        <Mat color={PAL.sun} />
      </mesh>
    </Pop3>
  );
};

// Ledakan kecil: segi delapan terbang keluar dari titik (px, py, Z), mengecil kembali.
const Percik: React.FC<{start: number; px: number; py: number; n?: number; power?: number}> = ({start, px, py, n = 7, power = 1.6}) => {
  const p = useTween(start, 0.9, ease.out);
  const fade = Math.max(0, 1 - p);
  return (
    <group visible={p > 0 && p < 1}>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`pc${i}`) * 0.5;
        const d = power * (0.6 + random(`pd${i}`) * 0.8) * p;
        return (
          <mesh key={i} position={[px + Math.cos(a) * d, py + Math.sin(a) * d, Z + 0.3]} rotation={[p * 4, p * 3, 0]} scale={Math.max(0.28 * fade, 0.0001)}>
            <octahedronGeometry args={[1, 0]} />
            <Mat color={i % 2 ? PAL.sun : PAL.koral} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- teks HTML di atas kanvas
// Stiker teks: kapsul berwarna dengan teks INK, jadi tetap terbaca di atas benda 3D apa pun.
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
  const wobB = hitB ? Math.sin(t * 22) * 0.1 : 0;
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
  const wobG = hitG ? Math.sin(t * 24) * 0.13 * Math.max(0, 1 - (t - sG) / 4) : 0;
  const tilt = t >= sF ? Math.sin((t - sF) * 3) * 0.18 : 0;
  const bodySquash = t > sG + 0.1 ? 1 + 0.05 * Math.sin(t * 24) : 1;

  return (
    <>
      <Scene3D bg={PAL.ink} flat>
        <Rig
          keys={[
            {t: 0, pos: [0, -0.2, 12], look: [0, -0.7, 0]},
            {t: sB, pos: [1.2, -0.2, 11.6], look: [0, -0.7, 0]},
            {t: sC - 0.2, pos: [0, -0.2, 12], look: [0, -0.7, 0]},
            {t: sC + 0.8, pos: [0, 2.7, 9], look: [0, 2.2, 0]},
            {t: sD, pos: [0, 0.7, 13.5], look: [0, 0.2, 0]},
            {t: sF, pos: [-1.5, 0.7, 13.2], look: [0, 0.2, 0]},
            {t: sG, pos: [3, 0.6, 12.2], look: [0, 0.1, 0]},
            {t: end, pos: [2.2, 0.5, 13], look: [0, 0.15, 0]},
          ]}
        />
        <Badan wob={wobB + wobG} squash={bodySquash} />
        {ownA !== null && <Tangan x={ownA} side={-1} color={PAL.krem} />}
        {t >= sB + 0.3 && t < sC + 0.6 && <Tangan x={otherB} side={1} color={PAL.koral} />}
        <Percik start={sB + 0.85} px={1.0} py={0.5} power={1.2} />
        <Otak start={sC + 0.3} tilt={tilt} />
        {ownD !== null && <Tangan x={ownD} side={-1} color={PAL.krem} />}
        <group position={[gx, gy, gz]} scale={Math.max(ghostScale * 0.5, 0.0001)}>
          <mesh>
            <icosahedronGeometry args={[1, 1]} />
            <Mat color={PAL.sun} opacity={0.55} />
          </mesh>
        </group>
        <group position={[-1.0, 0.2, Z + 0.2]} scale={0.6 + ring * 1.2} visible={t >= sE + 0.9 && ring < 1}>
          <mesh>
            <torusGeometry args={[0.8, 0.07, 6, 14]} />
            <Mat color={PAL.sun} opacity={Math.max(0.0, 1 - ring)} />
          </mesh>
        </group>
        {handG !== null && <Tangan x={handG} side={1} color={PAL.koral} />}
        <Percik start={sG + 0.1} px={1.0} py={0.5} n={9} power={1.5} />
      </Scene3D>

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
