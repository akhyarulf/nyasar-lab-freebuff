// Kenapa bawang bikin nangis — diorama tanah liat, kamera samping, cahaya sore.
// Gaya: stop-motion claymation + warm editorial + motion Premium.
// Kamera dan properti satu panggung; tidak ada potongan adegan.
import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {FONT, Grain, PAL, Sfx, clamp, useSec} from "../kit";
import type {Meta} from "../kit";
import {Bola, Kamera, Kotak, Lantai, Pipa, PBR, Stage3D, Tabung, useGaris, useTex} from "../kit3d";
import type {V3} from "../kit3d";

export const meta: Meta = {
  tailSec: 2.2,
  subtitles: {top: 1480, bg: PAL.paper, color: PAL.ink, accent: PAL.clay, size: 58},
};

const SKY = "#F4D3AF";
const KAYU = "#B08056";
const PAPAN = "#D9B98C";
const BAWANG = "#B0604F";
const BAWANG_DALAM = "#EBD9C0";
const AKSEN = PAL.accent;
const ENZIM = "#5B6B45";
const TANAH = "#7A4A2B";

// Nilai 0..1 untuk waktu t di antara a dan b.
const k = (t: number, a: number, b: number) => clamp((t - a) / Math.max(b - a, 0.0001));

// Posisi kamera per detik: [detik, posisi, titik pandang].
const CAM: {t: number; pos: V3; look: V3}[] = [
  {t: 0, pos: [1.0, 2.5, 13.6], look: [0, 1.85, 0]},
  {t: 4.6, pos: [0.4, 2.25, 8.0], look: [0, 1.62, 0]},
  {t: 8.4, pos: [0.1, 2.25, 7.3], look: [0, 1.62, 0]},
  {t: 12.4, pos: [0, 2.3, 7.8], look: [0, 1.65, 0]},
  {t: 17, pos: [0.5, 2.45, 8.8], look: [0, 1.9, 0]},
  {t: 21.5, pos: [0.5, 2.55, 9.0], look: [0, 2.15, 0]},
  {t: 26, pos: [0.7, 2.8, 8.8], look: [0.4, 2.4, 0]},
  {t: 30, pos: [0.8, 3.0, 9.2], look: [0.6, 2.6, 0]},
  {t: 34, pos: [0.4, 2.6, 10.2], look: [0.2, 2.0, 0]},
  {t: 39.6, pos: [0, 2.7, 13.4], look: [0, 1.8, 0]},
];

const camAt = (t: number) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = f / fps;
  let i = 0;
  while (i < CAM.length - 2 && s > CAM[i + 1].t) i++;
  const a = CAM[i];
  const b = CAM[i + 1];
  const u = k(s, a.t, b.t);
  const e = u * u * (3 - 2 * u); // halus masuk dan keluar
  const mix = (p: V3, q: V3): V3 => [p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e, p[2] + (q[2] - p[2]) * e];
  return {pos: mix(a.pos, b.pos), look: mix(a.look, b.look)};
};

const Titik: React.FC<{pos: V3; r: number; color: string; opacity?: number}> = ({pos, r, color, opacity = 1}) => (
  <mesh position={pos} scale={[r, r, r]}>
    <sphereGeometry args={[1, 12, 10]} />
    <PBR color={color} rough={0.85} opacity={opacity} />
  </mesh>
);

