// Nyasar Lab — worker situs.
// Tugas: melayani berkas video dari R2 (mendukung Range supaya bisa digeser di HP),
// katalog video yang bisa memuat ratusan sampai ribuan entri, halaman kelola, dan aset statis.
//
// Variabel lingkungan yang dipakai:
//   env.FILES      bucket R2 (video + poster + katalog.json)
//   env.KUNCI_LAB  kata kunci untuk halaman kelola (wajib untuk semua perubahan)
//   env.ASSETS     aset statis (halaman situs)
import {halamanVideo} from "./halaman-video.js";

const JENIS = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  wav: "audio/wav",
  ogg: "audio/ogg",
  flac: "audio/flac",
  aac: "audio/aac",
  mp4: "video/mp4",
  webm: "video/webm",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const BATAS_VIDEO = 300 * 1024 * 1024;
const BATAS_LAIN = 25 * 1024 * 1024;
const KATALOG = "katalog.json";

/* ------------------------------------------------------------------ alat bantu */
function json(isi, status = 200) {
  return new Response(JSON.stringify(isi), {
    status,
    headers: {"content-type": "application/json; charset=utf-8", "cache-control": "no-store"},
  });
}

const mb = (b) => `${(b / 1024 / 1024).toFixed(1)} MB`;

function slugkan(teks) {
  return (
    String(teks || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "video"
  );
}

function rapikanNama(nama) {
  return (
    String(nama || "")
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^[.-]+|[.-]+$/g, "")
      .slice(-80) || "berkas"
  );
}

function lolosKunci(request, env, url) {
  const disimpan = env.KUNCI_LAB;
  if (!disimpan) return false;
  const dikirim = request.headers.get("x-kunci") || url.searchParams.get("kunci") || "";
  if (dikirim.length !== disimpan.length) return false;
  let beda = 0;
  for (let i = 0; i < disimpan.length; i++) beda |= dikirim.charCodeAt(i) ^ disimpan.charCodeAt(i);
  return beda === 0;
}

async function wajibKunci(request, env, url) {
  if (lolosKunci(request, env, url)) return null;
  if (!env.KUNCI_LAB) return json({error: "Kunci lab belum diatur di server."}, 503);
  return json({error: "Kunci lab salah atau belum diisi."}, 401);
}

/* ------------------------------------------------------------------ katalog */
async function bacaKatalog(env) {
  const obj = await env.FILES.get(KATALOG);
  if (!obj) return {butir: []};
  try {
    const isi = JSON.parse(await obj.text());
    return Array.isArray(isi?.butir) ? isi : {butir: []};
  } catch {
    return {butir: []};
  }
}

async function tulisKatalog(env, katalog) {
  await env.FILES.put(KATALOG, JSON.stringify(katalog, null, 1), {
    httpMetadata: {contentType: "application/json; charset=utf-8"},
  });
}

function urlBerkas(asal, key) {
  return new URL(`/berkas/${key.split("/").map(encodeURIComponent).join("/")}`, asal).toString();
}

// Video dan poster boleh disimpan di R2 (key) atau berupa tautan luar (sumber, poster).
const alamatLuar = (s) => /^https?:\/\//i.test(String(s || ""));

// GitHub Releases mengirim berkas sebagai application/octet-stream + attachment,
// sehingga Safari iPhone menolak memutarnya. Tautan rilis lab ini diputar lewat
// /putar: worker mengambil ulang lalu mengirim dengan tipe video/mp4 dan Range.
const AWALAN_RILIS = "https://github.com/akhyarulf/nyasar-lab-freebuff/releases/download/";

function lewatPutar(asal, url) {
  return String(url).startsWith(AWALAN_RILIS)
    ? new URL(`/putar?u=${encodeURIComponent(url)}`, asal).toString()
    : url;
}

function tautanVideo(asal, b) {
  return b.sumber ? lewatPutar(asal, b.sumber) : urlBerkas(asal, b.key);
}

function tautanPoster(asal, b) {
  if (!b.poster) return null;
  return alamatLuar(b.poster) ? lewatPutar(asal, b.poster) : urlBerkas(asal, b.poster);
}

