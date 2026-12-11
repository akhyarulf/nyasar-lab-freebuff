// KIT 3D PENUH ("gaya Blender"): bevel halus, smooth shading, tekstur prosedural,
// tone mapping ACES, bayangan lembut, dan tiga lampu. Dipakai video yang ingin terlihat
// seperti render 3D sungguhan, bukan ilustrasi datar.
// Teks HTML (Show, Sticker, Subtitles) tetap dari kit.tsx dan dipasang SETELAH <Stage3D>.
import React from "react";
import {AbsoluteFill} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {H, W} from "./engine/config";

export type V3 = [number, number, number];

/* ---------------------------------------------------------------- tekstur prosedural */
// Pengganti gambar tekstur Blender: bintik warna di atas kanvas 256x256, diulang.
const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const gambar = (base: string, isi: (g: CanvasRenderingContext2D, r: () => number) => void) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  isi(g, rng(7));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Tekstur bintik (tanah, beton, rumput, kulit). */
export const useTex = (base: string, bintik: string[], jumlah = 900, sMin = 1, sMax = 3, repeat = 2, seed = 11) =>
  React.useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    const r = rng(seed);
    for (let i = 0; i < jumlah; i++) {
      g.fillStyle = bintik[Math.floor(r() * bintik.length)];
      g.beginPath();
      g.arc(r() * 256, r() * 256, sMin + r() * (sMax - sMin), 0, Math.PI * 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.colorSpace = THREE.SRGBColorSpace;
    // Anisotropi tinggi: permukaan lantai dan atap tetap tajam walau dilihat miring (kunci tampilan HD).
    t.anisotropy = 16;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
  }, [base, bintik.join(","), jumlah, sMin, sMax, repeat, seed]);

/** Tekstur garis searah (kulit bawang, serat kayu). */
export const useGaris = (base: string, garis: string[], jumlah = 90, repeat = 2, seed = 23) =>
  React.useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    const r = rng(seed);
    for (let i = 0; i < jumlah; i++) {
      g.strokeStyle = garis[Math.floor(r() * garis.length)];
      g.globalAlpha = 0.35 + r() * 0.5;
      g.lineWidth = 0.6 + r() * 2.4;
      const x = r() * 256;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + (r() - 0.5) * 26, 90, x + (r() - 0.5) * 26, 170, x, 256);
      g.stroke();
    }
    g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 16;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
  }, [base, garis.join(","), jumlah, repeat, seed]);

export {gambar};

/* ---------------------------------------------------------------- panggung */
const Renderer: React.FC<{bg: string; fog: {color: string; near: number; far: number} | null; exposure: number}> = ({bg, fog, exposure}) => {
  const {gl, scene} = useThree();
  React.useLayoutEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    scene.fog = fog ? new THREE.Fog(fog.color, fog.near, fog.far) : null;
    scene.background = new THREE.Color(bg);
  }, [gl, scene, bg, fog, exposure]);
  return null;
};

// Matahari: satu lampu directional yang membuang bayangan. Cakupan bayangan diatur lewat `area`.
const Sun: React.FC<{area: number; intensity: number; pos: V3}> = ({area, intensity, pos}) => {
  const ref = React.useRef<any>(null);
  React.useLayoutEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.02;
    const c = l.shadow.camera;
    c.left = -area;
    c.right = area;
    c.top = area;
    c.bottom = -area;
    c.near = 0.5;
    c.far = area * 4 + 30;
    c.updateProjectionMatrix();
  }, [area]);
  return <directionalLight ref={ref} position={pos} intensity={intensity} color="#fff1d8" castShadow />;
};

/**
 * Panggung 3D penuh: langit satu warna, fog tipis, ACES, bayangan lembut, tiga lampu.
 * Taruh <Kamera> dan semua benda sebagai anak. `sky` = warna langit, `fog` = kabut jauh.
 */
export const Stage3D: React.FC<{
  sky?: string;
  fog?: {color: string; near: number; far: number} | null;
  sun?: V3;
  sunPower?: number;
  fill?: string;
  area?: number;
  exposure?: number;
  children?: React.ReactNode;
}> = ({sky = "#bcd7ec", fog = null, sun = [7, 12, 9], sunPower = 2.1, fill = "#bcdcff", area = 22, exposure = 1.08, children}) => (
  <AbsoluteFill style={{background: sky}}>
    <ThreeCanvas width={W} height={H} shadows camera={{fov: 42, position: [0, 3, 14]}} gl={{antialias: true}}>
      <Renderer bg={sky} fog={fog} exposure={exposure} />
      <hemisphereLight args={["#e6f2ff", "#7a5c3e", 0.85]} />
      <ambientLight intensity={0.3} color="#fff6ea" />
      <Sun area={area} intensity={sunPower} pos={sun} />
      <directionalLight position={[-9, 5, 8]} intensity={0.55} color={fill} />
      <directionalLight position={[5, 6, -10]} intensity={0.7} color="#ffe0b8" />
      {children}
    </ThreeCanvas>
  </AbsoluteFill>
);

/** Kamera dari posisi + titik pandang (per frame, tanpa useFrame). */
export const Kamera: React.FC<{pos: V3; look: V3; fov?: number}> = ({pos, look, fov = 42}) => {
  const {camera} = useThree();
  React.useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(look[0], look[1], look[2]);
    const pc = camera as THREE.PerspectiveCamera;
    if (pc.isPerspectiveCamera && Math.abs(pc.fov - fov) > 0.001) {
      pc.fov = fov;
      pc.updateProjectionMatrix();
    }
  });
  return null;
};

