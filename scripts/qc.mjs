// QC still: render beberapa frame video jadi PNG, tanpa render MP4 penuh.
// Pakai:  node scripts/qc.mjs <slug> [detik,detik,...] [--scale=0.5]
// Contoh: node scripts/qc.mjs kenapa-langit-biru 0,3.5,12,24
// Hasil: out/qc-<slug>-<urut>-<detik>s.png
// Butuh node_modules (npm ci) dan Chromium yang bisa jalan (lihat PANDUAN, libnspr4/libnss3).
import fs from "node:fs";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {prepare, root} from "./prepare.mjs";
import {printReport} from "./check.mjs";

const FPS = 30;
const args = process.argv.slice(2);
const flags = args.filter((a) => a.startsWith("--"));
const rest = args.filter((a) => !a.startsWith("--"));
const slug = rest[0];
const secondsArg = rest[1] ?? "0,6,12,18,24";
const win = process.platform === "win32";

if (!slug) {
  console.log(
    "Pakai: node scripts/qc.mjs <slug> [detik,detik,...] [--scale=0.5]\n" +
      "Contoh: node scripts/qc.mjs kenapa-langit-biru 0,3.5,12,24\n" +
      "Kalau daftar detik tidak diisi, dipakai 0,6,12,18,24."
  );
  process.exit(1);
}

const secs = secondsArg
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean)
  .map(Number);
if (!secs.length || secs.some((s) => !Number.isFinite(s) || s < 0 || s > 600)) {
  console.log(`Daftar detik "${secondsArg}" tidak valid. Isi angka detik dipisah koma, misalnya 0,3.5,12,24.`);
  process.exit(1);
}
if (secs.length > 24) {
  console.log(`Daftar detik berisi ${secs.length} frame; itu lebih dari cukup dan makan waktu. Maksimal 24, jadi dipotong.`);
  secs.length = 24;
}

const scaleArg = flags.find((f) => f.startsWith("--scale="));
const scale = scaleArg ? Number(scaleArg.slice("--scale=".length)) : 1;
if (!Number.isFinite(scale) || scale <= 0 || scale > 1) {
  console.log(`Skala "${scaleArg}" tidak valid. Isi antara 0.1 dan 1, misalnya --scale=0.5 untuk PNG setengah ukuran.`);
  process.exit(1);
}

process.chdir(root);
const report = prepare(slug);
printReport(slug, report);
if (report.errors.length) process.exit(1);

fs.mkdirSync(path.join(root, "out"), {recursive: true});
const gl = process.env.GL || "swangle";
console.log(`\nRender ${secs.length} frame (${scale === 1 ? "ukuran penuh" : `skala ${scale}`}, --gl=${gl}). Sekitar 8 detik per frame.`);

let bad = 0;
secs.forEach((sec, i) => {
  const frame = Math.round(sec * FPS);
  const label = String(sec).replace(".", "_");
  const name = `qc-${slug}-${String(i + 1).padStart(2, "0")}-${label}s.png`;
  const file = path.join(root, "out", name);
  console.log(`\n[${i + 1}/${secs.length}] detik ${sec} (frame ${frame}) -> out/${name}`);
  const r = spawnSync(
    "npx",
    [
      "--no-install",
      "remotion",
      "still",
      "src/index.ts",
      "NyasarVideo",
      `out/${name}`,
      `--frame=${frame}`,
      `--gl=${gl}`,
      `--scale=${scale}`,
      "--log=error",
    ],
    {stdio: "inherit", shell: win}
  );
  if (r.status !== 0 || !fs.existsSync(file) || fs.statSync(file).size === 0) {
    bad++;
    console.log(`  X frame detik ${sec} gagal dibuat.`);
  } else {
    console.log(`  i dibuat: out/${name} (${Math.round(fs.statSync(file).size / 1024)} KB)`);
  }
});

console.log(
  bad
    ? `\nGAGAL: ${bad} dari ${secs.length} frame tidak jadi. Baca pesan di atas.`
    : `\nSelesai: ${secs.length} PNG di out/. Lihat satu per satu sebelum render MP4 penuh.`
);
process.exit(bad ? 1 : 0);
