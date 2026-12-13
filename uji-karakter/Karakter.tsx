import React from "react";
import {AbsoluteFill} from "remotion";
import {FONT, W} from "../src/kit";
import {Bola, Kamera, Kotak, Lantai, Pipa, Stage3D, Tabung, useTex} from "../src/kit3d";

/**
 * Tiga opsi siluet karakter baru Nyasar Lab.
 * Aturan yang sama di ketiganya: tanpa wajah, tanpa jari, bentuk dasar saja,
 * satu aksen warna, kaki menyentuh y = 0, tinggi sekitar 1,9 meter.
 */

type Props = {pos?: [number, number, number]; rot?: number; skala?: number};

const KAIN = "#e8e0d2";
const KAIN_TUA = "#5b6472";
const KULIT = "#c9a882";
const KULIT_GELAP = "#8f7457";
const KARET = "#3b3a44";
const SOK = "#efe7d6";

/* --------------------------------------------------- A. Pengembara jalan */
/** Topi lebar + mantel + ransel besar. Siluet melebar di bahu dan topi. */
export const Pengembara: React.FC<Props> = ({pos = [0, 0, 0], rot = 0, skala = 1}) => (
  <group position={pos} rotation={[0, rot, 0]} scale={skala}>
    {/* sepatu bot */}
    {[-1, 1].map((s) => (
      <Kotak key={"b" + s} pos={[0.12 * s, 0.09, 0.03]} size={[0.18, 0.18, 0.32]} color={KULIT_GELAP} radius={0.05} rough={0.85} />
    ))}
    {/* kaki */}
    {[-1, 1].map((s) => (
      <Tabung key={"k" + s} pos={[0.12 * s, 0.52, 0]} r0={0.07} r1={0.08} h={0.68} color={KAIN_TUA} rough={0.85} seg={18} />
    ))}
    {/* mantel melebar ke bawah */}
    <Tabung pos={[0, 0.8, 0]} r0={0.34} r1={0.25} h={0.66} color={KAIN} rough={0.8} seg={26} />
    {/* badan */}
    <Kotak pos={[0, 1.26, 0]} size={[0.46, 0.52, 0.28]} color={KAIN} radius={0.12} rough={0.75} />
    {/* bahu lebar */}
    <Kotak pos={[0, 1.47, 0]} size={[0.54, 0.12, 0.3]} color={KAIN} radius={0.06} rough={0.75} />
    {/* syal: satu aksen */}
    <Kotak pos={[0, 1.53, 0.11]} size={[0.34, 0.1, 0.1]} color={"#B4543A"} radius={0.03} rough={0.65} />
    {/* ransel + gulungan tikar, di belakang */}
    <Kotak pos={[0, 1.24, -0.27]} size={[0.42, 0.52, 0.2]} color={KAIN_TUA} radius={0.08} rough={0.85} />
    <Tabung pos={[0, 1.56, -0.28]} r0={0.09} r1={0.09} h={0.42} color={"#E3A33A"} rot={[0, 0, Math.PI / 2]} rough={0.8} seg={18} />
    {/* lengan depan, tangan terlihat di atas mantel */}
    {[-1, 1].map((s) => (
      <group key={"l" + s} position={[0.29 * s, 1.44, 0.08]} rotation={[0.22, 0, 0.1 * s]}>
        <Tabung pos={[0, -0.22, 0]} r0={0.063} r1={0.075} h={0.46} color={KAIN} rough={0.75} seg={16} />
        <Bola pos={[0, -0.48, 0.03]} r={0.065} color={KULIT} rough={0.7} />
      </group>
    ))}
    {/* tongkat jalan, dipegang tangan kanan */}
    <Pipa a={[0.32, 0.02, 0.24]} b={[0.38, 1.86, 0.16]} r={0.022} color={KULIT_GELAP} />
    {/* leher + kepala tanpa wajah */}
    <Tabung pos={[0, 1.58, 0]} r0={0.055} r1={0.06} h={0.1} color={KULIT} rough={0.7} seg={14} />
    <Bola pos={[0, 1.7, 0]} r={0.15} scale={[1, 1.05, 0.98]} color={KULIT} rough={0.62} />
    {/* topi lebar, ciri siluet */}
    <Tabung pos={[0, 1.83, 0]} r0={0.36} r1={0.34} h={0.04} color={KAIN_TUA} rough={0.7} seg={30} />
    <Tabung pos={[0, 1.9, 0]} r0={0.18} r1={0.16} h={0.14} color={KAIN_TUA} rough={0.7} seg={24} />
    <Bola pos={[0, 1.97, 0]} r={0.16} scale={[1, 0.35, 1]} color={KAIN_TUA} rough={0.7} />
  </group>
);

