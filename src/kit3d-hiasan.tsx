// HIASAN 3D: properti latar supaya adegan tidak terasa kosong.
// Semua memakai primitif dari kit3d (Kotak, Bola, Tabung, Lantai) + tekstur prosedural.
import React from "react";
import {random} from "remotion";
import * as THREE from "three";
import {PAL, useSec} from "./kit";
import {Bola, Kotak, Lantai, PBR, Pipa, Tabung, V3, useGaris, useTex} from "./kit3d";

/* ---------------------------------------------------------------- dinding */
export const Dinding: React.FC<{
  z?: number;
  x?: number;
  y?: number;
  lebar?: number;
  tinggi?: number;
  warna?: string;
  garis?: string[];
  rot?: V3;
}> = ({z = -9, x = 0, y = 6, lebar = 70, tinggi = 34, warna = "#e9dfcd", garis = ["#e2d6c1", "#efe6d5", "#dccfb8"], rot = [0, 0, 0]}) => {
  const tex = useTex(warna, garis, 700, 1.2, 2.4, 5, 31);
  return (
    <group position={[x, y, z]} rotation={rot}>
      <Lantai size={[lebar, tinggi]} color={warna} tex={tex} rot={[0, 0, 0]} />
      {/* papan pinggir bawah */}
      <Kotak pos={[0, -tinggi / 2 + 0.35, 0.14]} size={[lebar, 0.7, 0.26]} color="#d9c9ac" radius={0.08} rough={0.8} />
    </group>
  );
};

/* ---------------------------------------------------------------- debu halus */
export const Debu: React.FC<{n?: number; luas?: V3; warna?: string; y?: number; x?: number; z?: number}> = ({
  n = 22,
  luas = [14, 8, 8],
  warna = "#fff6e6",
  x = 0,
  y = 2,
  z = 0,
}) => {
  const t = useSec();
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const px = x + (random("dx" + i) - 0.5) * luas[0];
        const pz = z + (random("dz" + i) - 0.5) * luas[2];
        const py = y + ((random("dy" + i) * luas[1] + t * (0.08 + 0.06 * random("dv" + i))) % luas[1]) - luas[1] / 2;
        const s = 0.022 + 0.03 * random("ds" + i);
        return <Bola key={i} pos={[px, py, pz]} r={s} color={warna} rough={0.4} opacity={0.3} />;
      })}
    </>
  );
};

/* ---------------------------------------------------------------- tanaman pot */
export const Tanaman: React.FC<{pos?: V3; skala?: number; pot?: string; daun?: string}> = ({pos = [0, 0, 0], skala = 1, pot = "#d98a5f", daun = "#3f8f5f"}) => {
  const t = useSec();
  const goyang = Math.sin(t * 0.7 + pos[0]) * 0.04;
  return (
    <group position={pos} scale={skala}>
      <Tabung pos={[0, 0.55, 0]} r0={0.52} r1={0.7} h={1.1} color={pot} seg={28} rough={0.7} />
      <Tabung pos={[0, 1.12, 0]} r0={0.72} r1={0.72} h={0.12} color="#c47a52" seg={28} rough={0.6} />
      <group position={[0, 1.05, 0]} rotation={[0, 0, goyang]}>
        {Array.from({length: 7}).map((_, i) => {
          const a = (i / 7) * Math.PI * 2;
          const r = 0.32 + 0.18 * random("lr" + i);
          return (
            <group key={i} position={[Math.cos(a) * r, 0.5 + 0.35 * random("lh" + i), Math.sin(a) * r]} rotation={[0.5 * Math.sin(a), a, 0.55 * Math.cos(a)]}>
              <Bola r={1} scale={[0.16, 0.85 + 0.3 * random("ls" + i), 0.16]} color={i % 3 === 0 ? "#4fa06a" : daun} rough={0.55} />
            </group>
          );
        })}
        <Bola pos={[0, 0.95, 0]} r={0.34} color="#59ab72" rough={0.5} />
      </group>
      <Tabung pos={[0, 0.02, 0]} r0={0.62} r1={0.62} h={0.06} color="#b06a44" seg={24} rough={0.8} />
    </group>
  );
};

/* ---------------------------------------------------------------- bantal */
export const Bantal: React.FC<{pos?: V3; size?: V3; warna?: string; rot?: V3}> = ({pos = [0, 0, 0], size = [2.4, 0.7, 2], warna = "#f6a6b2", rot = [0, 0, 0]}) => (
  <Kotak pos={pos} size={size} color={warna} radius={0.34} rot={rot} rough={0.75} />
);

