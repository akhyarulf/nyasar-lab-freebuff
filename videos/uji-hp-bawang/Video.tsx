// Uji gaya layar HP palsu dengan VO bawang yang lama.
// Cerita berjalan sebagai percakapan chat: pertanyaan, jawaban, kartu gambar, notifikasi.
// Semua dua dimensi, tanpa foto, jadi render ringan.
import React from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import {FONT, Flash, Grain, Logo, Sfx, Show, at, clamp, ease, useSec, useSpringAt} from "../kit";
import type {Meta} from "../kit";

export const meta: Meta = {
  tailSec: 2.0,
  subtitles: {top: 1396, bg: "#FFFFFF", color: "#191C22", accent: "#D9542B", size: 50, maxWords: 4},
};

const DINDING = "#EFE7DA";
const KARTU = "#FFFFFF";
const INK = "#191C22";
const ABU = "#6F7480";
const AKSEN = "#D9542B";
const AKSEN_2 = "#F5E7DC";
const KUNING = "#F0B23F";
const HIJAU = "#5C7042";
const BIRU = "#8FB9C9";

// ---------------------------------------------------------------- bagian layar
const Status: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: 1080,
      height: 74,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 56px",
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 30,
      color: INK,
    }}
  >
    <span>09:41</span>
    <div style={{display: "flex", gap: 12, alignItems: "center"}}>
      <div style={{display: "flex", gap: 4, alignItems: "flex-end"}}>
        {[10, 16, 22, 28].map((h, i) => (
          <div key={i} style={{width: 7, height: h, background: INK, borderRadius: 2}} />
        ))}
      </div>
      <div style={{width: 34, height: 18, border: `3px solid ${INK}`, borderRadius: 5, position: "relative"}}>
        <div style={{position: "absolute", left: 2, top: 2, bottom: 2, width: 22, background: INK, borderRadius: 2}} />
      </div>
    </div>
  </div>
);