// Satu keping bawang yang dipotong: roda dengan cincin lapisan di muka depan.
const Keping: React.FC<{x: number; z: number; y: number; t: number; dalam: boolean; sisi?: number}> = ({x, z, y, t, dalam, sisi = 0}) => {
  const tampil = (dx: number) => sisi === 0 || dx * sisi >= -0.04;
  const cincin = [0.68, 0.5, 0.32, 0.16];
  const titikBelerang = [
    [0.3, 0.42],
    [-0.38, 0.3],
    [0.12, -0.44],
    [-0.2, -0.36],
    [0.5, -0.12],
    [-0.52, -0.05],
    [0.02, 0.55],
    [0.36, -0.5],
  ];
  const titikEnzim = [
    [0.08, 0.12],
    [-0.1, -0.06],
    [0.16, -0.16],
    [-0.18, 0.14],
    [0.0, -0.22],
    [0.22, 0.06],
  ];
  // Potongan penuh sampai dipisah, lalu tiap keping jadi setengah lingkaran.
  const setengah = sisi !== 0;
  const mulai = sisi < 0 ? Math.PI : 0;
  const lebar = setengah ? Math.PI : Math.PI * 2;
  return (
    <group position={[x, y, z]} scale={[0.78, 0.78, 0.78]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.82, 0.82, 0.9, 40, 1, false, mulai, lebar]} />
        <PBR color={BAWANG} rough={0.8} />
      </mesh>
      {/* muka potongan */}
      <mesh position={[0, 0, 0.451]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.79, 0.79, 0.02, 40, 1, false, mulai, lebar]} />
        <PBR color={BAWANG_DALAM} rough={0.9} />
      </mesh>
      {cincin.map((r, i) => (
        <mesh key={i} position={[0, 0, 0.462 + i * 0.001]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[r, r, 0.006, 40, 1, false, mulai, lebar]} />
          <PBR color={i % 2 === 0 ? "#D8BFA6" : "#C9AE93"} rough={0.95} />
        </mesh>
      ))}
      {/* senyawa belerang: titik kuning di lapisan luar */}
      {t > 6.9 &&
        titikBelerang.filter(([dx]) => tampil(dx)).map(([dx, dy], i) => (
          <Titik key={i} pos={[dx, dy, 0.47]} r={0.045} color={AKSEN} opacity={clamp((t - 6.9) / 0.4) * (dalam ? 1 : 0.9)} />
        ))}
      {/* enzim: titik hijau di ruang dalam, muncul belakangan */}
      {t > 10.2 &&
        titikEnzim.filter(([dx]) => tampil(dx)).map(([dx, dy], i) => (
          <Titik key={i} pos={[dx, dy, 0.472]} r={0.05} color={ENZIM} opacity={clamp((t - 10.2) / 0.4)} />
        ))}
    </group>
  );
};

