// cek-timeline.mjs — pemeriksaan ala Lemo (cuecheck + readcheck + aturan subtitle) untuk satu video.
// Pakai: node scripts/cek-timeline.mjs <slug>
// Membaca videos/<slug>/timeline.mjs (satu sumber kebenaran: kamera, teks, skor, foley, subtitle).
// Keluar 0 kalau semua lolos; 1 kalau ada yang gagal.
import path from "node:path";
import {pathToFileURL} from "node:url";

const root = process.cwd();
const slug = process.argv[2];
if (!slug) {
  console.log("Pakai: node scripts/cek-timeline.mjs <slug>");
  process.exit(1);
}
const TL = await import(pathToFileURL(path.join(root, "videos", slug, "timeline.mjs")).href);
const {DUR, BEAT, camAt, CUES, TEXTS, SCORE, EVENTS, QUIET, T, STAMP, DIM, HEAD, COLS, LABELS, plateRect} = TL;

let bad = 0;
const ok = (cond, label, detail = "") => {
  if (!cond) bad++;
  console.log(`${cond ? "OK " : "BAD"} ${label}${detail ? "  " + detail : ""}`);
};

// ================================================================ 1. cuecheck: gambar & skor jatuh di titik yang sama
console.log("\n== cuecheck (hentakan gambar x cue musik) ==");
const cuts = [];
for (let i = 1; i < TL.CAM.length; i++) {
  const a = TL.CAM[i - 1].to, b = TL.CAM[i].from;
  const jump = Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z) * 400;
  if (jump > 14) cuts.push(TL.CAM[i].t0);
}
for (const c of cuts) {
  const nearBeat = Math.min(...[1, 2, 4].map((d) => Math.abs(c / (BEAT / d) - Math.round(c / (BEAT / d))) * (BEAT / d)));
  ok(nearBeat < 0.002, `cut ${c.toFixed(3)} dtk di kisi ketukan`, `salah ${(nearBeat * 1000).toFixed(1)} ms`);
  const snd = [...SCORE.map((n) => n.t), ...EVENTS.map((e) => e.t)].some((t) => Math.abs(t - c) <= 0.06);
  ok(snd, `cut ${c.toFixed(3)} dtk punya bunyi (musik/foley) dalam 60 ms`);
}
const accents = [
  ["label tangki septik", T.lblTangki, "box", 0.01],
  ["garis potong selesai", T.potongSelesai, "box", 0.01],
  ["label kerak", T.lblKerak, "box", 0.01],
  ["label cairan", T.lblCairan, "box", 0.01],
  ["tank kedap", T.kedap, "box", 0.01],
  ["sumber dimensi", T.dimSumber, "box", 0.01],
  ["cemaran masuk sumur", T.masukSumur, "bsn", 0.01],
  ["label air tercemar", T.lblTercemar, "box", 0.01],
  ["cap", T.cap, "box", 0.01],
];
for (const [name, hit, inst, tol] of accents) {
  const near = SCORE.filter((n) => n.inst === inst).reduce((m, n) => Math.min(m, Math.abs(n.t - hit)), Infinity);
  ok(near <= tol, `cue ${inst} di "${name}" (${hit.toFixed(3)} dtk)`, `selisih ${(near * 1000).toFixed(0)} ms`);
}
const sndNear = (t, tol = 0.06) => [...SCORE.map((n) => n.t), ...EVENTS.map((e) => e.t)].some((x) => Math.abs(x - t) <= tol);
for (const name of ["judul1", "pipa", "kotakTangki", "sapuPotong", "pipaKeluar", "resapan", "syarat", "dimMulai", "dimTeks", "sedot", "lumpurPenuh", "lolos", "rambat", "tarikAkhir", "cap"]) {
  ok(sndNear(T[name]), `bunyi di momen "${name}" (${T[name].toFixed(3)} dtk)`);
}
// hening: tidak ada nada musik yang MULAI di dalam jendela hening
for (const q of QUIET) {
  const inside = SCORE.filter((n) => n.t > q.t0 + 1e-3 && n.t < q.t1 - 1e-3);
  ok(inside.length === 0, `musik hening ${q.t0.toFixed(2)}–${q.t1.toFixed(2)} dtk (${q.why})`, inside.length ? inside.map((n) => n.t).join(",") : "");
}
// dua transisi bunyi: L-cut air resapan melewati hening 22.5; J-cut sebelum cut dimensi 27.5
ok(EVENTS.some((e) => e.type === "trickle" && e.t <= 22.51 && e.t + e.dur >= 23.9), "L-cut: air resapan terbawa melewati hening 22.5–24.0");
ok(EVENTS.some((e) => (e.type === "slide" || e.type === "squeak") && e.t < 27.5 && e.t >= 27.0), "J-cut: gesekan T-square/jangka masuk sebelum cut dimensi 27.5");
// dua hening minimal
ok(QUIET.filter((q) => q.t1 - q.t0 >= 0.5).length >= 2, "minimal dua keheningan >= 0,5 dtk");

