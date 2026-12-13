// HIASAN 3D: properti netral supaya adegan tidak terasa kosong.
// Semua memakai primitif dari kit3d (Kotak, Bola, Tabung, Lantai).
// Isinya sengaja netral: bukan perabot khas video lama, supaya bentuk baru bebas dipilih.
import React from "react";
import {random} from "remotion";
import {useSec} from "./kit";
import {Bola, Kotak, Lantai, Tabung, V3, useTex} from "./kit3d";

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
export const Tanaman: React.FC<{pos?: V3; skala?: number; pot?: string; daun?: string}> = ({pos = [0, 0, 0], skala = 1, pot = "#B07050", daun = "#4E6B45"}) => {
  const t = useSec();
  const goyang = Math.sin(t * 0.7 + pos[0]) * 0.04;
  return (
    <group position={pos} scale={skala}>
      <Tabung pos={[0, 0.55, 0]} r0={0.52} r1={0.7} h={1.1} color={pot} seg={28} rough={0.7} />
      <Tabung pos={[0, 1.12, 0]} r0={0.72} r1={0.72} h={0.12} color={pot} seg={28} rough={0.6} />
      <group position={[0, 1.05, 0]} rotation={[0, 0, goyang]}>
        {Array.from({length: 7}).map((_, i) => {
          const a = (i / 7) * Math.PI * 2;
          const r = 0.32 + 0.18 * random("lr" + i);
          return (
            <group key={i} position={[Math.cos(a) * r, 0.5 + 0.35 * random("lh" + i), Math.sin(a) * r]} rotation={[0.5 * Math.sin(a), a, 0.55 * Math.cos(a)]}>
              <Bola r={1} scale={[0.16, 0.85 + 0.3 * random("ls" + i), 0.16]} color={daun} rough={0.55} />
            </group>
          );
        })}
        <Bola pos={[0, 0.95, 0]} r={0.34} color={daun} rough={0.5} />
      </group>
    </group>
  );
};

/* ---------------------------------------------------------------- bantal */
export const Bantal: React.FC<{pos?: V3; size?: V3; warna?: string; rot?: V3}> = ({pos = [0, 0, 0], size = [2.4, 0.7, 2], warna = "#D8CBB4", rot = [0, 0, 0]}) => (
  <Kotak pos={pos} size={size} color={warna} radius={0.34} rot={rot} rough={0.75} />
);

/* ---------------------------------------------------------------- buku bertumpuk */
export const Buku: React.FC<{pos?: V3; warna?: string[]; rot?: number}> = ({pos = [0, 0, 0], warna = ["#8C6A4A", "#B4543A", "#C9B08A"], rot = 0.25}) => (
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
  warna = "#EFE6D5",
  isi = "#9DAE9A",
  rotZ = 0,
}) => (
  <group position={pos} rotation={[0, 0, rotZ]}>
    <Kotak size={[size[0], size[1], 0.14]} color={warna} radius={0.05} rough={0.8} />
    <Kotak pos={[0, 0, 0.09]} size={[size[0] - 0.32, size[1] - 0.32, 0.05]} color={isi} radius={0.02} rough={0.9} />
    <Kotak pos={[0, -size[1] / 2 + 0.1, 0.16]} size={[size[0] - 0.5, 0.12, 0.05]} color="#d8c9ae" radius={0.02} rough={0.9} />
  </group>
);

/* ---------------------------------------------------------------- lampu gantung */
export const Lampu: React.FC<{pos?: V3; warna?: string}> = ({pos = [0, 6, -4], warna = "#E3A33A"}) => (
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
export const Mangkuk: React.FC<{pos?: V3; warna?: string; isi?: string}> = ({pos = [0, 0, 0], warna = "#EFE6D5", isi = "#7C8F5E"}) => (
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
export const Botol: React.FC<{pos?: V3; warna?: string; tutup?: string; tinggi?: number}> = ({pos = [0, 0, 0], warna = "#CFD3B8", tutup = "#6B4A32", tinggi = 1.5}) => (
  <group position={pos}>
    <Tabung pos={[0, tinggi / 2, 0]} r0={0.32} r1={0.3} h={tinggi} color={warna} seg={28} rough={0.25} />
    <Tabung pos={[0, tinggi + 0.16, 0]} r0={0.16} r1={0.16} h={0.34} color={warna} seg={24} rough={0.3} />
    <Tabung pos={[0, tinggi + 0.38, 0]} r0={0.19} r1={0.19} h={0.14} color={tutup} seg={24} rough={0.7} />
    <Kotak pos={[0, tinggi * 0.55, 0.3]} size={[0.5, 0.5, 0.02]} color="#EFE6D5" radius={0.02} rough={0.9} />
  </group>
);

/* ---------------------------------------------------------------- kain lap */
export const Kain: React.FC<{pos?: V3; warna?: string; rot?: V3; size?: V3}> = ({pos = [0, 0, 0], warna = "#D8C3A0", rot = [0, 0.4, 0], size = [2.4, 0.12, 1.7]}) => (
  <group position={pos} rotation={rot}>
    <Kotak size={size} color={warna} radius={0.05} rough={0.9} />
    <Kotak pos={[0.1, size[1] / 2 + 0.02, 0.05]} size={[size[0] * 0.7, 0.06, size[2] * 0.6]} color="#C9B08A" radius={0.03} rough={0.95} />
  </group>
);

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

/* ---------------------------------------------------------------- bola mainan */
export const BolaMainan: React.FC<{pos?: V3; r?: number; warna?: string}> = ({pos = [0, 0, 0], r = 0.42, warna = "#E3A33A"}) => (
  <Bola pos={pos} r={r} color={warna} rough={0.35} />
);
