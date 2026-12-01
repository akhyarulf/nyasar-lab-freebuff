import React from "react";
import {random} from "remotion";
import {Mat, PAL, Pop3, Rig, Scene3D, Show, FONT, W, at, clamp, ease, fit, useSec, useSpringAt, useTween} from "../kit";
import type {Meta} from "../kit";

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

/* ---------- benda kecil ---------- */
const Drop: React.FC<{p: V3; s?: number; r?: number}> = ({p, s = 1, r = 0}) => (
  <group position={p} scale={s} rotation={[0, 0, r]}>
    <mesh>
      <icosahedronGeometry args={[0.3, 0]} />
      <Mat color={PAL.teal} />
    </mesh>
    <mesh position={[0, 0.42, 0]}>
      <coneGeometry args={[0.27, 0.6, 6]} />
      <Mat color={PAL.teal} />
    </mesh>
  </group>
);

/* ---------- adegan 1: bawang ---------- */
const Onion: React.FC<{tEnd: number; tHurt: number}> = ({tEnd, tHurt}) => {
  const t = useSec();
  const hurt = useTween(tHurt, 0.3);
  if (t > tEnd) return null;
  const calm = 1 - clamp((t - 3.6) / 0.4);
  const rz = 0.05 * Math.sin(t * 2.2) + hurt * calm * 0.07 * Math.sin(t * 36);
  return (
    <group position={[0, 0.12 * Math.sin(t * 2), 0]} rotation={[0.05 * Math.sin(t * 1.5), 0.45 * Math.sin(t * 0.9), rz]}>
      <mesh scale={[1, 1.1, 1]}>
        <icosahedronGeometry args={[1.7, 1]} />
        <Mat color={PAL.pink} />
      </mesh>
      <mesh position={[0, 2.2, 0]}>
        <coneGeometry args={[0.6, 1.0, 6]} />
        <Mat color={PAL.krem} />
      </mesh>
      <mesh position={[0, -1.95, 0]}>
        <cylinderGeometry args={[0.28, 0.12, 0.4, 6]} />
        <Mat color={PAL.krem} />
      </mesh>
    </group>
  );
};

const OnionTears: React.FC<{start: number}> = ({start}) => {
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
        return <Drop key={i} p={[x, y, 0.8]} s={0.9 + 0.4 * random("ts" + i)} r={side * (-0.5 + u)} />;
      })}
    </>
  );
};

/* ---------- adegan 2-3: sel, iris, bercampur ---------- */
const SUL: V3[] = [[-0.8, 1.4, 0.2], [0.8, 1.35, -0.1], [-0.35, 0.65, 0.3], [0.55, 0.7, 0]];
const SUL2: V3[] = [[-0.9, 0.3, 0.4], [0.3, 0.95, 0.2], [0.95, -0.4, 0.3], [-0.2, -0.9, 0.5]];
const ENZ: V3[] = [[-0.8, -0.65, 0.1], [0.8, -0.6, 0], [-0.4, -1.4, 0.3], [0.5, -1.35, -0.1]];
const ENZ2: V3[] = [[0.1, 0.1, 0.55], [-0.85, -0.55, 0.3], [0.9, 0.55, 0.2], [-0.3, -0.15, 0.7]];