/* ------------------------------------------------------------------ caption */
// Caption siap tempel untuk Instagram, Facebook, TikTok, dan YouTube.
// Dibuat dari judul, ringkasan, dan tag supaya tidak perlu menulis ulang.
function tagar(daftar) {
  const dasar = (daftar || [])
    .map((t) => `#${String(t).toLowerCase().replace(/[^a-z0-9]+/g, "")}`)
    .filter((t) => t.length > 1);
  return [...new Set([...dasar, "#nyasarlab"])].slice(0, 9).join(" ");
}

// Gabungkan bagian caption: buang yang kosong dan yang persis sama.
function gabung(...bagian) {
  const bersih = bagian.map((s) => String(s || "").trim()).filter(Boolean);
  return [...new Set(bersih)].join("\n\n");
}

function buatCaption(b) {
  const judul = String(b.judul || "").trim();
  const ringkas = String(b.ringkas || "").trim();
  const tag = tagar(b.tag);
  const kalimat = (ringkas.split(/(?<=[.!?])\s+/).slice(0, 2).join(" ") || judul).trim();
  return {
    ig: gabung(judul, ringkas, "Simpan biar nggak lupa, lalu bagikan ke teman yang suka penasaran.", tag),
    fb: gabung(judul, ringkas, "Kamu pernah kepikiran soal ini juga, nggak?", tag),
    tt: gabung(judul, kalimat, "Ternyata ada alasannya. Kamu baru tahu juga?", tag),
    yt: gabung(judul, ringkas, "Penjelasan lengkapnya ada di video ini, cuma sebentar.", `${tag} #shorts`),
  };
}

function tampilkan(butir, asal) {
  return butir.map((b) => ({
    id: b.id,
    slug: b.slug,
    judul: b.judul,
    ringkas: b.ringkas || "",
    tag: b.tag || [],
    durasi: b.durasi || 0,
    ukuran: b.ukuran || 0,
    rasio: b.rasio || "9/16",
    dibuat: b.dibuat,
    videoUrl: tautanVideo(asal, b),
    posterUrl: tautanPoster(asal, b),
    tonton: `/v/${b.slug}`,
    caption: buatCaption(b),
  }));
}

async function daftar(request, env, url) {
  const katalog = await bacaKatalog(env);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const tag = (url.searchParams.get("tag") || "").trim().toLowerCase();
  const urut = url.searchParams.get("urut") || "baru";
  const per = Math.min(Math.max(Number(url.searchParams.get("per") || 24), 1), 60);
  const hal = Math.max(Number(url.searchParams.get("hal") || 1), 1);

  let butir = katalog.butir.slice();
  if (q) {
    butir = butir.filter((b) => `${b.judul} ${b.ringkas} ${(b.tag || []).join(" ")}`.toLowerCase().includes(q));
  }
  if (tag) butir = butir.filter((b) => (b.tag || []).some((t) => t.toLowerCase() === tag));

  if (urut === "judul") butir.sort((a, b) => a.judul.localeCompare(b.judul, "id"));
  else if (urut === "lama") butir.sort((a, b) => String(a.dibuat).localeCompare(String(b.dibuat)));
  else butir.sort((a, b) => String(b.dibuat).localeCompare(String(a.dibuat)));

  const semuaTag = [...new Set(katalog.butir.flatMap((b) => b.tag || []))].sort((a, b) => a.localeCompare(b, "id"));
  const total = butir.length;
  const mulai = (hal - 1) * per;

  return json({
    total,
    hal,
    per,
    halaman: Math.max(Math.ceil(total / per), 1),
    tag: semuaTag,
    butir: tampilkan(butir.slice(mulai, mulai + per), url.origin),
  });
}

