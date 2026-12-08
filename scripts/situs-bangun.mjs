// Menyalin sumber situs (situs/) ke folder yang diunggah (dist-situs/).
// Video tidak ikut: berkas video tinggal di penyimpanan R2 dan dipanggil lewat /berkas/.
// Pakai: node scripts/situs-bangun.mjs
import fs from "node:fs";
import path from "node:path";

const akar = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const sumber = path.join(akar, "situs");
const tujuan = path.join(akar, "dist-situs");

fs.rmSync(path.join(tujuan, "public"), {recursive: true, force: true});
fs.mkdirSync(path.join(tujuan, "public"), {recursive: true});

for (const berkas of ["index.js", "halaman-video.js", "manifest.json"]) {
  fs.copyFileSync(path.join(sumber, berkas), path.join(tujuan, berkas));
}

const publik = path.join(sumber, "public");
for (const berkas of fs.readdirSync(publik)) {
  const dari = path.join(publik, berkas);
  if (fs.statSync(dari).isDirectory()) {
    fs.cpSync(dari, path.join(tujuan, "public", berkas), {recursive: true});
  } else {
    fs.copyFileSync(dari, path.join(tujuan, "public", berkas));
  }
}

const daftar = fs.readdirSync(path.join(tujuan, "public")).sort();
console.log(`dist-situs siap: ${daftar.join(", ")}`);