/* ---------------------------------------------------------------- buku bertumpuk */
export const Buku: React.FC<{pos?: V3; warna?: string[]; rot?: number}> = ({pos = [0, 0, 0], warna = ["#1FA99B", "#FF6B5B", "#FFC145"], rot = 0.25}) => (
  <group position={pos} rotation={[0, rot, 0]}>
    {warna.map((c, i) => (
      <Kotak key={i} pos={[0.05 * i, i * 0.2, -0.04 * i]} size={[1.7 - 0.08 * i, 0.2, 1.15]} color={c} radius={0.04} rot={[0, 0.12 * i, 0]} rough={0.75} />
    ))}
  </group>
);

/* ---------------------------------------------------------------- bingkai dinding */
export const Bingkai: React.FC<{pos?: V3; size?: [number, number]; warna?: string; isi?: string; rotZ?: number}> = ({
  pos = [0, 0, 0],
  size = [2, 2.6],
  warna = "#fff4e0",
  isi = "#7ec4b8",
  rotZ = 0,
}) => (
  <group position={pos} rotation={[0, 0, rotZ]}>
    <Kotak size={[size[0], size[1], 0.14]} color={warna} radius={0.05} rough={0.8} />
    <Kotak pos={[0, 0, 0.09]} size={[size[0] - 0.32, size[1] - 0.32, 0.05]} color={isi} radius={0.02} rough={0.9} />
    <Kotak pos={[0, -size[1] / 2 + 0.1, 0.16]} size={[size[0] - 0.5, 0.12, 0.05]} color="#d8c9ae" radius={0.02} rough={0.9} />
  </group>
);

/* ---------------------------------------------------------------- lampu gantung */
export const Lampu: React.FC<{pos?: V3; warna?: string}> = ({pos = [0, 6, -4], warna = "#FFC145"}) => (
  <group position={pos}>
    <Tabung pos={[0, 1.9, 0]} r0={0.03} r1={0.03} h={3.6} color="#b9ac99" seg={10} rough={0.6} />
    <Tabung pos={[0, 0, 0]} r0={1.05} r1={0.2} h={1.0} color={warna} seg={30} rough={0.5} />
    <mesh position={[0, -0.42, 0]} castShadow>
      <sphereGeometry args={[0.3, 24, 18]} />
      <meshStandardMaterial color="#fff6e6" roughness={0.2} emissive="#ffd88a" emissiveIntensity={1.2} />
    </mesh>
  </group>
);

/* ---------------------------------------------------------------- mangkuk + isi */
export const Mangkuk: React.FC<{pos?: V3; warna?: string; isi?: string}> = ({pos = [0, 0, 0], warna = "#fff4e0", isi = "#6fb67a"}) => (
  <group position={pos}>
    <Tabung pos={[0, 0.24, 0]} r0={0.55} r1={0.92} h={0.5} color={warna} seg={32} rough={0.45} />
    <Tabung pos={[0, 0.5, 0]} r0={0.86} r1={0.86} h={0.06} color="#efe2c8" seg={32} rough={0.6} />
    {Array.from({length: 5}).map((_, i) => {
      const a = (i / 5) * Math.PI * 2;
      return (
        <Tabung
          key={i}
          pos={[Math.cos(a) * 0.28, 0.58, Math.sin(a) * 0.28]}
          r0={0.06}
          r1={0.02}
          h={0.5}
          rot={[0.5 * Math.cos(a), a, 0.5 * Math.sin(a)]}
          color={isi}
          seg={10}
          rough={0.6}
        />
      );
    })}
  </group>
);

/* ---------------------------------------------------------------- botol */
export const Botol: React.FC<{pos?: V3; warna?: string; tutup?: string; tinggi?: number}> = ({pos = [0, 0, 0], warna = "#cfe0a8", tutup = "#8a5c34", tinggi = 1.5}) => (
  <group position={pos}>
    <Tabung pos={[0, tinggi / 2, 0]} r0={0.32} r1={0.3} h={tinggi} color={warna} seg={28} rough={0.25} />
    <Tabung pos={[0, tinggi + 0.16, 0]} r0={0.16} r1={0.16} h={0.34} color={warna} seg={24} rough={0.3} />
    <Tabung pos={[0, tinggi + 0.38, 0]} r0={0.19} r1={0.19} h={0.14} color={tutup} seg={24} rough={0.7} />
    <Kotak pos={[0, tinggi * 0.55, 0.3]} size={[0.5, 0.5, 0.02]} color="#fff4e0" radius={0.02} rough={0.9} />
  </group>
);