async function simpanButir(request, env, url) {
  const tolak = await wajibKunci(request, env, url);
  if (tolak) return tolak;
  if (request.method !== "POST") return json({error: "Gunakan POST."}, 405);

  const isi = await request.json().catch(() => null);
  if (!isi || !isi.judul) return json({error: "Judul wajib diisi."}, 400);

  const katalog = await bacaKatalog(env);
  const tag = (Array.isArray(isi.tag) ? isi.tag : String(isi.tag || "").split(","))
    .map((t) => String(t).trim())
    .filter(Boolean)
    .slice(0, 8);

  const lama = isi.id ? katalog.butir.find((b) => b.id === isi.id) : null;
  if (isi.id && !lama) return json({error: "Video itu tidak ada di katalog."}, 404);

  const sumber = isi.sumber !== undefined ? String(isi.sumber || "").trim() : lama?.sumber || "";
  if (sumber && !alamatLuar(sumber)) return json({error: "Tautan video harus diawali http:// atau https://."}, 400);

  const poster = isi.poster !== undefined ? isi.poster || null : lama?.poster || null;
  if (poster && String(poster).includes("://") && !alamatLuar(poster)) {
    return json({error: "Tautan poster harus diawali http:// atau https://."}, 400);
  }

  // key boleh dikosongkan (isi.key = "") kalau video sudah pindah ke tautan sumber.
  const key = isi.key !== undefined ? String(isi.key || "").trim() || null : lama?.key || null;
  if (!key && !sumber) return json({error: "Berkas video belum dipilih."}, 400);

  const info = key ? await env.FILES.head(key) : null;
  if (key && !info) return json({error: "Berkas videonya tidak ditemukan di penyimpanan."}, 404);

  let slug = lama?.slug || slugkan(isi.judul);
  if (!lama || slug !== slugkan(isi.judul)) {
    const dasar = slugkan(isi.judul);
    slug = dasar;
    let n = 2;
    while (katalog.butir.some((b) => b.slug === slug && b.id !== isi.id)) slug = `${dasar}-${n++}`;
  }

  const butir = {
    id: lama?.id || `v${Date.now().toString(36)}`,
    slug,
    judul: String(isi.judul).trim().slice(0, 140),
    ringkas: String(isi.ringkas || "").trim().slice(0, 400),
    tag,
    durasi: Number(isi.durasi || lama?.durasi || 0),
    rasio: isi.rasio || lama?.rasio || "9/16",
    key,
    sumber: sumber || null,
    poster,
    ukuran: info ? info.size : Number(isi.ukuran || lama?.ukuran || 0),
    dibuat: lama?.dibuat || new Date().toISOString(),
    diubah: new Date().toISOString(),
  };

  katalog.butir = lama ? katalog.butir.map((b) => (b.id === lama.id ? butir : b)) : [butir, ...katalog.butir];
  await tulisKatalog(env, katalog);
  return json({ok: true, butir: tampilkan([butir], url.origin)[0]});
}

async function hapusButir(request, env, url) {
  const tolak = await wajibKunci(request, env, url);
  if (tolak) return tolak;
  if (request.method !== "POST") return json({error: "Gunakan POST."}, 405);

  const isi = await request.json().catch(() => null);
  if (!isi) return json({error: "Kirim {id} atau {key}."}, 400);

  const katalog = await bacaKatalog(env);
  let kena = [];
  if (isi.id) {
    kena = katalog.butir.filter((b) => b.id === isi.id);
    katalog.butir = katalog.butir.filter((b) => b.id !== isi.id);
    await tulisKatalog(env, katalog);
  }
  if (isi.key && !kena.length) {
    await env.FILES.delete(String(isi.key));
    return json({ok: true});
  }
  if (!kena.length) return json({error: "Tidak ada yang dihapus."}, 404);

  if (isi.berkas !== false) {
    for (const b of kena) {
      if (b.key) await env.FILES.delete(b.key);
      if (b.poster && !alamatLuar(b.poster)) await env.FILES.delete(b.poster);
    }
  }
  return json({ok: true, dihapus: kena.length});
}

