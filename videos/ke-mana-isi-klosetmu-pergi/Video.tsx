// 3D bergaya ilustrasi: "Ke mana isi klosetmu pergi?" — potongan tanah dibelah: kloset di atas,
// tangki septik beton di bawahnya (dinding depan dibuang supaya isinya terlihat),
// lalu pipa rembesan menuju bidang resapan dan sumur air di sebelahnya.
// Lapis kedua: tanah berlapis + rumput + pohon, pipa tersambung (Tube), anotasi penunjuk,
// dan tekstur kertas (Grain) supaya terasa ilustrasi cetak.
import React from "react";
import {random} from "remotion";
import {Callout, Grain, Mat, Obj, PAL, Pop3, Rig, Scene3D, Show, Tube, FONT, W, at, clamp, ease, fit, useSec, useShake, useSpringAt, useTween, Sfx, Flash, Wipe, WordPop} from "../kit";
import type {Meta} from "../kit";

export const meta: Meta = {
  tailSec: 3,
  subtitles: {top: 1450, bg: PAL.ink, color: PAL.krem, accent: PAL.sun},
};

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

/* ---------- teks (HTML di atas kanvas) ---------- */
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

/* ---------- bakteri kecil (berdenyut naik) ---------- */
const Bakteri: React.FC<{start: number; x: number; y: number; z: number; seed: string; color: string; riseTo?: number}> = ({start, x, y, z, seed, color, riseTo = 0.9}) => {
  const t = useSec();
  const p = useSpringAt(start);
  const u = (random(seed) * 3 + t * 0.42) % 1;
  return (
    <mesh
      position={[x + 0.13 * Math.sin(t * 2.2 + random(seed + "w") * 6), y + riseTo * u, z]}
      rotation={[t * 1.1, t * 0.85, 0]}
      scale={Math.max(p * (0.16 + 0.07 * random(seed + "s")), 0.0001)}
      castShadow
    >
      <octahedronGeometry args={[1, 0]} />
      <Mat color={color} />
    </mesh>
  );
};

/* ---------- rumpun rumput di permukaan tanah ---------- */
const Rumput: React.FC<{x: number; z: number; seed: string; y?: number}> = ({x, z, seed, y = 1.13}) => (
  <>
    {Array.from({length: 3}).map((_, i) => (
      <mesh
        key={i}
        position={[x + (random(seed + "x" + i) - 0.5) * 0.34, y + 0.13, z + (random(seed + "z" + i) - 0.5) * 0.34]}
        rotation={[0, random(seed + "r" + i) * 1.4, (random(seed + "t" + i) - 0.5) * 0.6]}
        scale={0.75 + 0.5 * random(seed + "s" + i)}
      >
        <coneGeometry args={[0.1, 0.4, 4]} />
        <Mat color={PAL.teal} />
      </mesh>
    ))}
  </>
);

/* ---------- adegan 1: kloset utuh di atas latar kosong ---------- */
const Kloset: React.FC<{start: number}> = ({start}) => {
  const t = useSec();
  return (
    <Pop3 start={start} position={[40, -0.35, 0]}>
      <group rotation={[0.03 * Math.sin(t * 1.1), 0.42 * Math.sin(t * 0.6), 0]}>
        <Obj pos={[0, 0.04, 0]} color={PAL.krem2} outline={0.02}>
          <boxGeometry args={[2.1, 0.16, 1.9]} />
        </Obj>
        <Obj pos={[0, 0.34, 0]} color={PAL.krem} outline={0.05}>
          <cylinderGeometry args={[0.46, 0.54, 0.68, 12]} />
        </Obj>
        <Obj pos={[0, 1.02, 0.04]} color={PAL.krem} outline={0.045}>
          <cylinderGeometry args={[0.94, 0.58, 0.72, 14]} />
        </Obj>
        <Obj pos={[0, 1.36, 0.06]} color={PAL.teal} outline={0.02} shadow={false}>
          <cylinderGeometry args={[0.62, 0.5, 0.06, 14]} />
        </Obj>
        <Obj pos={[0, 1.46, 0.04]} rot={[Math.PI / 2, 0, 0]} color={PAL.pink} outline={0.09}>
          <torusGeometry args={[0.88, 0.13, 8, 20]} />
        </Obj>
        <Obj pos={[0, 1.6, -0.66]} rot={[-0.28, 0, 0]} color={PAL.krem2} outline={0.05}>
          <boxGeometry args={[1.62, 0.1, 1.16]} />
        </Obj>
        <Obj pos={[0, 2.34, -0.8]} color={PAL.krem} outline={0.035}>
          <boxGeometry args={[1.78, 1.24, 0.78]} />
        </Obj>
        <Obj pos={[0, 3.0, -0.8]} color={PAL.krem2} outline={0.06}>
          <boxGeometry args={[1.9, 0.16, 0.9]} />
        </Obj>
        <Obj pos={[0, 3.12, -0.8]} color={PAL.sun} outline={0.12}>
          <cylinderGeometry args={[0.17, 0.17, 0.08, 10]} />
        </Obj>
        <Obj pos={[0, 0.5, -1.02]} color={PAL.krem2} outline={0}>
          <cylinderGeometry args={[0.26, 0.26, 1.15, 10]} />
        </Obj>
      </group>
      {Array.from({length: 3}).map((_, i) => {
        const u = (t * 0.75 + i * 0.33) % 1;
        return (
          <mesh key={i} position={[40 + (i - 1) * 0.26, 3.5 - 2.0 * u, 0.1]} scale={0.14 + 0.05 * random("kd" + i)}>
            <icosahedronGeometry args={[1, 0]} />
            <Mat color={PAL.koral} />
          </mesh>
        );
      })}
    </Pop3>
  );
};

