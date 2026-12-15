// Uji gaya komik panel dengan VO bawang yang lama.
// Satu panel per jeda cerita, garis tinta tebal, balon kata, dan efek bunyi.
// Semua dua dimensi, jadi render ringan.
import React from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import {FONT, Flash, Grain, Logo, PAL, Sfx, Show, at, clamp, ease, useSec, useSpringAt} from "../kit";
import type {Meta} from "../kit";

export const meta: Meta = {
  tailSec: 2.0,
  subtitles: {top: 1480, bg: "#F8EDD6", color: "#1C1714", accent: "#CF3B22", size: 54, maxWords: 4},
};

const KERTAS = "#F4E4C6";
const KERTAS_2 = "#FBF3E2";
const INK = "#1C1714";
const RED = "#CF3B22";
const YEL = "#F0AE33";
const BLUE = "#9FC4CE";
const GREEN = "#5C7042";

// ---------------------------------------------------------------- tekstur cetak
const Halftone: React.FC<{opacity?: number; size?: number; color?: string}> = ({
  opacity = 0.14,
  size = 9,
  color = INK,
}) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      opacity,
      mixBlendMode: "multiply",
      backgroundImage: `radial-gradient(${color} 1.6px, transparent 1.9px)`,
      backgroundSize: `${size}px ${size}px`,
    }}
  />
);

// ---------------------------------------------------------------- panel
const Panel: React.FC<{
  at: number;
  cap: string;
  children?: React.ReactNode;
  rot?: number;
  bg?: string;
}> = ({at: t0, cap, children, rot = 0, bg = KERTAS_2}) => {
  const p = useSpringAt(t0, {damping: 18, stiffness: 190});
  const s = 0.9 + 0.1 * p;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 40,
        width: 1000,
        height: 1830,
        background: bg,
        border: `11px solid ${INK}`,
        borderRadius: 6,
        boxShadow: "0 26px 0 rgba(28,23,20,0.18)",
        transform: `scale(${s}) rotate(${rot + (1 - p) * 3}deg)`,
        opacity: clamp(p * 2),
        overflow: "hidden",
      }}
    >
      <Halftone opacity={0.1} />
      <div
        style={{
          position: "absolute",
          left: 18,
          top: 18,
          padding: "8px 18px",
          background: INK,
          color: KERTAS_2,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 26,
          letterSpacing: 3,
        }}
      >
        {cap}
      </div>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- balon kata
const Balon: React.FC<{
  x: number;
  y: number;
  w: number;
  teks: string;
  at: number;
  rot?: number;
  ekor?: "kiri" | "kanan" | "bawah";
  warna?: string;
  size?: number;
}> = ({x, y, w, teks, at: t0, rot = -2, ekor = "bawah", warna = KERTAS_2, size = 44}) => {
  const p = useSpringAt(t0, {damping: 15, stiffness: 170});
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - 70,
        width: w,
        transform: `rotate(${rot}deg) scale(${0.8 + 0.2 * p})`,
        opacity: clamp(p * 2),
      }}
    >
      <div
        style={{
          border: `8px solid ${INK}`,
          borderRadius: 26,
          background: warna,
          padding: "22px 26px",
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.12,
          color: INK,
          textAlign: "center",
        }}
      >
        {teks}
      </div>
      <svg
        width="120"
        height="110"
        viewBox="0 0 120 110"
        style={{
          position: "absolute",
          left: ekor === "kiri" ? 44 : ekor === "kanan" ? w - 150 : w / 2 - 60,
          top: 104,
          transform: ekor === "bawah" ? "none" : "scaleX(-1)",
        }}
      >
        <path d="M18 6 L104 6 L52 104 Z" fill={warna} stroke={INK} strokeWidth="8" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------- efek bunyi
