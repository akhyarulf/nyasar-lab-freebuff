// 3D PENUH: "Kenapa bawang bikin nangis?" — bawang berlapis di talenan kayu,
// sel yang pecah, gas yang naik, mata berair, dan otak. Bevel, smooth shading,
// tekstur prosedural, satu matahari yang membuang bayangan, tone mapping ACES.
import React from "react";
import {random} from "remotion";
import {FONT, PAL, Pop3, Show, W, at, clamp, ease, fit, useSec, useSpringAt, useTween} from "../kit";
import type {Meta} from "../kit";
import {Air, Bola, Kamera, Kotak, Pipa, Stage3D, Tabung, useGaris, useTex} from "../kit3d";
import {BawangKecil, Bingkai, Botol, Debu, Dinding, Kain, Mangkuk, MejaLab, Rak, Tokoh} from "../kit3d-hiasan";

export const meta: Meta = {
  tailSec: 2.5,
  subtitles: {top: 1450, bg: PAL.krem, color: PAL.ink, accent: PAL.koral},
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

/* ---------- stiker teks (HTML di atas kanvas) ---------- */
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
          transform: `scale(${Math.max(p, 0.0001)}) rotate(${(1 - clamp(p)) * -6}deg)`,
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

/* ---------- tiruan setetes air mata (3D) ---------- */
const Tetes: React.FC<{p: V3; s?: number; r?: number}> = ({p, s = 1, r = 0}) => (
  <group position={p} scale={s} rotation={[0, 0, r]}>
    <Bola r={0.3} color="#3fc4d8" rough={0.12} metal={0.05} />
    <Tabung pos={[0, 0.4, 0]} r0={0.26} r1={0.02} h={0.66} color="#3fc4d8" rough={0.12} seg={20} />
  </group>
);

/* ---------- adegan 1: bawang utuh ---------- */
const Bawang: React.FC<{tEnd: number; tHurt: number}> = ({tEnd, tHurt}) => {
  const t = useSec();
  const hurt = useTween(tHurt, 0.3);
  const calm = 1 - clamp((t - 3.6) / 0.4);
  const kulit = useGaris("#F6A6B2", ["#e88f9d", "#ffc6cd", "#d97c8c"], 110, 3, 5);
  const kayu = useGaris("#b07d4d", ["#9b6b3e", "#c08f5c", "#8a5c34"], 70, 2, 9);
  const tepung = useTex("#f3e6cc", ["#e8d9bc", "#fff3dd", "#e0d0b0"], 1200, 1, 3, 3, 17);
  if (t > tEnd) return null;
  const rz = 0.04 * Math.sin(t * 2.2) + hurt * calm * 0.05 * Math.sin(t * 36);
  return (
    <group position={[0, 0.22 * Math.sin(t * 1.7), 0]} rotation={[0.03 * Math.sin(t * 1.4), 0.5 * Math.sin(t * 0.8), rz]}>
      {/* lapisan luar dan lapisan dalam, dibevel jadi tidak terlihat seperti bola mainan */}
      <Bola r={1.72} scale={[1, 1.13, 1]} color="#F6A6B2" tex={kulit} rough={0.55} />
      <Bola r={1.5} scale={[1, 1.16, 1]} color="#FFE6BD" rough={0.5} />
      <Bola r={1.18} scale={[1, 1.18, 1]} color="#FFF4E0" rough={0.45} />
      {/* leher dan ekor bawang */}
      <Tabung pos={[0, 2.28, 0]} r0={0.52} r1={0.06} h={1.15} color="#FFE6BD" rough={0.6} seg={24} />
      <Tabung pos={[-0.14, 2.75, 0]} r0={0.13} r1={0.01} h={0.75} rot={[0, 0, 0.22]} color="#d8b98d" seg={12} />
      <Tabung pos={[0.16, 2.7, 0.05]} r0={0.11} r1={0.01} h={0.62} rot={[0.1, 0, -0.26]} color="#d8b98d" seg={12} />
      {/* akar */}
      {[-0.35, -0.12, 0.12, 0.35, 0].map((x, i) => (
        <Tabung
          key={i}
          pos={[x, -1.98, (i % 3) * 0.12 - 0.12]}
          r0={0.07}
          r1={0.015}
          h={0.34 + 0.12 * (i % 3)}
          rot={[0, 0, 0.1 * (i - 2)]}
          color="#e4cba0"
          seg={10}
        />
      ))}
      {/* talenan kayu + meja */}
      <Kotak pos={[0, -2.28, 0.2]} size={[7.2, 0.36, 5.2]} color="#b07d4d" tex={kayu} radius={0.14} rough={0.62} />
      <Kotak pos={[0, -2.66, 0.2]} size={[13, 0.4, 8]} color="#efe2c8" tex={tepung} radius={0.12} rough={0.85} />
    </group>
  );
};

const BawangTears: React.FC<{start: number}> = ({start}) => {
  const t = useSec();
  return (
    <>
      {Array.from({length: 6}).map((_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const tk = start + 0.1 * i;
        const u = clamp((t - tk) / 1.6);
        if (t < tk || u >= 1) return null;
        const x = side * (1.5 + 2.3 * u * (0.7 + 0.3 * random("tx" + i)));
        const y = 0.4 + 3.6 * u * (0.6 + 0.4 * random("ty" + i)) - 6 * u * u;
        return <Tetes key={i} p={[x, y, 0.8]} s={0.9 + 0.4 * random("ts" + i)} r={side * (-0.5 + u)} />;
      })}
    </>
  );
};

/* ---------- adegan 2-3: sel, iris, bercampur ---------- */
const SUL: V3[] = [[-0.8, 1.4, 0.2], [0.8, 1.35, -0.1], [-0.35, 0.65, 0.3], [0.55, 0.7, 0]];
const SUL2: V3[] = [[-0.9, 0.3, 0.4], [0.3, 0.95, 0.2], [0.95, -0.4, 0.3], [-0.2, -0.9, 0.5]];
const ENZ: V3[] = [[-0.8, -0.65, 0.1], [0.8, -0.6, 0], [-0.4, -1.4, 0.3], [0.5, -1.35, -0.1]];
const ENZ2: V3[] = [[0.1, 0.1, 0.55], [-0.85, -0.55, 0.3], [0.9, 0.55, 0.2], [-0.3, -0.15, 0.7]];

const SelScene: React.FC<{tIn: number; tSul: number; tEnz: number; tCut: number; tBreak: number; tMix: number; tGas: number; tOut: number}> = (p) => {
  const t = useSec();
  const crack = useTween(p.tCut + 0.2, 0.3);
  const open = useTween(p.tBreak, 0.7, ease.out);
  const fall = useTween(p.tBreak, 0.9, ease.in);
  const mix = useTween(p.tMix - 0.1, 1.4, ease.inOut);
  const gone = useTween(p.tGas, 0.6, ease.in);
  const kDown = useTween(p.tCut - 0.15, 0.45, ease.in);
  const kUp = useTween(p.tBreak + 0.4, 0.8, ease.inOut);
  const dust = useTween(p.tBreak, 1.0, ease.out);
  if (t > p.tOut) return null;

  const gap = 0.25 * crack + 0.8 * open;
  const jit = t > p.tCut && t < p.tBreak ? 0.02 * Math.sin(t * 50) : 0;
  const knifeY = 9 - 9.6 * kDown + 9.6 * kUp;
  const knifeOn = t > p.tCut - 0.2 && kUp < 1;

  const item = (base: V3, tgt: V3, i: number, kind: "s" | "e") => {
    const start = (kind === "s" ? p.tSul : p.tEnz) + 0.1 * i;
    const pos: V3 = [
      lerp(base[0], tgt[0], mix) + 0.1 * Math.sin(t * 2 + i * 1.3) + jit,
      lerp(base[1], tgt[1], mix) + 0.1 * Math.cos(t * 2.3 + i),
      lerp(base[2], tgt[2], mix),
    ];
    return (
      <Pop3 key={kind + i} start={start} position={pos}>
        <group scale={Math.max(1 - gone, 0.0001)} rotation={[t * 0.8 + i, t * 0.6, 0]}>
          {kind === "s" ? (
            <mesh castShadow>
              <octahedronGeometry args={[0.4, 0]} />
              <meshStandardMaterial color={PAL.sun} roughness={0.35} metalness={0.1} emissive="#6b4b00" emissiveIntensity={0.35} />
            </mesh>
          ) : (
            <Bola r={0.38} color={PAL.teal} rough={0.3} />
          )}
        </group>
      </Pop3>
    );
  };

  return (
    <group position={[40, 0, 0]}>
      <Pop3 start={p.tIn}>
        {/* dua belah sel: dinding sel tembus pandang, isi terlihat */}
        <group position={[-0.85 - gap, 0, 0]} rotation={[0, 0, 0.2 * gap + jit]}>
          {/* dinding sel: selaput tembus pandang dengan rusuk di tepinya */}
          <Kotak size={[1.72, 4, 1.62]} color="#8ecfc2" opacity={0.16} radius={0.12} rough={0.15} />
          <Kotak size={[1.6, 3.9, 1.5]} color="#e6f4ea" opacity={0.4} radius={0.1} rough={0.25} />
          {[-0.83, 0.83].map((x, i) => (
            <Kotak key={i} pos={[x, 0, 0]} size={[0.07, 4, 1.58]} color="#cbe9d9" radius={0.03} rough={0.3} />
          ))}
          {[-1.95, 1.95].map((y, i) => (
            <Kotak key={"h" + i} pos={[0, y, 0]} size={[1.72, 0.07, 1.58]} color="#cbe9d9" radius={0.03} rough={0.3} />
          ))}
        </group>
        <group position={[0.85 + gap, 0, 0]} rotation={[0, 0, -0.2 * gap - jit]}>
          <Kotak size={[1.72, 4, 1.62]} color="#8ecfc2" opacity={0.16} radius={0.12} rough={0.15} />
          <Kotak size={[1.6, 3.9, 1.5]} color="#e6f4ea" opacity={0.4} radius={0.1} rough={0.25} />
          {[-0.83, 0.83].map((x, i) => (
            <Kotak key={i} pos={[x, 0, 0]} size={[0.07, 4, 1.58]} color="#cbe9d9" radius={0.03} rough={0.3} />
          ))}
          {[-1.95, 1.95].map((y, i) => (
            <Kotak key={"h" + i} pos={[0, y, 0]} size={[1.72, 0.07, 1.58]} color="#cbe9d9" radius={0.03} rough={0.3} />
          ))}
        </group>
        {fall < 1 && (
          <group position={[0, -6 * fall, 0]} rotation={[0, 0, 1.2 * fall]}>
            <Kotak size={[3.2, 0.12, 1.2]} color={PAL.koral} radius={0.05} rough={0.5} />
          </group>
        )}
      </Pop3>

      {SUL.map((b, i) => item(b, SUL2[i], i, "s"))}
      {ENZ.map((b, i) => item(b, ENZ2[i], i, "e"))}

      {knifeOn && (
        <group position={[0, knifeY, 0]} rotation={[0, 0.6, 0]}>
          {/* bilah baja: sedikit metalik, ada garis asah di tepinya */}
          <Kotak size={[0.1, 3, 2.6]} color="#c7d2dc" radius={0.03} rough={0.18} metal={0.85} />
          <Kotak pos={[-0.07, 0, 0]} size={[0.04, 3, 2.6]} color="#eef4fa" radius={0.015} rough={0.1} metal={0.9} />
          <Kotak pos={[0, 2.2, -1.0]} size={[0.3, 1.4, 0.5]} color={PAL.koral} radius={0.1} rough={0.35} />
        </group>
      )}

      {t >= p.tBreak &&
        Array.from({length: 8}).map((_, i) => {
          const a = (i * Math.PI) / 4 + random("sh" + i) * 0.5;
          const d = 1.2 + 2.4 * dust * (0.6 + 0.6 * random("sd" + i));
          const s = Math.max(1 - clamp((t - p.tBreak - 1.3) / 0.8), 0.0001);
          return (
            <Bola
              key={i}
              pos={[Math.cos(a) * d, Math.sin(a) * d, 0.8 * Math.sin(i)]}
              r={0.2 * s}
              color={PAL.krem2}
              rough={0.6}
            />
          );
        })}
    </group>
  );
};

/* ---------- adegan 4: gas naik ---------- */
const Gas: React.FC<{tGas: number; tWash: number}> = ({tGas, tWash}) => {
  const t = useSec();
  const n = 10;
  if (t > tWash + 1.0) return null;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const t0 = tGas + 0.1 * i;
        if (t < t0) return null;
        const e = ease.inOut(clamp((t - t0) / 3.3));
        const a = (i / n) * Math.PI * 2 + 0.4;
        const sx = (random("gx" + i) - 0.5) * 2.2;
        const sy = -0.2 + random("gy" + i) * 1.4;
        const sz = (random("gz" + i) - 0.5) * 1.2;
        const wig = (1 - e) * 0.5 * Math.sin(t * 3 + i * 1.7) + e * 0.12 * Math.sin(t * 5 + i);
        const x = 40 + lerp(sx, Math.cos(a) * 2.0, e) + wig;
        const y = lerp(sy, 14 + Math.sin(a) * 1.6, e);
        const z = lerp(sz, 2.55, e);
        const w = ease.in(clamp((t - tWash) / 0.9));
        const px = x + Math.cos(a) * 5 * w;
        const py = y + Math.sin(a) * 5 * w;
        const s = Math.max(clamp((t - t0) / 0.35) * (1 - w), 0.0001) * (0.9 + 0.5 * random("gs" + i));
        return <Bola key={i} pos={[px, py, z]} r={0.42 * s} color={PAL.koral} rough={0.25} opacity={0.9} />;
      })}
    </>
  );
};