/* ---------- penampang tanah + rumah ---------- */
const Dunia: React.FC<{start: number}> = ({start}) => (
  <>
    <Pop3 start={start}>
      {/* tanah: satu blok besar + dua lapisan tipis supaya terbaca berlapis */}
      <Obj pos={[0.5, -2.6, 0.1]} color={PAL.teal} outline={0.012}>
        <boxGeometry args={[16, 7, 5]} />
      </Obj>
      <mesh position={[0.5, -0.35, 0.1]}>
        <boxGeometry args={[16.02, 0.14, 5.02]} />
        <Mat color={PAL.ink} opacity={0.16} />
      </mesh>
      <mesh position={[0.5, -2.5, 0.1]}>
        <boxGeometry args={[16.02, 0.1, 5.02]} />
        <Mat color={PAL.ink} opacity={0.14} />
      </mesh>
      {/* batu kecil di dalam tanah */}
      {Array.from({length: 6}).map((_, i) => (
        <mesh
          key={"p" + i}
          position={[lerp(-6, 7, random("px" + i)), lerp(-4.6, -0.6, random("py" + i)), lerp(-2, 2.2, random("pz" + i))]}
          rotation={[random("pa" + i) * 3, random("pb" + i) * 3, 0]}
          scale={0.16 + 0.12 * random("ps" + i)}
        >
          <octahedronGeometry args={[1, 0]} />
          <Mat color={PAL.krem2} />
        </mesh>
      ))}
      <Obj pos={[0.5, 0.95, 0.1]} color={PAL.krem2} outline={0.012}>
        <boxGeometry args={[16, 0.36, 5]} />
      </Obj>
      <Rumput x={-6.2} z={0.4} seed="r1" />
      <Rumput x={-4.7} z={-1.5} seed="r2" />
      <Rumput x={3.6} z={-1.4} seed="r3" />
      <Rumput x={6.4} z={0.6} seed="r4" />
      <Rumput x={-2.4} z={1.9} seed="r5" />
    </Pop3>
    <Pop3 start={start + 0.25}>
      {/* rumah */}
      <Obj pos={[0.2, 2.45, 0.3]} color={PAL.krem} outline={0.026}>
        <boxGeometry args={[3.4, 2.4, 2.7]} />
      </Obj>
      <Obj pos={[0.2, 4.05, 0.3]} rot={[0, Math.PI / 4, 0]} color={PAL.koral} outline={0.03}>
        <coneGeometry args={[2.5, 1.3, 4]} />
      </Obj>
      <Obj pos={[0.2, 1.5, 1.68]} color={PAL.ink} outline={0}>
        <boxGeometry args={[0.86, 1.62, 0.1]} />
      </Obj>
      <Obj pos={[0.52, 1.5, 1.76]} color={PAL.sun} outline={0} shadow={false}>
        <sphereGeometry args={[0.06, 8, 6]} />
      </Obj>
      <Obj pos={[-0.98, 2.55, 1.68]} color={PAL.sun} outline={0.07}>
        <boxGeometry args={[0.78, 0.72, 0.1]} />
      </Obj>
      <Obj pos={[-0.98, 2.14, 1.72]} color={PAL.krem2} outline={0.04}>
        <boxGeometry args={[0.94, 0.1, 0.2]} />
      </Obj>
      <Obj pos={[0.2, 1.19, 2.02]} color={PAL.krem2} outline={0.03}>
        <boxGeometry args={[1.2, 0.14, 0.56]} />
      </Obj>
      {/* pohon di kiri rumah */}
      <Obj pos={[-3.5, 1.9, -0.6]} color={PAL.krem2} outline={0.04}>
        <cylinderGeometry args={[0.14, 0.2, 1.7, 6]} />
      </Obj>
      <Obj pos={[-3.5, 3.0, -0.6]} color={PAL.teal} outline={0.05}>
        <icosahedronGeometry args={[0.95, 0]} />
      </Obj>
      <Obj pos={[-2.95, 3.4, -0.75]} color={PAL.teal} outline={0.05}>
        <icosahedronGeometry args={[0.62, 0]} />
      </Obj>
      {/* semak kanan */}
      <Obj pos={[2.6, 1.42, 1.1]} color={PAL.teal} outline={0.06}>
        <icosahedronGeometry args={[0.55, 0]} />
      </Obj>
      {/* pagar pendek */}
      {Array.from({length: 4}).map((_, i) => (
        <Obj key={"f" + i} pos={[2.3 + i * 0.62, 1.6, -1.1]} color={PAL.krem2} outline={0.05}>
          <boxGeometry args={[0.14, 0.9, 0.14]} />
        </Obj>
      ))}
      <Obj pos={[3.23, 1.82, -1.1]} color={PAL.krem2} outline={0.05}>
        <boxGeometry args={[2.1, 0.12, 0.1]} />
      </Obj>
      {/* pipa turun dari atap ke tanah: di sudut depan rumah, jangan di tengah frame */}
      <Obj pos={[1.74, 2.05, 1.72]} color={PAL.krem2} outline={0.05}>
        <cylinderGeometry args={[0.1, 0.1, 2.2, 8]} />
      </Obj>
      <Obj pos={[1.74, 3.12, 1.72]} rot={[Math.PI / 2, 0, 0]} color={PAL.krem2} outline={0.12}>
        <torusGeometry args={[0.16, 0.05, 6, 10]} />
      </Obj>
    </Pop3>
    {/* pipa dari kloset/rumah menuju tangki, terlihat di potongan tanah */}
    <Pop3 start={start + 0.5}>
      {/* pipa masuk dari rumah: menempel di dinding belakang tangki, turun ke permukaan air.
          Jangan dibentangkan melintasi ruang tangki — terlihat seperti balok melayang. */}
      <Tube a={[-1.15, 0.86, 2.86]} b={[-1.15, -0.22, 2.86]} r={0.16} color={PAL.teal} outline={0.05} />
      <Obj pos={[-1.15, 0.9, 2.86]} color={PAL.sun} outline={0} shadow={false}>
        <cylinderGeometry args={[0.22, 0.22, 0.1, 10]} />
      </Obj>
    </Pop3>
  </>
);

