import React from "react";
import {AbsoluteFill, useVideoConfig} from "remotion";
import {loadFont} from "@remotion/google-fonts/Poppins";

const {fontFamily} = loadFont("normal", {weights: ["500", "600", "700", "800"], subsets: ["latin"]});

type Palet = {
  nama: string;
  pakai: string;
  dasar: string;
  tinta: string;
  aksen: string;
  pendamping: string;
  terang: boolean;
};

const PALET: Palet[] = [
  {
    nama: "Warm editorial",
    pakai: "Hangat dan tenang, seperti halaman buku. Pilihan utama.",
    dasar: "#FAF7F2",
    tinta: "#1F1E1B",
    aksen: "#D97757",
    pendamping: "#E3A33A",
    terang: true,
  },
  {
    nama: "Warm premium",
    pakai: "Gelap dan mahal. Untuk adegan malam saja.",
    dasar: "#1A120B",
    tinta: "#F4E9DA",
    aksen: "#E8A33D",
    pendamping: "#6B4A2F",
    terang: false,
  },
  {
    nama: "Clean light",
    pakai: "Paling bersih dan netral. Untuk penjelasan cepat.",
    dasar: "#F7F5F2",
    tinta: "#1A1A1A",
    aksen: "#2F6BFF",
    pendamping: "#D8D4CC",
    terang: true,
  },
  {
    nama: "Dark tech",
    pakai: "Dingin dan teknologi. Tidak cocok untuk diorama.",
    dasar: "#0A0A0F",
    tinta: "#E9E6F2",
    aksen: "#22D3EE",
    pendamping: "#7C3AED",
    terang: false,
  },
];

const Kartu: React.FC<{p: Palet}> = ({p}) => {
  return (
    <div
      style={{
        background: p.dasar,
        color: p.tinta,
        borderRadius: 20,
        padding: 30,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <div style={{fontSize: 34, fontWeight: 800, letterSpacing: "-0.02em"}}>{p.nama}</div>
      <div style={{fontSize: 18, opacity: 0.65, marginTop: 8, lineHeight: 1.35}}>{p.pakai}</div>

      <div style={{display: "flex", gap: 10, marginTop: 24}}>
        {[p.dasar, p.tinta, p.aksen, p.pendamping].map((w, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 76,
              borderRadius: 12,
              background: w,
              boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.10)",
            }}
          />
        ))}
      </div>
      <div style={{fontSize: 12, opacity: 0.55, marginTop: 10, fontFamily: "monospace", letterSpacing: "0.04em"}}>
        {[p.dasar, p.tinta, p.aksen, p.pendamping].join("   ")}
      </div>

      <div style={{marginTop: "auto"}}>
        <div style={{width: 96, height: 8, borderRadius: 8, background: p.aksen, marginBottom: 20}} />
        <div style={{        fontSize: 52, fontWeight: 800, lineHeight: 1.02, letterSpacing: "-0.03em"}}>api butuh udara</div>
        <div style={{fontSize: 20, lineHeight: 1.4, opacity: 0.8, marginTop: 14, maxWidth: "26ch"}}>
          Tutup lilin dengan gelas, api mati dalam beberapa detik.
        </div>
        <div
          style={{
            display: "inline-block",
            marginTop: 18,
            fontSize: 16,
            fontWeight: 700,
            padding: "8px 16px",
            borderRadius: 999,
            background: p.terang ? p.pendamping : p.aksen,
            color: p.terang ? p.tinta : p.dasar,
          }}
        >
          satu aksen
        </div>
      </div>
    </div>
  );
};

export const Palet: React.FC = () => {
  const {width} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: "#EDE8DF", padding: 44, boxSizing: "border-box", fontFamily}}>
      <div style={{fontSize: width > 900 ? 26 : 18, fontFamily: "monospace", color: "#6B6257", marginBottom: 16}}>
        empat palet dari remotion-motion-graphics
      </div>
      <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, flex: 1, minHeight: 0}}>
        {PALET.map((p) => (
          <Kartu key={p.nama} p={p} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