/* ------------------------------------------------------------------ unggah */
async function unggah(request, env, url) {
  const tolak = await wajibKunci(request, env, url);
  if (tolak) return tolak;
  if (request.method !== "POST") return json({error: "Gunakan POST."}, 405);

  const nama = rapikanNama(url.searchParams.get("nama") || "berkas");
  const ext = nama.includes(".") ? nama.split(".").pop() : "";
  if (!JENIS[ext]) {
    return json({error: `Jenis .${ext || "?"} tidak didukung. Boleh: ${Object.keys(JENIS).join(", ")}.`}, 415);
  }

  const batas = ext === "mp4" || ext === "webm" ? BATAS_VIDEO : BATAS_LAIN;
  const panjang = Number(request.headers.get("content-length") || 0);
  if (panjang > batas) return json({error: `Berkas ${mb(panjang)}, batas ${mb(batas)}.`}, 413);
  if (!request.body) return json({error: "Berkas kosong."}, 400);

  const folder = ext === "mp4" || ext === "webm" ? "video" : ["jpg", "jpeg", "png", "webp"].includes(ext) ? "poster" : "audio";
  const key = `${folder}/${Date.now().toString(36)}-${nama}`;
  await env.FILES.put(key, request.body, {
    httpMetadata: {contentType: JENIS[ext]},
    customMetadata: {nama, diunggah: new Date().toISOString()},
  });

  const info = await env.FILES.head(key);
  return json({ok: true, key, nama, ukuran: info ? info.size : panjang, ext, url: urlBerkas(url.origin, key)});
}

/* ------------------------------------------------------------------ berkas + Range */
async function berkas(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Gunakan GET.", {status: 405, headers: {"content-type": "text/plain; charset=utf-8"}});
  }

  const key = decodeURIComponent(url.pathname.replace(/^\/berkas\//, ""));
  if (!key || key.includes("..")) {
    return new Response("Berkas tidak ditemukan.", {status: 404, headers: {"content-type": "text/plain; charset=utf-8"}});
  }

  const info = await env.FILES.head(key);
  if (!info) {
    return new Response("Berkas tidak ditemukan.", {status: 404, headers: {"content-type": "text/plain; charset=utf-8"}});
  }

  const jenis = info.httpMetadata?.contentType || "application/octet-stream";
  const kepala = {
    "content-type": jenis,
    "accept-ranges": "bytes",
    "cache-control": key === KATALOG ? "no-store" : "public, max-age=604800",
  };

  let status = 200;
  let mulai = 0;
  let akhir = Math.max(info.size - 1, 0);
  let rentang = null;
  const minta = request.headers.get("range");

  if (minta) {
    const cocok = /^bytes=(\d*)-(\d*)$/.exec(minta.trim());
    if (!cocok || (!cocok[1] && !cocok[2])) {
      return new Response(null, {status: 416, headers: {"content-range": `bytes */${info.size}`}});
    }
    if (cocok[1]) {
      mulai = Number(cocok[1]);
      akhir = cocok[2] ? Math.min(Number(cocok[2]), info.size - 1) : info.size - 1;
    } else {
      mulai = Math.max(info.size - Number(cocok[2]), 0);
      akhir = info.size - 1;
    }
    if (mulai > akhir || mulai >= info.size) {
      return new Response(null, {status: 416, headers: {"content-range": `bytes */${info.size}`}});
    }
    status = 206;
    rentang = `bytes ${mulai}-${akhir}/${info.size}`;
  }

  kepala["content-length"] = String(status === 206 ? akhir - mulai + 1 : info.size);
  if (rentang) kepala["content-range"] = rentang;
  if (url.searchParams.get("unduh")) {
    const nama = (info.customMetadata?.nama || key.split("/").pop()).replace(/[^\w.-]+/g, "-");
    kepala["content-disposition"] = `attachment; filename="${nama}"`;
  }

  if (request.method === "HEAD") return new Response(null, {status, headers: kepala});

  const obj = await env.FILES.get(key, status === 206 ? {range: {offset: mulai, length: akhir - mulai + 1}} : undefined);
  if (!obj) {
    return new Response("Berkas tidak ditemukan.", {status: 404, headers: {"content-type": "text/plain; charset=utf-8"}});
  }
  return new Response(obj.body, {status, headers: kepala});
}

/* ------------------------------------------------------------------ daftar berkas */
// Untuk merapikan penyimpanan: lihat berkas yang menumpuk, lalu hapus lewat /api/hapus.
async function daftarBerkas(request, env, url) {
  const tolak = await wajibKunci(request, env, url);
  if (tolak) return tolak;

  const awalan = url.searchParams.get("awalan") || "";
  const berkas = [];
  let kursor;
  do {
    const hasil = await env.FILES.list({prefix: awalan, cursor: kursor, limit: 1000});
    for (const o of hasil.objects) {
      berkas.push({key: o.key, ukuran: o.size, diunggah: o.uploaded ? o.uploaded.toISOString() : null});
    }
    kursor = hasil.truncated ? hasil.cursor : undefined;
  } while (kursor);

  berkas.sort((a, b) => String(b.diunggah).localeCompare(String(a.diunggah)));
  return json({jumlah: berkas.length, berkas});
}

/* ------------------------------------------------------------------ statistik ringkas */
async function statistik(request, env, url) {
  const tolak = await wajibKunci(request, env, url);
  if (tolak) return tolak;
  const katalog = await bacaKatalog(env);
  const ukuran = katalog.butir.reduce((n, b) => n + (b.ukuran || 0), 0);
  return json({jumlah: katalog.butir.length, ukuran});
}

/* ------------------------------------------------------------------ putar (GitHub Releases) */
function jenisDariNama(nama) {
  const ext = String(nama || "").toLowerCase().split(".").pop();
  return JENIS[ext] || "application/octet-stream";
}

async function putarRelay(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Gunakan GET.", {status: 405, headers: {"content-type": "text/plain; charset=utf-8"}});
  }

  const target = url.searchParams.get("u") || "";
  if (!target.startsWith(AWALAN_RILIS)) {
    return new Response("Hanya berkas GitHub Releases lab ini yang bisa diputar lewat sini.", {
      status: 403,
      headers: {"content-type": "text/plain; charset=utf-8"},
    });
  }

  const kepala = {"user-agent": "nyasar-lab-relay"};
  const rentang = request.headers.get("range");
  if (rentang) kepala.range = rentang;

  const hulu = await fetch(target, {method: request.method, headers: kepala, redirect: "follow"});
  if (!hulu.ok) {
    return new Response("Berkas di GitHub tidak bisa diambil.", {
      status: hulu.status === 404 ? 404 : 502,
      headers: {"content-type": "text/plain; charset=utf-8"},
    });
  }

  const jawab = {
    "content-type": jenisDariNama(new URL(target).pathname),
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=604800",
  };
  for (const h of ["content-length", "content-range", "etag", "last-modified"]) {
    const nilai = hulu.headers.get(h);
    if (nilai) jawab[h] = nilai;
  }

  if (request.method === "HEAD") return new Response(null, {status: hulu.status, headers: jawab});
  return new Response(hulu.body, {status: hulu.status, headers: jawab});
}