const Kepala: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 74,
      width: 1080,
      height: 190,
      background: "#FFFFFF",
      borderBottom: "2px solid #E6DFD4",
      display: "flex",
      alignItems: "center",
      padding: "0 48px",
      gap: 26,
    }}
  >
    <svg width="34" height="34" viewBox="0 0 34 34">
      <path d="M23 5 L10 17 L23 29" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div
      style={{
        width: 104,
        height: 104,
        borderRadius: 52,
        background: "#FDEBD3",
        border: `3px solid ${AKSEN}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width="70" height="70" viewBox="0 0 70 70">
        <path d="M35 8 C12 16 10 46 35 64 C60 46 58 16 35 8 Z" fill="#DC7846" stroke={INK} strokeWidth="3" />
        <path d="M35 8 C30 3 32 0 35 0 C38 0 40 3 35 8 Z" fill="#8C6B3C" stroke={INK} strokeWidth="2.5" />
        <path d="M28 60 L26 68 M42 60 L44 68" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
    <div style={{flex: 1}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 44, color: INK}}>Dapur Sains</div>
      <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 28, color: HIJAU, display: "flex", alignItems: "center", gap: 10}}><span style={{width: 16, height: 16, borderRadius: 8, background: HIJAU, display: "inline-block"}} />online</div>
    </div>
    <svg width="40" height="40" viewBox="0 0 40 40">
      <circle cx="20" cy="8" r="3.6" fill={ABU} />
      <circle cx="20" cy="20" r="3.6" fill={ABU} />
      <circle cx="20" cy="32" r="3.6" fill={ABU} />
    </svg>
  </div>
);

const Pengetik: React.FC<{at: number; out: number; x?: number}> = ({at: t0, out, x = 56}) => {
  const t = useSec();
  if (t < t0 || t > out) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 360,
        padding: "24px 30px",
        background: KARTU,
        border: "2px solid #E6DFD4",
        borderRadius: "34px 34px 34px 12px",
        display: "flex",
        gap: 12,
        transform: `scale(${clamp((t - t0) * 4)})`,
      }}
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 16,
            height: 16,
            borderRadius: 8,
            background: ABU,
            opacity: 0.35 + 0.55 * Math.abs(Math.sin((t * 3 + i * 0.4) * Math.PI * 0.5)),
          }}
        />
      ))}
    </div>
  );
};

// Balon chat: sisi "kiri" untuk Dapur Sains, "kanan" untuk kamu.
const Balon: React.FC<{
  at: number;
  out?: number;
  x: number;
  y: number;
  w?: number;
  teks: string;
  dari?: "kiri" | "kanan";
  size?: number;
  hati?: boolean;
  children?: React.ReactNode;
}> = ({at: t0, out = Infinity, x, y, w = 720, teks, dari = "kiri", size = 42, children, hati}) => {
  const p = useSpringAt(t0, {damping: 16, stiffness: 170});
  const t = useSec();
  if (t < t0 || t > out) return null;
  const kanan = dari === "kanan";
  return (
    <div
      style={{
        position: "absolute",
        left: kanan ? x + 1000 - w - 56 : x,
        top: y,
        width: w,
        transform: `translateY(${(1 - p) * 36}px) scale(${0.94 + 0.06 * p})`,
        opacity: clamp(p * 2),
      }}
    >
      <div
        style={{
          background: kanan ? AKSEN_2 : KARTU,
          border: `2px solid ${kanan ? "#EFD3C4" : "#E6DFD4"}`,
          borderRadius: kanan ? "34px 34px 12px 34px" : "34px 34px 34px 12px",
          padding: "24px 30px",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: size,
          lineHeight: 1.28,
          color: INK,
        }}
      >
        {teks}
        {children}
      </div>
      {hati ? (
        <div
          style={{
            position: "absolute",
            right: -8,
            bottom: -22,
            background: KARTU,
            border: "2px solid #E6DFD4",
            borderRadius: 22,
            padding: "8px 12px",
            display: "flex",
          }}
        >
          <svg width="34" height="30" viewBox="0 0 34 30">
            <path d="M17 28 C17 28 2 19 2 10 C2 4 8 1 12 3 C15 4 17 7 17 7 C17 7 19 4 22 3 C26 1 32 4 32 10 C32 19 17 28 17 28 Z" fill="#D9542B" />
          </svg>
        </div>
      ) : null}
      <div
        style={{
          fontFamily: FONT,
          fontSize: 24,
          fontWeight: 600,
          color: ABU,
          textAlign: kanan ? "right" : "left",
          marginTop: 8,
        }}
      >
        {kanan ? "Dibaca · 09:41" : "Dapur Sains · 09:41"}
      </div>
    </div>
  );
};

// Kartu gambar di dalam balon: garis tebal, warna lembut.
type KartuJenis = "keping" | "pisau" | "gas" | "mata" | "otak" | "tetes";

const KartuGambar: React.FC<{jenis: KartuJenis; at: number; h?: number}> = ({jenis, at: t0, h = 300}) => {
  const p = useSpringAt(t0, {damping: 17, stiffness: 150});
  return (
    <div
      style={{
        marginTop: 18,
        height: h,
        borderRadius: 24,
        background: "#FBF4E9",
        border: "2px solid #E6DFD4",
        overflow: "hidden",
        position: "relative",
        transform: `scale(${0.96 + 0.04 * p})`,
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 620 300" preserveAspectRatio="xMidYMid meet">
        {jenis === "keping" ? (
          <>
            <circle cx="310" cy="150" r="112" fill="#E7C9A0" stroke={INK} strokeWidth="6" />
            <circle cx="310" cy="150" r="84" fill="#F0DBBC" stroke={INK} strokeWidth="4" />
            <circle cx="310" cy="150" r="54" fill="#FAF0DC" stroke={INK} strokeWidth="4" />
            {[0, 1, 2, 3, 4].map((i) => {
              const a = (i / 5) * Math.PI * 2;
              return <circle key={i} cx={310 + Math.cos(a) * 68} cy={150 + Math.sin(a) * 68} r="14" fill={KUNING} stroke={INK} strokeWidth="4" />;
            })}
            {[0, 1, 2, 3].map((i) => {
              const a = (i / 4) * Math.PI * 2 + 0.6;
              return <circle key={`e${i}`} cx={310 + Math.cos(a) * 30} cy={150 + Math.sin(a) * 30} r="13" fill={HIJAU} stroke={INK} strokeWidth="4" />;
            })}
          </>
        ) : null}
        {jenis === "pisau" ? (
          <>
            <path d="M120 250 L470 60" stroke={INK} strokeWidth="10" strokeLinecap="round" />
            <path d="M400 96 L470 60 L500 128 Z" fill="#CFD8DC" stroke={INK} strokeWidth="5" />
            <circle cx="250" cy="190" r="86" fill="#E7C9A0" stroke={INK} strokeWidth="6" />
            <path d="M178 220 L330 132" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" opacity="0.9" />
            <path d="M196 236 q20 -18 34 -6 M232 258 q20 -18 34 -6" stroke="#8C6B3C" strokeWidth="5" fill="none" />
          </>
        ) : null}
        {jenis === "gas" ? (
          <>
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i}>
                <circle cx={180 + i * 62} cy={230 - i * 34} r={16 + (i % 2) * 8} fill={KUNING} stroke={INK} strokeWidth="4" />
                <path d={`M${180 + i * 62} ${264 - i * 34} l0 18`} stroke={INK} strokeWidth="3" opacity="0.4" />
              </g>
            ))}
            <path d="M150 60 q160 -40 320 6" stroke={ABU} strokeWidth="5" fill="none" strokeDasharray="14 12" />
          </>
        ) : null}
        {jenis === "mata" ? (
          <>
            <path d="M120 150 Q310 30 500 150 Q310 270 120 150 Z" fill="#FFFFFF" stroke={INK} strokeWidth="7" />
            <circle cx="310" cy="150" r="66" fill="#B8894F" stroke={INK} strokeWidth="6" />
            <circle cx="310" cy="150" r="28" fill={INK} />
            <circle cx="292" cy="132" r="9" fill="#FFFFFF" />
            <path d="M180 190 Q310 218 440 194" stroke="#D9542B" strokeWidth="6" fill="none" strokeLinecap="round" />
          </>
        ) : null}
        {jenis === "otak" ? (
          <>
            <path
              d="M220 210 C186 206 178 166 206 150 C194 118 230 92 258 108 C272 76 322 74 338 102 C370 86 408 112 398 146 C430 160 424 204 388 212 C380 246 332 262 308 240 C282 268 234 248 220 210 Z"
              fill="#EDB9A8"
              stroke={INK}
              strokeWidth="7"
            />
            <path d="M252 146 q20 18 6 38 M314 122 q-16 20 2 40 M356 160 q-18 16 -2 34" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            <path d="M120 120 q60 -30 82 10" stroke="#D9542B" strokeWidth="6" fill="none" strokeDasharray="12 10" />
            <polygon points="210,138 176,120 186,152" fill="#D9542B" />
          </>
        ) : null}
        {jenis === "tetes" ? (
          <>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${200 + i * 110} 40) scale(${1 - i * 0.12})`}>
                <path d="M60 40 C60 40 100 110 100 138 A40 40 0 0 1 20 138 C20 110 60 40 60 40 Z" fill={BIRU} stroke={INK} strokeWidth="6" />
              </g>
            ))}
            <path d="M140 250 q170 30 340 -4" stroke={INK} strokeWidth="5" fill="none" opacity="0.35" />
          </>
        ) : null}
      </svg>
    </div>
  );
};