/* ---------- adegan 5-8: mata ---------- */
const TEAR_X = [-0.9, 0.9, -0.4, 0.4, -1.5, 1.5];

const MataScene: React.FC<{tPop: number; tHit: number; tNerve: number; tTear: number; tWash: number; tShield: number}> = (p) => {
  const t = useSec();
  const hit = useTween(p.tHit, 0.3);
  const wGrow = useTween(p.tWash, 0.5, ease.out);
  const wShrink = useTween(p.tWash + 1.3, 0.5, ease.in);
  const calm = 1 - clamp((t - p.tWash) / 0.6);
  const rz = hit * calm * 0.05 * Math.sin(t * 36);
  const film = Math.max(wGrow * (1 - wShrink), 0.0001);
  return (
    <>
      <Pop3 start={p.tPop} position={[40, 14, 0]}>
        <group rotation={[0.05 * Math.sin(t * 1.3), 0.16 * Math.sin(t * 0.9), rz]}>
          {/* sklera: putih mata yang sedikit lembap */}
          <Bola r={2.1} scale={[1.15, 1, 1]} color="#FFF7EA" rough={0.22} />
          {/* iris + pupil */}
          <Tabung pos={[0, 0, 1.96]} r0={1.06} h={0.3} rot={[Math.PI / 2, 0, 0]} color={PAL.teal} rough={0.15} seg={48} />
          <Tabung pos={[0, 0, 2.06]} r0={0.5} h={0.16} rot={[Math.PI / 2, 0, 0]} color="#10101c" rough={0.1} seg={40} />
          <Bola pos={[-0.34, 0.36, 2.14]} r={0.2} color="#ffffff" rough={0.05} />
          {/* saraf peka di permukaan mata */}
          {Array.from({length: 8}).map((_, k) => {
            const a = (k / 8) * Math.PI * 2;
            const g = clamp((t - (p.tNerve + 0.07 * k)) / 0.3);
            const s = Math.max(g * (1 + 0.25 * Math.sin(t * 14 + k * 1.7)), 0.0001);
            return (
              <group key={k} position={[Math.cos(a) * 1.5, Math.sin(a) * 1.35, 1.72]} rotation={[0, 0, a - Math.PI / 2]} scale={s}>
                <mesh castShadow>
                  <coneGeometry args={[0.17, 0.6, 10]} />
                  <meshStandardMaterial color={PAL.sun} roughness={0.35} emissive="#5a3a00" emissiveIntensity={0.4} />
                </mesh>
              </group>
            );
          })}
        </group>
        {/* lapisan pelindung yang tumbuh saat dibahas */}
        <Bola r={2.72} scale={film > 0.01 ? [film, film, film] : [0.0001, 0.0001, 0.0001]} color="#6fd8e6" rough={0.08} opacity={0.3} />
        {TEAR_X.map((x, i) => {
          const t0 = p.tTear + 0.35 * i;
          if (t < t0) return null;
          const u = ((t - t0) % 2.4) / 2.4;
          return <Tetes key={i} p={[x, -1.5 - 10 * u * u, 2.35]} s={Math.max(clamp((t - t0) / 0.25), 0.0001)} />;
        })}
      </Pop3>
      <Pop3 start={p.tShield} position={[40, 14, 0.3]}>
        <group rotation={[0, 0, t * 0.35]}>
          <mesh castShadow receiveShadow>
            <torusGeometry args={[2.75, 0.22, 16, 40]} />
            <meshStandardMaterial color={PAL.koral} roughness={0.35} metalness={0.1} />
          </mesh>
        </group>
      </Pop3>
    </>
  );
};