/* ---------------------------------------------------------------- kain lap */
export const Kain: React.FC<{pos?: V3; warna?: string; rot?: V3; size?: V3}> = ({pos = [0, 0, 0], warna = "#ffdca8", rot = [0, 0.4, 0], size = [2.4, 0.12, 1.7]}) => (
  <group position={pos} rotation={rot}>
    <Kotak size={size} color={warna} radius={0.05} rough={0.9} />
    <Kotak pos={[0.1, size[1] / 2 + 0.02, 0.05]} size={[size[0] * 0.7, 0.06, size[2] * 0.6]} color="#f2c88f" radius={0.03} rough={0.95} />
  </group>
);

/* ---------------------------------------------------------------- bawang kecil di meja */
export const BawangKecil: React.FC<{pos?: V3; r?: number; rot?: V3}> = ({pos = [0, 0, 0], r = 0.4, rot = [0, 0, 0]}) => {
  const kulit = useGaris("#F6A6B2", ["#e88f9d", "#ffc6cd", "#d97c8c"], 90, 3, 12);
  return (
    <group position={pos} rotation={rot}>
      <Bola r={r} scale={[1, 1.12, 1]} color="#F6A6B2" tex={kulit} rough={0.55} />
      <Tabung pos={[0, r * 1.18, 0]} r0={r * 0.28} r1={0.02} h={r * 0.5} color="#FFE6BD" seg={14} rough={0.6} />
      <Tabung pos={[0, -r * 1.05, 0]} r0={r * 0.16} r1={r * 0.1} h={r * 0.22} color="#e4cba0" seg={10} rough={0.7} />
    </group>
  );
};

/* ---------------------------------------------------------------- uap / asap tipis */
export const Uap: React.FC<{pos?: V3; warna?: string; n?: number}> = ({pos = [0, 0, 0], warna = "#ffffff", n = 9}) => {
  const t = useSec();
  return (
    <group position={pos}>
      {Array.from({length: n}).map((_, i) => {
        const u = (t * 0.28 + random("up" + i)) % 1;
        const s = Math.max(0.12 * (1 - u), 0.0001);
        return (
          <Bola
            key={i}
            pos={[Math.sin(u * 5 + i) * 0.3, u * 3.2, Math.cos(u * 4 + i) * 0.2]}
            r={s * (0.8 + 0.6 * random("us" + i))}
            color={warna}
            rough={0.4}
            opacity={0.35 * (1 - u)}
          />
        );
      })}
    </group>
  );
};

/* ---------------------------------------------------------------- rak dinding isi toples */
export const Rak: React.FC<{pos?: V3; lebar?: number}> = ({pos = [0, 0, 0], lebar = 4}) => (
  <group position={pos}>
    <Kotak size={[lebar, 0.14, 0.9]} color="#c08f5c" radius={0.04} rough={0.8} />
    {[-1.2, 0, 1.2].map((x, i) => (
      <group key={i} position={[x * (lebar / 4), 0.5, 0]}>
        <Tabung pos={[0, 0.02, 0]} r0={0.3} r1={0.3} h={0.9} color="#d8ece6" seg={22} rough={0.2} opacity={0.85} />
        <Tabung pos={[0, 0.5, 0]} r0={0.32} r1={0.32} h={0.12} color="#b98a5a" seg={22} rough={0.7} />
        <Tabung pos={[0, 0.02, 0]} r0={0.24} r1={0.24} h={0.5} color={["#ffdca8", "#f6a6b2", "#cfe0a8"][i]} seg={18} rough={0.6} />
      </group>
    ))}
  </group>
);

/* ---------------------------------------------------------------- rak/meja lab + alat */
export const MejaLab: React.FC<{pos?: V3; lebar?: number}> = ({pos = [0, 0, 0], lebar = 9}) => (
  <group position={pos}>
    <Kotak size={[lebar, 0.3, 3.4]} color="#e4ecea" radius={0.06} rough={0.5} />
    <Kotak pos={[0, -0.9, 0]} size={[lebar - 0.4, 1.5, 3]} color="#cfe0dd" radius={0.05} rough={0.7} />
    {[-2.2, 0, 2.2].map((x, i) => (
      <group key={i} position={[x, 0.55, 0]}>
        <Tabung pos={[0, 0, 0]} r0={0.34} r1={0.42} h={0.9} color="#dff2ee" seg={24} rough={0.15} opacity={0.8} />
        <Tabung pos={[0, -0.12, 0]} r0={0.3} r1={0.3} h={0.5} color={["#7fd1c4", "#ffd98a", "#f6a6b2"][i]} seg={20} rough={0.3} />
      </group>
    ))}
    <Pipa a={[-lebar / 2 + 0.6, 0.4, -1.2]} b={[-lebar / 2 + 0.6, 3.2, -1.2]} r={0.09} color="#b9c6cb" />
  </group>
);