const Notifikasi: React.FC<{at: number; out: number}> = ({at: t0, out}) => {
  const t = useSec();
  const p = ease.out(clamp((t - t0) / 0.45));
  const q = ease.in(clamp((t - out) / 0.35));
  if (t < t0 || t > out + 0.4) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        top: 286,
        width: 968,
        transform: `translateY(${(1 - p) * -60 - q * 40}px)`,
        opacity: p * (1 - q),
        background: "rgba(255,255,255,0.97)",
        borderRadius: 30,
        padding: "22px 28px",
        boxShadow: "0 18px 40px rgba(25,28,34,0.18)",
        display: "flex",
        gap: 20,
        alignItems: "center",
      }}
    >
      <div style={{width: 66, height: 66, borderRadius: 18, background: "#FDEBD3", display: "flex", alignItems: "center", justifyContent: "center"}}>
        <svg width="44" height="44" viewBox="0 0 70 70">
          <path d="M35 8 C12 16 10 46 35 64 C60 46 58 16 35 8 Z" fill="#DC7846" stroke={INK} strokeWidth="4" />
        </svg>
      </div>
      <div style={{fontFamily: FONT, flex: 1}}>
        <div style={{fontWeight: 800, fontSize: 30, color: INK}}>Dapur Sains · sekarang</div>
        <div style={{fontWeight: 600, fontSize: 30, color: ABU}}>Bawang menyimpan senyawa belerang</div>
      </div>
    </div>
  );
};