/* --------------------------------------------------- B. Peneliti lapangan */
/** Topi rimba datar + rompi bersaku + tas selempang. Siluet paling "kotak". */
export const Peneliti: React.FC<Props> = ({pos = [0, 0, 0], rot = 0, skala = 1}) => (
  <group position={pos} rotation={[0, rot, 0]} scale={skala}>
    {/* sepatu bot */}
    {[-1, 1].map((s) => (
      <Kotak key={"b" + s} pos={[0.12 * s, 0.1, 0.03]} size={[0.18, 0.2, 0.31]} color={KULIT_GELAP} radius={0.05} rough={0.85} />
    ))}
    {/* kaki + kaus kaki tinggi */}
    {[-1, 1].map((s) => (
      <group key={"k" + s} position={[0.12 * s, 0, 0]}>
        <Tabung pos={[0, 0.36, 0]} r0={0.07} r1={0.075} h={0.34} color={SOK} rough={0.85} seg={16} />
        <Tabung pos={[0, 0.6, 0]} r0={0.062} r1={0.072} h={0.16} color={KULIT} rough={0.7} seg={16} />
      </group>
    ))}
    {/* celana pendek */}
    <Kotak pos={[0, 0.76, 0]} size={[0.38, 0.22, 0.26]} color={KAIN_TUA} radius={0.07} rough={0.85} />
    {/* badan: rompi teal solid, kaus terang hanya di tengah depan */}
    <Kotak pos={[0, 1.15, 0]} size={[0.46, 0.46, 0.3]} color={"#5B6B45"} radius={0.1} rough={0.72} />
    <Kotak pos={[0, 1.15, 0.155]} size={[0.05, 0.44, 0.02]} color={KAIN} radius={0.01} rough={0.75} />
    {/* saku rompi */}
    {[-1, 1].map((s) => (
      <Kotak key={"p" + s} pos={[0.12 * s, 1.0, 0.16]} size={[0.11, 0.1, 0.02]} color={KAIN} radius={0.012} rough={0.75} />
    ))}
    {/* lengan: bahu keluar sedikit, siku menekuk ke depan, tangan menggantung */}
    {[-1, 1].map((s) => (
      <group key={"l" + s} position={[0.228 * s, 1.27, 0]} rotation={[0, 0, -0.1 * s]}>
        {/* penutup bahu: bola teal menutup ujung selongsong, menyatu dengan rompi */}
        <Bola pos={[0, 0.03, 0]} r={0.086} scale={[1, 0.95, 1.15]} color={"#5B6B45"} rough={0.72} />
        {/* lengan atas: kaus terang keluar dari lubang lengan rompi */}
        <Tabung pos={[0, -0.15, 0]} r0={0.054} r1={0.072} h={0.3} color={"#5B6B45"} rough={0.72} seg={18} />
        <Tabung pos={[0, -0.31, 0]} r0={0.058} r1={0.055} h={0.035} color={KAIN} rough={0.7} seg={18} />
        <group position={[0, -0.31, 0]} rotation={[0, 0, 0.2 * s]}>
          {/* lengan bawah: kulit, sedikit ke depan */}
          <Tabung pos={[0, -0.12, 0.02]} r0={0.044} r1={0.052} h={0.26} color={KULIT} rough={0.7} seg={16} />
          <Bola pos={[0, -0.27, 0.02]} r={0.054} scale={[1, 1.1, 0.95]} color={KULIT} rough={0.7} />
        </group>
      </group>
    ))}
    {/* tas di pinggul kiri, digantung pendek dari sabuk */}
    <Pipa a={[-0.2, 0.92, 0.02]} b={[-0.32, 0.88, 0.04]} r={0.02} color={KAIN_TUA} />
    <Kotak pos={[-0.34, 0.8, 0.04]} size={[0.15, 0.18, 0.11]} color={KAIN_TUA} radius={0.04} rough={0.8} />
    <Kotak pos={[-0.34, 0.86, 0.1]} size={[0.13, 0.07, 0.02]} color={KAIN} radius={0.012} rough={0.75} />
    {/* leher + kepala */}
    <Tabung pos={[0, 1.44, 0]} r0={0.055} r1={0.06} h={0.08} color={KULIT} rough={0.7} seg={14} />
    <Bola pos={[0, 1.56, 0]} r={0.15} scale={[1, 1.05, 0.98]} color={KULIT} rough={0.62} />
    {/* topi rimba: pinggir lebar dan datar, ciri siluet */}
    <Tabung pos={[0, 1.68, 0]} r0={0.31} r1={0.29} h={0.03} color="#a89474" rough={0.8} seg={30} />
    <Tabung pos={[0, 1.77, 0]} r0={0.175} r1={0.18} h={0.16} color="#a89474" rough={0.8} seg={24} />
    <Kotak pos={[0, 1.86, 0]} size={[0.35, 0.03, 0.35]} color="#a89474" radius={0.02} rough={0.8} />
  </group>
);