/* ---------------------------------------------------------------- tokoh channel */
/**
 * Karakter tetap Nyasar Lab. Selalu bentuk yang sama: badan jaket teal, celana ink,
 * topi kuning, tanpa wajah. Tinggi total ±1,73 satuan dunia (meter), jadi bisa dipakai
 * sebagai pembanding ukuran. Jangan mengubah proporsinya per video.
 */
export const Tokoh: React.FC<{
  pos?: V3;
  rot?: number; // hadap, radian. 0 = menghadap kamera (+z).
  skala?: number;
  jaket?: string;
  celana?: string;
  topi?: string;
  kulit?: string;
  diam?: boolean; // matikan napas dan ayunan (untuk adegan yang butuh tokoh kaku)
  langkah?: number; // 0 = diam, 1 = jalan penuh. Ayunkan kaki dan lengan.
  tunjuk?: number; // 0 = lengan turun, 1 = lengan kanan menunjuk ke depan.
}> = ({pos = [0, 0, 0], rot = 0, skala = 1, jaket = PAL.teal, celana = PAL.ink, topi = PAL.sun, kulit = "#F0C6A0", diam = false, langkah = 0, tunjuk = 0}) => {
  const t = useSec();
  const jalan = diam ? 0 : Math.max(langkah, 0);
  const tunjukNaik = Math.min(Math.max(tunjuk, 0), 1);
  const napas = diam || jalan > 0.01 ? 0 : 0.008 * Math.sin(t * 1.7);
  const goyang = diam ? 0 : 0.018 * Math.sin(t * 0.9);
  const ayun = diam ? 0 : 0.05 * Math.sin(t * 1.7);
  const kaki = 0.42 * jalan * Math.sin(t * 7.4);
  const lenganAyun = -0.32 * jalan * Math.sin(t * 7.4);
  // Langkah kecil naik-turun supaya badan ikut terangkat saat kaki diayun.
  const naik = 0.03 * jalan * Math.abs(Math.sin(t * 7.4));
  return (
    <group position={[pos[0], pos[1] + napas + naik, pos[2]]} rotation={[0, rot, goyang]} scale={skala}>
      {/* kaki + sepatu, berayun dari pinggul */}
      {[-1, 1].map((s) => (
        <group key={"kaki" + s} position={[0.115 * s, 0.72, 0]} rotation={[kaki * s, 0, 0]}>
          <Tabung pos={[0, -0.36, 0]} r0={0.075} r1={0.085} h={0.64} color={celana} rough={0.85} seg={18} />
          <Kotak pos={[0, -0.67, 0.05]} size={[0.17, 0.1, 0.3]} color="#F2E7D2" radius={0.04} rough={0.75} />
        </group>
      ))}
      {/* pinggul */}
      <Kotak pos={[0, 0.72, 0]} size={[0.34, 0.16, 0.24]} color={celana} radius={0.06} rough={0.85} />
      {/* badan: jaket teal, ciri utama tokoh */}
      <Kotak pos={[0, 1.02, 0]} size={[0.44, 0.54, 0.27]} color={jaket} radius={0.13} rough={0.6} />
      {/* kerah */}
      <Kotak pos={[0, 1.3, 0]} size={[0.3, 0.07, 0.22]} color={jaket} radius={0.04} rough={0.6} />
      {/* lengan + tangan, tanpa jari */}
      {[-1, 1].map((s) => {
        // Lengan kanan (s = 1) dipakai untuk menunjuk; lengan kiri tetap berayun.
        const menunjuk = s === 1 ? tunjukNaik : 0;
        const ayunan = lenganAyun * s * (1 - menunjuk);
        return (
          <group
            key={"lengan" + s}
            position={[0.27 * s, 1.04, 0]}
            rotation={[-0.55 * menunjuk + ayunan, 0, (0.07 + ayun * (1 - menunjuk)) * s + 1.15 * menunjuk * s]}
          >
            <Tabung pos={[0, -0.22, 0]} r0={0.062} r1={0.07} h={0.44} color={jaket} rough={0.6} seg={16} />
            <Bola pos={[0, -0.47, 0]} r={0.062} color={kulit} rough={0.7} />
          </group>
        );
      })}
      {/* leher + kepala tanpa wajah */}
      <Tabung pos={[0, 1.35, 0]} r0={0.055} r1={0.06} h={0.1} color={kulit} rough={0.7} seg={14} />
      <Bola pos={[0, 1.48, 0]} r={0.15} scale={[1, 1.06, 0.98]} color={kulit} rough={0.62} />
      {/* topi kuning: ciri kedua, pengganti wajah supaya arah pandang tetap jelas */}
      <Tabung pos={[0, 1.6, 0]} r0={0.165} r1={0.135} h={0.11} color={topi} rough={0.5} seg={24} />
      <Bola pos={[0, 1.655, 0]} r={0.135} scale={[1, 0.45, 1]} color={topi} rough={0.5} />
      <Kotak pos={[0, 1.585, 0.17]} size={[0.26, 0.03, 0.18]} color={topi} radius={0.02} rough={0.45} />
    </group>
  );
};

