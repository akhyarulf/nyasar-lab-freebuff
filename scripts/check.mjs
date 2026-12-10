// Cek file video SEBELUM render, supaya salah ketik ketahuan dalam hitungan detik,
// bukan setelah render selesai. Tidak butuh npm install.
// Pakai:  node scripts/check.mjs [slug]
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {alignWords, findPhrase, locatePhrase, parseStt, tokenizeScript} from "../src/engine/timing.mjs";

const ALLOWED_IMPORTS = [
  /^react$/,
  /^remotion$/,
  /^\.\.\/kit$/,
  /^\.\.\/kit3d$/,
  /^\.\.\/kit3d-hiasan$/,
  /^@remotion\/google-fonts\/[A-Za-z0-9]+$/,
  // 3D: kit.tsx = low-poly flat (video lama), kit3d.tsx = 3D penuh (bevel + tekstur + ACES)
  /^three$/,
  /^@remotion\/three$/,
  /^@react-three\/fiber$/,
];

const lineOf = (src, index) => src.slice(0, index).split("\n").length;

export function validateProject(root, slug) {
  const errors = [];
  const warnings = [];
  const info = [];
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);
  const dir = path.join(root, "videos", slug);

  if (!fs.existsSync(dir)) {
    err(`Folder videos/${slug}/ tidak ada.`);
    return {errors, warnings, info};
  }
  const vPath = path.join(dir, "Video.tsx");
  const nPath = path.join(dir, "naskah.txt");
  const mp3 = path.join(dir, "voiceover.mp3");
  const sttPath = path.join(dir, "stt.json");

  if (!fs.existsSync(mp3)) err(`videos/${slug}/voiceover.mp3 tidak ada.`);
  if (!fs.existsSync(nPath)) err(`videos/${slug}/naskah.txt tidak ada.`);
  if (!fs.existsSync(vPath)) err(`videos/${slug}/Video.tsx tidak ada.`);
  if (errors.length) return {errors, warnings, info};

  // ---- naskah
  const script = fs.readFileSync(nPath, "utf8");
  const tokens = tokenizeScript(script);
  if (!tokens.length) {
    err("naskah.txt kosong.");
    return {errors, warnings, info};
  }
  info.push(`Naskah: ${tokens.length} kata.`);
  // ---- aturan durasi dari PANDUAN: target 30 sampai 50 detik, tanpa batas keras.
  // Durasi asli diambil dari stt.json (hasil scripts/stt.py). Kalau belum ada, pakai perkiraan 2,2 kata/detik.
  let detik = null;
  let detikAsli = false;
  if (fs.existsSync(sttPath)) {
    try {
      const dur = Number(JSON.parse(fs.readFileSync(sttPath, "utf8")).duration);
      if (Number.isFinite(dur) && dur > 0) {
        detik = dur;
        detikAsli = true;
      }
    } catch {
      warn("stt.json tidak bisa dibaca: durasi memakai perkiraan dari jumlah kata.");
    }
  }
  if (detik === null) detik = tokens.length / 2.2;
  const bulat = Math.round(detik * 10) / 10;
  info.push(`Durasi: ${bulat} detik${detikAsli ? " (dari stt.json)" : " (perkiraan dari jumlah kata)"}.`);
  if (detik > 60) warn(`Durasi ${bulat} detik, jauh di atas target 30 sampai 50 detik. Cek lagi, idenya masih satu?`);
  else if (detik > 50) warn(`Durasi ${bulat} detik, lewat target 30 sampai 50 detik. Masih boleh, tapi lebih baik dipotong.`);
  else if (detik < 20) warn(`Durasi ${bulat} detik, di bawah 20 detik. Terlalu pendek untuk pembuka, isi, dan penutup.`);
  const banned = tokens.findIndex((t) => t.key === "lho" || t.key === "loh");
  if (banned >= 0) err(`naskah.txt kata ke-${banned + 1}: "${tokens[banned].text}". Kata "lho"/"loh" dilarang di naskah.`);
  const digits = tokens.findIndex((t) => /[0-9]/.test(t.text));
  if (digits >= 0)
    err(
      `naskah.txt kata ke-${digits + 1}: "${tokens[digits].text}" memuat angka. Tulis dengan huruf ` +
        `("sepuluh meter", bukan "10 meter") supaya cocok dengan transkrip voice over.`
    );

  // ---- Video.tsx
  const src = fs.readFileSync(vPath, "utf8");
  if (!/export\s+default\b/.test(src)) err("Video.tsx tidak punya `export default` (komponen React utama).");

  for (const m of src.matchAll(/(?:^|\n)\s*import\s+(?:[^"';]*?\s+from\s+)?["']([^"']+)["']/g)) {
    const mod = m[1];
    if (!ALLOWED_IMPORTS.some((re) => re.test(mod))) {
      err(
        `Video.tsx baris ${lineOf(src, m.index + 1)}: import dari "${mod}" tidak diizinkan. ` +
          `Hanya: react, remotion, ../kit, ../kit3d, ../kit3d-hiasan, @remotion/google-fonts/<NamaFont>, three, @remotion/three, @react-three/fiber.`
      );
    }
  }
  const is3D = /<Scene3D\b|<Stage3D\b|<ThreeCanvas\b/.test(src);
  const full3D = /<Stage3D\b/.test(src);
  const is2D = /<svg\b/.test(src);
  if (!is3D && !is2D)
    err(
      "Video.tsx tidak punya panggung: gambar adegan dengan <Stage3D> (3D penuh), <Scene3D> (3D low-poly lama), atau <svg> (2D)."
    );
  if (is3D && is2D)
    warn("Video.tsx mencampur <Scene3D> dan <svg>. Pilih satu gaya: 2D penuh (satu peta SVG) atau 3D penuh.");
  if (/<(?:Camera|PopSvg)\b|\bstarPoints\b/.test(src))
    err(
      "Video.tsx memakai perkakas 2D lama (Camera, PopSvg, starPoints) yang sudah dihapus. Kamera 2D sekarang digerakkan lewat viewBox di dalam <svg>."
    );
  if (is2D && !/viewBox=/.test(src))
    warn("Ada <svg> tanpa viewBox: kamera 2D (pan/zoom) hampir selalu digerakkan lewat viewBox.");
  if (is2D && /\bscale\(/.test(src) && /non-scaling-stroke/.test(src))
    warn(
      "Video.tsx memakai non-scaling-stroke bersama scale(): di Chrome bentuk bisa hilang/berubah. Lebih aman ukur tebal garis dalam satuan dunia dan gerakkan kamera lewat viewBox."
    );
  if (is3D) {
    const meshCount = (src.match(/<mesh\b/g) || []).length + 2 * (src.match(/<Obj\b/g) || []).length;
    if (meshCount > 150)
      warn(
        `Perkiraan ${meshCount} mesh di Video.tsx (batas anjuran sekitar 150, termasuk garis tepi <Obj>). Render tanpa GPU bisa sangat lambat.`
      );
    if (!full3D && !/<Obj\b/.test(src))
      warn("Video.tsx belum memakai <Obj>: benda 3D tanpa garis tepi ink terlihat belum jadi. Bungkus benda utama dengan <Obj> dari kit.");
  }
  if (/<Audio\b/.test(src)) err("Video.tsx tidak boleh memakai <Audio>: pakai <Sfx> dari kit untuk efek suara (musik latar dipasang mesin).");
  // ---- efek suara: nama kind harus salah satu yang ada di public/sfx/
  const SFX_KINDS = ["pop", "whoosh", "tick", "impact", "riser"];
  for (const m of src.matchAll(/<Sfx\b[^>]*?\bkind\s*=\s*["']([^"']*)["']/g)) {
    if (!SFX_KINDS.includes(m[1]))
      err(
        `Video.tsx baris ${lineOf(src, m.index)}: <Sfx kind="${m[1]}"> tidak dikenal. ` +
          `Pilihan: ${SFX_KINDS.join(", ")}. (File ${m[1]}.wav tidak ada di public/sfx/, render akan gagal.)`
      );
  }
  if (/Math\.random\s*\(/.test(src)) err("Video.tsx memakai Math.random(): hasil render jadi tidak stabil. Pakai random(\"seed\") dari remotion.");
  if (/\b(?:src|href)\s*=\s*["']https?:/.test(src) || /url\(\s*["']?https?:/.test(src))
    warn("Video.tsx tampaknya memuat file dari internet (http). Render bisa gagal. Gambar sebaiknya digambar sendiri dengan SVG.");
  if (/\btransition\s*:|@keyframes|\banimation\s*:/.test(src))
    warn("Video.tsx memakai CSS transition/animation. Itu tidak ikut terekam saat render. Pakai useTween/useSpringAt/useSec.");
  if (/\bat\s*\(/.test(src) === false) warn("Video.tsx tidak memakai at(\"frasa\"). Visual tidak akan terikat ke kata di voice over.");
  if (/\buseFrame\s*\(/.test(src))
    warn("Video.tsx memakai useFrame() dari react-three-fiber. Itu tidak sinkron dengan render video. Hitung gerak dari useSec()/useTween() lalu atur posisi objek langsung.");
  if (!full3D && /<(?:meshStandardMaterial|meshPhongMaterial|meshLambertMaterial)\b(?![^>]*flatShading)/.test(src))
    warn("Ada material 3D tanpa flatShading. Untuk tampilan low-poly yang datar, tambahkan flatShading pada materialnya.");
  const lines = src.split("\n").length;
  if (lines > 800) warn(`Video.tsx ${lines} baris, cukup panjang. Pertimbangkan menyederhanakan supaya mudah diperbaiki.`);

  // ---- frasa di at()/atEnd() harus ada di naskah
  const re = /\b(at|atEnd)\(\s*(["'`])((?:\\.|(?!\2)[^\\])*)\2\s*(?:,\s*(\d+)\s*)?\)/g;
  let count = 0;
  for (const m of src.matchAll(re)) {
    const phrase = m[3];
    if (m[2] === "`" && phrase.includes("${")) continue; // frasa dinamis: tidak bisa dicek
    count++;
    const nth = m[4] ? Number(m[4]) : 1;
    if (!locatePhrase(tokens, phrase, nth)) {
      err(
        `Video.tsx baris ${lineOf(src, m.index)}: ${m[1]}("${phrase}"${nth > 1 ? ", " + nth : ""}) ` +
          `tidak ditemukan di naskah.txt. Frasa harus sama persis dengan kata di naskah (huruf besar/kecil dan tanda baca tidak berpengaruh).`
      );
    } else if (!m[4]) {
      // Frasa yang muncul lebih dari sekali tanpa nomor kemunculan menempel ke kemunculan pertama
      // secara diam-diam. Itu sering bukan yang dimaksud, jadi ditolak, bukan dibiarkan lewat.
      let occ = 0;
      for (let from = 0, found; (found = findPhrase(tokens, phrase, from)) >= 0; from = found + 1) occ++;
      if (occ > 1)
        err(
          `Video.tsx baris ${lineOf(src, m.index)}: ${m[1]}("${phrase}") muncul ${occ} kali di naskah, ` +
            `jadi visualnya akan menempel ke kemunculan pertama. Pilih yang dimaksud: ${m[1]}("${phrase}", 2), ` +
            `atau pakai frasa lain yang hanya muncul sekali.`
        );
    }
  }
  info.push(`Pemicu waktu (at/atEnd) yang dicek: ${count}.`);

  // ---- stt.json
  if (fs.existsSync(sttPath)) {
    let words = [];
    try {
      words = parseStt(JSON.parse(fs.readFileSync(sttPath, "utf8")));
    } catch (e) {
      err(`stt.json bukan JSON yang valid: ${e.message}`);
    }
    if (!errors.length) {
      if (!words.length) err("stt.json terbaca tapi tidak ada kata di dalamnya. Pastikan ekspor Speech to Text berformat JSON (bukan SRT).");
      else {
        const r = alignWords(tokens, words);
        const pct = Math.round(r.matchRatio * 100);
        info.push(`Kecocokan naskah dengan transkrip audio: ${pct}%.`);
        if (r.matchRatio < 0.5)
          err(
            `Kecocokan naskah dengan stt.json hanya ${pct}%. Kemungkinan stt.json masih dari video sebelumnya (lupa ditimpa), ` +
              `atau naskah.txt berubah setelah voice over dibuat. Upload stt.json yang baru.`
          );
        else if (r.matchRatio < 0.7) warn(`Kecocokan naskah dengan audio hanya ${pct}%. Apakah naskah berubah setelah voice over dibuat?`);
      }
    }
  } else {
    warn("stt.json tidak ada: subtitle dan pemicu waktu memakai perkiraan dan bisa meleset beberapa detik.");
  }

  // ---- musik latar (opsional)
  if (fs.existsSync(path.join(dir, "music.mp3"))) info.push("Musik latar: ada (volume diatur mesin, jauh di bawah suara).");

  return {errors, warnings, info};
}

export function printReport(slug, r) {
  console.log(`\n== ${slug} ==`);
  r.info.forEach((m) => console.log("  i  " + m));
  r.warnings.forEach((m) => console.log("  !  " + m));
  r.errors.forEach((m) => console.log("  X  " + m));
  console.log(r.errors.length ? `  GAGAL: ${r.errors.length} masalah harus diperbaiki.` : "  OK");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const arg = process.argv[2];
  const vdir = path.join(root, "videos");
  const slugs = arg ? [arg] : fs.existsSync(vdir) ? fs.readdirSync(vdir).filter((d) => fs.statSync(path.join(vdir, d)).isDirectory()) : [];
  let bad = 0;
  for (const s of slugs) {
    const r = validateProject(root, s);
    printReport(s, r);
    if (r.errors.length) bad++;
  }
  process.exit(bad ? 1 : 0);
}
