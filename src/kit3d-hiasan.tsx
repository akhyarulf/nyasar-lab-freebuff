// HIASAN 3D: properti latar supaya adegan tidak terasa kosong.
// Semua memakai primitif dari kit3d (Kotak, Bola, Tabung, Lantai) + tekstur prosedural.
import React from "react";
import {random} from "remotion";
import {useSec} from "./kit";
import {Bola, Kotak, Lantai, Pipa, Tabung, V3, useGaris, useTex} from "./kit3d";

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

/* ---------------------------------------------------------------- bola mainan */
export const BolaMainan: React.FC<{pos?: V3; r?: number; warna?: string}> = ({pos = [0, 0, 0], r = 0.42, warna = "#FFC145"}) => (
  <Bola pos={pos} r={r} color={warna} rough={0.35} />
);