/* ---------- adegan 6-7: saraf dan otak ---------- */
const Pulse: React.FC<{t0: number; dur: number; y0: number; y1: number; color: string}> = ({t0, dur, y0, y1, color}) => {
  const t = useSec();
  const u = clamp((t - t0) / dur);
  if (t < t0 || u >= 1) return null;
  return (
    <Bola
      pos={[40, lerp(y0, y1, ease.inOut(u)), 0.3]}
      r={0.45 * (0.9 + 0.3 * Math.sin(u * Math.PI))}
      color={color}
      rough={0.25}
    />
  );
};

const Otak: React.FC<{tIn: number; tAlert: number; tDown: number; tTear: number}> = ({tIn, tAlert, tDown, tTear}) => {
  const t = useSec();
  const fade = 1 - clamp((t - tTear) / 0.5);
  if (fade <= 0) return null;
  const dt = t - tAlert;
  const flash = dt >= 0 && dt < 1.1 && Math.floor(dt * 9) % 2 === 0;
  const kick = dt >= 0 ? 0.14 * Math.exp(-dt * 2.5) * Math.cos(dt * 18) : 0;
  const bc = flash ? PAL.koral : PAL.pink;
  return (
    <>
      <Pop3 start={tIn} position={[40, 19.75, 0]}>
        <Tabung r0={0.14} r1={0.14} h={7.3} color={PAL.teal} rough={0.5} seg={20} />
      </Pop3>
      <Pop3 start={tIn + 0.1} position={[40, 25 + 0.1 * Math.sin(t * 2), 0]}>
        <group scale={Math.max((1 + kick) * fade, 0.0001)}>
          <Bola pos={[-0.9, 0, 0]} r={1.5} scale={[1, 0.9, 1.05]} color={bc} rough={0.38} />
          <Bola pos={[0.9, 0, 0]} r={1.5} scale={[1, 0.9, 1.05]} color={bc} rough={0.38} />
          {/* lekuk permukaan otak, supaya tidak terbaca sebagai dua bola */}
          {[[-1.4, 0.6, 0.9], [-0.4, 0.9, 0.8], [0.5, 0.9, 0.85], [1.4, 0.6, 0.9], [-1.1, -0.6, 0.9], [1.1, -0.6, 0.9]].map((q, i) => (
            <Bola key={i} pos={[q[0], q[1], q[2] - 0.28]} r={0.62} color={flash ? "#ff8a7a" : "#f7b9c2"} rough={0.45} />
          ))}
          <Tabung pos={[0, -1.45, 0]} r0={0.45} r1={0.35} h={1} color={PAL.teal} rough={0.5} />
        </group>
      </Pop3>
      {dt >= 0 && t < tDown + 0.3 && (
        <Pop3 start={tAlert} position={[40, 27.65, 0.6]}>
          <group scale={0.75} rotation={[0, 0.3 * Math.sin(t * 6), 0]}>
            <Kotak pos={[0, 0.55, 0]} size={[0.45, 1.5, 0.45]} color={PAL.sun} radius={0.1} rough={0.35} />
            <Bola pos={[0, -0.55, 0]} r={0.32} color={PAL.sun} rough={0.35} />
          </group>
        </Pop3>
      )}
    </>
  );
};