/* ---------- tangki septik dibelah ---------- */
const Tangki: React.FC<{start: number; tLumpur: number; tBak: number; tKerak: number; tFull: number}> = ({start, tLumpur, tBak, tKerak, tFull}) => {
  const t = useSec();
  const settle = useTween(tLumpur, 1.3, ease.inOut);
  const up = useTween(tKerak, 1.3, ease.out);
  const full = useTween(tFull, 1.5, ease.inOut);
  const yKerak = -1.85 + 1.15 * up + 2.05 * full;
  const jit = t > start && t < start + 0.5 ? 0.03 * Math.sin(t * 60) : 0;
  return (
    <group position={[jit, 0, 0]}>
      <Pop3 start={start}>
        <Obj pos={[0, -2.16, 4.3]} color={PAL.krem2} outline={0.032}>
          <boxGeometry args={[5.0, 0.34, 3.5]} />
        </Obj>
        <Obj pos={[-2.3, -0.65, 4.3]} color={PAL.krem2} outline={0.032}>
          <boxGeometry args={[0.44, 3.0, 3.5]} />
        </Obj>
        <Obj pos={[2.3, -0.65, 4.3]} color={PAL.krem2} outline={0.032}>
          <boxGeometry args={[0.44, 3.0, 3.5]} />
        </Obj>
        <Obj pos={[0, -0.65, 2.7]} color={PAL.krem2} outline={0.032}>
          <boxGeometry args={[5.0, 3.0, 0.4]} />
        </Obj>
        {/* sambungan cor pada dinding kanan */}
        {[-1.25, 0.05].map((y, i) => (
          <mesh key={"j" + i} position={[2.53, y, 4.3]}>
            <boxGeometry args={[0.06, 0.08, 3.4]} />
            <Mat color={PAL.ink} opacity={0.2} />
          </mesh>
        ))}
        {/* bibir atas beton */}
        <Obj pos={[-2.3, 0.9, 4.3]} color={PAL.krem} outline={0.03}>
          <boxGeometry args={[0.56, 0.18, 3.62]} />
        </Obj>
        <Obj pos={[2.3, 0.9, 4.3]} color={PAL.krem} outline={0.03}>
          <boxGeometry args={[0.56, 0.18, 3.62]} />
        </Obj>
        <Obj pos={[0, 0.9, 2.66]} color={PAL.krem} outline={0.03}>
          <boxGeometry args={[5.0, 0.18, 0.56]} />
        </Obj>
        {/* lubang periksa */}
        <Obj pos={[-1.4, 1.02, 3.9]} color={PAL.krem2} outline={0.03}>
          <cylinderGeometry args={[0.52, 0.58, 0.32, 10]} />
        </Obj>
        <Obj pos={[-1.4, 1.2, 3.9]} color={PAL.krem} outline={0.05}>
          <cylinderGeometry args={[0.58, 0.58, 0.1, 10]} />
        </Obj>
        {Array.from({length: 3}).map((_, i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <mesh key={"bolt" + i} position={[-1.4 + Math.cos(a) * 0.38, 1.27, 3.9 + Math.sin(a) * 0.38]} scale={0.08}>
              <cylinderGeometry args={[1, 1, 1, 6]} />
              <Mat color={PAL.ink} />
            </mesh>
          );
        })}
        {/* pipa udara */}
        <Obj pos={[2.62, 1.75, 5.5]} color={PAL.krem2} outline={0.06}>
          <cylinderGeometry args={[0.13, 0.13, 1.5, 8]} />
        </Obj>
        <Obj pos={[2.62, 2.52, 5.5]} color={PAL.koral} outline={0.1}>
          <cylinderGeometry args={[0.22, 0.22, 0.08, 8]} />
        </Obj>
      </Pop3>
      <Pop3 start={start + 0.15}>
        <mesh position={[0, -1.2, 4.3]}>
          <boxGeometry args={[4.1, 1.62, 3.1]} />
          <Mat color={PAL.sun} opacity={0.4} />
        </mesh>
        {/* permukaan air */}
        <mesh position={[0, -0.42, 4.3]}>
          <boxGeometry args={[4.08, 0.05, 3.08]} />
          <Mat color={PAL.sun} opacity={0.9} />
        </mesh>
        {/* lapisan lumpur di dasar */}
        <mesh position={[0, -1.93, 4.3]}>
          <boxGeometry args={[4.08, 0.1, 3.08]} />
          <Mat color={PAL.koral} opacity={0.75} />
        </mesh>
      </Pop3>
      {Array.from({length: 5}).map((_, i) => (
        <Pop3
          key={i}
          start={tLumpur + 0.08 * i}
          position={[lerp(-1.5, 1.5, random("ex" + i)), lerp(-0.85, -1.82, settle) + 0.05 * Math.sin(t * 3 + i), 4.3 - 1.5 * random("ez" + i)]}
          scale={0.18 + 0.09 * random("es" + i)}
        >
          <mesh castShadow>
            <icosahedronGeometry args={[1, 0]} />
            <Mat color={PAL.koral} />
          </mesh>
        </Pop3>
      ))}
      {Array.from({length: 6}).map((_, i) => (
        <Bakteri
          key={"b" + i}
          start={tBak + 0.09 * i}
          x={lerp(-1.5, 1.5, random("bx" + i))}
          y={-1.6}
          z={4.3 + (random("bz" + i) - 0.5) * 1.6}
          seed={"tank" + i}
          color={i % 2 ? PAL.sun : PAL.koral}
          riseTo={0.85}
        />
      ))}
      <group position={[0, yKerak, 4.3]} scale={[1, 1 + 1.2 * full, 1]}>
        <Obj color={PAL.pink} outline={0.03}>
          <boxGeometry args={[4.05, 0.28, 3.05]} />
        </Obj>
      </group>
      {Array.from({length: 3}).map((_, i) => (
        <Pop3
          key={"k" + i}
          start={tKerak + 0.5 + 0.15 * i}
          position={[(i - 1) * 1.2, yKerak + 0.24, 4.3 + (random("kz" + i) - 0.5) * 1.4]}
          scale={0.3 + 0.1 * random("ks" + i)}
        >
          <mesh castShadow>
            <boxGeometry args={[1, 0.55, 1]} />
            <Mat color={PAL.pink} />
          </mesh>
        </Pop3>
      ))}
    </group>
  );
};