/* ---------------------------------------------------------------- bola mainan */
export const BolaMainan: React.FC<{pos?: V3; r?: number; warna?: string}> = ({pos = [0, 0, 0], r = 0.42, warna = "#FFC145"}) => (
  <Bola pos={pos} r={r} color={warna} rough={0.35} />
);

/* ================================================================ TEKSTUR HD
 * Pola nyata (genteng, ubin, plester, rumput) digambar di kanvas 512 px lalu diulang.
 * Ini yang membuat permukaan terbaca seperti render Blender, bukan warna plastik datar.
 */
const rnd = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const kanvas = (base: string, isi: (g: CanvasRenderingContext2D, r: () => number) => void, repeat = 2, seed = 5) => {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  isi(g, rnd(seed));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
};

/** Genteng tanah liat: baris melengkung dengan bayangan dan bercak warna. */
export const useAtap = (base = "#b9553b", gelap = "#9c4530", terang = "#cc6a4d", repeat = 3, seed = 17) =>
  React.useMemo(
    () =>
      kanvas(
        base,
        (g, r) => {
          const rows = 10;
          const h = 512 / rows;
          for (let y = 0; y < rows; y++) {
            const off = (y % 2) * 0.5;
            for (let x = -1; x < 9; x++) {
              const w = 512 / 8;
              const px = (x + off) * w;
              const tint = r();
              g.fillStyle = tint < 0.33 ? gelap : tint > 0.7 ? terang : base;
              g.beginPath();
              g.roundRect(px + 1.5, y * h + 1.5, w - 3, h - 3, [2, 2, 9, 9]);
              g.fill();
              // bayangan bawah genteng + kilau atas
              const gr = g.createLinearGradient(0, y * h, 0, y * h + h);
              gr.addColorStop(0, "rgba(255,235,220,0.22)");
              gr.addColorStop(0.55, "rgba(0,0,0,0)");
              gr.addColorStop(1, "rgba(60,20,10,0.35)");
              g.fillStyle = gr;
              g.fillRect(px + 1.5, y * h + 1.5, w - 3, h - 3);
            }
          }
          for (let i = 0; i < 900; i++) {
            g.fillStyle = r() > 0.5 ? "rgba(255,220,200,0.10)" : "rgba(60,25,15,0.12)";
            g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2);
          }
        },
        repeat,
        seed
      ),
    [base, gelap, terang, repeat, seed]
  );

/** Ubin lantai: kotak besar dengan nat dan bercak halus. */
export const useUbin = (base = "#e7dcc5", nat = "#c3b79d", repeat = 4, seed = 29) =>
  React.useMemo(
    () =>
      kanvas(
        base,
        (g, r) => {
          const n = 4;
          const s = 512 / n;
          for (let y = 0; y < n; y++) {
            for (let x = 0; x < n; x++) {
              const v = r();
              g.fillStyle = v < 0.3 ? "#ded2b8" : v > 0.75 ? "#f0e7d3" : base;
              g.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
              for (let i = 0; i < 40; i++) {
                g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.16)" : "rgba(140,125,100,0.10)";
                g.fillRect(x * s + r() * s, y * s + r() * s, 1 + r() * 3, 1 + r() * 3);
              }
            }
          }
          g.strokeStyle = nat;
          g.lineWidth = 4;
          for (let i = 0; i <= n; i++) {
            g.beginPath();
            g.moveTo(i * s, 0);
            g.lineTo(i * s, 512);
            g.moveTo(0, i * s);
            g.lineTo(512, i * s);
            g.stroke();
          }
        },
        repeat,
        seed
      ),
    [base, nat, repeat, seed]
  );