const Video: React.FC = () => {
  const t = useSec();
  const tanah = useTex(TANAH, ["#8A5A3A", "#6B3F26", "#95663F"], 1100, 1, 3.4, 3, 5);
  const kayu = useGaris(KAYU, ["#C49463", "#98693F", "#A87A4C"], 110, 3, 12);
  const papan = useGaris(PAPAN, ["#E3C79C", "#C9A87A", "#D6B98E"], 70, 3, 4);
  const kulit = useGaris(BAWANG, ["#C07664", "#CE8B76", "#B26A58"], 100, 3, 9);
  const cam = camAt(t);

  // Pisau: baru muncul saat mau memotong, lalu terangkat.
  const itp = (input: number[], output: number[]) =>
    interpolate(t, input, output, {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const kx = itp([12.4, 13.0, 13.6, 15.2, 16.8], [5.2, 2.4, 0.05, 0.05, 3.4]);
  const ky = itp([12.4, 13.0, 13.5, 13.9, 15.4, 16.8], [4.2, 3.4, 3.2, 2.05, 2.05, 4.8]);
  const kz = itp([12.4, 13.0], [2.2, 0.62]);
  const kRot = itp([12.4, 13.6], [0, 0.06]);

  // Bawang utuh hanya di pembuka; setelah itu yang tampil potongan melintang.
  const utuh = 1 - k(t, 4.55, 4.95);
  // Dua keping berpisah setelah dipotong.
  const pisah = itp([13.7, 14.8], [0, 1]);
  const xkiri = -0.54 * pisah;
  const xkanan = 0.54 * pisah;
  // Uap dari bekas potongan.
  const asap = k(t, 14.4, 17.2);

  // Gas yang naik setelah reaksi.
  const gas = (i: number) => {
    const mulai = 17.4 + i * 0.2;
    const naik = Math.max(0, (t - mulai) * 0.46);
    const hidup = k(t, mulai, mulai + 0.5) * (1 - k(t, 25.4 + i * 0.1, 26.8 + i * 0.1));
    return {
      pos: [(i - 6) * 0.15 + Math.sin(t * 1.5 + i) * 0.1, 2.2 + naik, 0.2 + Math.cos(t * 1.1 + i) * 0.1] as V3,
      r: 0.06 + 0.025 * Math.sin(i * 1.7),
      hidup,
    };
  };

  // Sinyal saraf: titik yang berjalan naik ke arah otak.
  const sinyal = (i: number) => {
    const u = k(t, 26.0 + i * 0.55, 27.4 + i * 0.55);
    const hidup = k(t, 25.9 + i * 0.55, 26.2 + i * 0.55) * (1 - k(t, 30.6, 31.2));
    return {pos: [0.9 + u * 1.6, 2.4 + u * 3.4, 0.1] as V3, hidup};
  };

  // Tetes air mata di papan.
  const tetes = (i: number) => {
    const turun = k(t, 31.2 + i * 0.35, 31.9 + i * 0.35);
    const hidup = k(t, 31.1 + i * 0.35, 31.5 + i * 0.35);
    return {y: 1.55 - turun * 0.22, hidup, x: 1.25 + i * 0.16};
  };

  return (
    <AbsoluteFill>
      <Stage3D sky={SKY} fog={{color: SKY, near: 30, far: 72}} sun={[13, 7, 6]} sunPower={2.9} exposure={1.0} area={18}>
        <Kamera pos={cam.pos} look={cam.look} fov={38} />

        {/* alas potong tanah */}
        <Kotak pos={[0, -4.3, 0]} size={[9, 8.6, 5]} color={TANAH} tex={tanah} radius={0.14} rough={1} />
        {/* dinding belakang: diorama tanah liat, pengganti langit kosong */}
        <Kotak pos={[0, 3.6, -2.9]} size={[10, 7.4, 0.4]} color="#E3C6A9" radius={0.22} rough={1} />
        <Lantai pos={[0, 0.012, 0]} size={[9, 5]} color="#8E9A4C" tex={tanah} rough={0.95} />

        {/* rak dinding: pengisi ruang atas, tetap benda tanah liat */}
        <Kotak pos={[-0.4, 3.85, -2.55]} size={[2.7, 0.14, 0.55]} color="#C9A87A" tex={papan} radius={0.05} rough={0.9} />
        <Tabung pos={[-1.25, 4.2, -2.55]} r0={0.19} r1={0.16} h={0.6} color="#CBB08A" rough={0.9} />
        <Tabung pos={[-1.25, 4.52, -2.55]} r0={0.1} r1={0.1} h={0.06} color="#8E6B47" rough={0.95} />
        <Tabung pos={[0.25, 4.12, -2.55]} r0={0.24} r1={0.2} h={0.44} color="#B98F62" rough={0.9} />
        <Tabung pos={[0.25, 4.35, -2.55]} r0={0.12} r1={0.12} h={0.06} color="#7A5233" rough={0.95} />

        {/* meja dan papan potong */}
        <Kotak pos={[0, 0.88, 0]} size={[5.2, 0.34, 2.9]} color={KAYU} tex={kayu} radius={0.09} rough={0.75} />
        <Kotak pos={[0, 1.14, 0]} size={[4.1, 0.16, 2.2]} color={PAPAN} tex={papan} radius={0.07} rough={0.8} />

        {/* perkakas kecil: mangkuk dan kain, supaya meja tidak kosong */}
        <group position={[-1.6, 1.4, 0.55]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.44, 0.32, 0.34, 28, 1, true]} />
            <meshStandardMaterial color="#C9B48A" roughness={0.9} side={2} />
          </mesh>
          <mesh position={[0, -0.16, 0]} receiveShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.04, 28]} />
            <PBR color="#BFA37D" rough={0.95} />
          </mesh>
        </group>
        <Bola pos={[1.35, 1.5, 0.35]} r={0.26} color={BAWANG} tex={kulit} rough={0.85} />
        <Bola pos={[1.7, 1.47, -0.45]} r={0.24} color={BAWANG} tex={kulit} rough={0.85} />
        <Kotak pos={[1.45, 1.27, -0.75]} size={[0.9, 0.1, 0.7]} color="#DCC9AE" radius={0.05} rot={[0, 0.35, 0]} rough={0.95} />

        {/* bawang utuh */}
        {utuh > 0.01 && (
          <group position={[0, 1.92, 0]} scale={[utuh, utuh, utuh]}>
            <Bola r={0.66} scale={[1, 1.04, 1]} color={BAWANG} tex={kulit} rough={0.82} />
            <Tabung pos={[0, 0.8, 0]} r0={0.08} r1={0.015} h={0.3} color="#C9B48A" rough={0.9} />
          </group>
        )}

        {/* dua keping setelah dipotong */}
        {t > 4.65 && t < 13.45 && <Keping x={0} y={1.98} z={0} t={t} dalam={false} />}
        {t > 13.4 && (
          <>
            <Keping x={xkiri} y={1.98} z={0} t={t} dalam={false} sisi={-1} />
            <Keping x={xkanan} y={1.98} z={0} t={t} dalam sisi={1} />
          </>
        )}

        {/* uap tipis di bekas potongan */}
        {asap > 0 &&
          [0, 1, 2, 3, 4].map((i) => (
            <Titik
              key={`u${i}`}
              pos={[(i - 2) * 0.12, 2.4 + asap * (0.5 + i * 0.12), 0.2]}
              r={0.07 + i * 0.02}
              color="#F7E7D2"
              opacity={0.5 * (1 - asap)}
            />
          ))}

        {/* gas yang naik */}
        {t > 17.2 &&
          t < 27 &&
          Array.from({length: 13}).map((_, i) => {
            const g = gas(i);
            return <Titik key={`g${i}`} pos={g.pos} r={g.r} color="#D89B3B" opacity={0.9 * g.hidup} />;
          })}

        {/* jalur saraf ke otak */}
        {t > 25.8 && <Pipa a={[0.85, 2.35, 0.05]} b={[2.6, 5.9, 0.05]} r={0.028} color="#C9B48A" rough={0.8} />}
        {t > 25.9 &&
          t < 31.4 &&
          [0, 1, 2, 3, 4, 5].map((i) => {
            const s = sinyal(i);
            return <Titik key={`s${i}`} pos={s.pos} r={0.062} color={AKSEN} opacity={s.hidup} />;
          })}

        {/* tetes air di papan */}
        {t > 31 &&
          [0, 1, 2].map((i) => {
            const d = tetes(i);
            return (
              <mesh key={`d${i}`} position={[d.x, d.y, 0.85]} scale={[0.07, 0.12, 0.07]}>
                <sphereGeometry args={[1, 14, 12]} />
                <PBR color="#CFE3EF" rough={0.15} opacity={0.9 * d.hidup} />
              </mesh>
            );
          })}

        {/* pisau */}
        {t > 12.4 && t < 17.4 && (
          <group position={[kx, ky, kz]} rotation={[0, 0, kRot]}>
            <Kotak size={[1.7, 0.42, 0.06]} color="#C9CDD2" radius={0.03} rough={0.28} metal={0.75} />
            <Kotak pos={[1.22, 0, 0]} size={[0.85, 0.2, 0.16]} color="#4A3B32" radius={0.07} rough={0.85} />
          </group>
        )}
      </Stage3D>

      <Grain opacity={0.09} vignette={0.2} />

      {/* teks penjelas: maksimal empat kata, di atas tanah */}
      <Teks />
      <Sfx kind="whoosh" at={12.9} volume={0.35} />
      <Sfx kind="pop" at={13.9} volume={0.4} />
      <Sfx kind="riser" at={17.4} volume={0.25} />
      <Sfx kind="tick" at={26.2} volume={0.25} />
      <Sfx kind="tick" at={27.4} volume={0.22} />
      <Sfx kind="tick" at={28.6} volume={0.2} />
    </AbsoluteFill>
  );
};

