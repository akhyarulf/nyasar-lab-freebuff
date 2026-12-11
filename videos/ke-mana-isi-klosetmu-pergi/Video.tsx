// 3D PENUH (gaya HD "kampung"): "Ke mana isi klosetmu pergi?"
// Rumah beratap genteng, halaman berubin, motor, pohon rimbun, awan lembut.
// Di halaman depan, tanah dibelah: tangki septik dua ruang, bidang resapan, dan sumur.
// Tokoh Nyasar Lab adalah pelakunya: jalan masuk, menunjuk tangki, lalu menunjuk papan ukur.
import React from "react";
import {random} from "remotion";
import {FONT, PAL, Show, Sfx, Flash, WordPop, Grain, W, at, clamp, ease, fit, useSec, useShake, useSpringAt, useTween} from "../kit";
import type {Meta} from "../kit";
import {Air, Bola, Kamera, Kotak, Pipa, Stage3D, Tabung, useGaris, useTex} from "../kit3d";
import {Awan, Debu, Kain, Pagar, PohonRimbun, Rumah, Sekuter, Tanaman, Tokoh, usePlester, useRumput, useUbin} from "../kit3d-hiasan";

export const meta: Meta = {
  tailSec: 3,
  subtitles: {top: 1450, bg: PAL.ink, color: PAL.krem, accent: PAL.sun},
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

/* ---------------------------------------------------------------- ukuran dunia (meter) */
const G = 0.3; // permukaan rumput
const TANK = {l: -2.2, r: 2.6, top: -0.2, bot: -2.9, z: -0.8, d: 1.9};
const WALL = 0.28;
const AIR = -0.95;
const LUMPUR = -2.5;
const DIV = -0.15;
const RESAP = {l: 3.5, r: 6.1, top: -2.5, bot: -3.3};
const SUMUR = {l: 8.0, r: 9.2, top: 0.35, bot: -3.5};
const AIRSUMUR = -1.5;
const ZF = -0.8;
const PIPA_Z = -0.05;

/* ---------------------------------------------------------------- tanah + rumput */
const TanahPotong: React.FC = () => {
  const rumput = useRumput("#6f9b3e", 20, 43);
  const tanah = useTex("#7a4a2b", ["#8a5733", "#6b3f24", "#94613a", "#5e3720"], 2200, 1, 4, 12, 23);
  const tanah2 = useTex("#8d5b34", ["#9d693d", "#7d4f2c", "#a97445", "#6f4526"], 2200, 1, 4, 12, 31);
  const beton = usePlester("#c9c6bf", "#b4b1aa", 7, 41);
  return (
    <>
      {/* rumput di belakang dan di kiri-kanan parit potongan */}
      <Kotak pos={[0, G - 0.3, -9.0]} size={[52, 0.6, 13.2]} color="#6f9b3e" tex={rumput} radius={0.04} />
      <Kotak pos={[-14.3, G - 0.3, -0.85]} size={[23.4, 0.6, 3.1]} color="#6f9b3e" tex={rumput} radius={0.04} />
      <Kotak pos={[18.6, G - 0.3, -0.85]} size={[18.8, 0.6, 3.1]} color="#6f9b3e" tex={rumput} radius={0.04} />
      {/* dinding tanah potongan (kiri, kanan, belakang) */}
      {[
        {p: [-2.75, -2.0, -0.85] as V3, s: [0.3, 4.2, 3.1] as V3},
        {p: [9.35, -2.0, -0.85] as V3, s: [0.3, 4.2, 3.1] as V3},
        {p: [3.3, -2.0, -2.3] as V3, s: [12.4, 4.2, 0.3] as V3},
      ].map((q, i) => (
        <Kotak key={"tw" + i} pos={q.p} size={q.s} color="#8d5b34" tex={i === 1 ? tanah2 : tanah} radius={0.02} rough={0.95} />
      ))}
      {/* lapisan tanah makin dalam */}
      <Kotak pos={[3.3, -3.9, -1.2]} size={[12.4, 1.8, 2.6]} color="#6b4226" tex={tanah2} radius={0.02} rough={1} />
      <Kotak pos={[3.3, -5.2, -1.2]} size={[12.4, 1.4, 2.6]} color="#5c3820" tex={tanah} radius={0.02} rough={1} />
      {/* dasar parit */}
      <Kotak pos={[3.3, -3.0, -0.85]} size={[12.4, 0.12, 3.1]} color="#7d4f2c" tex={tanah} radius={0.02} />
      {/* halaman berubin di depan rumah */}
      <Ubin pos={[-6.3, G + 0.01, -1.05]} size={[7.4, 2.6]} />
      {/* jalan beton tipis di tepi halaman */}
      <Kotak pos={[-6.3, G - 0.02, 0.45]} size={[7.4, 0.1, 0.5]} color="#cfc7b6" tex={beton} radius={0.03} />
    </>
  );
};

const Ubin: React.FC<{pos?: V3; size: [number, number]}> = ({pos = [0, 0, 0], size}) => {
  const ubin = useUbin("#ded2b8", "#bfb299", 9, 29);
  return <LantaiUbin pos={pos} size={size} tex={ubin} />;
};

const LantaiUbin: React.FC<{pos: V3; size: [number, number]; tex: ReturnType<typeof useUbin>}> = ({pos, size, tex}) => (
  <mesh position={[pos[0], pos[1], pos[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <planeGeometry args={size} />
    <meshStandardMaterial map={tex} color="#ffffff" roughness={0.75} metalness={0} />
  </mesh>
);

/* ---------------------------------------------------------------- bakteri */
const Bakteri: React.FC<{start: number; x: number; y0: number; y1: number; color: string; seed: string; size?: number}> = ({
  start,
  x,
  y0,
  y1,
  color,
  seed,
  size = 0.1,
}) => {
  const t = useSec();
  if (t < start) return null;
  const u = (t * 0.32 + random(seed)) % 1;
  return (
    <Bola
      pos={[x + 0.16 * Math.sin(t * 1.7 + random(seed + "p") * 6), lerp(y0, y1, u), ZF + 0.12 * Math.cos(t * 1.3 + random(seed + "q") * 6)]}
      r={size}
      color={color}
      rough={0.35}
      shadow={false}
    />
  );
};

/* ---------------------------------------------------------------- kloset di dalam rumah */
const Kloset: React.FC = () => {
  const keramik = useTex("#fbf6ea", ["#f2ebdb", "#fffaf0", "#e9e0cd"], 500, 1, 2.4, 2, 71);
  return (
    <group position={[-6.2, G, -4.4]}>
      <Kotak pos={[0, 0.28, 0]} size={[0.92, 0.54, 1.02]} color="#F6EFE2" tex={keramik} radius={0.14} rough={0.3} />
      <Tabung pos={[0, 0.62, 0.04]} r0={0.37} r1={0.44} h={0.26} color="#FDF8EE" tex={keramik} rough={0.2} seg={32} />
      <mesh position={[0, 0.74, 0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.43, 0.055, 12, 40]} />
        <meshStandardMaterial color="#FFFDF7" roughness={0.25} />
      </mesh>
      <Kotak pos={[0, 0.92, -0.62]} size={[0.62, 1.02, 0.4]} color="#F6EFE2" tex={keramik} radius={0.1} rough={0.3} />
      <Kotak pos={[0, 1.45, -0.62]} size={[0.5, 0.06, 0.32]} color="#e6ddc9" radius={0.02} rough={0.4} />
    </group>
  );
};

const RuangKloset: React.FC = () => {
  const keramik = useTex("#dcefe8", ["#cde4dc", "#eaf6f2", "#c3ddd4"], 400, 1.5, 2.4, 3, 71);
  const handuk = useTex("#f6a6b2", ["#eb96a4", "#ffc3cc", "#dd8494"], 420, 1, 2.4, 2, 97);
  return (
    <group>
      {/* ubin dinding + cermin + bak mandi: kamar terasa dipakai */}
      {Array.from({length: 5}).map((_, r) =>
        Array.from({length: 5}).map((__, c) => (
          <Kotak
            key={`ub${r}-${c}`}
            pos={[-8.6 + c * 0.46, G + 0.5 + r * 0.46, -6.55]}
            size={[0.43, 0.43, 0.06]}
            color="#dcefe8"
            tex={keramik}
            radius={0.02}
            rough={0.22}
          />
        ))
      )}
      <Kotak pos={[-8.35, G + 1.95, -6.5]} size={[0.9, 1.2, 0.08]} color="#b98a5a" radius={0.05} rough={0.65} />
      <Kotak pos={[-8.35, G + 1.95, -6.44]} size={[0.72, 1.0, 0.05]} color="#dbeef5" radius={0.02} rough={0.1} metal={0.3} />
      <group position={[-5.1, G, -5.9]}>
        <Tabung pos={[0, 0.52, 0]} r0={0.48} r1={0.54} h={1.04} color="#cfe8f0" rough={0.22} seg={30} />
        <mesh position={[0, 1.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.47, 28]} />
          <meshStandardMaterial color="#8fd0df" roughness={0.08} metalness={0.25} />
        </mesh>
        <Tabung pos={[0.36, 1.06, 0.08]} r0={0.13} r1={0.15} h={0.2} color="#e2f2f6" rough={0.35} rot={[0.2, 0, 0.5]} seg={18} />
      </group>
      <Pipa a={[-5.55, G + 1.5, -5.15]} b={[-5.55, G + 1.5, -4.5]} r={0.035} color="#b9c6cb" />
      <Kotak pos={[-5.52, G + 1.1, -4.82]} size={[0.08, 0.78, 0.6]} color="#f6a6b2" tex={handuk} radius={0.04} rough={0.85} />
      <Kain pos={[-6.2, G + 0.03, -3.55]} size={[1.2, 0.07, 1.2]} warna="#f6a6b2" rot={[0, 0.06, 0]} />
      <Tanaman pos={[-3.75, G, -6.1]} skala={0.28} pot="#e08a5f" daun="#3f8f5f" />
      <Debu n={14} luas={[4.2, 1.8, 2.0]} x={-6.2} y={1.4} z={-4.8} warna="#fff6e6" />
    </group>
  );
};

/* ---------------------------------------------------------------- halaman */
const Halaman: React.FC = () => {
  const t = useSec();
  return (
    <>
      <Rumah pos={[-6.4, G, -4.6]} lebar={7.2} dalam={4.4} tinggi={2.9} atap="#b9553b" dinding="#e9dfcb" />
      <Rumah pos={[5.0, G, -7.4]} lebar={6.4} dalam={4.2} tinggi={2.8} atap="#a94a35" dinding="#e3d8c0" rot={0.06} />
      <Rumah pos={[-15.0, G, -5.4]} lebar={6.0} dalam={4.0} tinggi={2.7} atap="#b9553b" dinding="#e0d6be" rot={0.18} skala={0.98} />
      <Pagar pos={[-13.2, G, -1.5]} panjang={7.6} rot={0.02} />
      <Sekuter pos={[-9.6, G, -0.7]} rot={1.25} />
      <PohonRimbun pos={[-10.9, G, -2.6]} skala={1.25} />
      <PohonRimbun pos={[11.4, G, -3.4]} skala={1.05} daun="#567f38" />
      <Tanaman pos={[-3.1, G, -2.9]} skala={0.55} pot="#d98a5f" />
      <Tanaman pos={[-9.6, G, -5.0]} skala={0.42} pot="#c07a54" />
      {/* semak di tepi halaman, jauh dari jalur tokoh */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Bola
          key={"sm" + i}
          pos={[[-12.4, -11.0, 11.8, 12.9, 13.8][i], G + 0.3, -2.6 - 0.4 * random("sz" + i)]}
          r={0.36 + 0.12 * random("sr" + i)}
          scale={[1.2, 0.8, 1]}
          color={i % 2 ? "#577f36" : "#65923f"}
          rough={0.95}
        />
      ))}
      {/* awan tinggi dan jauh */}
      <Awan pos={[-16, 22, -46]} skala={1.4} n={4} />
      <Awan pos={[6, 24, -52]} skala={1.7} n={5} />
      <Awan pos={[24, 21, -40]} skala={1.1} n={4} />
      {/* debu di cahaya pagi */}
      <Debu n={18} luas={[16, 6, 8]} y={2.4} z={-1} warna="#fff8ea" />
    </>
  );
};

/* ---------------------------------------------------------------- isi tangki */
const Tangki: React.FC<{sDasar: number; sBak: number; sKerak: number; sPenuh: number; sKedap: number}> = ({
  sDasar,
  sBak,
  sKerak,
  sPenuh,
  sKedap,
}) => {
  const t = useSec();
  const beton = usePlester("#d3d0c8", "#bfbcb4", 3, 41);
  const settle = useTween(sDasar, 1.2, ease.inOut);
  const up = useTween(sKerak, 1.2, ease.out);
  const full = useTween(sPenuh, 1.5, ease.inOut);
  const yKerak = lerp(LUMPUR + 0.45 - 0.9 * up, -1.1, full);
  const hKerak = 0.16 + 0.46 * full;
  const kedap = clamp((t - sKedap) / 0.4) * clamp((sPenuh + 0.7 - t) / 0.4);
  return (
    <group>
      {/* dinding tangki dua ruang (muka depan dibuang supaya isi terlihat) */}
      <Kotak pos={[0.2, TANK.bot + 0.15, ZF]} size={[TANK.r - TANK.l, 0.3, TANK.d]} color="#cfccc5" tex={beton} radius={0.03} />
      <Kotak pos={[TANK.l + 0.14, -1.55, ZF]} size={[WALL, 2.7, TANK.d]} color="#d9d6cf" tex={beton} radius={0.02} />
      <Kotak pos={[TANK.r - 0.14, -1.55, ZF]} size={[WALL, 2.7, TANK.d]} color="#d9d6cf" tex={beton} radius={0.02} />
      <Kotak pos={[0.2, -1.55, ZF - TANK.d / 2 + 0.14]} size={[TANK.r - TANK.l, 2.7, WALL]} color="#c6c3bc" tex={beton} radius={0.02} />
      <Kotak pos={[DIV, -1.55, ZF]} size={[WALL, 2.7, TANK.d]} color="#d9d6cf" tex={beton} radius={0.02} />
      {/* pelat atas + lubang periksa di rumput */}
      <Kotak pos={[-0.9, -0.15, ZF]} size={[1.9, 0.26, TANK.d + 0.1]} color="#dedbd4" tex={beton} radius={0.02} />
      <Kotak pos={[1.45, -0.15, ZF]} size={[1.6, 0.26, TANK.d + 0.1]} color="#dedbd4" tex={beton} radius={0.02} />
      <Kotak pos={[UbinTutup.x, G + 0.06, ZF]} size={[1.0, 0.14, 1.0]} color="#e8e6de" tex={beton} radius={0.06} />
      {/* isi: air, lumpur, permukaan */}
      {[
        [TANK.l + WALL, DIV - WALL / 2],
        [DIV + WALL / 2, TANK.r - WALL],
      ].map(([x0, x1], ci) => {
        const cx = (x0 + x1) / 2;
        const w = x1 - x0;
        return (
          <group key={"c" + ci}>
            {/* dinding dalam tangki digelapkan supaya isinya kontras */}
            <Kotak pos={[cx, (AIR + LUMPUR) / 2, ZF + TANK.d / 2 - 0.36]} size={[w, AIR - LUMPUR, 0.08]} color="#6f7276" radius={0.02} rough={1} shadow={false} />
            <Air pos={[cx, (AIR + LUMPUR) / 2, ZF + 0.08]} size={[w, AIR - LUMPUR, TANK.d - 0.55]} color="#8f6a32" opacity={0.62} />
            <Kotak pos={[cx, LUMPUR + 0.16, ZF + 0.08]} size={[w, 0.32, TANK.d - 0.55]} color="#6a3524" radius={0.05} rough={0.95} />
            <mesh position={[cx, AIR, ZF + 0.08]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[w, TANK.d - 0.55]} />
              <meshStandardMaterial color="#c79a4d" roughness={0.12} metalness={0.15} transparent opacity={0.8} />
            </mesh>
          </group>
        );
      })}
      {/* kerak yang naik ke permukaan */}
      {t >= sKerak - 0.05 ? (
        <Kotak pos={[0.2, yKerak, ZF + 0.08]} size={[4.0, hKerak, TANK.d - 0.55]} color="#CE8676" radius={0.12} rough={0.8} />
      ) : null}
      {/* butiran lumpur mengendap */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = useSpringAt(sDasar + 0.06 * i);
        const x = lerp(-1.9, 2.2, random("ex" + i));
        const y = lerp(-0.75, LUMPUR + 0.35, settle) + 0.04 * Math.sin(t * 3 + i);
        return <Bola key={"e" + i} pos={[x, y, ZF + 0.5]} r={Math.max(p * (0.08 + 0.05 * random("es" + i)), 0.0001)} color="#b9634a" rough={0.6} shadow={false} />;
      })}
      {/* bakteri tanpa oksigen */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Bakteri
          key={"bk" + i}
          start={sBak + 0.08 * i}
          x={lerp(-1.9, 2.2, random("bx" + i))}
          y0={LUMPUR + 0.2}
          y1={AIR - 0.15}
          seed={"tk" + i}
          color={i % 2 ? PAL.koral : PAL.pink}
        />
      ))}
      {/* bingkai kuning "wajib kedap" */}
      {kedap > 0.01 ? (
        <group>
          <Kotak pos={[0.2, TANK.bot - 0.02, ZF]} size={[5.1, 0.12, TANK.d + 0.2]} color={PAL.sun} radius={0.06} rough={0.3} opacity={kedap} shadow={false} />
          <Kotak pos={[0.2, 0.08, ZF]} size={[5.1, 0.12, TANK.d + 0.2]} color={PAL.sun} radius={0.06} rough={0.3} opacity={kedap} shadow={false} />
          <Kotak pos={[TANK.l - 0.2, -1.42, ZF]} size={[0.12, 3.05, TANK.d + 0.2]} color={PAL.sun} radius={0.06} rough={0.3} opacity={kedap} shadow={false} />
          <Kotak pos={[TANK.r + 0.2, -1.42, ZF]} size={[0.12, 3.05, TANK.d + 0.2]} color={PAL.sun} radius={0.06} rough={0.3} opacity={kedap} shadow={false} />
        </group>
      ) : null}
    </group>
  );
};

