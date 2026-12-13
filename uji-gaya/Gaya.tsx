import React from "react";
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import type {Caption as CaptionData} from "@remotion/captions";
import {FONT, W} from "../src/kit";
import {Kamera, Kotak, Lantai, Pipa, Stage3D, useTex, Bola, Tabung} from "../src/kit3d";

export type GayaId = "foto" | "sore" | "malam" | "studio";

type Preset = {
  sky: string;
  fog: {color: string; near: number; far: number} | null;
  sun: [number, number, number];
  sunPower: number;
  exposure: number;
  tanah: string;
  tanahBintik: string[];
  rumput: string;
  rumah: {dinding: string; atap: string; pintu: string};
  kamera: {pos: [number, number, number]; look: [number, number, number]; fov: number};
  potong: boolean;
  caption: React.CSSProperties;
  warnaTokoh: string;
};

const PRESET: Record<GayaId, Preset> = {
  // 1. Diorama realistis, kamera samping, mirip referensi.
  foto: {
    sky: "#cfe3ef",
    fog: {color: "#cfe3ef", near: 30, far: 85},
    sun: [7, 15, 10],
    sunPower: 2.4,
    exposure: 1.05,
    tanah: "#7a4a2b",
    tanahBintik: ["#8a5733", "#66401f", "#94613a"],
    rumput: "#6f9b3e",
    rumah: {dinding: "#e9dfcb", atap: "#b9553b", pintu: "#f4efe4"},
    kamera: {pos: [0.3, 3.1, 22], look: [0.1, -0.2, 0], fov: 38},
    potong: true,
    caption: {fontSize: 84, fontWeight: 600, color: "#ffffff", textShadow: "0 3px 10px rgba(0,0,0,0.65)"},
    warnaTokoh: "#cfc7b8",
  },
  // 2. Sore hangat, kamera rendah tiga per empat, kontras lembut.
  sore: {
    sky: "#f4d3af",
    fog: {color: "#f4d3af", near: 24, far: 70},
    sun: [13, 7, 6],
    sunPower: 2.9,
    exposure: 1.0,
    tanah: "#8a5a3a",
    tanahBintik: ["#9c6a45", "#744a2d", "#a87a55"],
    rumput: "#8e9a4c",
    rumah: {dinding: "#f3e2c4", atap: "#a8492f", pintu: "#efe2c9"},
    kamera: {pos: [3.6, 2.6, 21], look: [0.1, 0.1, 0], fov: 38},
    potong: true,
    caption: {fontSize: 96, fontWeight: 800, color: "#fff6e8", textShadow: "0 4px 14px rgba(90,40,10,0.55)"},
    warnaTokoh: "#e4d8c4",
  },
  // 3. Malam, satu lampu hangat, suasana tenang.
  malam: {
    sky: "#141a2e",
    fog: {color: "#141a2e", near: 16, far: 52},
    sun: [5, 9, -7],
    sunPower: 1.05,
    exposure: 1.35,
    tanah: "#2b2622",
    tanahBintik: ["#352f29", "#201c19", "#3d362e"],
    rumput: "#2c4436",
    rumah: {dinding: "#c2bcae", atap: "#4c3138", pintu: "#e8dcc4"},
    kamera: {pos: [1.2, 2.8, 21], look: [0.1, 0.1, 0], fov: 38},
    potong: true,
    caption: {fontSize: 88, fontWeight: 500, color: "#f2ece0", textShadow: "0 0 18px rgba(255,214,150,0.75)"},
    warnaTokoh: "#a9a294",
  },
  // 4. Studio bersih: latar terang, benda berwarna, bayangan lembut.
  studio: {
    sky: "#f2eee6",
    fog: null,
    sun: [5, 13, 9],
    sunPower: 1.75,
    exposure: 1.08,
    tanah: "#e6dfd0",
    tanahBintik: ["#efe8da", "#ddd5c4", "#f5efe3"],
    rumput: "#e6dfd0",
    rumah: {dinding: "#fdfaf3", atap: "#ff8a6a", pintu: "#ffd5a8"},
    kamera: {pos: [0.5, 2.9, 21], look: [0.1, 0.3, 0], fov: 38},
    potong: false,
    caption: {fontSize: 104, fontWeight: 800, color: "#2b2a3c", textShadow: "none"},
    warnaTokoh: "#f7f1e4",
  },
};

/** Figur netral sementara, hanya untuk menilai gaya. Bukan karakter baru. */
const Figur: React.FC<{pos: [number, number, number]; warna: string}> = ({pos, warna}) => (
  <group position={pos}>
    {[-1, 1].map((s) => (
      <Tabung key={s} pos={[0.12 * s, 0.38, 0]} r0={0.09} r1={0.1} h={0.76} color={warna} rough={0.75} seg={20} />
    ))}
    <Kotak pos={[0, 0.98, 0]} size={[0.46, 0.62, 0.28]} color={warna} radius={0.12} rough={0.6} />
    <Tabung pos={[0, 1.36, 0]} r0={0.06} r1={0.065} h={0.12} color={warna} rough={0.7} seg={16} />
    <Bola pos={[0, 1.52, 0]} r={0.17} color={warna} rough={0.55} />
  </group>
);