const CellScene: React.FC<{tIn: number; tSul: number; tEnz: number; tCut: number; tBreak: number; tMix: number; tGas: number; tOut: number}> = (p) => {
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
          <mesh>
            {kind === "s" ? <icosahedronGeometry args={[0.36, 0]} /> : <octahedronGeometry args={[0.44, 0]} />}
            <Mat color={kind === "s" ? PAL.sun : PAL.teal} />
          </mesh>
        </group>
      </Pop3>
    );
  };

  return (
    <group position={[40, 0, 0]}>
      <Pop3 start={p.tIn}>
        <group position={[-0.85 - gap, 0, 0]} rotation={[0, 0, 0.2 * gap + jit]}>
          <mesh>
            <boxGeometry args={[1.69, 4, 1.6]} />
            <Mat color={PAL.krem} opacity={0.35} />
          </mesh>
        </group>
        <group position={[0.85 + gap, 0, 0]} rotation={[0, 0, -0.2 * gap - jit]}>
          <mesh>
            <boxGeometry args={[1.69, 4, 1.6]} />
            <Mat color={PAL.krem} opacity={0.35} />
          </mesh>
        </group>
        {fall < 1 && (
          <group position={[0, -6 * fall, 0]} rotation={[0, 0, 1.2 * fall]}>
            <mesh>
              <boxGeometry args={[3.2, 0.12, 1.2]} />
              <Mat color={PAL.koral} />
            </mesh>
          </group>
        )}
      </Pop3>

      {SUL.map((b, i) => item(b, SUL2[i], i, "s"))}
      {ENZ.map((b, i) => item(b, ENZ2[i], i, "e"))}

      {knifeOn && (
        <group position={[0, knifeY, 0]} rotation={[0, 0.6, 0]}>
          <mesh>
            <boxGeometry args={[0.14, 3, 2.6]} />
            <Mat color={PAL.krem} />
          </mesh>
          <mesh position={[0, 2.2, -1.0]}>
            <boxGeometry args={[0.3, 1.4, 0.5]} />
            <Mat color={PAL.koral} />
          </mesh>
        </group>
      )}

      {t >= p.tBreak &&
        Array.from({length: 8}).map((_, i) => {
          const a = (i * Math.PI) / 4 + random("sh" + i) * 0.5;
          const d = 1.2 + 2.4 * dust * (0.6 + 0.6 * random("sd" + i));
          const s = Math.max(1 - clamp((t - p.tBreak - 1.3) / 0.8), 0.0001);
          return (
            <mesh key={i} position={[Math.cos(a) * d, Math.sin(a) * d, 0.8 * Math.sin(i)]} scale={s} rotation={[t * 2 + i, t, 0]}>
              <octahedronGeometry args={[0.18, 0]} />
              <Mat color={PAL.krem} />
            </mesh>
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
        return (
          <mesh key={i} position={[px, py, z]} scale={s} rotation={[t + i, t * 0.7 + i, 0]}>
            <icosahedronGeometry args={[0.42, 0]} />
            <Mat color={PAL.koral} opacity={0.9} />
          </mesh>
        );
      })}
    </>
  );
};

/* ---------- adegan 5-8: mata ---------- */
const TEAR_X = [-0.9, 0.9, -0.4, 0.4, -1.5, 1.5];

const EyeStuff: React.FC<{tPop: number; tHit: number; tNerve: number; tTear: number; tWash: number; tShield: number}> = (p) => {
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
        <group rotation={[0.06 * Math.sin(t * 1.3), 0.18 * Math.sin(t * 0.9), rz]}>
          <mesh scale={[1.15, 1, 1]}>
            <icosahedronGeometry args={[2.1, 1]} />
            <Mat color={PAL.krem} />
          </mesh>
          <mesh position={[0, 0, 1.98]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.05, 1.05, 0.35, 10]} />
            <Mat color={PAL.teal} />
          </mesh>
          <mesh position={[0, 0, 2.0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 0.42, 8]} />
            <Mat color={PAL.ink} />
          </mesh>
          {Array.from({length: 8}).map((_, k) => {
            const a = (k / 8) * Math.PI * 2;
            const g = clamp((t - (p.tNerve + 0.07 * k)) / 0.3);
            const s = Math.max(g * (1 + 0.25 * Math.sin(t * 14 + k * 1.7)), 0.0001);
            return (
              <mesh key={k} position={[Math.cos(a) * 1.5, Math.sin(a) * 1.35, 1.7]} rotation={[0, 0, a - Math.PI / 2]} scale={s}>
                <coneGeometry args={[0.17, 0.6, 5]} />
                <Mat color={PAL.sun} />
              </mesh>
            );
          })}
        </group>
        <mesh position={[0, 0, 0.3]} scale={film}>
          <icosahedronGeometry args={[2.75, 1]} />
          <Mat color={PAL.teal} opacity={0.4} />
        </mesh>
        {TEAR_X.map((x, i) => {
          const t0 = p.tTear + 0.35 * i;
          if (t < t0) return null;
          const u = ((t - t0) % 2.4) / 2.4;
          return <Drop key={i} p={[x, -1.5 - 10 * u * u, 2.4]} s={Math.max(clamp((t - t0) / 0.25), 0.0001)} />;
        })}
      </Pop3>
      <Pop3 start={p.tShield} position={[40, 14, 0.3]}>
        <group rotation={[0, 0, t * 0.35]}>
          <mesh>
            <torusGeometry args={[2.75, 0.22, 6, 6]} />
            <Mat color={PAL.koral} />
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
    <mesh position={[40, lerp(y0, y1, ease.inOut(u)), 0.3]} scale={0.9 + 0.3 * Math.sin(u * Math.PI)}>
      <icosahedronGeometry args={[0.45, 0]} />
      <Mat color={color} />
    </mesh>
  );
};

