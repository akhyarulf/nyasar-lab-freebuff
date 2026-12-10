// 3D PENUH: "Ke mana isi klosetmu pergi?" — diorama potongan tanah 3D:
// rumah dengan kloset, tangki septik dua ruang yang dibelah, bidang resapan, sumur air.
// Kamera benar-benar bergerak di ruang 3D (bukan pan/zoom gambar datar).
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {
  FONT,
  PAL,
  Show,
  Sfx,
  Flash,
  Wipe,
  WordPop,
  Grain,
  W,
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
import {Air, Bola, Kamera, Kotak, Pipa, Stage3D, Tabung, useGaris, useTex} from "../kit3d";
import {Debu, Kain, Lampu, Tanaman, Tokoh} from "../kit3d-hiasan";

export const meta: Meta = {
  tailSec: 3,
  subtitles: {top: 1450, bg: PAL.ink, color: PAL.krem, accent: PAL.sun},
};

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/* ---------------------------------------------------------------- kamera 3D */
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
const TANK = {l: -3.3, r: 2.3, top: -0.25, bot: -2.8, z: -1.0, d: 2.0};
const WALL = 0.3;
const AIR = -0.95;
const LUMPUR = -2.45;
const DIV = -0.5;
const RESAP = {l: 4.0, r: 7.2, top: -2.4, bot: -3.0};
const SUMUR = {l: 9.3, r: 10.5, top: 0.6, bot: -3.2};
const AIRSUMUR = -1.4;
// Parit potongan: tanah di bawah permukaan dibuang di depan benda-benda bawah tanah,
// jadi tangki, bidang resapan, dan sumur benar-benar terbenam (tidak melayang di depan tanah).
const ZF = -0.95; // pusat kedalaman benda potongan (muka depannya rata di z = 0)
const ZP = -0.45; // bidang pipa/aliran di dalam parit

/* ---------------------------------------------------------------- tekstur */
const useBahan = () => {
  const rumput = useTex("#7fa53f", ["#8fb44a", "#6d9134", "#96bb55"], 900, 1, 3, 6, 11);
  const tanah = useTex("#7a4a2b", ["#8a5733", "#6b3f24", "#94613a", "#5e3720"], 1400, 1, 4, 4, 23);
  const tanah2 = useTex("#8d5b34", ["#9d693d", "#7d4f2c", "#a97445", "#6f4526"], 1400, 1, 4, 4, 31);
  const beton = useTex("#c9c6bf", ["#d6d3cc", "#bcb9b2", "#e0ddd6"], 700, 1, 2.5, 3, 41);
  const kayu = useGaris("#b07d4d", ["#9b6b3e", "#c08f5c", "#8a5c34"], 70, 2, 9);
  const cair = useTex("#c9a24a", ["#d8b35c", "#b9923f", "#e2c274"], 500, 1, 3, 2, 61);
  return {rumput, tanah, tanah2, beton, kayu, cair};
};

/* ---------------------------------------------------------------- benda kecil */
const Rumput: React.FC<{x: number; z: number; seed: string}> = ({x, z, seed}) => (
  <group position={[x, 0.26, z]}>
    {[0, 1, 2, 3].map((i) => (
      <Tabung
        key={i}
        pos={[(random(seed + i) - 0.5) * 0.3, 0.13 + random(seed + "h" + i) * 0.1, (random(seed + "z" + i) - 0.5) * 0.3]}
        r0={0.035}
        r1={0.004}
        h={0.24 + random(seed + "k" + i) * 0.16}
        rot={[(random(seed + "r" + i) - 0.5) * 0.5, 0, (random(seed + "s" + i) - 0.5) * 0.5]}
        color="#6f9134"
        seg={6}
      />
    ))}
  </group>
);

const Pohon: React.FC<{x: number; z: number; s?: number}> = ({x, z, s = 1}) => (
  <group position={[x, 0.3, z]} scale={s}>
    <Tabung pos={[0, 1.4, 0]} r0={0.2} r1={0.13} h={2.8} color="#6b4a32" seg={16} />
    <Bola pos={[0, 3.0, 0]} r={1.15} scale={[1.15, 0.9, 1.05]} color="#5f8040" rough={0.85} />
    <Bola pos={[0.62, 2.5, 0.2]} r={0.74} color="#547036" rough={0.85} />
    <Bola pos={[-0.68, 2.66, -0.16]} r={0.7} color="#67894a" rough={0.85} />
  </group>
);

const Bakteri3: React.FC<{start: number; x: number; y0: number; y1: number; color: string; seed: string; size?: number}> = ({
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
  const u = (t * 0.35 + random(seed)) % 1;
  return (
    <Bola
      pos={[x + 0.18 * Math.sin(t * 1.8 + random(seed + "p") * 6), lerp(y0, y1, u), ZF + 0.1 * Math.cos(t * 1.4 + random(seed + "q") * 6)]}
      r={size}
      color={color}
      rough={0.4}
    />
  );
};

/* ---------------------------------------------------------------- kloset (potongan) */
const Kloset3: React.FC = () => (
  <group position={[-4.6, 0.44, 0.2]}>
    {/* dudukan + mangkuk */}
    <Kotak pos={[0, 0.26, 0]} size={[0.9, 0.5, 1.0]} color="#F4EADA" radius={0.12} rough={0.35} />
    <Tabung pos={[0, 0.58, 0.06]} r0={0.36} r1={0.42} h={0.24} color="#FBF5EA" rough={0.25} seg={32} />
    <mesh position={[0, 0.69, 0.06]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[0.42, 0.055, 12, 40]} />
      <meshStandardMaterial color="#FFFDF7" roughness={0.3} />
    </mesh>
    {/* bak air di belakang */}
    <Kotak pos={[0, 0.86, -0.62]} size={[0.62, 1.0, 0.4]} color="#F4EADA" radius={0.1} rough={0.35} />
  </group>
);

/* ---------------------------------------------------------------- isi ruang kloset */
// Kamar mandinya dibuat “berpenghuni”: ubin, cermin, bak mandi, handuk, keset,
// tempat sampah, semprotan bidet, tanaman, lampu gantung, dan debu di udara.
const RuangKloset: React.FC = () => {
  const keramik = useTex("#dcefe8", ["#cde4dc", "#eaf6f2", "#c3ddd4"], 260, 1.5, 2.4, 3, 71);
  const kaca = useTex("#dbeef5", ["#e6f5fa", "#cbe5ef", "#f2fbfd"], 140, 1, 2, 2, 83);
  const handuk = useTex("#f6a6b2", ["#eb96a4", "#ffc3cc", "#dd8494"], 320, 1, 2.4, 2, 97);
  return (
    <group>
      {/* ubin dinding di belakang kloset */}
      {Array.from({length: 4}).map((_, r) =>
        Array.from({length: 4}).map((__, c) => (
          <Kotak
            key={`ub${r}-${c}`}
            pos={[-6.0 + c * 0.47, 0.72 + r * 0.47, -2.73]}
            size={[0.44, 0.44, 0.06]}
            color="#dcefe8"
            tex={keramik}
            radius={0.02}
            rough={0.22}
          />
        ))
      )}

      {/* cermin berbingkai kayu di dinding belakang */}
      <Kotak pos={[-7.45, 1.95, -2.72]} size={[0.86, 1.16, 0.08]} color="#b98a5a" radius={0.05} rough={0.65} />
      <Kotak pos={[-7.45, 1.95, -2.66]} size={[0.7, 1.0, 0.05]} color="#dbeef5" tex={kaca} radius={0.02} rough={0.12} metal={0.25} />

      {/* bak mandi di sudut kiri + gayung */}
      <group position={[-7.25, 0.44, -2.05]}>
        <Tabung pos={[0, 0.5, 0]} r0={0.52} r1={0.58} h={1.0} color="#cfe8f0" rough={0.22} seg={30} />
        <Tabung pos={[0, 1.0, 0]} r0={0.56} r1={0.56} h={0.1} color="#b9dbe6" rough={0.3} seg={30} />
        <mesh position={[0, 0.88, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.5, 28]} />
          <meshStandardMaterial color="#8fd0df" roughness={0.08} metalness={0.25} />
        </mesh>
        <Tabung pos={[0.42, 1.02, 0.1]} r0={0.14} r1={0.16} h={0.2} color="#e2f2f6" rough={0.35} rot={[0.2, 0, 0.5]} seg={18} />
        <Pipa a={[0.62, 1.02, 0.1]} b={[0.86, 1.24, 0.1]} r={0.035} color="#e2f2f6" />
      </group>

      {/* handuk di dinding samping kanan */}
      <Pipa a={[-1.66, 1.78, -1.72]} b={[-1.66, 1.78, -0.94]} r={0.035} color="#b9c6cb" />
      <Kotak pos={[-1.62, 1.34, -1.33]} size={[0.09, 0.82, 0.66]} color="#f6a6b2" tex={handuk} radius={0.04} rough={0.85} />

      {/* keset di depan kloset */}
      <Kain pos={[-4.55, 0.46, -0.55]} size={[1.3, 0.07, 1.45]} warna="#f6a6b2" rot={[0, 0.08, 0]} />

      {/* tempat sampah kecil */}
      <group position={[-6.95, 0.44, -0.85]}>
        <Tabung pos={[0, 0.33, 0]} r0={0.26} r1={0.28} h={0.66} color="#b9c6cb" rough={0.5} seg={22} />
        <Tabung pos={[0, 0.69, 0]} r0={0.3} r1={0.28} h={0.1} color="#a3b1b8" rough={0.45} seg={22} />
      </group>

      {/* semprotan bidet di samping kloset */}
      <Pipa a={[-3.95, 0.5, -0.55]} b={[-3.95, 0.92, -0.62]} r={0.04} color="#b9c6cb" />
      <Pipa a={[-3.95, 0.92, -0.62]} b={[-4.12, 1.02, -0.55]} r={0.045} color="#c9d6db" />
      <Tabung pos={[-4.17, 1.06, -0.54]} r0={0.09} r1={0.06} h={0.14} color="#e2f2f6" rough={0.3} rot={[0, 0, 1.0]} seg={16} />

      {/* tanaman kecil di sudut kanan */}
      <Tanaman pos={[-2.15, 0.44, -2.25]} skala={0.3} pot="#e08a5f" daun="#3f8f5f" />

      {/* lampu gantung kecil di tengah kamar */}
      <group position={[-4.85, 2.32, -1.35]} scale={0.24}>
        <Lampu pos={[0, 0, 0]} warna="#FFC145" />
      </group>

      {/* satu botol sabun cair di atas bak air kloset */}
      <group position={[-4.44, 1.8, -0.55]}>
        <Tabung pos={[0, 0.16, 0]} r0={0.1} r1={0.09} h={0.32} color="#7fd1c4" rough={0.3} seg={18} />
        <Tabung pos={[0, 0.36, 0]} r0={0.035} r1={0.035} h={0.1} color="#eef4f4" rough={0.4} seg={12} />
        <Pipa a={[0, 0.43, 0]} b={[0.14, 0.43, 0]} r={0.028} color="#eef4f4" />
      </group>

      {/* debu melayang di cahaya */}
      <Debu n={16} luas={[5.2, 2.0, 2.4]} x={-4.85} y={1.6} z={-1.5} warna="#fff6e6" />
    </group>
  );
};

/* ---------------------------------------------------------------- dunia */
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
}> = ({sDasar, sBak, sKerak, sPenuh, sKedap, sJarak, sResap, sBakteri, sTahun, sSedot, sCair}) => {
  const t = useSec();
  const B = useBahan();
  const settle = useTween(sDasar, 1.3, ease.inOut);
  const up = useTween(sKerak, 1.3, ease.out);
  const full = useTween(sPenuh, 1.5, ease.inOut);
  const yKerak = lerp(LUMPUR + 0.5 - 1.0 * up, -1.15, full);
  const hKerak = 0.16 + 0.5 * full;
  const kedap = clamp((t - sKedap) / 0.4) * clamp((sJarak + 0.8 - t) / 0.4);
  const murky = useTween(sBakteri, 1.2, ease.inOut);
  const masuk = useTween(sPenuh, 1.2, ease.inOut);

  return (
    <>
      {/* ---- tanah potongan: rumput utuh, tanah di bawahnya dipotong jadi parit
           (x -3.7..11.2, y -0.06..-3.4) supaya isi tanah terlihat tanpa melayang. */}
      <Kotak pos={[0, 0.1, -4.6]} size={[44, 0.32, 9.2]} color="#7fa53f" tex={B.rumput} radius={0.05} />
      {[0, 1].map((i) => {
        const y = i === 0 ? -0.95 : -2.6;
        const h = i === 0 ? 1.75 : 1.6;
        const c = i === 0 ? "#a06a3e" : "#ab7748";
        const tx = i === 0 ? B.tanah : B.tanah2;
        return (
          <React.Fragment key={"lap" + i}>
            <Kotak pos={[0, y, -5.9]} size={[44, h, 6.6]} color={c} tex={tx} radius={0.02} />
            <Kotak pos={[-12.85, y, -1.3]} size={[18.3, h, 2.6]} color={c} tex={tx} radius={0.02} />
            <Kotak pos={[16.6, y, -1.3]} size={[10.8, h, 2.6]} color={c} tex={tx} radius={0.02} />
          </React.Fragment>
        );
      })}
      <Kotak pos={[0, -4.3, -4.6]} size={[44, 1.8, 9.2]} color="#7d4f2c" tex={B.tanah} radius={0.02} />
      <Kotak pos={[0, -6.4, -4.6]} size={[44, 2.4, 9.2]} color="#6b4226" tex={B.tanah2} radius={0.02} />

      {/* ---- rumput + pohon */}
      {[-11.4, -9.8, -8.8, 3.1, 3.7, 8.2, 8.9, 11.4, 12.3, 5.2, 6.1, 13.2].map((x, i) => (
        <Rumput key={"r" + i} x={x} z={-0.4 - 0.5 * random("gz" + i)} seed={"g" + i} />
      ))}
      <Pohon x={-10.6} z={-1.4} s={0.95} />
      <Pohon x={-13.4} z={-0.8} s={0.75} />
      {/* batu dan semak di sekitar halaman, supaya tanah tidak gundul */}
      {Array.from({length: 9}).map((_, i) => (
        <Bola
          key={"bt" + i}
          pos={[lerp(-9.5, 12.5, random("bxx" + i)), 0.3 + 0.1 * random("byy" + i), -0.2 - 1.6 * random("bzz" + i)]}
          r={0.14 + 0.14 * random("brr" + i)}
          scale={[1.3, 0.7, 1]}
          color="#9c9689"
          rough={0.9}
        />
      ))}
      {[-8.6, -7.5, 4.3, 9.4, 12.0].map((x, i) => (
        <group key={"sm" + i} position={[x, 0.3, -1.9 - 0.9 * random("smz" + i)]}>
          <Bola pos={[0, 0.34, 0]} r={0.42} scale={[1.15, 0.85, 1]} color="#5f8040" rough={0.9} />
          <Bola pos={[0.36, 0.24, 0.1]} r={0.28} color="#547036" rough={0.9} />
          <Bola pos={[-0.34, 0.22, -0.08]} r={0.26} color="#67894a" rough={0.9} />
        </group>
      ))}

      {/* ---- rumah potongan: dinding belakang + samping, depan terbuka */}
      <Kotak pos={[-4.8, 1.5, -2.9]} size={[6.6, 3.0, 0.28]} color="#efe2c4" radius={0.05} rough={0.85} />
      {/* lantai rumah, supaya kloset berdiri di dalam ruangan (bukan di atas rumput) */}
      <Kotak pos={[-4.8, 0.35, -0.9]} size={[6.6, 0.18, 4.2]} color="#e2d3b4" radius={0.04} rough={0.9} />
      <Kotak pos={[-8.05, 1.5, -0.8]} size={[0.28, 3.0, 4.4]} color="#e9dbbd" radius={0.05} rough={0.85} />
      <Kotak pos={[-1.55, 1.5, -0.8]} size={[0.28, 3.0, 4.4]} color="#e9dbbd" radius={0.05} rough={0.85} />
      {/* atap pelana: dua bidang bertemu tepat di bubungan (x -4.8, y 4.42),
          dipotong rata di bidang z = 0 seperti penampang rumah */}
      <Kotak pos={[-6.42, 3.6, -1.7]} size={[3.49, 0.16, 3.4]} color="#c2543c" radius={0.05} rot={[0, 0, 0.353]} rough={0.7} />
      <Kotak pos={[-3.18, 3.6, -1.7]} size={[3.49, 0.16, 3.4]} color="#b84a33" radius={0.05} rot={[0, 0, -0.353]} rough={0.7} />
      <Kotak pos={[-4.8, 4.2, -1.7]} size={[0.34, 0.2, 3.4]} color="#a8412c" radius={0.06} rough={0.7} />
      {/* pintu + jendela */}
      <Kotak pos={[-6.35, 1.05, -2.74]} size={[1.05, 2.1, 0.1]} color="#8a5c34" tex={B.kayu} radius={0.05} rough={0.6} />
      <Bola pos={[-5.98, 1.0, -2.66]} r={0.06} color={PAL.sun} rough={0.25} metal={0.6} />
      <Kotak pos={[-3.1, 1.9, -2.74]} size={[1.7, 1.1, 0.1]} color={PAL.sun} radius={0.04} rough={0.2} />
      <Kotak pos={[-3.1, 1.9, -2.7]} size={[0.07, 1.1, 0.06]} color="#efe2c4" radius={0.02} />
      <Kotak pos={[-3.1, 1.9, -2.7]} size={[1.7, 0.07, 0.06]} color="#efe2c4" radius={0.02} />
      {/* lampu di teras */}
      <Bola pos={[-2.1, 2.5, 0.4]} r={0.13} color="#fff2c8" rough={0.2} />

      <Kloset3 />
      <RuangKloset />

      {/* ---- pipa dari kloset ke tangki: turun di dalam rumah, lalu masuk ke parit */}
      <Pipa a={[-4.6, 0.84, 0.2]} b={[-4.6, -0.45, 0.2]} r={0.14} color="#e8e6de" rough={0.35} />
      <Pipa a={[-4.6, -0.45, 0.2]} b={[-3.5, -0.45, 0.2]} r={0.14} color="#e8e6de" rough={0.35} />
      <Pipa a={[-3.5, -0.45, 0.2]} b={[-3.5, -0.45, ZP]} r={0.14} color="#e8e6de" rough={0.35} />
      <Pipa a={[-3.5, -0.45, ZP]} b={[-3.15, -0.45, ZP]} r={0.14} color="#e8e6de" rough={0.35} />

      {/* ---- tangki septik dua ruang, dibelah (dinding depan dibuang) */}
      <Kotak pos={[-0.5, TANK.bot + 0.15, TANK.z]} size={[5.6, 0.3, TANK.d]} color="#cfccc5" tex={B.beton} radius={0.04} />
      <Kotak pos={[TANK.l + 0.15, -1.52, TANK.z]} size={[WALL, 2.4, TANK.d]} color="#d6d3cc" tex={B.beton} radius={0.03} />
      <Kotak pos={[TANK.r - 0.15, -1.52, TANK.z]} size={[WALL, 2.4, TANK.d]} color="#d6d3cc" tex={B.beton} radius={0.03} />
      <Kotak pos={[-0.5, -1.52, TANK.z - TANK.d / 2 + 0.15]} size={[5.6, 2.4, WALL]} color="#c6c3bc" tex={B.beton} radius={0.03} />
      <Kotak pos={[DIV, -1.52, TANK.z]} size={[WALL, 2.4, TANK.d]} color="#d6d3cc" tex={B.beton} radius={0.03} />
      {/* pelat atas dengan lubang masuk dan lubang periksa */}
      <Kotak pos={[-2.5, -0.4, TANK.z]} size={[1.6, 0.3, TANK.d]} color="#dcd9d2" tex={B.beton} radius={0.03} />
      <Kotak pos={[-0.3, -0.4, TANK.z]} size={[1.5, 0.3, TANK.d]} color="#dcd9d2" tex={B.beton} radius={0.03} />
      <Kotak pos={[1.8, -0.4, TANK.z]} size={[1.0, 0.3, TANK.d]} color="#dcd9d2" tex={B.beton} radius={0.03} />
      {/* lubang periksa: tutup beton di permukaan rumput, tempat selang sedot masuk */}
      <Kotak pos={[0.9, 0.28, TANK.z]} size={[1.0, 0.16, 1.0]} color="#e8e6de" tex={B.beton} radius={0.07} />

      {/* isi tangki: air, lumpur, kerak */}
      {[
        [TANK.l + WALL, DIV - WALL / 2],
        [DIV + WALL / 2, TANK.r - WALL],
      ].map(([x0, x1], ci) => {
        const cx = (x0 + x1) / 2;
        const w = x1 - x0;
        return (
          <group key={"c" + ci}>
            <Air pos={[cx, (AIR + LUMPUR) / 2, TANK.z + 0.1]} size={[w, AIR - LUMPUR, TANK.d - 0.5]} color="#b08a4e" opacity={0.55} />
            <Kotak pos={[cx, LUMPUR + 0.18, TANK.z + 0.1]} size={[w, 0.36, TANK.d - 0.5]} color="#8a4a34" radius={0.06} rough={0.9} />
            <mesh position={[cx, AIR, TANK.z + 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[w, TANK.d - 0.5]} />
              <meshStandardMaterial color="#f0cf86" roughness={0.1} metalness={0.2} transparent opacity={0.75} />
            </mesh>
          </group>
        );
      })}
      {/* kerak terapung: naik ke permukaan lalu menebal kalau tangki penuh */}
      {t >= sKerak - 0.05 ? (
        <Kotak pos={[-0.5, yKerak, TANK.z + 0.1]} size={[4.9, hKerak, TANK.d - 0.5]} color="#D98C7C" radius={0.12} rough={0.75} />
      ) : null}
      {/* partikel lumpur yang mengendap */}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = useSpringAt(sDasar + 0.08 * i);
        const x = lerp(-2.2, 1.4, random("ex" + i));
        const y = lerp(-0.6, LUMPUR + 0.4, settle) + 0.05 * Math.sin(t * 3 + i);
        return <Bola key={"e" + i} pos={[x, y, TANK.z + 0.4]} r={Math.max(p * (0.1 + 0.05 * random("es" + i)), 0.0001)} color="#c46a4e" rough={0.6} />;
      })}
      {/* bakteri di dalam air */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Bakteri3
          key={"bk" + i}
          start={sBak + 0.09 * i}
          x={lerp(-2.4, 1.7, random("bx" + i))}
          y0={LUMPUR + 0.15}
          y1={AIR - 0.15}
          seed={"tk" + i}
          color={i % 2 ? PAL.koral : PAL.pink}
        />
      ))}
      {/* penanda "wajib kedap": bingkai kuning yang mengelilingi tangki */}
      {kedap > 0.01 ? (
        <group>
          <Kotak pos={[-0.5, TANK.bot - 0.06, TANK.z]} size={[5.9, 0.12, TANK.d + 0.2]} color={PAL.sun} radius={0.06} rough={0.3} opacity={kedap} />
          <Kotak pos={[-0.5, 0.05, TANK.z]} size={[5.9, 0.12, TANK.d + 0.2]} color={PAL.sun} radius={0.06} rough={0.3} opacity={kedap} />
          <Kotak pos={[TANK.l - 0.24, -1.38, TANK.z]} size={[0.12, 3.0, TANK.d + 0.2]} color={PAL.sun} radius={0.06} rough={0.3} opacity={kedap} />
          <Kotak pos={[TANK.r + 0.24, -1.38, TANK.z]} size={[0.12, 3.0, TANK.d + 0.2]} color={PAL.sun} radius={0.06} rough={0.3} opacity={kedap} />
        </group>
      ) : null}

      {/* ---- pipa keluar + bidang resapan */}
      <Pipa a={[TANK.r, -1.2, ZF]} b={[3.45, -1.2, ZF]} r={0.16} color="#e8e6de" rough={0.35} />
      <Bola pos={[3.45, -1.2, ZF]} r={0.17} color="#e8e6de" rough={0.35} />
      <Pipa a={[3.45, -1.2, ZF]} b={[3.45, RESAP.top - 0.3, ZF]} r={0.16} color="#e8e6de" rough={0.35} />
      <Pipa a={[3.45, RESAP.top - 0.3, ZF]} b={[4.1, RESAP.top - 0.3, ZF]} r={0.16} color="#e8e6de" rough={0.35} />
      {/* bak resapan dibuka depan: dinding + dasar saja, kerikil di dalamnya terlihat */}
      <Kotak pos={[5.6, RESAP.bot + 0.06, ZF]} size={[3.2, 0.12, 1.9]} color="#d8d2c3" tex={B.beton} radius={0.03} />
      <Kotak pos={[5.6, (RESAP.top + RESAP.bot) / 2, ZF - 0.87]} size={[3.2, 0.6, 0.16]} color="#d8d2c3" tex={B.beton} radius={0.03} />
      <Kotak pos={[RESAP.l + 0.08, (RESAP.top + RESAP.bot) / 2, ZF]} size={[0.16, 0.6, 1.9]} color="#d8d2c3" tex={B.beton} radius={0.03} />
      <Kotak pos={[RESAP.r - 0.08, (RESAP.top + RESAP.bot) / 2, ZF]} size={[0.16, 0.6, 1.9]} color="#d8d2c3" tex={B.beton} radius={0.03} />
      {Array.from({length: 26}).map((_, i) => (
        <Bola
          key={"gr" + i}
          pos={[lerp(RESAP.l + 0.2, RESAP.r - 0.2, random("gpx" + i)), lerp(RESAP.top - 0.08, RESAP.bot + 0.08, random("gpy" + i)), ZF + (random("gpz" + i) - 0.5) * 1.4]}
          r={0.09}
          color="#9fb0a6"
          rough={0.8}
        />
      ))}
      <Pipa a={[RESAP.l + 0.15, RESAP.top - 0.3, ZF]} b={[RESAP.r - 0.15, RESAP.top - 0.3, ZF]} r={0.1} color="#cfc6ae" rough={0.5} />
      {/* tetesan merembes */}
      {t >= sResap
        ? [0, 1, 2].map((i) => {
            const u = ((t - sResap) * 0.5 + i * 0.33) % 1;
            return <Bola key={"dr" + i} pos={[4.7 + i * 0.8, RESAP.bot - 0.05 - 0.3 * u, ZF]} r={0.09} color="#7fc9dc" rough={0.2} />;
          })
        : null}

      {/* ---- sumur air */}
      <Kotak pos={[SUMUR.l + 0.12, (SUMUR.top + SUMUR.bot) / 2, ZF]} size={[0.24, SUMUR.top - SUMUR.bot, 1.9]} color="#d6d3cc" tex={B.beton} radius={0.04} />
      <Kotak pos={[SUMUR.r - 0.12, (SUMUR.top + SUMUR.bot) / 2, ZF]} size={[0.24, SUMUR.top - SUMUR.bot, 1.9]} color="#d6d3cc" tex={B.beton} radius={0.04} />
      <Kotak pos={[9.9, (SUMUR.top + SUMUR.bot) / 2, ZF - 0.85]} size={[1.2, SUMUR.top - SUMUR.bot, 0.24]} color="#c6c3bc" tex={B.beton} radius={0.04} />
      <Kotak pos={[9.9, SUMUR.bot + 0.1, ZF]} size={[1.2, 0.24, 1.9]} color="#c6c3bc" tex={B.beton} radius={0.04} />
      <Air pos={[9.9, (AIRSUMUR + SUMUR.bot) / 2, ZF]} size={[0.72, AIRSUMUR - SUMUR.bot - 0.1, 1.6]} color="#7fc9dc" opacity={0.66} />
      {murky > 0.01 ? <Air pos={[9.9, (AIRSUMUR + SUMUR.bot) / 2, ZF]} size={[0.72, AIRSUMUR - SUMUR.bot - 0.1, 1.6]} color={PAL.koral} opacity={0.45 * murky} /> : null}
      <Kotak pos={[9.9, 0.34, ZF]} size={[1.9, 0.3, 2.3]} color="#e8e6de" tex={B.beton} radius={0.08} />
      {/* tali + ember */}
      {(() => {
        const by = -0.45 + 0.05 * Math.sin(t * 1.6);
        return (
          <group>
            <Pipa a={[9.9, 0.55, ZF]} b={[9.9, by + 0.1, ZF]} r={0.025} color="#6a6152" rough={0.8} seg={8} />
            <Tabung pos={[9.9, by, ZF]} r0={0.22} r1={0.24} h={0.34} color="#c9b48c" tex={B.kayu} seg={20} />
          </group>
        );
      })()}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Bakteri3
          key={"wb" + i}
          start={sBakteri + 0.12 * i}
          x={9.9 + (random("wx" + i) - 0.5) * 0.5}
          y0={SUMUR.bot + 0.3}
          y1={AIRSUMUR - 0.1}
          seed={"wl" + i}
          color={PAL.koral}
          size={0.12}
        />
      ))}

      {/* ---- selang penyedot masuk lewat lubang periksa */}
      <Sedot sSedot={sSedot} lumpur={LUMPUR} />

      {/* ---- garis ukur sepuluh meter */}
      {clamp((t - sJarak) / 0.35) * clamp((sTahun + 0.4 - t) / 0.4) > 0.01 ? (
        <group position={[0, 0, ZF + 0.9]} scale={clamp((t - sJarak) / 0.35) * clamp((sTahun + 0.4 - t) / 0.4)}>
          <Kotak pos={[7.75, 0.95, 0]} size={[3.4, 0.12, 0.12]} color={PAL.ink} radius={0.05} />
          <Kotak pos={[6.2, 0.7, 0]} size={[0.12, 0.5, 0.12]} color={PAL.ink} radius={0.04} />
          <Kotak pos={[9.3, 0.7, 0]} size={[0.12, 0.5, 0.12]} color={PAL.ink} radius={0.04} />
          <Tabung pos={[6.55, 0.95, 0]} r0={0.17} r1={0.0} h={0.4} rot={[0, 0, Math.PI / 2]} color={PAL.ink} seg={14} />
          <Tabung pos={[8.95, 0.95, 0]} r0={0.17} r1={0.0} h={0.4} rot={[0, 0, -Math.PI / 2]} color={PAL.ink} seg={14} />
        </group>
      ) : null}

      {/* ---- tangki penuh: benda padat ikut keluar ke bidang resapan */}
      {masuk > 0.01
        ? [0, 1, 2].map((i) => (
            <Bola
              key={"sp" + i}
              pos={[lerp(2.6, 5.0, clamp(masuk * 1.4 - i * 0.25)), lerp(-1.3, RESAP.top - 0.35, clamp(masuk * 1.4 - i * 0.25)), ZF]}
              r={0.14 * masuk}
              color="#8a4a34"
              rough={0.85}
            />
          ))
        : null}
    </>
  );
};