/* ---------------------------------------------------------------- material */
/** Material PBR halus (smooth shading). `map` dari useTex/useGaris. */
export const PBR: React.FC<{
  color: string;
  map?: THREE.Texture | null;
  rough?: number;
  metal?: number;
  opacity?: number;
  emissive?: string;
  emissivePower?: number;
}> = ({color, map = null, rough = 0.72, metal = 0, opacity = 1, emissive = "#000000", emissivePower = 0}) => (
  <meshStandardMaterial
    color={color}
    map={map ?? undefined}
    roughness={rough}
    metalness={metal}
    transparent={opacity < 1}
    opacity={opacity}
    emissive={emissive}
    emissiveIntensity={emissivePower}
    envMapIntensity={0.8}
  />
);

/* ---------------------------------------------------------------- bentuk dasar */
const geoCache = new Map<string, THREE.BufferGeometry>();
const kotakGeo = (s: V3, r: number) => {
  const k = `${s[0]}|${s[1]}|${s[2]}|${r}`;
  let g = geoCache.get(k);
  if (!g) {
    g = new RoundedBoxGeometry(s[0], s[1], s[2], 4, r);
    geoCache.set(k, g);
  }
  return g;
};

/** Kotak ber-bevel. Ini yang membuat sudut tidak tajam seperti kotak mainan. */
export const Kotak: React.FC<{
  pos?: V3;
  size: V3;
  color: string;
  tex?: THREE.Texture | null;
  radius?: number;
  rot?: V3;
  rough?: number;
  metal?: number;
  opacity?: number;
  shadow?: boolean;
}> = ({pos = [0, 0, 0], size, color, tex = null, radius = 0.06, rot = [0, 0, 0], rough = 0.8, metal = 0, opacity = 1, shadow = true}) => (
  <mesh geometry={kotakGeo(size, Math.min(radius, Math.min(...size) / 2 - 0.001))} position={pos} rotation={rot} castShadow={shadow} receiveShadow={shadow}>
    <PBR color={color} map={tex} rough={rough} metal={metal} opacity={opacity} />
  </mesh>
);

/** Bola halus (sphere 32x24). */
export const Bola: React.FC<{
  pos?: V3;
  r?: number;
  scale?: V3;
  color: string;
  tex?: THREE.Texture | null;
  rot?: V3;
  rough?: number;
  metal?: number;
  opacity?: number;
  shadow?: boolean;
}> = ({pos = [0, 0, 0], r = 1, scale = [1, 1, 1], color, tex = null, rot = [0, 0, 0], rough = 0.7, metal = 0, opacity = 1, shadow = true}) => (
  <mesh position={pos} rotation={rot} scale={[r * scale[0], r * scale[1], r * scale[2]]} castShadow={shadow} receiveShadow={shadow}>
    <sphereGeometry args={[1, 32, 24]} />
    <PBR color={color} map={tex} rough={rough} metal={metal} opacity={opacity} />
  </mesh>
);

/** Tabung / kerucut halus. r0 = jari-jari bawah, r1 = jari-jari atas. */
export const Tabung: React.FC<{
  pos?: V3;
  r0: number;
  r1?: number;
  h: number;
  color: string;
  seg?: number;
  rot?: V3;
  tex?: THREE.Texture | null;
  rough?: number;
  metal?: number;
  opacity?: number;
}> = ({pos = [0, 0, 0], r0, r1, h, color, seg = 32, rot = [0, 0, 0], tex = null, rough = 0.72, metal = 0, opacity = 1}) => (
  <mesh position={pos} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r1 ?? r0, r0, h, seg]} />
    <PBR color={color} map={tex} rough={rough} metal={metal} opacity={opacity} />
  </mesh>
);

/** Pipa yang menyambung dua titik 3D. */
export const Pipa: React.FC<{a: V3; b: V3; r: number; color: string; rough?: number; tex?: THREE.Texture | null; seg?: number}> = ({
  a,
  b,
  r,
  color,
  rough = 0.45,
  tex = null,
  seg = 24,
}) => {
  const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = Math.max(dir.length(), 0.0001);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return (
    <mesh position={mid} rotation={[e.x, e.y, e.z]} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, len, seg]} />
      <PBR color={color} map={tex} rough={rough} />
    </mesh>
  );
};

/** Kotak air/zat cair tembus pandang. */
export const Air: React.FC<{pos?: V3; size: V3; color: string; opacity?: number; radius?: number}> = ({pos = [0, 0, 0], size, color, opacity = 0.6, radius = 0.02}) => (
  <mesh geometry={kotakGeo(size, radius)} position={pos} renderOrder={2}>
    <meshStandardMaterial color={color} roughness={0.15} metalness={0} transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

/** Permukaan lantai luas dengan tekstur (rumput, beton, kayu). */
export const Lantai: React.FC<{pos?: V3; size: [number, number]; color: string; tex?: THREE.Texture | null; rot?: V3; rough?: number}> = ({pos = [0, 0, 0], size, color, tex = null, rot = [-Math.PI / 2, 0, 0], rough = 0.9}) => (
  <mesh position={pos} rotation={rot} receiveShadow>
    <planeGeometry args={[size[0], size[1]]} />
    <PBR color={color} map={tex} rough={rough} opacity={1} />
  </mesh>
);