/* --------------------------------------------------- C. Penjaga malam */
/** Topi kerucut lebar + mantel panjang + lentera. Siluet paling ramping. */
export const Penjaga: React.FC<Props> = ({pos = [0, 0, 0], rot = 0, skala = 1}) => (
  <group position={pos} rotation={[0, rot, 0]} scale={skala}>
    {/* sepatu */}
    {[-1, 1].map((s) => (
      <Kotak key={"b" + s} pos={[0.1 * s, 0.08, 0.03]} size={[0.15, 0.16, 0.28]} color={KARET} radius={0.04} rough={0.9} />
    ))}
    {/* kaki ramping */}
    {[-1, 1].map((s) => (
      <Tabung key={"k" + s} pos={[0.1 * s, 0.44, 0]} r0={0.055} r1={0.065} h={0.6} color={KAIN_TUA} rough={0.88} seg={16} />
    ))}
    {/* mantel panjang, hampir menyentuh lantai */}
    <Tabung pos={[0, 0.9, 0]} r0={0.3} r1={0.22} h={0.94} color={KAIN_TUA} rough={0.85} seg={26} />
    {/* badan */}
    <Kotak pos={[0, 1.42, 0]} size={[0.4, 0.36, 0.26]} color={KAIN_TUA} radius={0.1} rough={0.85} />
    {/* syal terang di leher, satu aksen */}
    <Kotak pos={[0, 1.58, 0.03]} size={[0.3, 0.09, 0.24]} color={"#E3A33A"} radius={0.03} rough={0.7} />
    {/* lengan keluar dari mantel, tangan terlihat */}
    {[-1, 1].map((s) => (
      <group key={"l" + s} position={[0.25 * s, 1.42, 0.06]} rotation={[0.16, 0, 0.08 * s]}>
        <Tabung pos={[0, -0.24, 0]} r0={0.058} r1={0.068} h={0.5} color={KAIN_TUA} rough={0.85} seg={16} />
        <Bola pos={[0, -0.51, 0.02]} r={0.058} color={KULIT} rough={0.7} />
      </group>
    ))}
    {/* lentera gantung di tangan kanan: kaca terang, rangka tipis */}
    {(() => {
      const x = 0.34;
      const z = 0.14;
      const y = 0.66; // pusat kaca
      const w = 0.24; // lebar kaca
      const h = 0.34; // tinggi kaca
      const hw = w / 2 + 0.012;
      return (
        <group>
          {/* kaca: lebih besar, satu aksen terang */}
          <Kotak pos={[x, y, z]} size={[w, h, w]} color={"#E3A33A"} radius={0.02} rough={0.35} />
          {/* nyala di dalam kaca */}
          <Bola pos={[x, y - 0.02, z]} r={0.055} color="#ffe7a8" rough={0.3} />
          {/* tiang sudut */}
          {[-1, 1].map((sx) =>
            [-1, 1].map((sz) => (
              <Kotak key={"t" + sx + sz} pos={[x + hw * sx, y, z + hw * sz]} size={[0.022, h + 0.03, 0.022]} color={KARET} radius={0.008} rough={0.8} />
            )),
          )}
          {/* tutup atas dan alas */}
          <Kotak pos={[x, y + h / 2 + 0.025, z]} size={[w + 0.06, 0.05, w + 0.06]} color={KARET} radius={0.014} rough={0.8} />
          <Kotak pos={[x, y - h / 2 - 0.025, z]} size={[w + 0.05, 0.05, w + 0.05]} color={KARET} radius={0.014} rough={0.8} />
          {/* pemisah kaca di tengah depan */}
          <Kotak pos={[x, y, z + hw]} size={[0.018, h, 0.018]} color={KARET} radius={0.006} rough={0.8} />
          {/* pegangan atas dan gantungan ke tangan */}
          <Pipa a={[x - 0.09, y + h / 2 + 0.05, z]} b={[x, y + h / 2 + 0.13, z]} r={0.012} color={KARET} />
          <Pipa a={[x + 0.09, y + h / 2 + 0.05, z]} b={[x, y + h / 2 + 0.13, z]} r={0.012} color={KARET} />
          <Pipa a={[x, y + h / 2 + 0.13, z]} b={[0.31, 0.9, 0.09]} r={0.012} color={KARET} />
        </group>
      );
    })()}
    {/* leher + kepala */}
    <Tabung pos={[0, 1.66, 0]} r0={0.05} r1={0.054} h={0.08} color={KULIT} rough={0.7} seg={14} />
    <Bola pos={[0, 1.76, 0]} r={0.14} scale={[1, 1.05, 0.98]} color={KULIT} rough={0.62} />
    {/* topi kerucut lebar, ciri siluet */}
    <Tabung pos={[0, 1.96, 0]} r0={0.42} r1={0.03} h={0.36} color="#b99a63" rough={0.85} seg={30} />
  </group>
);