/** Plester dinding: butiran halus, sedikit noda dan goresan vertikal. */
export const usePlester = (base = "#e9dfcb", noda = "#d8ccb4", repeat = 2, seed = 37) =>
  React.useMemo(
    () =>
      kanvas(
        base,
        (g, r) => {
          for (let i = 0; i < 2600; i++) {
            g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.18)" : "rgba(120,105,80,0.12)";
            g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
          }
          for (let i = 0; i < 12; i++) {
            g.globalAlpha = 0.05 + r() * 0.06;
            g.fillStyle = noda;
            const x = r() * 512;
            g.fillRect(x, 0, 8 + r() * 40, 512);
          }
          g.globalAlpha = 1;
        },
        repeat,
        seed
      ),
    [base, noda, repeat, seed]
  );

/** Rumput: helai pendek rapat, bukan bintik. */
export const useRumput = (base = "#6f9b3e", repeat = 6, seed = 43) =>
  React.useMemo(
    () =>
      kanvas(
        base,
        (g, r) => {
          const warna = ["#7cab46", "#638c33", "#87b851", "#587f2c", "#93c25c"];
          for (let i = 0; i < 9000; i++) {
            g.strokeStyle = warna[Math.floor(r() * warna.length)];
            g.lineWidth = 0.8 + r() * 1.3;
            const x = r() * 512;
            const y = r() * 512;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 6);
            g.stroke();
          }
        },
        repeat,
        seed
      ),
    [base, repeat, seed]
  );

/* ================================================================ RUMAH, POHON, AWAN, MOTOR */

/** Prisma segitiga (dipakai untuk dinding segitiga di bawah atap pelana). */
export const Prisma: React.FC<{pos?: V3; size: V3; color: string; tex?: THREE.Texture | null; rot?: V3}> = ({
  pos = [0, 0, 0],
  size,
  color,
  tex = null,
  rot = [0, 0, 0],
}) => {
  const geo = React.useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-size[0] / 2, 0);
    s.lineTo(size[0] / 2, 0);
    s.lineTo(0, size[1]);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: size[2], bevelEnabled: false});
    g.translate(0, 0, -size[2] / 2);
    return g;
  }, [size[0], size[1], size[2]]);
  return (
    <mesh geometry={geo} position={pos} rotation={rot} castShadow receiveShadow>
      <PBR color={color} map={tex} />
    </mesh>
  );
};

/** Awan lembut: beberapa bola pipih. Taruh jauh di belakang, tanpa bayangan. */
export const Awan: React.FC<{pos?: V3; skala?: number; n?: number; warna?: string; opacity?: number}> = ({
  pos = [0, 18, -34],
  skala = 1,
  n = 5,
  warna = "#ffffff",
  opacity = 0.95,
}) => (
  <group position={pos} scale={skala}>
    {Array.from({length: n}).map((_, i) => {
      const x = (i - (n - 1) / 2) * 1.5;
      return (
        <Bola
          key={i}
          pos={[x, 0.4 * Math.sin(i * 1.7), 0.4 * Math.cos(i * 2.1)]}
          r={1.5 + random("aw" + i) * 0.9}
          scale={[1.5, 0.55, 1.1]}
          color={warna}
          rough={1}
          opacity={opacity}
          shadow={false}
        />
      );
    })}
  </group>
);

/** Pohon rimbun bergaya screenshot: batang kurus bercabang, tajuk bergerombol. */
export const PohonRimbun: React.FC<{pos?: V3; skala?: number; daun?: string}> = ({pos = [0, 0, 0], skala = 1, daun = "#4f7a35"}) => (
  <group position={pos} scale={skala}>
    <Tabung pos={[0, 1.5, 0]} r0={0.17} r1={0.11} h={3.0} color="#6b5140" seg={14} rough={0.95} />
    <Pipa a={[0, 2.5, 0]} b={[-0.95, 3.5, 0.2]} r={0.07} color="#6b5140" />
    <Pipa a={[0, 2.6, 0]} b={[0.9, 3.6, -0.15]} r={0.07} color="#6b5140" />
    <Pipa a={[0, 2.8, 0]} b={[0.1, 4.0, 0.35]} r={0.06} color="#6b5140" />
    {[
      [-1.15, 3.65, 0.2, 1.0],
      [1.05, 3.75, -0.15, 1.05],
      [0.15, 4.25, 0.35, 1.15],
      [-0.45, 4.0, -0.3, 0.85],
      [0.55, 4.35, -0.2, 0.8],
    ].map((q, i) => (
      <Bola
        key={i}
        pos={[q[0], q[1], q[2]]}
        r={q[3]}
        scale={[1.15, 0.85, 1.05]}
        color={i % 2 ? "#5b8a3c" : daun}
        rough={0.95}
      />
    ))}
  </group>
);