const UbinTutup = {x: 0.65};

/* ---------------------------------------------------------------- pipa, resapan, sumur */
const Resapan: React.FC<{sResap: number; masuk: number}> = ({sResap, masuk}) => {
  const t = useSec();
  const beton = usePlester("#d3d0c8", "#bfbcb4", 3, 41);
  return (
    <group>
      {/* pipa keluar tangki -> resapan */}
      <Pipa a={[TANK.r, -1.15, ZF]} b={[3.1, -1.15, ZF]} r={0.15} color="#e8e6de" rough={0.3} />
      <Bola pos={[3.1, -1.15, ZF]} r={0.17} color="#e8e6de" rough={0.3} />
      <Pipa a={[3.1, -1.15, ZF]} b={[3.1, RESAP.top - 0.25, ZF]} r={0.15} color="#e8e6de" rough={0.3} />
      <Pipa a={[3.1, RESAP.top - 0.25, ZF]} b={[3.7, RESAP.top - 0.25, ZF]} r={0.15} color="#e8e6de" rough={0.3} />
      {/* bak resapan berkerikil */}
      <Kotak pos={[4.8, RESAP.bot + 0.06, ZF]} size={[2.9, 0.12, 1.85]} color="#d8d2c3" tex={beton} radius={0.02} />
      <Kotak pos={[4.8, (RESAP.top + RESAP.bot) / 2, ZF - 0.85]} size={[2.9, 0.56, 0.15]} color="#d8d2c3" tex={beton} radius={0.02} />
      <Kotak pos={[RESAP.l + 0.07, (RESAP.top + RESAP.bot) / 2, ZF]} size={[0.15, 0.56, 1.85]} color="#d8d2c3" tex={beton} radius={0.02} />
      <Kotak pos={[RESAP.r - 0.07, (RESAP.top + RESAP.bot) / 2, ZF]} size={[0.15, 0.56, 1.85]} color="#d8d2c3" tex={beton} radius={0.02} />
      {Array.from({length: 30}).map((_, i) => (
        <Bola
          key={"gr" + i}
          pos={[
            lerp(RESAP.l + 0.18, RESAP.r - 0.18, random("gpx" + i)),
            lerp(RESAP.top - 0.08, RESAP.bot + 0.08, random("gpy" + i)),
            ZF + (random("gpz" + i) - 0.5) * 1.4,
          ]}
          r={0.085}
          color="#a3b0a4"
          rough={0.8}
          shadow={false}
        />
      ))}
      <Pipa a={[RESAP.l + 0.12, RESAP.top - 0.24, ZF]} b={[RESAP.r - 0.12, RESAP.top - 0.24, ZF]} r={0.09} color="#cfc6ae" rough={0.5} />
      {/* tetesan merembes ke tanah */}
      {t >= sResap
        ? [0, 1, 2, 3].map((i) => {
            const u = ((t - sResap) * 0.55 + i * 0.25) % 1;
            return <Bola key={"dr" + i} pos={[3.9 + i * 0.7, RESAP.bot - 0.05 - 0.35 * u, ZF]} r={0.085} color="#7fc9dc" rough={0.2} shadow={false} />;
          })
        : null}
      {/* benda padat ikut keluar saat tangki penuh */}
      {masuk > 0.01
        ? [0, 1, 2].map((i) => {
            const u = clamp(masuk * 1.4 - i * 0.25);
            return <Bola key={"sp" + i} pos={[lerp(2.9, 4.7, u), lerp(-1.25, RESAP.top - 0.3, u), ZF]} r={0.13 * masuk} color="#7d422e" rough={0.9} shadow={false} />;
          })
        : null}
    </group>
  );
};