const NerveBrain: React.FC<{tIn: number; tAlert: number; tDown: number; tTear: number}> = ({tIn, tAlert, tDown, tTear}) => {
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
        <mesh scale={Math.max(fade, 0.0001)}>
          <cylinderGeometry args={[0.14, 0.14, 7.3, 6]} />
          <Mat color={PAL.teal} />
        </mesh>
      </Pop3>
      <Pop3 start={tIn + 0.1} position={[40, 25 + 0.1 * Math.sin(t * 2), 0]}>
        <group scale={Math.max((1 + kick) * fade, 0.0001)}>
          <mesh position={[-0.9, 0, 0]} scale={[1, 0.9, 1.05]}>
            <icosahedronGeometry args={[1.5, 1]} />
            <Mat color={bc} />
          </mesh>
          <mesh position={[0.9, 0, 0]} scale={[1, 0.9, 1.05]}>
            <icosahedronGeometry args={[1.5, 1]} />
            <Mat color={bc} />
          </mesh>
          <mesh position={[0, -1.45, 0]}>
            <cylinderGeometry args={[0.45, 0.35, 1, 6]} />
            <Mat color={PAL.teal} />
          </mesh>
        </group>
      </Pop3>
      {dt >= 0 && t < tDown + 0.3 && (
        <Pop3 start={tAlert} position={[40, 27.65, 0.6]}>
          <group scale={0.75} rotation={[0, 0.3 * Math.sin(t * 6), 0]}>
            <mesh position={[0, 0.55, 0]}>
              <boxGeometry args={[0.45, 1.5, 0.45]} />
              <Mat color={PAL.sun} />
            </mesh>
            <mesh position={[0, -0.55, 0]}>
              <icosahedronGeometry args={[0.32, 1]} />
              <Mat color={PAL.sun} />
            </mesh>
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
    {t: 0, p: [0, 0.3, 14.5], l: [0, -0.6, 0]},
    {t: s2 - 0.55, p: [-1.2, 0.8, 12.5], l: [0, -0.4, 0]},
    {t: s2 - 0.05, p: [0, 0.1, 3.2], l: [0, 0, 0]},
    {t: s2 + 0.01, p: [40, 0.4, 14], l: [40, -0.4, 0]},
    {t: s3, p: [41.3, 0.5, 13.2], l: [40, -0.4, 0]},
    {t: sMix + 0.8, p: [38.8, 0.3, 12.4], l: [40, -0.3, 0]},
    {t: 18.1, p: [40, 0.4, 13.4], l: [40, -0.4, 0]},
    {t: 21.6, p: [38.9, 14.5, 14.5], l: [40, 13.5, 0]},
    {t: s6 - 0.1, p: [41.5, 14.7, 14], l: [40, 13.5, 0]},
    {t: sBrain + 0.25, p: [40, 25.2, 16.2], l: [40, 24.4, 0]},
    {t: s7 - 0.06, p: [38.6, 25.4, 15.4], l: [40, 24.4, 0]},
    {t: sTear, p: [40, 14.6, 14.2], l: [40, 13.5, 0]},
    {t: sNot + 0.6, p: [40.8, 14.7, 16.4], l: [40, 13.5, 0]},
    {t: sMemb + 1.1, p: [39.6, 14.9, 15.8], l: [40, 13.5, 0]},
  ];
  const cam = camAt(t, keys);

  return (
    <>
      <Scene3D bg={PAL.ink} fov={40} flat>
        <Rig fn={() => ({pos: cam.p, look: cam.l, fov: 40})} />
        <Onion tEnd={s2 + 0.3} tHurt={sHurt} />
        <OnionTears start={sCry} />
        <CellScene tIn={s2 + 0.02} tSul={sSul} tEnz={sEnz} tCut={s3} tBreak={sBreak} tMix={sMix} tGas={s4} tOut={sHit + 0.3} />
        <Gas tGas={s4 + 0.84} tWash={sWash} />
        <EyeStuff tPop={sUp + 0.2} tHit={sHit} tNerve={sNerve} tTear={sTear} tWash={sWash} tShield={sShield} />
        <NerveBrain tIn={s6 - 0.3} tAlert={sAlert} tDown={s7} tTear={sTear} />
        {[0, 1, 2].map((k) => (
          <Pulse key={"u" + k} t0={s6 + 0.3 * k} dur={1.85} y0={16.1} y1={23.5} color={PAL.sun} />
        ))}
        {[0, 1, 2].map((k) => (
          <Pulse key={"d" + k} t0={s7 + 0.15 * k} dur={1.3} y0={23.5} y1={16.1} color={PAL.koral} />
        ))}
      </Scene3D>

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