/**
 * Rumah kampung beratap genteng, dilihat dari halaman (gaya screenshot).
 * `pos` = titik tengah alas rumah di tanah. Lebar mengikuti sumbu x lokal.
 */
export const Rumah: React.FC<{
  pos?: V3;
  rot?: number;
  lebar?: number;
  dalam?: number;
  tinggi?: number;
  dinding?: string;
  atap?: string;
  pintu?: string;
  skala?: number;
}> = ({pos = [0, 0, 0], rot = 0, lebar = 7, dalam = 4.4, tinggi = 2.9, dinding = "#e9dfcb", atap = "#b9553b", pintu = "#f4efe4", skala = 1}) => {
  const plester = usePlester(dinding, "#d3c6ad", 7, 51);
  const genteng = useAtap(atap, "#9c4530", "#cc6a4d", 6, 17);
  const hw = lebar / 2 + 0.55;
  const rise = lebar * 0.225;
  const ang = Math.atan2(rise, hw);
  const slab = Math.hypot(hw, rise);
  return (
    <group position={pos} rotation={[0, rot, 0]} scale={skala}>
      {/* alas + badan rumah */}
      <Kotak pos={[0, 0.1, 0]} size={[lebar + 0.3, 0.2, dalam + 0.2]} color="#cfc7b6" radius={0.04} rough={0.95} />
      <Kotak pos={[0, tinggi / 2 + 0.2, 0]} size={[lebar, tinggi, dalam]} color={dinding} tex={plester} radius={0.03} rough={0.92} />
      {/* atap pelana: dua bidang genteng + bubungan putih */}
      <Kotak pos={[-hw / 2, tinggi + 0.2 + rise / 2, 0]} size={[slab, 0.18, dalam + 1.1]} color={atap} tex={genteng} radius={0.03} rot={[0, 0, ang]} rough={0.85} />
      <Kotak pos={[hw / 2, tinggi + 0.2 + rise / 2, 0]} size={[slab, 0.18, dalam + 1.1]} color={atap} tex={genteng} radius={0.03} rot={[0, 0, -ang]} rough={0.85} />
      <Kotak pos={[0, tinggi + 0.2 + rise + 0.04, 0]} size={[0.55, 0.16, dalam + 1.12]} color="#f2ece0" radius={0.05} rough={0.7} />
      <Kotak pos={[-hw, tinggi + 0.16, 0]} size={[0.12, 0.3, dalam + 1.1]} color="#f2ece0" radius={0.03} rough={0.7} />
      <Kotak pos={[hw, tinggi + 0.16, 0]} size={[0.12, 0.3, dalam + 1.1]} color="#f2ece0" radius={0.03} rough={0.7} />
      {/* dinding segitiga di depan dan belakang, tepat di bawah bubungan */}
      <Prisma pos={[0, tinggi + 0.2, dalam / 2 - 0.06]} size={[lebar, rise, 0.12]} color={dinding} tex={plester} />
      <Prisma pos={[0, tinggi + 0.2, -dalam / 2 + 0.06]} size={[lebar, rise, 0.12]} color={dinding} tex={plester} />
      {/* pintu + kusen + gagang */}
      <Kotak pos={[-lebar * 0.26, 1.25, dalam / 2 + 0.04]} size={[1.16, 2.12, 0.1]} color="#b9ad96" radius={0.02} rough={0.8} />
      <Kotak pos={[-lebar * 0.26, 1.22, dalam / 2 + 0.1]} size={[1.0, 2.0, 0.08]} color={pintu} radius={0.02} rough={0.55} />
      <Bola pos={[-lebar * 0.26 + 0.34, 1.12, dalam / 2 + 0.18]} r={0.045} color={PAL.sun} rough={0.3} metal={0.6} />
      {/* jendela: kusen putih + kaca gelap + palang */}
      <Kotak pos={[lebar * 0.25, 1.85, dalam / 2 + 0.04]} size={[1.7, 1.34, 0.1]} color="#f7f2e6" radius={0.02} rough={0.7} />
      <Kotak pos={[lebar * 0.25, 1.85, dalam / 2 + 0.1]} size={[1.46, 1.12, 0.06]} color="#3d4a52" radius={0.01} rough={0.25} metal={0.2} />
      <Kotak pos={[lebar * 0.25, 1.85, dalam / 2 + 0.14]} size={[0.06, 1.12, 0.04]} color="#f7f2e6" />
      <Kotak pos={[lebar * 0.25, 1.85, dalam / 2 + 0.14]} size={[1.46, 0.06, 0.04]} color="#f7f2e6" />
      {/* lampu teras hangat */}
      <mesh position={[-lebar * 0.26 + 0.86, 2.32, dalam / 2 + 0.14]}>
        <sphereGeometry args={[0.1, 18, 14]} />
        <meshStandardMaterial color="#fff6e0" emissive="#ffd48a" emissiveIntensity={1.6} roughness={0.3} />
      </mesh>
      {/* talang + pipa kecil di sudut */}
      <Pipa a={[hw - 0.2, tinggi + 0.05, dalam / 2 + 0.5]} b={[hw - 0.2, 0.2, dalam / 2 + 0.5]} r={0.055} color="#efe8da" />
    </group>
  );
};

