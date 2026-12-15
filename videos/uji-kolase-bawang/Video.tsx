// Uji gaya kolase kertas editorial dengan VO bawang yang lama.
// Semua lapisan dua dimensi: kertas, foto berlisensi CC0, potongan gambar, halftone.
// Tidak ada panggung 3D, jadi render jauh lebih ringan daripada diorama tanah liat.
import React from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import {FONT, Grain, PAL, Sfx, Show, at, clamp, ease, useSec, useSpringAt, useTween} from "../kit";
import type {Meta} from "../kit";

export const meta: Meta = {
  tailSec: 2.0,
  subtitles: {top: 1470, bg: PAL.paper, color: PAL.ink, accent: "#C2452B", size: 56, maxWords: 4},
};

const KERTAS = "#EDE0C9";
const KERTAS_TERANG = "#F7EEDF";
const TINTA = "#241E19";
const BRICK = "#C2452B";
const KUNING = "#E3A33A";
const HIJAU = "#5B6B45";

// ---------------------------------------------------------------- potongan kertas
const Pita: React.FC<{x: number; y: number; rot?: number; w?: number}> = ({x, y, rot = 0, w = 190}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: 62,
      background: "rgba(226,190,110,0.72)",
      transform: `rotate(${rot}deg)`,
      boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
      borderRadius: 2,
    }}
  />
);

// Kartu foto ala tempelan: tepi sobek, bingkai kertas, sedikit miring, titik halftone.
const Kartu: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  rot?: number;
  at: number;
  blend?: boolean;
  pad?: number;
  tape?: boolean;
}> = ({src, x, y, w, rot = -2, at: t0, blend = false, pad = 26, tape = true}) => {
  const p = useSpringAt(t0, {damping: 16, stiffness: 120});
  // Tepi tidak lurus: kertas disobek, bukan dipotong rapi.
  const sobek = "polygon(1.5% 0.8%, 26% 0%, 51% 1.2%, 78% 0.4%, 99% 1.6%, 100% 27%, 98.6% 52%, 100% 76%, 98.9% 99%, 74% 98.4%, 48% 100%, 22% 98.6%, 0.6% 99.4%, 0% 72%, 1.4% 49%, 0.4% 24%)";
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - w / 2,
        width: w,
        padding: pad,
        background: KERTAS_TERANG,
        clipPath: sobek,
        transform: `rotate(${rot}deg) scale(${0.86 + 0.14 * p})`,
        opacity: clamp(p * 2),
        filter: "drop-shadow(0 20px 26px rgba(40,28,18,0.26))",
      }}
    >
      <Img
        src={staticFile(src)}
        style={{width: "100%", display: "block", mixBlendMode: blend ? "multiply" : "normal"}}
      />
      {/* titik cetak di atas foto: membuatnya terasa dicetak, bukan ditempel digital */}
      <div
        style={{
          position: "absolute",
          inset: pad,
          pointerEvents: "none",
          opacity: 0.16,
          mixBlendMode: "multiply",
          backgroundImage: `radial-gradient(${TINTA} 1.1px, transparent 1.3px)`,
          backgroundSize: "7px 7px",
        }}
      />
      {tape ? (
        <>
          <Pita x={-34} y={-18} rot={-28} w={150} />
          <Pita x={w - 108} y={-14} rot={24} w={140} />
        </>
      ) : null}
    </div>
  );
};

// Sapuan kertas: satu lembar melintas layar, dipakai sebagai pengganti potongan keras.
const Sapuan: React.FC<{at: number; dur?: number; warna?: string}> = ({at: t0, dur = 0.5, warna = KERTAS_TERANG}) => {
  const t = useSec();
  const u = clamp((t - t0) / dur);
  if (t < t0 - 0.001 || u >= 1) return null;
  const e = ease.inOut(u);
  return (
    <div
      style={{
        position: "absolute",
        left: -90,
        top: 0,
        width: 1260,
        height: 1920,
        background: warna,
        transform: `translateX(${(1 - e) * -1320}px) rotate(-1.5deg)`,
        boxShadow: "18px 0 40px rgba(40,28,18,0.18)",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: 14,
          background: "rgba(40,28,18,0.12)",
        }}
      />
    </div>
  );
};