const Efek: React.FC<{teks: string; x: number; y: number; at: number; rot?: number; color?: string; size?: number}> = ({
  teks,
  x,
  y,
  at: t0,
  rot = -8,
  color = RED,
  size = 112,
}) => {
  const t = useSec();
  const p = clamp((t - t0) / 0.26);
  if (t < t0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.25 - 0.25 * ease.out(p)})`,
        opacity: clamp(p * 3),
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: 2,
        color,
        WebkitTextStroke: `7px ${INK}`,
        paintOrder: "stroke fill",
        textShadow: "8px 8px 0 rgba(28,23,20,0.22)",
      }}
    >
      {teks}
    </div>
  );
};

// ---------------------------------------------------------------- gambar
const Bawang: React.FC<{x: number; y: number; s?: number; at: number}> = ({x, y, s = 1, at: t0}) => {
  const p = useSpringAt(t0, {damping: 17, stiffness: 130});
  return (
    <svg
      width={420 * s}
      height={470 * s}
      viewBox="0 0 420 470"
      style={{position: "absolute", left: x - 210 * s, top: y - 235 * s, transform: `rotate(${-6 + (1 - p) * 8}deg) scale(${0.86 + 0.14 * p})`}}
    >
      <path d="M210 40 C60 90 40 300 210 430 C380 300 360 90 210 40 Z" fill="#DC7846" stroke={INK} strokeWidth="10" />
      <path d="M210 60 C110 110 96 300 210 410" fill="none" stroke={INK} strokeWidth="5" opacity="0.35" />
      <path d="M210 60 C310 110 324 300 210 410" fill="none" stroke={INK} strokeWidth="5" opacity="0.35" />
      <path d="M210 40 C196 12 200 2 210 2 C222 2 224 12 210 40 Z" fill="#8C6B3C" stroke={INK} strokeWidth="8" />
      <path d="M168 400 L160 442 M210 408 L210 452 M252 400 L260 442" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="152" cy="200" rx="24" ry="52" fill="#F0A16E" opacity="0.45" />
    </svg>
  );
};

// Potongan melintang: keping berlapis, titik belerang dan enzim.
const Keping: React.FC<{at: number; enzimAt: number; cx?: number; cy?: number; r?: number}> = ({
  at: t0,
  enzimAt,
  cx = 540,
  cy = 840,
  r = 300,
}) => {
  const t = useSec();
  const p = useSpringAt(t0, {damping: 18, stiffness: 140});
  const bulat = Array.from({length: 7}).map((_, i) => {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    return {x: cx + Math.cos(a) * r * 0.52, y: cy + Math.sin(a) * r * 0.52};
  });
  const enzim = Array.from({length: 5}).map((_, i) => {
    const a = (i / 5) * Math.PI * 2;
    return {x: cx + Math.cos(a) * r * 0.22, y: cy + Math.sin(a) * r * 0.22};
  });
  return (
    <>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: "absolute", left: 0, top: 0}}>
        <circle cx={cx} cy={cy} r={r} fill="#E7C9A0" stroke={INK} strokeWidth="11" />
        <circle cx={cx} cy={cy} r={r * 0.82} fill="#EED7B6" stroke={INK} strokeWidth="6" />
        <circle cx={cx} cy={cy} r={r * 0.6} fill="#F4E3C8" stroke={INK} strokeWidth="6" />
        <circle cx={cx} cy={cy} r={r * 0.36} fill="#FAF0DC" stroke={INK} strokeWidth="5" />
      </svg>
      {bulat.map((b, i) => (
        <div
          key={`b${i}`}
          style={{
            position: "absolute",
            left: b.x - 22,
            top: b.y - 22,
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: YEL,
            border: `6px solid ${INK}`,
            opacity: clamp((t - t0 - 0.15) * 4),
            transform: `scale(${p})`,
          }}
        />
      ))}
      {enzim.map((b, i) => {
        const q = clamp((t - enzimAt - i * 0.12) * 4);
        return (
          <div
            key={`e${i}`}
            style={{
              position: "absolute",
              left: b.x - 30,
              top: b.y - 30,
              width: 60,
              height: 60,
              borderRadius: "38% 62% 55% 45%",
              background: GREEN,
              border: `6px solid ${INK}`,
              opacity: q,
              transform: `scale(${0.4 + 0.6 * q}) rotate(${i * 24}deg)`,
            }}
          />
        );
      })}
    </>
  );
};

const Mata: React.FC<{x: number; y: number; s?: number; at: number; perih?: number}> = ({x, y, s = 1, at: t0, perih = 0}) => {
  const p = useSpringAt(t0, {damping: 16, stiffness: 150});
  return (
    <svg
      width={520 * s}
      height={330 * s}
      viewBox="0 0 520 330"
      style={{position: "absolute", left: x - 260 * s, top: y - 165 * s, transform: `scale(${0.88 + 0.12 * p})`}}
    >
      <path d="M20 170 Q260 -10 500 170 Q260 350 20 170 Z" fill={KERTAS_2} stroke={INK} strokeWidth="11" />
      <circle cx="260" cy="170" r="104" fill="#B8894F" stroke={INK} strokeWidth="10" />
      <circle cx="260" cy="170" r="46" fill={INK} />
      <circle cx="236" cy="146" r="15" fill={KERTAS_2} />
      <path d="M60 118 L40 84 M130 96 L122 56 M400 96 L412 56 M470 120 L492 86" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path
        d="M100 208 Q200 236 300 214"
        fill="none"
        stroke={RED}
        strokeWidth={6 + 6 * perih}
        opacity={perih}
        strokeLinecap="round"
      />
    </svg>
  );
};

const Otak: React.FC<{x: number; y: number; s?: number; at: number}> = ({x, y, s = 1, at: t0}) => {
  const p = useSpringAt(t0, {damping: 15, stiffness: 160});
  return (
    <svg
      width={440 * s}
      height={380 * s}
      viewBox="0 0 440 380"
      style={{position: "absolute", left: x - 220 * s, top: y - 190 * s, transform: `rotate(${4 - (1 - p) * 10}deg) scale(${0.8 + 0.2 * p})`}}
    >
      <path
        d="M96 214 C46 208 34 150 74 128 C58 84 108 48 148 70 C168 26 236 22 258 62 C302 40 356 76 342 122 C388 142 382 206 330 218 C318 268 250 288 216 258 C178 296 108 268 96 214 Z"
        fill="#EDB9A8"
        stroke={INK}
        strokeWidth="11"
      />
      <path d="M138 128 q28 26 8 56 M232 96 q-24 30 4 58 M300 150 q-26 22 -4 50" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path d="M172 216 q34 22 70 4" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
};

const Gas: React.FC<{from: number; dur: number; x: number; y: number; n?: number}> = ({from: t0, dur, x, y, n = 6}) => {
  const t = useSec();
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const start = t0 + i * 0.3;
        const p = clamp((t - start) / dur);
        const r = 22 + (i % 3) * 9;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + (i % 2 ? 150 - i * 34 : -170 + i * 30),
              top: y - p * (300 + i * 26),
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: YEL,
              border: `6px solid ${INK}`,
              opacity: clamp((t - start) * 4) * (1 - p * 0.5),
            }}
          />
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
  const akhir = s.bela + 2.2;

  return (
    <AbsoluteFill style={{background: KERTAS}}>
      <Halftone opacity={0.16} size={8} />
      <AbsoluteFill style={{transform: `scale(${1 + 0.03 * clamp(t / akhir)})`}}>
        {/* 1. pembuka: bawang di panel pertama */}
        <Show from={0} to={s.belerang - 0.1} fade={0.2}>
          <Panel at={0} cap="PANEL 01" rot={-0.6}>
            <Bawang x={540} y={830} s={1.55} at={0.2} />
            <Balon teks="KENAPA PERIH?" x={640} y={400} w={560} at={1.9} rot={3} ekor="bawah" size={50} />
            <Efek teks="HAP!" x={300} y={1190} at={4.6} rot={-12} size={110} />
          </Panel>
        </Show>

        {/* 2. belerang */}
        <Show from={s.belerang - 0.05} to={s.enzim - 0.05} fade={0.16}>
          <Panel at={s.belerang} cap="PANEL 02">
            <Keping at={s.belerang} enzimAt={s.enzim + 0.2} />
            <Balon teks="ADA BELERANG" x={540} y={1290} w={660} at={s.belerang + 0.6} rot={-2} size={50} />
          </Panel>
        </Show>

        {/* 3. enzim */}
        <Show from={s.enzim - 0.05} to={s.iris - 0.05} fade={0.16}>
          <Panel at={s.enzim} cap="PANEL 03" rot={0.5}>
            <Keping at={s.enzim - 1.2} enzimAt={s.enzim} />
            <Balon teks="ADA ENZIM" x={540} y={1290} w={600} at={s.enzim + 0.4} rot={2} warna="#E7EEDB" size={50} />
          </Panel>
        </Show>

        {/* 4. pisau: sel pecah */}
        <Show from={s.iris - 0.05} to={s.gas - 0.05} fade={0.16}>
          <Panel at={s.iris} cap="PANEL 04" rot={-0.8}>
            <Bawang x={540} y={720} s={1.3} at={s.iris} />
            <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: "absolute", left: 0, top: 0}}>
              <path d="M250 1180 L760 470" stroke={KERTAS_2} strokeWidth="30" strokeLinecap="round" opacity="0.9" />
              <path d="M250 1180 L760 470" stroke={INK} strokeWidth="6" strokeDasharray="24 18" opacity="0.8" />
            </svg>
            <Efek teks="BRAK!" x={560} y={1090} at={s.iris + 0.2} rot={-9} size={140} />
            <Balon teks="SEL PECAH" x={540} y={1290} w={560} at={s.iris + 1.1} rot={3} size={46} />
          </Panel>
        </Show>

        {/* 5. gas naik */}
        <Show from={s.gas - 0.05} to={s.mata - 0.05} fade={0.16}>
          <Panel at={s.gas} cap="PANEL 05">
            <Gas from={s.gas + 0.1} dur={3.4} x={540} y={1120} />
            <Efek teks="WUSHH" x={540} y={470} at={s.gas + 0.5} rot={-6} color={YEL} size={124} />
            <Balon teks="JADI GAS" x={540} y={1290} w={580} at={s.gas + 1.6} rot={-2} size={50} />
          </Panel>
        </Show>

        {/* 6. mata kena gas */}
        <Show from={s.mata - 0.05} to={s.sinyal - 0.05} fade={0.16}>
          <Panel at={s.mata} cap="PANEL 06" rot={0.7}>
            <Mata x={540} y={800} s={1.5} at={s.mata} perih={clamp((t - s.mata - 0.4) / 1.4)} />
            <Gas from={s.mata + 0.2} dur={2.6} x={270} y={1180} n={4} />
            <Efek teks="PERIH!" x={640} y={470} at={s.mata + 0.9} rot={7} size={130} />
            <Balon teks="MATA KENA GAS" x={540} y={1310} w={700} at={s.mata + 1.8} rot={-2} size={48} />
          </Panel>
        </Show>

        {/* 7. sinyal ke otak */}
        <Show from={s.sinyal - 0.05} to={s.otak - 0.05} fade={0.16}>
          <Panel at={s.sinyal} cap="PANEL 07">
            <Mata x={286} y={860} s={0.9} at={s.sinyal} perih={1} />
            <Otak x={790} y={820} s={1.15} at={s.sinyal + 0.2} />
            <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: "absolute", left: 0, top: 0}}>
              <path d="M470 820 q70 -70 130 0" fill="none" stroke={RED} strokeWidth="14" strokeLinecap="round" strokeDasharray="28 20" strokeDashoffset={-t * 90} />
              <polygon points="612,790 548,772 560,832" fill={RED} stroke={INK} strokeWidth="5" />
            </svg>
            <Efek teks="KIRIM!" x={560} y={600} at={s.sinyal + 1.0} rot={-5} size={92} />
            <Balon teks={'"ADA GANGGUAN!"'} x={540} y={1270} w={760} at={s.sinyal + 1.7} rot={2} size={54} />
          </Panel>
        </Show>

        {/* 8. otak menyuruh bilas */}
        <Show from={s.otak - 0.05} to={s.jadi - 0.05} fade={0.16}>
          <Panel at={s.otak} cap="PANEL 08" rot={-0.5}>
            <Otak x={730} y={660} s={1.25} at={s.otak} />
            <Balon teks="BILAS!" x={330} y={640} w={440} at={s.otak + 0.6} rot={-6} ekor="kanan" size={66} />
            <Mata x={540} y={1120} s={1.15} at={s.otak + 1.0} perih={1} />
            <Efek teks="BYUR!" x={760} y={1230} at={s.otak + 2.0} rot={8} color={BLUE} size={96} />
          </Panel>
        </Show>

        {/* 9. bukan sedih */}
        <Show from={s.jadi - 0.05} to={s.bela - 0.05} fade={0.16}>
          <Panel at={s.jadi} cap="PANEL 09">
            <Mata x={540} y={780} s={1.3} at={s.jadi} perih={0.35} />
            <Efek teks="BUKAN!" x={540} y={1170} at={s.jadi + 0.4} rot={-7} size={120} />
            <Balon teks="BUKAN SEDIH" x={540} y={1310} w={660} at={s.jadi + 1.3} rot={2} size={50} />
          </Panel>
        </Show>

        {/* 10. penutup */}
        <Show from={s.bela - 0.05} to={Infinity} fade={0.2}>
          <Panel at={s.bela} cap="PANEL 10" rot={0.4}>
            <Mata x={540} y={740} s={1.4} at={s.bela} perih={0.15} />
            <Balon teks="MATA MEMBELA DIRI" x={540} y={1160} w={780} at={s.bela + 0.5} rot={-2} size={52} />
            <div style={{position: "absolute", left: 540 - 70, top: 1300, opacity: clamp((t - s.bela - 0.9) * 2)}}>
              <Logo size={140} />
            </div>
          </Panel>
        </Show>
      </AbsoluteFill>

      <Grain opacity={0.12} vignette={0.3} />

      {/* Potongan antar panel: kilatan putih tipis, seperti halaman dibalik. */}
      {[s.belerang, s.enzim, s.iris, s.gas, s.mata, s.sinyal, s.otak, s.jadi, s.bela].map((b, i) => (
        <Flash key={i} at={b - 0.06} dur={0.2} color="#FFF8E8" peak={0.75} />
      ))}

      <Sfx kind="whoosh" at={s.belerang - 0.05} volume={0.35} />
      <Sfx kind="pop" at={s.enzim + 0.3} />
      <Sfx kind="impact" at={s.iris + 0.2} volume={0.4} />
      <Sfx kind="whoosh" at={s.gas + 0.1} volume={0.3} />
      <Sfx kind="impact" at={s.mata + 0.9} volume={0.3} />
      <Sfx kind="tick" at={s.sinyal + 1.0} />
      <Sfx kind="pop" at={s.otak + 0.6} />
      <Sfx kind="whoosh" at={s.jadi + 0.4} volume={0.3} />
      <Sfx kind="riser" at={s.bela - 0.6} volume={0.26} />
    </AbsoluteFill>
  );
};

export default Video;