// ================================================================ 2. subtitle
console.log("\n== subtitle (catatan gambar) ==");
for (let i = 0; i < CUES.length; i++) {
  const c = CUES[i];
  const dur = c.t1 - c.t0;
  const sp = c.s1 - c.s0;
  const need = Math.max(1.8, sp + 0.2);
  const chars = [...c.text.replace(/\s/g, "")].length;
  ok(dur >= need - 1e-6, `cue ${c.n} tayang ${dur.toFixed(2)} dtk (ucapan ${sp.toFixed(2)})`, `butuh >= ${need.toFixed(2)}`);
  ok(c.t0 <= c.s0 + 0.4 && c.t1 >= c.s1 - 0.01, `cue ${c.n} menutup ucapan ${c.s0.toFixed(2)}–${c.s1.toFixed(2)}`, `tayang ${c.t0.toFixed(2)}–${c.t1.toFixed(2)}`);
  ok(dur >= chars / 18, `cue ${c.n} kecepatan baca ${(chars / dur).toFixed(1)} huruf/dtk (<= 18)`);
  ok(c.lines.length <= 3, `cue ${c.n} ${c.lines.length} baris`);
  if (i + 1 < CUES.length) ok(c.t1 <= CUES[i + 1].t0 + 1e-6, `cue ${c.n} tidak menumpuk cue ${c.n + 1}`);
}

// ================================================================ 3. readcheck: semua teks di layar cukup lama & utuh
console.log("\n== readcheck (teks di layar) ==");
const STEP = 0.02;
const runs = new Map();
const seen = new Set();
const activeTexts = (t) => TEXTS.filter((x) => !x.pass && t >= x.t0 && t <= x.t1);
const screenRect = (box, cam) => {
  const sx0 = 540 + (box.x0 - cam.x) * cam.z + cam.bx;
  const sx1 = 540 + (box.x1 - cam.x) * cam.z + cam.bx;
  const sy0 = 960 + (box.y0 - cam.y) * cam.z + cam.by;
  const sy1 = 960 + (box.y1 - cam.y) * cam.z + cam.by;
  return {x0: sx0, y0: sy0, x1: sx1, y1: sy1};
};
const overlap = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const live = new Map();
for (let t = 0; t <= DUR + 1e-9; t += STEP) {
  const cam = camAt(t);
  const plates = CUES.filter((c) => t >= c.t0 && t <= c.t1).map((c) => ({x0: c.box.x, y0: c.box.y, x1: c.box.x + c.box.w, y1: c.box.y + c.box.h}));
  const vis = new Set();
  for (const x of activeTexts(t)) {
    const r = screenRect(x.box, cam);
    const inside = r.x0 >= 2 && r.y0 >= 2 && r.x1 <= 1078 && r.y1 <= 1918;
    const covered = plates.some((p) => overlap(r, p));
    if (inside && !covered) {
      vis.add(x.id);
      if (!live.has(x.id)) live.set(x.id, {t0: t, run: 0, done: false});
      const s = live.get(x.id);
      if (!s.done) s.run = t + STEP - s.t0;
    }
  }
  for (const [id, s] of live) if (!s.done && !vis.has(id)) s.done = true;
}
for (const x of TEXTS) {
  if (x.pass) continue;
  const chars = [...x.text.replace(/\s/g, "")].length;
  let need = Math.max(1.5, chars / 15 + 1.5);
  if (x.id === "judul1" || x.id === "judul2") need = Math.max(need, 4);
  const s = live.get(x.id);
  const run = s?.run ?? 0;
  const pass = !!s && run >= need - 1e-6;
  if (!pass) bad++;
  console.log(`${pass ? "OK " : "BAD"} ${x.id.padEnd(15)} ${String(chars).padStart(3)} huruf  butuh ${need.toFixed(2)} dtk  tampil ${run.toFixed(2)} dtk  mulai ${s ? s.t0.toFixed(2) : "-"}  ${JSON.stringify(x.text.slice(0, 30))}`);
}
const passed = TEXTS.filter((x) => x.pass).length;
console.log(`--  ${passed} teks dekoratif/ringkasan ditandai pass: true (tidak dihitung)`);

console.log(bad ? `\nGAGAL: ${bad} pemeriksaan tidak lolos.` : "\nSEMUA LOLOS.");
process.exit(bad ? 1 : 0);
