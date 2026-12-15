// ekspor-timeline.mjs — ubah videos/<slug>/timeline.mjs jadi bahan untuk mixer & subtitle.
// Pakai: node scripts/ekspor-timeline.mjs <slug>
// Hasil: out/timeline-<slug>.json (skor, foley, ambience, bagian) dan out/<slug>.srt (dari CUES).
import fs from "node:fs";
import path from "node:path";
import {pathToFileURL} from "node:url";

const root = process.cwd();
const slug = process.argv[2];
if (!slug) {
  console.log("Pakai: node scripts/ekspor-timeline.mjs <slug>");
  process.exit(1);
}
const TL = await import(pathToFileURL(path.join(root, "videos", slug, "timeline.mjs")).href);
const data = {
  slug,
  DUR: TL.DUR,
  FPS: TL.FPS,
  BPM: TL.BPM,
  BEAT: TL.BEAT,
  SECTIONS: TL.SECTIONS,
  SCORE: TL.SCORE,
  EVENTS: TL.EVENTS,
  AMB: TL.AMB,
  QUIET: TL.QUIET,
  CUES: TL.CUES.map((c) => ({n: c.n, t0: c.t0, t1: c.t1, s0: c.s0, s1: c.s1, text: c.text})),
};
fs.mkdirSync(path.join(root, "out"), {recursive: true});
fs.writeFileSync(path.join(root, "out", `timeline-${slug}.json`), JSON.stringify(data, null, 1));

const pad = (x, n = 2) => String(x).padStart(n, "0");
const srtTime = (t) => {
  const ms = Math.round(t * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000), r = ms % 1000;
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(r, 3)}`;
};
// Subtitle memakai waktu tayang pelat (t0..t1), bukan waktu ucapan.
const srt = TL.CUES.map((c) => `${c.n}\n${srtTime(c.t0)} --> ${srtTime(c.t1)}\n${c.text}\n`).join("\n");
fs.writeFileSync(path.join(root, "out", `${slug}.srt`), srt);

console.log(`ekspor: out/timeline-${slug}.json (${data.SCORE.length} nada, ${data.EVENTS.length} foley, ${data.AMB.length} ambience)`);
console.log(`ekspor: out/${slug}.srt (${TL.CUES.length} cue)`);