const Sumur: React.FC<{murky: number; sBakteri: number}> = ({murky, sBakteri}) => {
  const t = useSec();
  const beton = usePlester("#d3d0c8", "#bfbcb4", 3, 41);
  const kayu = useGaris("#b07d4d", ["#9b6b3e", "#c08f5c", "#8a5c34"], 70, 2, 9);
  const by = -0.55 + 0.05 * Math.sin(t * 1.6);
  return (
    <group>
      <Kotak pos={[SUMUR.l + 0.11, (SUMUR.top + SUMUR.bot) / 2, ZF]} size={[0.22, SUMUR.top - SUMUR.bot, 1.85]} color="#d6d3cc" tex={beton} radius={0.03} />
      <Kotak pos={[SUMUR.r - 0.11, (SUMUR.top + SUMUR.bot) / 2, ZF]} size={[0.22, SUMUR.top - SUMUR.bot, 1.85]} color="#d6d3cc" tex={beton} radius={0.03} />
      <Kotak pos={[8.6, (SUMUR.top + SUMUR.bot) / 2, ZF - 0.82]} size={[1.2, SUMUR.top - SUMUR.bot, 0.22]} color="#c6c3bc" tex={beton} radius={0.03} />
      <Kotak pos={[8.6, SUMUR.bot + 0.08, ZF]} size={[1.2, 0.2, 1.85]} color="#c6c3bc" tex={beton} radius={0.03} />
      <Air pos={[8.6, (AIRSUMUR + SUMUR.bot) / 2, ZF]} size={[0.7, AIRSUMUR - SUMUR.bot - 0.1, 1.55]} color="#7fc9dc" opacity={0.62} />
      {murky > 0.01 ? <Air pos={[8.6, (AIRSUMUR + SUMUR.bot) / 2, ZF]} size={[0.7, AIRSUMUR - SUMUR.bot - 0.1, 1.55]} color={PAL.koral} opacity={0.45 * murky} /> : null}
      <Kotak pos={[8.6, G + 0.04, ZF]} size={[1.9, 0.24, 2.3]} color="#e8e6de" tex={beton} radius={0.07} />
      <Pipa a={[8.6, G + 0.3, ZF]} b={[8.6, by + 0.12, ZF]} r={0.025} color="#6a6152" rough={0.8} seg={8} />
      <Tabung pos={[8.6, by, ZF]} r0={0.21} r1={0.23} h={0.32} color="#c9b48c" tex={kayu} seg={20} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Bakteri
          key={"wb" + i}
          start={sBakteri + 0.1 * i}
          x={8.6 + (random("wx" + i) - 0.5) * 0.5}
          y0={SUMUR.bot + 0.3}
          y1={AIRSUMUR - 0.1}
          seed={"wl" + i}
          color={PAL.koral}
          size={0.11}
        />
      ))}
    </group>
  );
};

