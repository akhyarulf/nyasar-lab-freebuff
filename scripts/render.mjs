// Pakai:
//   node scripts/render.mjs <slug>          render videos/<slug>/ jadi out/<slug>.mp4
//   node scripts/render.mjs <slug> --hd     kualitas lebih tinggi (file lebih besar)
//   node scripts/render.mjs <slug> --dev    buka preview Remotion Studio
//   node scripts/render.mjs <slug> --check  hanya cek (file + kode), tanpa render
//   node scripts/render.mjs <slug> --preview  render setengah resolusi (±1 menit) untuk cek gerak/transisi dulu
// Video sekarang 2D (SVG), tapi tetap dirender dengan --gl=swangle (render software, karena server GitHub tidak punya GPU).
// Bisa diganti lewat env GL=angle dst.
import fs from "node:fs";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {printReport} from "./check.mjs";
import {prepare, root} from "./prepare.mjs";

process.chdir(root);
const args = process.argv.slice(2);
const flags = args.filter((a) => a.startsWith("--"));
const slug = args.find((a) => !a.startsWith("--"));
const win = process.platform === "win32";

if (!slug) {
  const list = fs.existsSync("videos") ? fs.readdirSync("videos").filter((d) => fs.statSync(path.join("videos", d)).isDirectory()) : [];
  console.log("Pakai: node scripts/render.mjs <slug> [--hd] [--dev] [--check]\nVideo yang ada: " + (list.join(", ") || "(belum ada)"));
  process.exit(1);
}

// Cek dulu, lalu salin file video ini ke tempat mesin membacanya (public/ dan src/current/).
const report = prepare(slug);
printReport(slug, report);
if (report.errors.length) process.exit(1);

// Cek kode dengan TypeScript. Hanya kesalahan yang pasti membuat render gagal yang menghentikan proses
// (salah sintaks, nama tidak dikenal, modul/ekspor tidak ada). Sisanya cuma peringatan.
// 1xxx = salah sintaks, 17xxx = salah sintaks JSX (mis. tag tidak ditutup), sisanya daftar kode di bawah.
const FATAL = new Set([2300, 2304, 2305, 2307, 2349, 2448, 2451, 2552, 2614, 2724]);
const isFatal = (code) => code < 2000 || (code >= 17000 && code < 18000) || FATAL.has(code);
const typecheck = () => {
  const r = spawnSync("npx", ["--no-install", "tsc", "--noEmit", "--pretty", "false"], {encoding: "utf8", shell: win});
  const out = `${r.stdout || ""}\n${r.stderr || ""}`;
  const mine = out.split("\n").filter((l) => l.startsWith("src/current/Video.tsx") || l.startsWith("src\\current\\Video.tsx"));
  if (!mine.length && r.status !== 0 && /not found|ENOENT|could not determine/i.test(out)) {
    console.log("  !  TypeScript tidak tersedia, cek kode dilewati.");
    return 0;
  }
  let fatal = 0;
  for (const l of mine) {
    const m = l.match(/\((\d+),(\d+)\): error TS(\d+): (.*)$/);
    if (!m) continue;
    const code = Number(m[3]);
    const where = `videos/${slug}/Video.tsx baris ${m[1]}`;
    if (isFatal(code)) {
      fatal++;
      console.log(`  X  ${where}: ${m[4]} (TS${code})`);
    } else {
      console.log(`  !  ${where}: ${m[4]} (TS${code})`);
    }
  }
  return fatal;
};

if (flags.includes("--check")) {
  console.log("\nCek kode (TypeScript)...");
  const fatal = typecheck();
  console.log(fatal ? `  GAGAL: ${fatal} kesalahan kode harus diperbaiki.` : "  Kode OK.");
  process.exit(fatal ? 1 : 0);
}

let cmd;
if (flags.includes("--dev")) {
  cmd = ["remotion", "studio", "src/index.ts"];
} else {
  fs.mkdirSync("out", {recursive: true});
  const preview = flags.includes("--preview");
  cmd = [
    "remotion",
    "render",
    "src/index.ts",
    "NyasarVideo",
    path.join("out", preview ? `${slug}-preview.mp4` : `${slug}.mp4`),
    "--codec=h264",
  ];
  if (preview) {
    cmd.push("--scale=0.5", "--crf=24");
    console.log("  i  Mode preview: setengah resolusi (540x960), tanpa --hd, untuk cek gerak dulu.");
  }
  if (flags.includes("--hd") && !preview) cmd.push("--crf=16");
  const gl = process.env.GL || "swangle";
  cmd.push(`--gl=${gl}`);
  console.log(`  i  Render memakai --gl=${gl} (tanpa GPU, tetap stabil untuk video 2D).`);
  if (process.env.CONCURRENCY) cmd.push(`--concurrency=${process.env.CONCURRENCY}`);
}
const r = spawnSync("npx", cmd, {stdio: "inherit", shell: win});
process.exit(r.status ?? 1);