const Ketik: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      bottom: 0,
      width: 1080,
      height: 190,
      background: "#FFFFFF",
      borderTop: "2px solid #E6DFD4",
      display: "flex",
      alignItems: "center",
      padding: "0 48px",
      gap: 22,
    }}
  >
    <div
      style={{
        flex: 1,
        height: 108,
        borderRadius: 54,
        background: "#F3EFE7",
        display: "flex",
        alignItems: "center",
        padding: "0 34px",
        fontFamily: FONT,
        fontSize: 34,
        fontWeight: 600,
        color: ABU,
      }}
    >
      Tulis pesan...
    </div>
    <div
      style={{
        width: 96,
        height: 96,
        borderRadius: 48,
        background: AKSEN,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width="46" height="46" viewBox="0 0 46 46">
        <path d="M6 23 L40 8 L30 40 L23 26 Z" fill="#FFFFFF" />
      </svg>
    </div>
  </div>
);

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
    <AbsoluteFill style={{background: DINDING}}>
      {/* Layar HP: gradasi tipis, tanpa bingkai perangkat, penuh layar. */}
      <AbsoluteFill style={{background: "linear-gradient(180deg, #F7F1E7 0%, #EFE7DA 100%)"}} />
      <AbsoluteFill style={{transform: `translateY(${-10 * clamp(t / akhir)}px)`}}>
        <Status />
        <Kepala />

        {/* 1. pertanyaan pembuka */}
        <Show from={0} to={s.belerang - 0.05} fade={0.18}>
          <Balon at={0.5} out={s.belerang} x={0} y={330} w={700} teks="Kenapa iris bawang bikin nangis?" dari="kanan" />
          <Balon at={2.4} out={s.belerang} x={56} y={560} w={780} teks="Hmm. Ini bukan soal perasaan." />
          <Pengetik at={1.6} out={2.35} />
          <div style={{position: "absolute", left: 56, top: 860, width: 968, display: "flex", justifyContent: "center", opacity: clamp((t - 3.4) * 2)}}>
            <div
              style={{
                background: KARTU,
                border: "2px solid #E6DFD4",
                borderRadius: 28,
                padding: 20,
                width: 520,
                textAlign: "center",
              }}
            >
              <svg width="100%" height="330" viewBox="0 0 420 330">
                <path d="M210 30 C60 90 60 270 210 310 C360 270 360 90 210 30 Z" fill="#DC7846" stroke={INK} strokeWidth="8" />
                <path d="M210 30 C200 12 204 4 210 4 C218 4 220 12 210 30 Z" fill="#8C6B3C" stroke={INK} strokeWidth="6" />
                <path d="M160 292 L156 318 M210 300 L210 326 M260 292 L264 318" stroke={INK} strokeWidth="5" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </Show>

        {/* 2. belerang */}
        <Show from={s.belerang - 0.05} to={s.enzim - 0.05} fade={0.18}>
          <Balon at={s.belerang} out={s.enzim} x={56} y={320} w={860} teks="Di dalam sel bawang ada senyawa belerang.">
            <KartuGambar jenis="keping" at={s.belerang + 0.5} h={330} />
          </Balon>
        </Show>

        {/* 3. enzim */}
        <Show from={s.enzim - 0.05} to={s.iris - 0.05} fade={0.18}>
          <Balon at={s.enzim} out={s.iris} x={56} y={360} w={860} teks="Ada juga enzim. Disimpan terpisah, aman." />
          <Balon at={s.enzim + 0.6} out={s.iris} x={0} y={620} w={700} teks="Jadi selama utuh, tidak ada masalah?" dari="kanan" />
        </Show>

        {/* 4. diiris: sel pecah */}
        <Show from={s.iris - 0.05} to={s.gas - 0.05} fade={0.18}>
          <Balon at={s.iris} out={s.gas} x={56} y={300} w={880} teks="Betul. Sampai pisau masuk dan selnya pecah.">
            <KartuGambar jenis="pisau" at={s.iris + 0.4} h={310} />
          </Balon>
        </Show>

        {/* 5. gas terbentuk */}
        <Show from={s.gas - 0.05} to={s.mata - 0.05} fade={0.18}>
          <Balon at={s.gas} out={s.mata} x={56} y={320} w={880} teks="Keduanya bercampur. Terbentuk gas yang mudah menguap.">
            <KartuGambar jenis="gas" at={s.gas + 0.4} h={320} />
          </Balon>
        </Show>

        {/* 6. gas kena mata */}
        <Show from={s.mata - 0.05} to={s.sinyal - 0.05} fade={0.18}>
          <Balon at={s.mata} out={s.sinyal} x={56} y={320} w={880} teks="Gasnya naik dan mengenai mata kamu.">
            <KartuGambar jenis="mata" at={s.mata + 0.4} h={320} />
          </Balon>
        </Show>

        {/* 7. sinyal ke otak */}
        <Show from={s.sinyal - 0.05} to={s.otak - 0.05} fade={0.18}>
          <Balon at={s.sinyal} out={s.otak} x={56} y={300} w={880} teks={'"Saraf kirim sinyal ke otak: ada yang mengganggu!"'}>
            <KartuGambar jenis="otak" at={s.sinyal + 0.4} h={320} />
          </Balon>
        </Show>

        {/* 8. otak menyuruh mengeluarkan air mata */}
        <Show from={s.otak - 0.05} to={s.jadi - 0.05} fade={0.18}>
          <Balon at={s.otak} out={s.jadi} x={56} y={320} w={880} teks="Otak pun menyuruh mata mengeluarkan air mata.">
            <KartuGambar jenis="tetes" at={s.otak + 0.4} h={300} />
          </Balon>
          <Balon at={s.otak + 2.2} out={s.jadi} x={0} y={1020} w={720} teks="Jadi ini alarm, bukan tangisan sedih." dari="kanan" size={38} />
        </Show>

        {/* 9. bukan karena sedih */}
        <Show from={s.jadi - 0.05} to={s.bela - 0.05} fade={0.18}>
          <Balon at={s.jadi} out={s.bela} x={56} y={380} w={860} teks="Jadi, kamu menangis bukan karena sedih." />
          <Balon at={s.jadi + 1.2} out={s.bela} x={0} y={700} w={800} teks="Tapi karena matamu sedang membela diri." dari="kanan" hati />
        </Show>

        {/* 10. penutup */}
        <Show from={s.bela - 0.05} to={Infinity} fade={0.2}>
          <Balon at={s.bela} x={56} y={380} w={900} teks="Matamu bekerja keras untuk melindungi kamu." hati />
          <div
            style={{
              position: "absolute",
              left: 540 - 80,
              top: 760,
              opacity: clamp((t - s.bela - 0.8) * 2),
            }}
          >
            <Logo size={160} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 56,
              top: 990,
              width: 968,
              textAlign: "center",
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 40,
              color: ABU,
              opacity: clamp((t - s.bela - 1.1) * 2),
            }}
          >
            Fakta dapur, tanpa drama.
          </div>
        </Show>

        <Notifikasi at={s.belerang + 0.6} out={s.belerang + 3.4} />
        <Ketik />
      </AbsoluteFill>

      <Grain opacity={0.07} vignette={0.22} />

      <Flash at={s.gas - 0.05} dur={0.18} color="#FFFFFF" peak={0.35} />

      <Sfx kind="pop" at={0.6} />
      <Sfx kind="tick" at={1.7} />
      <Sfx kind="pop" at={2.45} />
      <Sfx kind="pop" at={s.belerang + 0.5} />
      <Sfx kind="pop" at={s.enzim + 0.65} />
      <Sfx kind="pop" at={s.iris + 0.4} />
      <Sfx kind="pop" at={s.gas + 0.4} />
      <Sfx kind="pop" at={s.mata + 0.4} />
      <Sfx kind="impact" at={s.sinyal + 0.4} volume={0.26} />
      <Sfx kind="pop" at={s.otak + 0.4} />
      <Sfx kind="pop" at={s.jadi + 1.25} />
      <Sfx kind="riser" at={s.bela - 0.6} volume={0.24} />
      <Img src={staticFile("nyasarlab-logo.png")} style={{display: "none"}} />
    </AbsoluteFill>
  );
};

export default Video;