// Nomor bagian: memberi rasa majalah dan menandai urutan.
const Nomor: React.FC<{teks: string; at: number}> = ({teks, at: t0}) => {
  const t = useSec();
  return (
  <div
    style={{
      position: "absolute",
      right: 72,
      top: 300,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: 26,
      letterSpacing: 5,
      color: "rgba(36,30,25,0.45)",
      opacity: clamp((t - t0) * 3),
    }}
  >
    {teks}
  </div>
  );
};

// Judul besar: satu ide per baris, maksimal empat kata.
const Judul: React.FC<{teks: string; kicker?: string; at: number; color?: string; align?: "left" | "right"; size?: number}> = ({
  teks,
  kicker,
  at: t0,
  color = TINTA,
  align = "left",
  size = 104,
}) => {
  const t = useSec();
  const baris = teks.split("|");
  return (
    <div style={{position: "absolute", left: 72, right: 72, top: 150}}>
      {kicker ? (
        <div
          style={{
            display: "inline-block",
            background: BRICK,
            color: KERTAS_TERANG,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 30,
            letterSpacing: 4,
            padding: "8px 18px",
            transform: "rotate(-1.5deg)",
            marginBottom: 24,
            opacity: clamp((t - t0) * 4),
          }}
        >
          {kicker}
        </div>
      ) : null}
      <div style={{textAlign: align}}>
      {baris.map((b, i) => {
        const p = useTween(t0 + i * 0.12, 0.42, ease.out);
        return (
          <div
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: size,
              lineHeight: 0.98,
              letterSpacing: -2,
              color,
              opacity: clamp(p * 1.6),
              transform: `translateY(${(1 - p) * 34}px)`,
            }}
          >
            {b}
          </div>
        );
      })}
      </div>
    </div>
  );
};