/* ---------- pipa keluar + tetesan ---------- */
const Pipa: React.FC<{start: number; tFlow: number; tSolid: number}> = ({start, tFlow, tSolid}) => {
  const t = useSec();
  const p = useSpringAt(start);
  const a: V3 = [2.3, -1.0, 4.3];
  const b: V3 = [3.5, -1.85, 4.3];
  const c: V3 = [4.35, -1.85, 4.3];
  const flowing = t >= tFlow;
  return (
    <group visible={p > 0.001} scale={Math.max(p, 0.0001)}>
      <Tube a={a} b={b} r={0.28} color={PAL.krem2} outline={0.09} />
      <Tube a={b} b={c} r={0.28} color={PAL.krem2} outline={0.09} />
      <Obj pos={a} color={PAL.teal} outline={0} shadow={false}>
        <cylinderGeometry args={[0.33, 0.33, 0.14, 10]} />
      </Obj>
      <Obj pos={[b[0] + 0.02, b[1], b[2]]} color={PAL.teal} outline={0} shadow={false}>
        <cylinderGeometry args={[0.33, 0.33, 0.14, 10]} />
      </Obj>
      {flowing &&
        Array.from({length: 4}).map((_, i) => {
          const u = (t * 0.55 + i * 0.25) % 1;
          const pos = u < 0.5 ? lerp3(a, b, u * 2) : lerp3(b, c, (u - 0.5) * 2);
          return (
            <mesh key={i} position={[pos[0], pos[1], pos[2]]} scale={0.16}>
              <icosahedronGeometry args={[1, 0]} />
              <Mat color={PAL.sun} />
            </mesh>
          );
        })}
      {t >= tSolid &&
        Array.from({length: 3}).map((_, i) => {
          const u = ((t - tSolid) * 0.4 + i * 0.33) % 1;
          const pos = u < 0.5 ? lerp3(a, b, u * 2) : lerp3(b, c, (u - 0.5) * 2);
          return (
            <mesh key={"s" + i} position={[pos[0], pos[1], pos[2]]} scale={0.21} rotation={[t * 3, t * 2, 0]}>
              <icosahedronGeometry args={[1, 0]} />
              <Mat color={PAL.koral} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ---------- bidang resapan ---------- */
const Resapan: React.FC<{start: number; tFlow: number}> = ({start, tFlow}) => {
  const t = useSec();
  return (
    <group>
      <Pop3 start={start} position={[5.2, -2.0, 4.3]}>
        <Obj color={PAL.krem2} outline={0.03}>
          <boxGeometry args={[2.8, 0.36, 3.0]} />
        </Obj>
        {/* kerikil di permukaan resapan */}
        <mesh position={[0, 0.21, 0]}>
          <boxGeometry args={[2.4, 0.06, 2.6]} />
          <Mat color={PAL.teal} />
        </mesh>
        {/* bibir beton */}
        <Obj pos={[0, 0.06, 1.5]} color={PAL.krem} outline={0.05}>
          <boxGeometry args={[2.9, 0.16, 0.16]} />
        </Obj>
        <Obj pos={[0, 0.06, -1.5]} color={PAL.krem} outline={0.05}>
          <boxGeometry args={[2.9, 0.16, 0.16]} />
        </Obj>
      </Pop3>
      {Array.from({length: 4}).map((_, i) => (
        <Pop3 key={i} start={start + 0.12 * i} position={[4.3 + i * 0.6, -1.66, 4.3 + (random("rx" + i) - 0.5) * 1.6]} scale={0.2 + 0.07 * random("rs" + i)}>
          <mesh>
            <octahedronGeometry args={[1, 0]} />
            <Mat color={PAL.teal} />
          </mesh>
        </Pop3>
      ))}
      {Array.from({length: 4}).map((_, i) => (
        <Rumput key={"rg" + i} x={4.35 + i * 0.55} z={4.3 + (random("gz" + i) - 0.5) * 2.0} seed={"gr" + i} y={-1.62} />
      ))}
      {t >= tFlow &&
        Array.from({length: 3}).map((_, i) => {
          const u = ((t - tFlow) * 0.5 + i * 0.3) % 1;
          return (
            <mesh key={"t" + i} position={[4.6 + i * 0.5, -2.1 - 0.6 * u, 4.3 + (i - 1) * 0.5]} scale={0.13}>
              <icosahedronGeometry args={[1, 0]} />
              <Mat color={PAL.teal} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ---------- sumur air ---------- */
const Sumur: React.FC<{start: number; tBakteri: number}> = ({start, tBakteri}) => {
  const t = useSec();
  const murky = useTween(tBakteri, 1.2, ease.inOut);
  return (
    <group>
      <Pop3 start={start}>
        <mesh position={[7.6, -0.35, 4.3]}>
          <cylinderGeometry args={[0.88, 0.88, 3.7, 12]} />
          <Mat color={PAL.krem2} opacity={0.45} />
        </mesh>
        <Obj pos={[7.6, 1.5, 4.3]} rot={[Math.PI / 2, 0, 0]} color={PAL.krem} outline={0.1}>
          <torusGeometry args={[0.9, 0.18, 6, 16]} />
        </Obj>
        <Obj pos={[7.6, 0.55, 4.3]} rot={[Math.PI / 2, 0, 0]} color={PAL.krem2} outline={0.08} shadow={false}>
          <torusGeometry args={[0.88, 0.1, 6, 16]} />
        </Obj>
        <Obj pos={[7.6, -0.7, 4.3]} rot={[Math.PI / 2, 0, 0]} color={PAL.krem2} outline={0.08} shadow={false}>
          <torusGeometry args={[0.88, 0.1, 6, 16]} />
        </Obj>
      </Pop3>
      <Pop3 start={start + 0.12}>
        <mesh position={[7.6, -0.6, 4.3]}>
          <cylinderGeometry args={[0.62, 0.62, 3.1, 12]} />
          <Mat color={PAL.sun} opacity={0.9} />
        </mesh>
        {/* tali dan ember di atas sumur */}
        <Tube a={[7.6, 1.62, 4.3]} b={[7.6, 0.25 + 0.05 * Math.sin(t * 1.6), 4.3]} r={0.05} color={PAL.ink} outline={0} />
        <Obj pos={[7.6, 0.1 + 0.05 * Math.sin(t * 1.6), 4.3]} color={PAL.krem2} outline={0.08} shadow={false}>
          <cylinderGeometry args={[0.26, 0.22, 0.34, 10]} />
        </Obj>
        <Obj pos={[7.6, 1.62, 4.3]} rot={[0, 0, Math.PI / 2]} color={PAL.krem} outline={0.12} shadow={false}>
          <torusGeometry args={[0.2, 0.06, 6, 12]} />
        </Obj>
      </Pop3>
      {murky > 0.01 && (
        <mesh position={[7.6, -0.6, 4.3]}>
          <cylinderGeometry args={[0.63, 0.63, 3.1, 12]} />
          <Mat color={PAL.koral} opacity={0.6 * murky} />
        </mesh>
      )}
      {Array.from({length: 6}).map((_, i) => (
        <Bakteri
          key={i}
          start={tBakteri + 0.12 * i}
          x={7.6 + (random("wx" + i) - 0.5) * 0.7}
          y={-2.0}
          z={4.3 + (random("wz" + i) - 0.5) * 0.6}
          seed={"well" + i}
          color={PAL.koral}
          riseTo={2.4}
        />
      ))}
    </group>
  );
};

/* ---------- selang penyedot ---------- */
const Sedot: React.FC<{tIn: number}> = ({tIn}) => {
  const t = useSec();
  const down = useTween(tIn, 0.9, ease.out);
  if (down <= 0.001) return null;
  // Ujung atas di luar frame, jadi selang terlihat turun dari atas, bukan seperti tiang berdiri.
  const yTop = 7.5;
  // Ujung bawah harus menyentuh lapisan lumpur (y -1,93), bukan berhenti di tengah air.
  const yBot = lerp(2.4, -1.8, down);
  return (
    <group>
      <Tube a={[-0.2, yTop, 5.15]} b={[-0.2, yBot, 5.15]} r={0.19} color={PAL.krem2} outline={0.06} />
      <Obj pos={[-0.2, yBot + 0.05, 5.15]} color={PAL.ink} outline={0} shadow={false}>
        <cylinderGeometry args={[0.36, 0.36, 0.18, 10]} />
      </Obj>
      {Array.from({length: 4}).map((_, i) => {
        const u = (t * 0.7 + i * 0.25) % 1;
        return (
          <mesh key={i} position={[-0.2, lerp(yBot + 0.1, yTop - 0.4, u), 5.15]} scale={0.14}>
            <icosahedronGeometry args={[1, 0]} />
            <Mat color={PAL.pink} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------- video utama ---------- */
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

  const keys: K[] = [
    {t: 0, p: [40.4, 1.9, 12.8], l: [40, 1.15, 0]},
    {t: sHook + 0.2, p: [40.2, 1.7, 9.4], l: [40, 1.15, 0]},
    {t: sNih - 0.45, p: [40.1, 1.7, 9.2], l: [40, 1.15, 0]},
    {t: sNih - 0.02, p: [40.1, 1.7, 9.2], l: [40, 1.15, 0]},
    {t: sNih, p: [0.8, 2.2, 22.0], l: [0.5, 0.3, 0]},
    // Semua bidikan bawah tanah mundur cukup jauh supaya seluruh tangki (5 m x 3,5 m)
    // masuk frame: kalau terlalu dekat, kamera ada di dalam mulut tangki dan dindingnya hilang.
    {t: sTank + 0.3, p: [0.0, 2.2, 20.5], l: [0.0, -0.35, 0]},
    {t: sDasar + 0.4, p: [-0.7, 2.0, 19.0], l: [0.0, -0.6, 0]},
    {t: sBak + 0.4, p: [0.5, 2.0, 19.0], l: [0.1, -0.7, 0]},
    {t: sKerak + 0.4, p: [-0.6, 2.5, 19.4], l: [0.0, -0.25, 0]},
    {t: sCair + 0.1, p: [0.6, 2.0, 19.0], l: [0.1, -0.6, 0]},
    // Bidikan resapan lebih dekat: pipa keluar + bidang resapan harus jadi pusat gambar,
    // bukan bercak kecil di pojok bawah. Tetap di atas garis tanah supaya lapisan tanah terbaca.
    // Dinaikkan sedikit: dari dekat garis tanah, dinding tanah yang rata menutup
    // separuh layar. Dari atas, bidang resapan terbaca sebagai kotak berisi kerikil.
    {t: sResap - 0.35, p: [3.4, 3.0, 17.4], l: [4.5, -2.3, 0]},
    {t: sBidang + 0.3, p: [4.0, 3.0, 16.8], l: [4.9, -2.5, 0]},
    {t: sSyarat + 0.1, p: [3.4, 2.8, 18.0], l: [3.9, -1.2, 0]},
    {t: sKedap + 0.4, p: [0.3, 2.2, 19.2], l: [0.0, -0.45, 0]},
    // Jarak 10 meter: kamera dinaikkan & dimundurkan supaya resapan dan sumur masuk
    // satu frame, jadi garis ukur benar-benar mengukur jarak keduanya.
    {t: sJarak - 0.25, p: [4.6, 4.2, 26.5], l: [5.6, 0.1, 0]},
    {t: sJarak + 1.4, p: [4.6, 4.2, 26.5], l: [5.6, 0.1, 0]},
    {t: sTahun - 0.3, p: [1.1, 2.5, 20.2], l: [0.5, -0.25, 0]},
    {t: sSedot + 0.3, p: [0.9, 2.0, 15.6], l: [0.1, -1.1, 0]},
    {t: sKalau - 0.15, p: [1.5, 2.5, 20.6], l: [1.3, -0.3, 0]},
    {t: sPenuh + 0.5, p: [0.5, 2.5, 20.6], l: [0.5, -0.45, 0]},
    {t: sBakteri - 0.3, p: [7.4, 2.4, 18.0], l: [7.6, -0.5, 0]},
    {t: sBakteri + 1.4, p: [7.6, 1.8, 15.2], l: [7.6, -0.7, 0]},
  ];

  const sh = useShake(sTank, 0.45, 0.4);
  const sh2 = useShake(sBakteri, 0.5, 0.3);
  // gerak kamera kecil terus-menerus supaya layar tidak terasa seperti foto
  const dx = 0.12 * Math.sin(t * 0.63);
  const dy = 0.08 * Math.cos(t * 0.47);
  const dz = 0.08 * Math.sin(t * 0.31);

  return (
    <>
      <Scene3D bg={PAL.krem} fov={40}>
        <Rig
          fn={(time) => {
            const c = camAt(time, keys);
            return {pos: [c.p[0] + sh[0] + sh2[0] + dx, c.p[1] + sh[1] + sh2[1] + dy, c.p[2] + sh[2] + sh2[2] + dz], look: c.l};
          }}
        />
        <Kloset start={0.05} />
        {t >= sNih - 0.6 && <Dunia start={sNih - 0.5} />}
        <Tangki start={sTank} tLumpur={sDasar} tBak={sBak} tKerak={sKerak} tFull={sPenuh} />
        <Pipa start={sBidang - 0.6} tFlow={sResap} tSolid={sPenuh} />
        <Resapan start={sBidang - 0.3} tFlow={sResap} />
        <Sumur start={sSyarat} tBakteri={sBakteri} />
        <Sedot tIn={sSedot - 0.2} />
        {t >= sKedap - 0.1 && t < sJarak + 0.6 && (
          <Pop3 start={sKedap - 0.1}>
            <group>
              <mesh position={[0, 0.96, 5.72]}>
                <boxGeometry args={[5.1, 0.14, 0.14]} />
                <Mat color={PAL.sun} />
              </mesh>
              <mesh position={[0, -2.32, 5.72]}>
                <boxGeometry args={[5.1, 0.14, 0.14]} />
                <Mat color={PAL.sun} />
              </mesh>
              <mesh position={[-2.5, -0.68, 5.72]}>
                <boxGeometry args={[0.14, 3.4, 0.14]} />
                <Mat color={PAL.sun} />
              </mesh>
              <mesh position={[2.5, -0.68, 5.72]}>
                <boxGeometry args={[0.14, 3.4, 0.14]} />
                <Mat color={PAL.sun} />
              </mesh>
            </group>
          </Pop3>
        )}
        {t >= sJarak - 0.1 && t < sTahun + 0.4 && (
          <Pop3 start={sJarak - 0.1}>
            <group>
              <mesh position={[6.6, 1.95, 4.3]}>
                <boxGeometry args={[2.2, 0.1, 0.1]} />
                <Mat color={PAL.ink} />
              </mesh>
              <mesh position={[5.5, 1.6, 4.3]}>
                <boxGeometry args={[0.1, 0.8, 0.1]} />
                <Mat color={PAL.ink} />
              </mesh>
              <mesh position={[7.7, 1.6, 4.3]}>
                <boxGeometry args={[0.1, 0.8, 0.1]} />
                <Mat color={PAL.ink} />
              </mesh>
            </group>
          </Pop3>
        )}
      </Scene3D>

      <Grain opacity={0.14} vignette={0.24} />

      <Show from={0.1} to={sNih - 0.55} fade={0.15}>
        <div style={{position: "absolute", top: 220, left: 0, width: W, display: "flex", justifyContent: "center"}}>
          <WordPop text="KE MANA PERGI?" at={0.12} color={PAL.ink} style={{fontFamily: FONT, fontWeight: 800, fontSize: fit("KE MANA PERGI?", 122, 900), textAlign: "center"}} />
        </div>
      </Show>

      <Sticker from={sTank} to={sDasar - 0.15} top={300} text="TANGKI SEPTIK" bg={PAL.sun} />
      <Sticker from={sDasar} to={sBak - 0.15} top={1160} text="MENGENDAP" bg={PAL.koral} />
      <Sticker from={sBak} to={sKerak - 0.15} top={300} text="BAKTERI TANPA OKSIGEN" bg={PAL.teal} />
      <Sticker from={sKerak} to={sCair - 0.15} top={300} text="KERAK" bg={PAL.pink} />
      <Sticker from={sCair} to={sResap + 0.2} top={1160} text="TETAP CAIR" bg={PAL.sun} />
      <Sticker from={sBidang} to={sSyarat - 0.1} top={300} text="BIDANG RESAPAN" bg={PAL.teal} />
      <Sticker from={sKedap} to={sJarak - 0.2} top={300} text="WAJIB KEDAP" bg={PAL.pink} />
      <Show from={sJarak} to={sJarak + 5.2} fade={0.2}>
        {/* Titik penunjuknya harus menempel di garis ukur (bukan di langit kosong),
            labelnya melayang di atas garis itu. */}
        <Callout x={618} y={800} tx={714} ty={700} text="10 meter" at={sJarak} bg={PAL.sun} size={52} />
      </Show>
      <Show from={sJarak} to={sTahun - 0.15} fade={0.2}>
        <Sumber />
      </Show>
      <Sticker from={sSedot - 0.3} to={sKalau - 0.1} top={300} text="SEDOT TIAP 2-5 TAHUN" bg={PAL.koral} />
      <Show from={sSedot} to={sKalau - 0.15} fade={0.2}>
        <Sumber />
      </Show>
      <Sticker from={sPenuh} to={sBakteri - 0.4} top={300} text="TANGKI PENUH" bg={PAL.koral} />
      <Sticker from={sBakteri - 0.3} to={999} top={300} text="AIR SUMUR KENA BAKTERI" bg={PAL.koral} />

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