const WARNA_LANTAI = "#e3dbcb";

/** Kamera tetap, panggung studio terang. */
const Panggung: React.FC<{jarak?: number; fov?: number; tinggi?: number; children: React.ReactNode}> = ({
  jarak = 6.4,
  fov = 34,
  tinggi = 1.05,
  children,
}) => {
  const pasir = useTex(WARNA_LANTAI, ["#ece5d6", "#dcd3c1", "#f2ecdf"], 1200, 1, 3, 24, 17);
  return (
    <Stage3D sky="#f3efe6" fog={null} sun={[5, 12, 8]} sunPower={1.9} exposure={1.06} area={14}>
      <Kamera pos={[0, tinggi + 0.15, jarak]} look={[0, tinggi - 0.02, 0]} fov={fov} />
      <Lantai pos={[0, 0, 0]} size={[40, 40]} color={WARNA_LANTAI} tex={pasir} />
      {children}
    </Stage3D>
  );
};

const LABEL: Record<"A" | "B" | "C", {teks: string; sub: string}> = {
  A: {teks: "Pengembara", sub: "opsi A — topi lebar, mantel, ransel"},
  B: {teks: "Peneliti", sub: "opsi B — topi rimba, rompi, tas"},
  C: {teks: "Penjaga", sub: "opsi C — topi kerucut, mantel panjang, lentera"},
};

export const Karakter: React.FC<{opsi: "A" | "B" | "C"}> = ({opsi}) => (
  <AbsoluteFill>
    <Panggung>
      <group rotation={[0, -0.3, 0]}>
        {opsi === "A" ? <Pengembara /> : opsi === "B" ? <Peneliti /> : <Penjaga />}
      </group>
    </Panggung>
    <AbsoluteFill style={{fontFamily: FONT, pointerEvents: "none"}}>
      <div style={{position: "absolute", top: 1600, width: W, textAlign: "center"}}>
        <div style={{fontSize: 66, fontWeight: 800, color: "#2b2a3c"}}>{LABEL[opsi].teks}</div>
        <div style={{fontSize: 34, fontWeight: 500, color: "#7b7468", marginTop: 8}}>{LABEL[opsi].sub}</div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Ketiga opsi berdiri berjajar untuk membandingkan siluet. */
export const Lineup: React.FC = () => (
  <AbsoluteFill>
    <Panggung jarak={11.5} fov={34} tinggi={0.98}>
      <group position={[-1.45, 0, 0]} rotation={[0, -0.2, 0]}>
        <Pengembara />
      </group>
      <group position={[0, 0, 0]} rotation={[0, -0.2, 0]}>
        <Peneliti />
      </group>
      <group position={[1.45, 0, 0]} rotation={[0, -0.2, 0]}>
        <Penjaga />
      </group>
    </Panggung>
    <AbsoluteFill style={{fontFamily: FONT, pointerEvents: "none"}}>
      {[
        {x: 175, teks: "A", sub: "Pengembara"},
        {x: 540, teks: "B", sub: "Peneliti"},
        {x: 905, teks: "C", sub: "Penjaga"},
      ].map((l) => (
        <div key={l.teks} style={{position: "absolute", top: 1500, left: l.x - 170, width: 340, textAlign: "center"}}>
          <div style={{fontSize: 54, fontWeight: 800, color: "#2b2a3c"}}>{l.teks}</div>
          <div style={{fontSize: 32, fontWeight: 500, color: "#7b7468", marginTop: 6}}>{l.sub}</div>
        </div>
      ))}
    </AbsoluteFill>
  </AbsoluteFill>
);