// Cap miring: kata pendek dengan bingkai tebal, seperti stempel karet.
const Cap: React.FC<{teks: string; x: number; y: number; at: number; rot?: number; color?: string}> = ({
  teks,
  x,
  y,
  at: t0,
  rot = -7,
  color = BRICK,
}) => {
  const p = useSpringAt(t0, {damping: 12, stiffness: 180});
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${0.6 + 0.4 * p})`,
        border: `8px solid ${color}`,
        color,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 46,
        letterSpacing: 3,
        padding: "6px 20px",
        background: "rgba(247,238,223,0.72)",
        opacity: clamp(p * 1.8),
      }}
    >
      {teks}
    </div>
  );
};

// ---------------------------------------------------------------- latar
const Latar: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: KERTAS}} />
    {/* serat kertas */}
    <AbsoluteFill
      style={{
        opacity: 0.5,
        backgroundImage: `repeating-linear-gradient(96deg, rgba(36,30,25,0.05) 0 1px, transparent 1px 6px),
          repeating-linear-gradient(8deg, rgba(36,30,25,0.04) 0 1px, transparent 1px 9px)`,
      }}
    />
    {/* titik halftone di pojok */}
    <AbsoluteFill
      style={{
        opacity: 0.22,
        backgroundImage: `radial-gradient(${TINTA} 1.4px, transparent 1.6px)`,
        backgroundSize: "26px 26px",
        maskImage: "radial-gradient(circle at 100% 0%, black 0%, transparent 46%)",
        WebkitMaskImage: "radial-gradient(circle at 100% 0%, black 0%, transparent 46%)",
      }}
    />
    {/* tepi kertas sobek */}
    <svg width="1080" height="120" viewBox="0 0 1080 120" style={{position: "absolute", top: 0}}>
      <path
        d="M0 0 H1080 V56 L1010 78 L940 48 L860 76 L790 44 L700 70 L620 42 L540 72 L450 46 L370 74 L290 44 L210 72 L130 44 L60 70 L0 50 Z"
        fill={KERTAS_TERANG}
        opacity={0.9}
      />
    </svg>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- gambar potongan
// Potongan melintang bawang: cincin kertas, titik belerang di lapisan luar, enzim di tengah.
const Keping: React.FC<{at: number; enzimAt: number; cx?: number; cy?: number; r?: number}> = ({
  at: t0,
  enzimAt,
  cx = 540,
  cy = 930,
  r = 330,
}) => {
  const masuk = useSpringAt(t0, {damping: 17, stiffness: 110});
  const t = useSec();
  const cincin = [1, 0.82, 0.64, 0.46, 0.28];
  const belerang = [
    [0.62, 0.2],
    [0.2, 0.6],
    [-0.42, 0.46],
    [-0.6, -0.14],
    [-0.2, -0.62],
    [0.36, -0.5],
    [0.7, -0.05],
    [0.0, 0.68],
  ];
  const enzim = [
    [0.05, 0.06],
    [-0.1, -0.07],
    [0.12, -0.13],
    [-0.14, 0.12],
    [0.0, -0.19],
  ];
  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{position: "absolute", left: 0, top: 0, transform: `scale(${0.9 + 0.1 * masuk})`, opacity: clamp(masuk * 2)}}
    >
      {/* kertas sobek di belakang potongan, supaya terlihat seperti tempelan */}
      <path
        d={`M${cx - r - 60} ${cy - r - 40} L${cx + r + 40} ${cy - r - 70} L${cx + r + 70} ${cy + r + 30} L${cx + r - 30} ${cy + r + 80} L${cx - r - 40} ${cy + r + 40} L${cx - r - 80} ${cy + r - 50} Z`}
        fill={KERTAS_TERANG}
        opacity={0.9}
      />
      <g transform={`translate(${cx} ${cy})`}>
        <circle r={r} fill="#A8543F" />
        {cincin.map((k, i) => (
          <circle key={i} r={r * k * 0.96} fill={i % 2 === 0 ? "#EBD9C0" : "#DCC4A6"} stroke="#B9926F" strokeWidth="3" />
        ))}
        {belerang.map(([dx, dy], i) => {
          const p = clamp((t - t0 - 0.5 - i * 0.06) / 0.25);
          return <circle key={i} cx={dx * r} cy={dy * r} r={17 * p} fill={KUNING} stroke="#8A5A18" strokeWidth="2" />;
        })}
        {enzim.map(([dx, dy], i) => {
          const p = clamp((t - enzimAt - i * 0.05) / 0.25);
          return <circle key={i} cx={dx * r} cy={dy * r} r={21 * p} fill={HIJAU} />;
        })}
      </g>
    </svg>
  );
};

const Mata: React.FC<{at: number; x: number; y: number; s?: number; perih?: number}> = ({at: t0, x, y, s = 1, perih = 0}) => {
  const p = useSpringAt(t0, {damping: 15, stiffness: 130});
  return (
    <svg width="520" height="360" viewBox="0 0 520 360" style={{position: "absolute", left: x - 260, top: y - 180, transform: `rotate(-2deg) scale(${p * s})`}}>
      <ellipse cx="260" cy="185" rx="210" ry="132" fill={KERTAS_TERANG} stroke={TINTA} strokeWidth="9" />
      <circle cx="260" cy="185" r={86 + perih * 6} fill="#8A6B4A" />
      <circle cx="260" cy="185" r={44 + perih * 3} fill={TINTA} />
      <circle cx="232" cy="158" r="17" fill={KERTAS_TERANG} opacity={0.9} />
      <path d="M50 185 Q260 20 470 185" fill="none" stroke={TINTA} strokeWidth="11" strokeLinecap="round" />
      <path d="M60 120 L36 82 M150 74 L136 36 M260 56 L258 16 M370 74 L386 36 M456 118 L482 82" stroke={TINTA} strokeWidth="9" strokeLinecap="round" />
      <path d="M186 296 Q260 322 334 296" fill="none" stroke={BRICK} strokeWidth="9" strokeLinecap="round" opacity={perih} />
    </svg>
  );
};

const Otak: React.FC<{at: number; x: number; y: number; s?: number}> = ({at: t0, x, y, s = 1}) => {
  const p = useSpringAt(t0, {damping: 15, stiffness: 120});
  return (
    <svg width="520" height="440" viewBox="0 0 520 440" style={{position: "absolute", left: x - 260, top: y - 220, transform: `rotate(2deg) scale(${p * s})`}}>
      <path
        d="M150 250 C90 216 88 140 146 118 C150 62 220 36 262 74 C300 30 380 52 384 112 C444 132 440 208 392 232 C400 292 330 322 288 292 C250 326 176 306 176 268 Z"
        fill="#E7C9B4"
        stroke={TINTA}
        strokeWidth="9"
      />
      <path d="M200 150 Q236 176 208 206 M286 120 Q318 152 288 186 M330 220 Q296 240 318 268" fill="none" stroke={TINTA} strokeWidth="7" strokeLinecap="round" opacity={0.75} />
    </svg>
  );
};

// Tetes gas: bulatan kecil bertepi tinta, naik pelan.
const Gas: React.FC<{from: number; dur: number; x: number; y: number; n?: number}> = ({from, dur, x, y, n = 7}) => {
  const t = useSec();
  const p = clamp((t - from) / dur);
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const r = 15 + ((i * 11) % 17);
        const dx = ((i % 5) - 2) * 66 + Math.sin(i * 1.7) * 26;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + dx - r,
              top: y - p * (190 + i * 16) - i * 40,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: i % 2 ? KUNING : "#D9A24A",
              border: `3px solid rgba(36,30,25,${0.25 + i * 0.04})`,
              opacity: clamp((t - from) * 3) * (1 - p * 0.4),
            }}
          />
        );
      })}
    </>
  );
};

const Tetes: React.FC<{at: number; x: number; y: number; n?: number}> = ({at: t0, x, y, n = 5}) => {
  const t = useSec();
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const start = t0 + i * 0.22;
        const p = clamp((t - start) / 0.9);
        return (
          <svg
            key={i}
            width="70"
            height="96"
            viewBox="0 0 70 96"
            style={{position: "absolute", left: x + (i - 2) * 62, top: y + p * (150 + i * 40) - 40, opacity: clamp((t - start) * 4) * (1 - p * 0.55)}}
          >
            <path d="M35 4 C35 4 62 46 62 64 A27 27 0 0 1 8 64 C8 46 35 4 35 4 Z" fill="#9FC4CE" stroke={TINTA} strokeWidth="5" />
          </svg>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- video
const Video: React.FC = () => {
  const t = useSec();

  const s = {
    hook: at("Kenapa mata kita"),
    belerang: at("senyawa belerang"),
    enzim: at("enzim"),
    iris: at("mengirisnya"),
    gas: at("terbentuk gas"),
    mata: at("mengenai mata"),
    sinyal: at("mengirim sinyal"),
    otak: at("Otak pun menyuruh"),
    jadi: at("Jadi, kamu menangis"),
    bela: at("membela diri"),
  };
  const akhir = s.bela + 2.4;

  // Kamera: satu tarikan pelan dari jauh ke dekat, tanpa potongan keras pada gambar.
  const zoom = 1.0 + 0.05 * ease.inOut(clamp(t / akhir));
  const geser = Math.sin(t * 0.12) * 8;

  return (
    <AbsoluteFill style={{background: KERTAS}}>
      <Latar />

      <AbsoluteFill style={{transform: `scale(${zoom}) translate(${geser}px, ${-14 * (zoom - 1) * 40}px)`}}>
        {/* 1. pembuka */}
        <Show from={0} to={s.belerang + 0.2}>
          <Nomor teks="BAGIAN 01" at={0.2} />
          <Judul kicker="FAKTA DAPUR" teks="Bawang bikin|mata nangis" at={0.1} />
          <Kartu src="foto/bawang.webp" x={540} y={960} w={800} rot={-2.5} at={0.35} blend pad={14} />
          <Cap teks="INI BAWANGNYA" x={540} y={1310} at={3.6} rot={-4} color={TINTA} />
        </Show>

        {/* 2. belerang */}
        <Show from={s.belerang - 0.15} to={s.enzim + 0.1}>
          <Nomor teks="BAGIAN 02" at={s.belerang} />
          <Judul kicker="DI DALAM SEL" teks="Ada|belerang" at={s.belerang} />
          <Keping at={s.belerang} enzimAt={s.enzim + 0.2} />
          <Cap teks="BELERANG" x={540} y={1290} at={s.belerang + 0.9} rot={-5} color="#8A5A18" />
        </Show>

        {/* 3. enzim */}
        <Show from={s.enzim - 0.1} to={s.iris + 0.2}>
          <Nomor teks="BAGIAN 03" at={s.enzim} />
          <Judul kicker="SATU SEL LAGI" teks="Enzim|terpisah" at={s.enzim} />
          <Keping at={s.enzim - 1.4} enzimAt={s.enzim + 0.2} />
          <Cap teks="ENZIM" x={540} y={1290} at={s.enzim + 0.7} rot={4} color={HIJAU} />
        </Show>

        {/* 4. pisau memecah sel */}
        <Show from={s.iris - 0.1} to={s.gas + 0.15}>
          <Nomor teks="BAGIAN 04" at={s.iris} />
          <Judul kicker="PISAU MASUK" teks="Sel-nya|pecah" at={s.iris} />
          <Kartu src="foto/iris.webp" x={420} y={980} w={560} rot={-3.5} at={s.iris + 0.1} blend />
          <Kartu src="foto/bawang.webp" x={770} y={1130} w={330} rot={5} at={s.iris + 0.5} blend pad={18} />
          <Cap teks="SEL PECAH" x={540} y={1290} at={s.iris + 1.2} rot={-6} />
        </Show>

        {/* 5. gas */}
        <Show from={s.gas - 0.1} to={s.mata + 0.1}>
          <Nomor teks="BAGIAN 05" at={s.gas} />
          <Judul kicker="BERCAMPUR" teks="Lalu|jadi gas" at={s.gas} />
          <Keping at={s.gas - 2.6} enzimAt={s.gas - 1.2} cy={1160} r={235} />
          <Gas from={s.gas + 0.2} dur={4.2} x={540} y={1000} />
          <Cap teks="GAS NAIK" x={790} y={700} at={s.gas + 1.4} rot={4} color={BRICK} />
        </Show>

        {/* 6. mata kena gas */}
        <Show from={s.mata - 0.1} to={s.sinyal + 0.1}>
          <Nomor teks="BAGIAN 06" at={s.mata} />
          <Judul kicker="KENA MUKA" teks="Gas kena|mata" at={s.mata} />
          <Mata at={s.mata} x={540} y={1010} s={1.05} perih={clamp((t - s.mata - 0.8) / 1.4)} />
          <Gas from={s.mata + 0.1} dur={3.4} x={210} y={1240} n={4} />
          <Cap teks="PERIH" x={540} y={1300} at={s.mata + 1.6} rot={-4} />
        </Show>

        {/* 7. sinyal ke otak */}
        <Show from={s.sinyal - 0.1} to={s.otak + 0.1}>
          <Nomor teks="BAGIAN 07" at={s.sinyal} />
          <Judul kicker="KABAR BURUK" teks="Sinyal|ke otak" at={s.sinyal} />
          <Mata at={s.sinyal} x={300} y={1080} s={0.62} perih={1} />
          <Otak at={s.sinyal + 0.3} x={790} y={1030} s={0.92} />
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: "absolute", left: 0, top: 0}}>
            <path
              d="M470 1010 Q560 900 640 960"
              fill="none"
              stroke={BRICK}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray="26 20"
              strokeDashoffset={-t * 60}
            />
            <polygon points="660,948 610,930 618,980" fill={BRICK} />
          </svg>
          <Cap teks="ADA GANGGUAN!" x={540} y={1320} at={s.sinyal + 1.5} rot={-3} />
          <Cap teks="OTAK" x={905} y={770} at={s.sinyal + 0.9} rot={5} color={TINTA} />
        </Show>

        {/* 8. otak menyuruh bilas */}
        <Show from={s.otak - 0.1} to={s.jadi + 0.15}>
          <Nomor teks="BAGIAN 08" at={s.otak} />
          <Judul kicker="PERINTAH" teks="Otak bilang:|bilas!" at={s.otak} />
          <Otak at={s.otak} x={330} y={980} s={0.8} />
          <Mata at={s.otak + 0.4} x={700} y={1010} s={0.8} perih={1} />
          <Tetes at={s.otak + 1.0} x={700} y={1150} />
          <Cap teks="KELUAR AIR MATA" x={540} y={1330} at={s.otak + 1.8} rot={4} color={HIJAU} />
        </Show>

        {/* 9. bukan sedih */}
        <Show from={s.jadi - 0.1} to={s.bela + 0.2}>
          <Nomor teks="BAGIAN 09" at={s.jadi} />
          <Judul kicker="SALAH PAHAM" teks="Bukan|karena sedih" at={s.jadi} />
          <Mata at={s.jadi + 0.2} x={540} y={1010} s={1.0} perih={0.4} />
          <Cap teks="SALAH" x={540} y={1290} at={s.jadi + 1.1} rot={-8} />
          <Kartu src="foto/iris.webp" x={820} y={760} w={300} rot={6} at={s.jadi + 0.5} blend pad={16} />
        </Show>

        {/* 10. penutup */}
        <Show from={s.bela - 0.1} to={Infinity}>
          <Nomor teks="BAGIAN 10" at={s.bela} />
          <Judul kicker="SEBENARNYA" teks="Mata|membela diri" at={s.bela} />
          <Mata at={s.bela + 0.2} x={540} y={1000} s={1.1} perih={0.15} />
          <Img
            src={staticFile("nyasarlab-logo.png")}
            style={{position: "absolute", left: 540 - 78, top: 1220, width: 156, height: 156, borderRadius: 78, opacity: clamp((t - s.bela - 0.8) * 2)}}
          />
        </Show>
      </AbsoluteFill>

      <Grain opacity={0.14} vignette={0.3} />

      {/* Peralihan: lembar kertas melintas, bukan potongan keras. */}
      {[s.belerang, s.enzim, s.iris, s.gas, s.mata, s.sinyal, s.otak, s.jadi, s.bela].map((b, i) => (
        <Sapuan key={i} at={b - 0.18} dur={0.46} />
      ))}

      {/* Bunyi: satu efek per kejadian besar, tipis saja. */}
      <Sfx kind="whoosh" at={s.belerang - 0.1} />
      <Sfx kind="whoosh" at={s.iris - 0.1} />
      <Sfx kind="pop" at={s.gas + 0.2} />
      <Sfx kind="whoosh" at={s.mata - 0.1} />
      <Sfx kind="impact" at={s.sinyal + 0.2} volume={0.35} />
      <Sfx kind="tick" at={s.otak + 0.3} />
      <Sfx kind="pop" at={s.jadi + 0.1} />
      <Sfx kind="riser" at={s.bela - 0.6} volume={0.28} />
    </AbsoluteFill>
  );
};

export default Video;