/* ---------- video utama ---------- */
const Video: React.FC = () => {
  const t = useSec();

  const sHurt = at("kita perih");
  const sCry = at("menangis cuma");
  const s2 = at("ternyata di dalam sel");
  const sSul = at("senyawa belerang");
  const sEnz = at("ada juga enzim");
  const s3 = at("pas kamu mengirisnya");
  const sBreak = at("itu pecah");
  const sMix = at("keduanya bercampur");
  const s4 = at("hasilnya terbentuk gas");
  const sVap = at("mudah menguap");
  const sUp = at("melayang ke atas");
  const sHit = at("gas itu mengenai");
  const sNerve = at("memicu saraf peka");
  const s6 = at("saraf itu langsung");
  const sBrain = at("sinyal ke otak");
  const sAlert = at("ada yang mengganggu");
  const s7 = at("otak pun menyuruh");
  const sTear = at("mengeluarkan air mata");
  const sWash = at("untuk membilasnya");
  const sNot = at("bukan karena sedih");
  const sShield = at("tapi karena matamu");
  const sMemb = at("membela diri");

  const keys: K[] = [
    {t: 0, p: [0, 0.6, 15.5], l: [0, -0.5, 0]},
    // shot dekat tokoh yang menunjuk bawang
    {t: sHurt + 0.25, p: [3.8, 0.4, 7.4], l: [1.5, -0.7, 0.9]},
    {t: s2 - 0.55, p: [-1.6, 1.1, 13.2], l: [0, -0.3, 0]},
    {t: s2 - 0.05, p: [0, 0.4, 4.0], l: [0, 0, 0]},
    {t: s2 + 0.01, p: [40, 0.4, 13.2], l: [40, -0.2, 0]},
    {t: s3, p: [41.0, 0.5, 11.8], l: [40, -0.2, 0]},
    {t: sMix + 0.8, p: [38.8, 0.5, 12.8], l: [40, -0.2, 0]},
    {t: 18.1, p: [40, 0.6, 13.8], l: [40, -0.3, 0]},
    {t: 21.6, p: [38.9, 14.7, 15], l: [40, 13.5, 0]},
    {t: s6 - 0.1, p: [41.5, 14.9, 14.4], l: [40, 13.5, 0]},
    {t: sBrain + 0.25, p: [40, 25.4, 16.6], l: [40, 24.4, 0]},
    {t: s7 - 0.06, p: [38.6, 25.6, 15.8], l: [40, 24.4, 0]},
    {t: sTear, p: [40, 14.8, 14.6], l: [40, 13.5, 0]},
    {t: sNot + 0.6, p: [40.8, 14.9, 16.8], l: [40, 13.5, 0]},
    {t: sMemb + 1.1, p: [39.6, 15.1, 16.2], l: [40, 13.5, 0]},
  ];
  // Tokoh channel: jalan mendekat, lalu menunjuk bawang raksasa selama adegan pertama.
  const langkahMasuk = clamp((t - 0.15) / 1.2);
  const xTokoh = lerp(3.3, 2.0, ease.out(langkahMasuk));
  const langkahTokoh = t > 0.15 && t < 1.35 ? 1 : 0;
  const tunjukTokoh = clamp((t - sHurt - 0.2) / 0.4) * clamp((s3 - 0.2 - t) / 0.4);

  const cam = camAt(t, keys);

  return (
    <>
      <Stage3D sky="#cfe4f2" fog={{color: "#cfe4f2", near: 30, far: 75}} sun={[6, 14, 12]} area={18}>
        <Kamera pos={cam.p} look={cam.l} fov={40} />

        {/* ------- dapur: dinding, rak, dan perkakas di sekitar talenan ------- */}
        <Dinding z={-8.5} x={0} y={8} lebar={30} tinggi={34} warna="#ebe3d4" garis={["#e4dac8", "#f4ecdd", "#dcd1bd"]} />
        <Dinding z={-7} x={40} y={14} lebar={34} tinggi={50} warna="#dcebe8" garis={["#d3e4e0", "#e7f3f0", "#cbdcd8"]} />
        <Rak pos={[-4.1, 2.3, -7.9]} lebar={4.4} />
        <Bingkai pos={[2.95, 3.9, -7.6]} size={[1.6, 2]} isi="#ffdca8" rotZ={-0.04} />
        <Bingkai pos={[-3.15, 4.3, -7.6]} size={[1.1, 1.1]} isi={PAL.teal} rotZ={0.06} />
        <Botol pos={[-2.55, -2.46, 1.5]} tinggi={1.25} warna="#cfe0a8" />
        <Mangkuk pos={[2.5, -2.46, 1.3]} />
        <BawangKecil pos={[-2.1, -2.06, 2.2]} r={0.34} rot={[0, 0.5, 0]} />
        <BawangKecil pos={[2.3, -2.1, 2.35]} r={0.3} rot={[0, -0.3, 0]} />
        <BawangKecil pos={[1.85, -2.2, 1.35]} r={0.24} rot={[0, 1.1, 0]} />
        <Kain pos={[-1.75, -2.45, 2.9]} size={[1.9, 0.1, 1.2]} rot={[0, 0.3, 0]} warna="#ffdca8" />
        <Debu n={22} luas={[15, 7, 9]} y={1.6} z={1} warna="#fff8ea" />

        {/* ------- meja lab di belakang adegan sel, mata, dan otak ------- */}
        <MejaLab pos={[40, -2.2, -2.6]} lebar={10} />
        <Debu n={18} luas={[12, 7, 6]} x={40} y={1.2} warna="#eaf7f4" />
        <Debu n={16} luas={[11, 8, 6]} x={40} y={14.5} z={2} warna="#eaf7f4" />
        <Debu n={14} luas={[8, 6, 5]} x={40} y={25} z={1.4} warna="#fff1d6" />

        <Tokoh pos={[xTokoh, -2.46, 0.9]} rot={-0.4} langkah={langkahTokoh} tunjuk={tunjukTokoh} />

        <Bawang tEnd={s2 + 0.3} tHurt={sHurt} />
        <BawangTears start={sCry} />
        <SelScene tIn={s2 + 0.02} tSul={sSul} tEnz={sEnz} tCut={s3} tBreak={sBreak} tMix={sMix} tGas={s4} tOut={sHit + 0.3} />
        <Gas tGas={s4 + 0.84} tWash={sWash} />
        <MataScene tPop={sUp + 0.2} tHit={sHit} tNerve={sNerve} tTear={sTear} tWash={sWash} tShield={sShield} />
        <Otak tIn={s6 - 0.3} tAlert={sAlert} tDown={s7} tTear={sTear} />
        {[0, 1, 2].map((k) => (
          <Pulse key={"u" + k} t0={s6 + 0.3 * k} dur={1.85} y0={16.1} y1={23.5} color={PAL.sun} />
        ))}
        {[0, 1, 2].map((k) => (
          <Pulse key={"d" + k} t0={s7 + 0.15 * k} dur={1.3} y0={23.5} y1={16.1} color={PAL.koral} />
        ))}
      </Stage3D>

      <Sticker from={0.15} to={s2 - 0.5} top={1250} text="KENAPA PERIH?" bg={PAL.sun} />
      <Sticker from={sSul} to={s3 - 0.1} top={330} text="SENYAWA BELERANG" bg={PAL.sun} />
      <Sticker from={sEnz} to={s3 - 0.1} top={1290} text="ENZIM" bg={PAL.teal} />
      <Sticker from={sBreak} to={s4 - 0.1} top={330} text="PECAH & CAMPUR" bg={PAL.koral} />
      <Sticker from={sVap} to={21.4} top={330} text="GAS MENGUAP" bg={PAL.koral} />
      <Sticker from={sNerve} to={s6 - 0.2} top={300} text="SARAF PEKA" bg={PAL.sun} />
      <Sticker from={sTear} to={s7 + 4.2} top={300} text="AIR MATA" bg={PAL.teal} />
      <Sticker from={sNot} to={sShield + 0.1} top={255} text="BUKAN SEDIH" bg={PAL.pink} />
      <Sticker from={sMemb} to={999} top={255} text="MATA MEMBELA DIRI" bg={PAL.sun} />
    </>
  );
};

export default Video;