/**
 * Caption dari data JSON bertipe Caption (bukan teks bebas), sesuai aturan remotion-captions.
 * Muncul dengan fade + naik sedikit, digerakkan useCurrentFrame.
 */
const Teks: React.FC<{captions: CaptionData[]; style: React.CSSProperties}> = ({captions, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const aktif = captions.find((c) => ms >= c.startMs && ms < c.endMs);
  if (!aktif) return null;
  const masuk = Math.max(1, Math.round(0.35 * fps));
  return (
    <div
      style={{
        position: "absolute",
        top: 1270,
        left: 0,
        width: W,
        textAlign: "center",
        fontFamily: FONT,
        letterSpacing: 0.2,
        opacity: interpolate(frame, [0, masuk], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
        translate: interpolate(frame, [0, masuk], ["0px 26px", "0px 0px"], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
        ...style,
      }}
    >
      {aktif.text.trim()}
    </div>
  );
};

export const Gaya: React.FC<{gaya: GayaId}> = ({gaya}) => {
  const p = PRESET[gaya];
  const tanah = useTex(p.tanah, p.tanahBintik, 1600, 1, 4, 6, 21);
  const rumput = useTex(p.rumput, [p.rumput, p.rumput, p.rumput], 1200, 1, 3, 26, 43);

  return (
    <AbsoluteFill>
      <Stage3D
        sky={p.sky}
        fog={p.fog}
        sun={p.sun}
        sunPower={p.sunPower}
        exposure={p.exposure}
        area={18}
      >
        <Kamera pos={p.kamera.pos} look={p.kamera.look} fov={p.kamera.fov} />

        {/* potongan tanah sebagai diorama */}
        {p.potong ? (
          <>
            <Kotak pos={[0, -4.5, 0]} size={[7.8, 9, 4.6]} color={p.tanah} tex={tanah} radius={0.12} rough={1} />
            <Lantai pos={[0, 0.01, 0]} size={[7.8, 4.6]} color={p.rumput} tex={rumput} />
            <Pipa a={[-3.6, -1.3, 2.2]} b={[3.6, -1.3, 2.2]} r={0.09} color="#cfc8bb" />
          </>
        ) : (
          <Lantai pos={[0, -0.02, 0]} size={[40, 40]} color={p.rumput} tex={rumput} />
        )}

        {/* balok rumah sederhana: dinding, atap, pintu */}
        <group position={[1.6, 0, -0.85]} rotation={[0, -0.28, 0]}>
          <Kotak pos={[0, 1.2, 0]} size={[2.9, 2.4, 2.4]} color={p.rumah.dinding} radius={0.03} rough={0.92} />
          <Kotak pos={[0, 2.48, 0]} size={[3.2, 0.18, 2.8]} color={p.rumah.atap} radius={0.03} rough={0.85} />
          <Kotak pos={[0, 3.0, 0]} size={[1.6, 0.9, 2.2]} color={p.rumah.atap} radius={0.03} rough={0.85} />
          <Kotak pos={[-0.75, 1.0, 1.22]} size={[1.0, 2.0, 0.08]} color={p.rumah.pintu} radius={0.02} rough={0.55} />
        </group>

        {/* pohon latar: batang + tajuk bulat */}
        {[
          [-2.6, -1.6, 1.5],
          [-3.2, -2.4, 1.7],
          [3.0, -2.4, 1.6],
        ].map(([x, z, h], i) => (
          <group key={i} position={[x, 0, z]}>
            <Tabung pos={[0, h / 2, 0]} r0={0.14} r1={0.1} h={h} color="#6B5442" seg={14} rough={0.95} />
            <Bola pos={[0, h + 0.5, 0]} r={0.95} scale={[1.1, 0.85, 1.05]} color="#4E6B45" rough={0.95} />
          </group>
        ))}

        {/* batu kecil */}
        <Bola pos={[-2.3, 0.12, 1.4]} r={0.2} scale={[1.3, 0.7, 1]} color={p.tanah} rough={0.95} />
        <Bola pos={[-2.0, 0.08, 1.7]} r={0.13} scale={[1.2, 0.6, 1]} color={p.tanah} rough={0.95} />

        <Figur pos={[-1.4, 0, 1.0]} warna={p.warnaTokoh} />
      </Stage3D>

      <Teks
        captions={[
          {text: "coba lihat ini", startMs: 200, endMs: 1750, timestampMs: null, confidence: null},
        ]}
        style={p.caption}
      />
    </AbsoluteFill>
  );
};
