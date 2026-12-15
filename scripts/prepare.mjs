// Menyiapkan satu video: cek dulu, lalu salin file-nya ke tempat yang dibaca mesin Remotion.
// Dipakai scripts/render.mjs dan scripts/qc.mjs supaya keduanya menyalin hal yang sama persis.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {validateProject} from "./check.mjs";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Remotion hanya bisa membaca file dari public/, dan komposisi mengimpor src/current/Video.tsx,
// jadi file video terpilih disalin ke sana. Musik dan stt.json opsional: kalau tidak ada,
// salinan lama dihapus supaya tidak ikut terpakai video sebelumnya.
export const prepare = (slug) => {
  const report = validateProject(root, slug);
  if (report.errors.length) return report;

  const dir = path.join(root, "videos", slug);
  const pub = path.join(root, "public");
  const cur = path.join(root, "src", "current");
  fs.mkdirSync(pub, {recursive: true});
  fs.mkdirSync(cur, {recursive: true});

  fs.copyFileSync(path.join(dir, "voiceover.mp3"), path.join(pub, "voiceover.mp3"));
  fs.copyFileSync(path.join(dir, "naskah.txt"), path.join(pub, "naskah.txt"));

  const music = path.join(dir, "music.mp3");
  if (fs.existsSync(music)) fs.copyFileSync(music, path.join(pub, "music.mp3"));
  else fs.rmSync(path.join(pub, "music.mp3"), {force: true});

  const stt = path.join(dir, "stt.json");
  if (fs.existsSync(stt)) fs.copyFileSync(stt, path.join(pub, "stt.json"));
  else fs.rmSync(path.join(pub, "stt.json"), {force: true});

  // Gambar pendukung (mis. foto kolase): videos/<slug>/foto/ disalin ke public/foto/.
  const foto = path.join(dir, "foto");
  const pubFoto = path.join(pub, "foto");
  fs.rmSync(pubFoto, {recursive: true, force: true});
  if (fs.existsSync(foto)) fs.cpSync(foto, pubFoto, {recursive: true});

  fs.copyFileSync(path.join(dir, "Video.tsx"), path.join(cur, "Video.tsx"));
  // timeline.mjs (opsional, gaya Lemo): satu sumber kebenaran untuk kamera, teks, skor, foley, subtitle.
  const tl = path.join(dir, "timeline.mjs");
  if (fs.existsSync(tl)) fs.copyFileSync(tl, path.join(cur, "timeline.mjs"));
  else fs.rmSync(path.join(cur, "timeline.mjs"), {force: true});
  return report;
};