const Sedot: React.FC<{sSedot: number}> = ({sSedot}) => {
  const t = useSec();
  const down = useTween(sSedot - 0.3, 0.9, ease.out);
  const pop = useSpringAt(sSedot - 0.25);
  if (down <= 0.001) return null;
  const x = 0.65;
  const yHead = lerp(G + 0.05, LUMPUR + 0.3, down);
  return (
    <group>
      <Pipa a={[x, 2.9, ZF]} b={[x, yHead, ZF]} r={0.15} color="#3b4a58" rough={0.45} />
      <Tabung pos={[x, yHead, ZF]} r0={0.38} r1={0.2} h={0.32} color="#28313c" rough={0.4} seg={20} />
      <Kotak pos={[x, 3.0, ZF]} size={[1.6, 0.5, 0.66]} color="#9aa6ae" radius={0.1} rough={0.35} metal={0.3} />
      <Pipa a={[x, 2.75, ZF]} b={[x, 2.4, ZF]} r={0.19} color="#3b4a58" rough={0.45} />
      {[0, 1, 2, 3].map((i) => {
        const u = (t * 0.8 + i * 0.25) % 1;
        return (
          <Bola
            key={"sd" + i}
            pos={[x, lerp(yHead + 0.1, 2.2, u), ZF + 0.02]}
            r={0.085}
            color={PAL.pink}
            rough={0.4}
            opacity={clamp(pop * 2)}
            shadow={false}
          />
        );
      })}
    </group>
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
          fontSize: fit(text, 70, 820),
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
    {t: 0, p: [5.2, 2.9, 8.6], l: [0.6, 1.0, -3.6]},
    {t: sHook + 0.4, p: [5.0, 2.9, 8.2], l: [0.5, 1.0, -3.6]},
    {t: sNih - 0.55, p: [1.2, 4.6, 14.6], l: [-2.0, 1.0, -3.0]},
    {t: sNih + 0.9, p: [3.0, 7.4, 18.4], l: [1.0, -0.9, -2.2]},
    // dekat ke tokoh yang menunjuk tangki
    {t: sTank - 0.2, p: [4.3, 2.0, 1.9], l: [1.1, 0.9, -3.0]},
    {t: sTank + 1.6, p: [4.0, 1.9, 2.6], l: [1.0, 0.85, -3.0]},
    {t: sDasar + 0.2, p: [0.4, 1.1, 7.4], l: [0.3, -1.9, -0.8]},
    {t: sBak + 0.4, p: [1.1, 1.2, 7.3], l: [0.7, -1.8, -0.8]},
    {t: sKerak + 0.4, p: [1.4, 3.7, 13.4], l: [0.8, -1.3, -0.8]},
    {t: sCair + 0.1, p: [2.0, 3.4, 12.6], l: [1.0, -1.2, -0.8]},
    {t: sResap - 0.3, p: [5.8, 1.7, 7.4], l: [4.9, -2.4, -0.8]},
    {t: sBidang + 0.5, p: [5.6, 1.6, 6.9], l: [4.9, -2.4, -0.8]},
    {t: sSyarat + 0.1, p: [3.4, 4.0, 15.2], l: [3.0, -1.1, -0.8]},
    {t: sKedap + 0.4, p: [0.5, 3.6, 12.6], l: [0.4, -1.2, -0.8]},
    {t: sJarak - 0.2, p: [7.2, 3.1, 10.6], l: [5.4, -0.3, -1.2]},
    {t: sJarak + 1.5, p: [7.4, 3.2, 11.2], l: [5.6, -0.4, -1.2]},
    {t: sTahun - 0.3, p: [1.2, 3.4, 12.0], l: [0.8, -1.2, -0.8]},
    {t: sSedot + 0.3, p: [1.0, 3.0, 10.6], l: [0.8, -1.3, -0.6]},
    {t: sKalau - 0.15, p: [2.2, 3.5, 13.2], l: [1.0, -1.2, -0.8]},
    {t: sPenuh + 0.5, p: [1.3, 2.7, 10.2], l: [1.0, -1.4, -0.7]},
    {t: sBakteri - 0.35, p: [11.4, 3.0, 7.4], l: [8.2, -0.6, -1.2]},
    {t: sBakteri + 1.5, p: [11.6, 3.1, 8.0], l: [8.2, -0.8, -1.2]},
  ];

  // Tokoh: jalan masuk dari kanan saat kamera melebar, lalu berdiri di depan rumah tetangga.
  const masuk = ease.out(clamp((t - (sNih + 0.1)) / 1.3));
  const jalanUkur = ease.out(clamp((t - (sKedap + 0.2)) / 2.4));
  const xTokoh = lerp(lerp(2.4, 0.9, masuk), 6.7, jalanUkur);
  const zTokoh = lerp(lerp(-3.6, -3.4, masuk), -3.0, jalanUkur);
  const langkah = (t > sNih + 0.1 && t < sNih + 1.4) || (t > sKedap + 0.2 && t < sKedap + 2.6) ? 1 : 0;
  const tunjukTank = clamp((t - sTank - 0.1) / 0.35) * clamp((sKedap + 0.1 - t) / 0.35);
  const tunjukUkur = clamp((t - sJarak - 0.15) / 0.35);
  const tunjukSumur = 0;
  const tunjuk = Math.max(tunjukTank, tunjukUkur, tunjukSumur, 0);

  const sh = useShake(sTank, 0.4, 0.35);
  const sh2 = useShake(sBakteri, 0.45, 0.3);
  const c = camAt(t, keys);
  const cam: V3 = [
    c.p[0] + 0.45 * (sh[0] + sh2[0]) + 0.05 * Math.sin(t * 0.55),
    c.p[1] + 0.35 * (sh[1] + sh2[1]),
    c.p[2] + 0.45 * sh[2],
  ];

  const murky = useTween(sBakteri, 1.2, ease.inOut);
  const masukPadat = useTween(sPenuh, 1.2, ease.inOut);

  return (
    <>
      <Stage3D sky="#cfe4f2" fog={{color: "#d6e7f2", near: 34, far: 78}} sun={[7, 16, 13]} area={26} sunPower={2.35} exposure={1.12}>
        <Kamera pos={cam} look={c.l} fov={42} />

        <TanahPotong />
        <Halaman />

        {/* rumah potongan: kamar mandi di dalam + kloset */}
        <Kotak pos={[-6.3, G + 1.5, -6.55]} size={[6.6, 3.0, 0.26]} color="#efe2c4" radius={0.04} rough={0.9} />
        <Kotak pos={[-9.6, G + 1.5, -4.6]} size={[0.26, 3.0, 4.2]} color="#e9dbbd" radius={0.04} rough={0.9} />
        <Kotak pos={[-3.05, G + 1.5, -4.6]} size={[0.26, 3.0, 4.2]} color="#e9dbbd" radius={0.04} rough={0.9} />
        <Kotak pos={[-6.3, G + 0.16, -4.8]} size={[6.6, 0.2, 4.0]} color="#e2d3b4" radius={0.03} rough={0.9} />
        <Kloset />
        <RuangKloset />

        {/* pipa kloset -> tangki */}
        <Pipa a={[-6.2, G + 0.95, -4.4]} b={[-6.2, G - 0.55, -4.4]} r={0.13} color="#e8e6de" rough={0.3} />
        <Pipa a={[-6.2, G - 0.55, -4.4]} b={[-2.9, G - 0.55, -2.4]} r={0.13} color="#e8e6de" rough={0.3} />
        <Pipa a={[-2.9, G - 0.55, -2.4]} b={[-2.9, G - 0.55, PIPA_Z]} r={0.13} color="#e8e6de" rough={0.3} />
        <Pipa a={[-2.9, G - 0.55, PIPA_Z]} b={[TANK.l + 0.2, G - 0.55, PIPA_Z]} r={0.13} color="#e8e6de" rough={0.3} />

        <Tangki sDasar={sDasar} sBak={sBak} sKerak={sKerak} sPenuh={sPenuh} sKedap={sKedap} />
        <Resapan sResap={sResap} masuk={masukPadat} />
        <Sumur murky={murky} sBakteri={sBakteri} />
        <Sedot sSedot={sSedot} />

        {/* papan ukur sepuluh meter */}
        {t >= sJarak - 0.3 && t <= sTahun + 0.6 ? (
          <group>
            <Kotak pos={[5.45, G + 0.85, -1.9]} size={[5.5, 0.1, 0.1]} color={PAL.ink} radius={0.05} shadow={false} />
            <Kotak pos={[2.75, G + 0.6, -1.9]} size={[0.1, 0.5, 0.1]} color={PAL.ink} radius={0.04} shadow={false} />
            <Kotak pos={[8.15, G + 0.6, -1.9]} size={[0.1, 0.5, 0.1]} color={PAL.ink} radius={0.04} shadow={false} />
            <Tabung pos={[3.1, G + 0.85, -1.9]} r0={0.15} r1={0.0} h={0.36} rot={[0, 0, Math.PI / 2]} color={PAL.ink} seg={14} />
            <Tabung pos={[7.8, G + 0.85, -1.9]} r0={0.15} r1={0.0} h={0.36} rot={[0, 0, -Math.PI / 2]} color={PAL.ink} seg={14} />
          </group>
        ) : null}

        <Tokoh pos={[xTokoh, G, zTokoh]} rot={0.0} langkah={langkah} tunjuk={tunjuk} />
      </Stage3D>

      <Grain opacity={0.08} vignette={0.2} />

      <Show from={0.15} to={sNih - 0.6} fade={0.2}>
        <div style={{position: "absolute", top: 470, left: 0, width: W, display: "flex", justifyContent: "center"}}>
          <div style={{background: PAL.krem, borderRadius: 44, padding: "14px 34px 20px", boxShadow: `0 12px 0 ${PAL.ink}`}}>
            <WordPop text="KE MANA PERGI?" at={0.18} color={PAL.ink} style={{fontFamily: FONT, fontWeight: 800, fontSize: 88}} />
          </div>
        </div>
      </Show>

      <Sticker from={sTank + 0.3} to={sDasar - 0.15} top={300} text="TANGKI SEPTIK" bg={PAL.sun} />
      <Sticker from={sKerak + 0.3} to={sCair - 0.1} top={300} text="KERAK" bg={PAL.pink} />
      <Sticker from={sResap + 0.2} to={sSyarat - 0.1} top={300} text="BIDANG RESAPAN" bg={PAL.teal} />
      <Sticker from={sKedap + 0.2} to={sJarak - 0.2} top={300} text="WAJIB KEDAP" bg={PAL.sun} />
      <Sticker from={sJarak + 0.2} to={sTahun - 0.2} top={300} text="SEPULUH METER" bg={PAL.krem2} />
      <Sticker from={sSedot + 0.3} to={sPenuh - 0.1} top={300} text="WAJIB DISEDOT" bg={PAL.sun} />
      <Sticker from={sBakteri + 0.3} to={999} top={300} text="SUMUR TERCEMAR" bg={PAL.koral} />

      <Sfx kind="whoosh" at={sNih - 0.2} />
      <Sfx kind="impact" at={sTank} />
      <Sfx kind="pop" at={sKerak} />
      <Sfx kind="whoosh" at={sResap - 0.2} />
      <Flash at={sBakteri - 0.15} dur={0.3} color={PAL.krem} peak={0.55} />
    </>
  );
};

export default Video;