// Teks pendek bergaya catatan ilustrasi, muncul dengan naik halus (Premium).
const Baris: React.FC<{dari: number; sampai: number; kata: string}> = ({dari, sampai, kata}) => {
  const t = useSec();
  if (t < dari || t > sampai + 0.3) return null;
  const masuk = clamp((t - dari) / 0.35);
  const keluar = clamp((sampai + 0.3 - t) / 0.3);
  const o = Math.min(masuk, keluar);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1338,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 88,
        letterSpacing: "-0.01em",
        color: "#FFF6E6",
        textShadow: "0 6px 0 rgba(34,29,24,0.35), 0 18px 40px rgba(34,29,24,0.45)",
        opacity: o,
        transform: `translateY(${(1 - masuk) * 26}px)`,
      }}
    >
      {kata}
    </div>
  );
};

const Teks: React.FC = () => (
  <>
    <Baris dari={0.3} sampai={4.2} kata="kenapa perih?" />
    <Baris dari={4.6} sampai={7.0} kata="di dalam sel" />
    <Baris dari={7.1} sampai={10.2} kata="senyawa belerang" />
    <Baris dari={10.4} sampai={12.3} kata="enzim terpisah" />
    <Baris dari={12.6} sampai={16.8} kata="sel pecah" />
    <Baris dari={17.1} sampai={21.4} kata="jadi gas" />
    <Baris dari={21.6} sampai={25.8} kata="kena mata" />
    <Baris dari={26.0} sampai={29.9} kata="sinyal ke otak" />
    <Baris dari={30.2} sampai={33.9} kata="air mata" />
    <Baris dari={34.2} sampai={39.2} kata="mata membela diri" />
  </>
);

export default Video;