/** Pagar beton rendah dengan tiang dan tutup. */
export const Pagar: React.FC<{pos?: V3; panjang?: number; rot?: number; tinggi?: number; warna?: string}> = ({
  pos = [0, 0, 0],
  panjang = 8,
  rot = 0,
  tinggi = 0.9,
  warna = "#ddd2bd",
}) => {
  const plester = usePlester(warna, "#c9bda6", 2, 63);
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <Kotak pos={[0, tinggi / 2, 0]} size={[panjang, tinggi, 0.22]} color={warna} tex={plester} radius={0.03} rough={0.9} />
      <Kotak pos={[0, tinggi + 0.06, 0]} size={[panjang + 0.1, 0.12, 0.34]} color="#efe7d6" radius={0.03} rough={0.8} />
      {[-panjang / 2, panjang / 2].map((x, i) => (
        <Kotak key={i} pos={[x, (tinggi + 0.3) / 2, 0]} size={[0.36, tinggi + 0.4, 0.36]} color="#e5dac4" radius={0.04} rough={0.85} />
      ))}
    </group>
  );
};

/** Motor matik biru muda seperti di screenshot. */
export const Sekuter: React.FC<{pos?: V3; rot?: number; warna?: string}> = ({pos = [0, 0, 0], rot = 0, warna = "#6fb9d8"}) => (
  <group position={pos} rotation={[0, rot, 0]}>
    {[-0.72, 0.72].map((z, i) => (
      <group key={i} position={[0, 0.3, z]} rotation={[0, 0, Math.PI / 2]}>
        <Tabung r0={0.3} r1={0.3} h={0.13} color="#23232b" seg={28} rough={0.85} />
        <Tabung pos={[0, 0.07, 0]} r0={0.16} r1={0.16} h={0.03} color="#b9bec6" seg={24} rough={0.35} metal={0.5} />
      </group>
    ))}
    <Kotak pos={[0, 0.34, 0]} size={[0.42, 0.1, 1.3]} color="#3a3a44" radius={0.04} rough={0.8} />
    <Kotak pos={[0, 0.62, -0.18]} size={[0.42, 0.46, 0.95]} color={warna} radius={0.16} rough={0.35} />
    <Kotak pos={[0, 0.82, 0.62]} size={[0.46, 0.82, 0.2]} color={warna} radius={0.12} rot={[-0.18, 0, 0]} rough={0.35} />
    <Kotak pos={[0, 0.92, -0.3]} size={[0.4, 0.16, 0.68]} color="#2c2c34" radius={0.06} rot={[-0.06, 0, 0]} rough={0.75} />
    <Pipa a={[0, 0.98, 0.66]} b={[0, 1.06, 0.72]} r={0.05} color="#9aa3aa" />
    <Pipa a={[-0.3, 1.06, 0.72]} b={[0.3, 1.06, 0.72]} r={0.035} color="#2c2c34" />
    <Pipa a={[-0.3, 1.06, 0.72]} b={[-0.38, 1.0, 0.66]} r={0.035} color="#2c2c34" />
    <Pipa a={[0.3, 1.06, 0.72]} b={[0.38, 1.0, 0.66]} r={0.035} color="#2c2c34" />
    <Bola pos={[0, 0.98, 0.86]} r={0.11} color="#fff3cf" rough={0.25} />
    <Kotak pos={[0, 1.06, -0.62]} size={[0.36, 0.16, 0.34]} color="#5b5b66" radius={0.05} rough={0.7} />
    <Pipa a={[0.18, 0.36, -0.1]} b={[0.3, 0.05, 0.05]} r={0.03} color="#8d949a" />
  </group>
);
