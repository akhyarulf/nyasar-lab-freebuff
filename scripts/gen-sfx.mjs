// Membuat efek suara kecil untuk video Nyasar Lab TANPA mengunduh apa pun.
// Semua disintesis di sini (gelombang sinus + noise), jadi bebas royalti dan
// ukurannya kecil. Jalankan sekali: node scripts/gen-sfx.mjs
//
// Hasil: public/sfx/pop.wav, whoosh.wav, tick.wav, impact.wav, riser.wav
// Dipakai dari Video.tsx lewat <Sfx kind="pop" at={...} /> dari ../kit.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SR = 44100;
const outDir = path.join(root, "public", "sfx");

// Noise yang selalu sama tiap kali dijalankan (biar hasilnya bisa diulang).
const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const writeWav = (name, samples) => {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(outDir, name), buf);
  const kb = Math.round(buf.length / 1024);
  console.log(`  ${name.padEnd(11)} ${(n / SR).toFixed(2)} detik  ${kb} KB`);
};

const dur = (sec) => Math.round(sec * SR);

// --- pop: benda/teks muncul (blip naik lalu turun cepat)
const pop = () => {
  const n = dur(0.18);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const u = i / n;
    const f = 900 * Math.pow(0.38, u);
    phase += (2 * Math.PI * f) / SR;
    const env = Math.exp(-t * 17) * (1 - Math.exp(-t * 900));
    out[i] = Math.sin(phase) * env * 0.85;
  }
  return out;
};

// --- whoosh: sapuan kamera / benda lewat
const whoosh = () => {
  const n = dur(0.55);
  const out = new Float32Array(n);
  const rnd = mulberry32(7);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const noise = rnd() * 2 - 1;
    const cut = 0.02 + 0.35 * Math.sin(Math.PI * u); // filter makin terbuka di tengah
    lp += cut * (noise - lp);
    const env = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 1.6);
    out[i] = lp * env * 1.5;
  }
  return out;
};

// --- tick: teks kecil / penanda
const tick = () => {
  const n = dur(0.06);
  const out = new Float32Array(n);
  const rnd = mulberry32(21);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    phase += (2 * Math.PI * 2400) / SR;
    const env = Math.exp(-t * 130);
    out[i] = (Math.sin(phase) * 0.55 + (rnd() * 2 - 1) * 0.35) * env;
  }
  return out;
};

// --- impact: hentakan / kejutan
const impact = () => {
  const n = dur(0.6);
  const out = new Float32Array(n);
  const rnd = mulberry32(33);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const u = i / n;
    const f = 130 * Math.pow(0.35, u);
    phase += (2 * Math.PI * f) / SR;
    const body = Math.sin(phase) * Math.exp(-t * 6) * 0.9;
    const hit = (rnd() * 2 - 1) * Math.exp(-t * 26) * 0.4;
    out[i] = Math.tanh((body + hit) * 1.3);
  }
  return out;
};

// --- riser: naik sebelum pembuka rahasia / akhir
const riser = () => {
  const n = dur(1.2);
  const out = new Float32Array(n);
  const rnd = mulberry32(51);
  let phase = 0;
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const f = 180 * Math.pow(6.1, u);
    phase += (2 * Math.PI * f) / SR;
    const noise = rnd() * 2 - 1;
    lp += (0.02 + 0.3 * u) * (noise - lp);
    const env = Math.pow(u, 2.2) * (u > 0.94 ? (1 - u) / 0.06 : 1);
    out[i] = (Math.sin(phase) * 0.5 + lp * 1.2) * env * 0.7;
  }
  return out;
};

fs.mkdirSync(outDir, {recursive: true});
console.log(`Membuat ${path.relative(root, outDir)}/`);
writeWav("pop.wav", pop());
writeWav("whoosh.wav", whoosh());
writeWav("tick.wav", tick());
writeWav("impact.wav", impact());
writeWav("riser.wav", riser());
console.log("Selesai. Pakai di Video.tsx: <Sfx kind=\"whoosh\" at={s2} />");