/* ------------------------------------------------------------------ router */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const jalur = url.pathname;

    try {
      if (jalur === "/api/katalog") {
        return request.method === "POST" ? await simpanButir(request, env, url) : await daftar(request, env, url);
      }
      if (jalur === "/api/unggah") return await unggah(request, env, url);
      if (jalur === "/api/hapus") return await hapusButir(request, env, url);
      if (jalur === "/api/stat") return await statistik(request, env, url);
      if (jalur === "/api/berkas") return await daftarBerkas(request, env, url);
      if (jalur === "/putar") return await putarRelay(request, env, url);
      if (jalur.startsWith("/berkas/")) return await berkas(request, env, url);
      if (jalur.startsWith("/v/")) {
        const slug = decodeURIComponent(jalur.slice(3)).replace(/\/+$/, "");
        const katalog = await bacaKatalog(env);
        const butir = katalog.butir.find((b) => b.slug === slug);
        if (!butir) {
          return new Response("Video tidak ditemukan. Kembali ke daftar: /", {
            status: 404,
            headers: {"content-type": "text/plain; charset=utf-8"},
          });
        }
        return new Response(halamanVideo(tampilkan([butir], url.origin)[0], katalog.butir.length), {
          headers: {"content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60"},
        });
      }
      return env.ASSETS.fetch(request);
    } catch (galat) {
      return json({error: `Gagal memproses: ${galat?.message || galat}`}, 500);
    }
  },
};