const Sedot: React.FC<{sSedot: number; lumpur: number}> = ({sSedot, lumpur}) => {
  const t = useSec();
  const down = useTween(sSedot - 0.35, 0.9, ease.out);
  const pop = useSpringAt(sSedot - 0.3);
  if (down <= 0.001) return null;
  const x = 0.9;
  const yTop = 2.6;
  const yHead = lerp(0.3, lumpur + 0.25, down);
  return (
    <group>
      <Pipa a={[x, yTop, ZF]} b={[x, yHead, ZF]} r={0.16} color="#3b4a58" rough={0.45} />
      <Tabung pos={[x, yHead, ZF]} r0={0.4} r1={0.22} h={0.34} color="#28313c" rough={0.4} seg={20} />
      <Kotak pos={[x, 2.75, ZF]} size={[1.7, 0.55, 0.7]} color="#9aa6ae" radius={0.1} rough={0.35} metal={0.3} />
      <Pipa a={[x, 2.5, ZF]} b={[x, 2.05, ZF]} r={0.2} color="#3b4a58" rough={0.45} />
      {/* isi tangki tersedot naik */}
      {[0, 1, 2, 3].map((i) => {
        const u = (t * 0.8 + i * 0.25) % 1;
        return (
          <Bola
            key={"sd" + i}
            pos={[x, lerp(yHead + 0.1, yTop + 0.2, u), ZF + 0.02]}
            r={0.09}
            color={PAL.pink}
            rough={0.4}
            opacity={clamp(pop * 2)}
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
          fontSize: fit(text, 76, 800),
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

  const keys: K[] = [
    {t: 0, p: [-3.7, 2.9, 12.6], l: [-4.6, 1.75, 0]},
    {t: sHook + 0.2, p: [-3.6, 2.95, 12.2], l: [-4.6, 1.7, 0]},
    {t: sNih - 0.5, p: [-3.0, 3.1, 11.2], l: [-4.4, 1.5, 0]},
    {t: sNih, p: [0.2, 5.4, 19.5], l: [0.2, -1.0, -1.2]},
    // dekat ke tokoh yang menunjuk tangki (bukan lagi wide shot)
    {t: sTank + 0.3, p: [4.2, 1.9, 7.0], l: [1.5, 0.8, -0.4]},
    {t: sDasar + 0.4, p: [-2.6, 0.9, 7.6], l: [-2.0, -1.8, -1.0]},
    {t: sBak + 0.4, p: [-2.4, 1.0, 7.4], l: [-2.0, -1.8, -1.0]},
    {t: sKerak + 0.4, p: [0.2, 3.4, 14.6], l: [0.0, -1.4, -1.0]},
    {t: sCair + 0.1, p: [0.2, 3.2, 14.0], l: [0.0, -1.4, -1.0]},
    {t: sResap - 0.35, p: [4.0, 2.2, 11.8], l: [4.4, -2.5, -1.0]},
    {t: sBidang + 0.3, p: [4.2, 2.1, 11.2], l: [4.6, -2.5, -1.0]},
    {t: sSyarat + 0.1, p: [3.0, 3.6, 17.0], l: [2.4, -1.0, -1.0]},
    {t: sKedap + 0.4, p: [-0.4, 3.6, 15.6], l: [-0.4, -1.2, -1.0]},
    {t: sJarak - 0.25, p: [7.6, 4.8, 18.0], l: [7.6, 0.0, -1.0]},
    {t: sJarak + 1.4, p: [7.6, 4.8, 18.0], l: [7.6, 0.0, -1.0]},
    {t: sTahun - 0.3, p: [-0.5, 3.5, 14.8], l: [-0.4, -1.2, -1.0]},
    {t: sSedot + 0.3, p: [-0.2, 3.5, 14.2], l: [-0.3, -1.2, -1.0]},
    {t: sKalau - 0.15, p: [-0.4, 3.5, 14.8], l: [-0.4, -1.2, -1.0]},
    {t: sPenuh + 0.5, p: [-0.3, 3.1, 13.6], l: [-0.3, -1.3, -1.0]},
    {t: sBakteri - 0.3, p: [9.9, 2.6, 9.6], l: [9.9, -1.2, -1.0]},
    {t: sBakteri + 1.4, p: [9.9, 2.8, 10.2], l: [9.9, -1.3, -1.0]},
  ];

  // Tokoh channel: berjalan masuk dari kanan, lalu menunjuk tangki dan papan ukur.
  const langkahMasuk = clamp((t - (sNih - 0.2)) / 1.15);
  const xTokoh = lerp(4.3, 1.8, ease.out(langkahMasuk));
  const zTokoh = lerp(-1.3, -0.25, ease.out(langkahMasuk));
  const langkahTokoh = t > sNih - 0.2 && t < sNih + 1.15 ? 1 : 0;
  const tunjukTangki = clamp((t - sTank - 0.15) / 0.4) * clamp((sCair + 0.6 - t) / 0.4);
  const tunjukPapan = clamp((t - sJarak - 0.2) / 0.4) * clamp((sTahun - 0.1 - t) / 0.4);
  const tunjukTokoh = Math.max(tunjukTangki, tunjukPapan, 0);

  const sh = useShake(sTank, 0.45, 0.4);
  const sh2 = useShake(sBakteri, 0.5, 0.3);
  const c = camAt(t, keys);
  const cam: V3 = [c.p[0] + 0.5 * (sh[0] + sh2[0]) + 0.06 * Math.sin(t * 0.6), c.p[1] + 0.4 * (sh[1] + sh2[1]), c.p[2] + 0.5 * sh[2]];

  return (
    <>
      <AbsoluteFill style={{background: "#cfe4f2"}} />
      <Show from={-1} to={Infinity} fade={0.01}>
        <Stage3D sky="#cfe4f2" fog={{color: "#cfe4f2", near: 34, far: 70}} sun={[7, 15, 12]} area={22} sunPower={2.2}>
          <Kamera pos={cam} look={c.l} fov={42} />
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
          />
          <Tokoh pos={[xTokoh, 0.26, zTokoh]} rot={-0.55} langkah={langkahTokoh} tunjuk={tunjukTokoh} />
        </Stage3D>
      </Show>

      <Grain opacity={0.1} vignette={0.22} />

      <Show from={0.1} to={sNih - 0.55} fade={0.15}>
        <div style={{position: "absolute", top: 500, left: 0, width: W, display: "flex", justifyContent: "center"}}>
          <div style={{background: PAL.krem, borderRadius: 44, padding: "14px 34px 20px", boxShadow: `0 12px 0 ${PAL.ink}`}}>
          <WordPop
            text="KE MANA PERGI?"
            at={0.12}
            /* di atas dinding krem, bukan di atap merah */
            color={PAL.ink}
            style={{fontFamily: FONT, fontWeight: 800, fontSize: fit("KE MANA PERGI?", 108, 780), textAlign: "center"}}
          />
          </div>
        </div>
      </Show>

      <Sticker from={sTank} to={sDasar - 0.15} top={300} text="TANGKI SEPTIK" bg={PAL.sun} />
      <Sticker from={sDasar} to={sBak - 0.15} top={1160} text="MENGENDAP" bg={PAL.koral} />
      <Sticker from={sBak} to={sKerak - 0.15} top={300} text="BAKTERI TANPA OKSIGEN" bg={PAL.teal} />
      <Sticker from={sCair} to={sResap + 0.2} top={300} text="TETAP CAIR" bg={PAL.sun} />
      <Sticker from={sBidang} to={sSyarat - 0.1} top={300} text="BIDANG RESAPAN" bg={PAL.teal} />
      <Sticker from={sKedap} to={sJarak - 0.2} top={300} text="WAJIB KEDAP" bg={PAL.pink} />
      <Sticker from={sJarak} to={sTahun - 0.15} top={330} text="SEPULUH METER DARI SUMUR" bg={PAL.sun} />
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
