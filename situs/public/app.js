// Katalog Nyasar Lab: ambil daftar dari /api/katalog, gambar kartu, buka pemutar.
const kisi = document.getElementById("kisi");
const pesan = document.getElementById("pesan");
const tombolMuat = document.getElementById("muat");
const inputCari = document.getElementById("cari");
const pilihUrut = document.getElementById("urut");
const wadahTag = document.getElementById("chips-tag");
const jumlah = document.getElementById("jumlah");

const tirai = document.getElementById("tirai");
const tiraiVideo = document.getElementById("tirai-video");
const tiraiJudul = document.getElementById("tirai-judul");
const tiraiRingkas = document.getElementById("tirai-ringkas");
const tiraiTag = document.getElementById("tirai-tag");
const tiraiUnduh = document.getElementById("tirai-unduh");
const tiraiSalin = document.getElementById("tirai-salin");
const tiraiPlat = document.getElementById("tirai-plat");
const tiraiCaption = document.getElementById("tirai-caption");
const tiraiSalinCaption = document.getElementById("tirai-salin-caption");

let captionAktif = {};
let platAktif = "ig";

const PER = 24;
let hal = 1;
let total = 0;
let tagAktif = "";
let semuaButir = [];
let sedangMuat = false;

const waktu = (d) => {
  if (!d) return "";
  const m = Math.floor(d / 60);
  const s = Math.round(d % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

const ukuran = (b) => (b ? `${(b / 1024 / 1024).toFixed(b > 100 * 1024 * 1024 ? 0 : 1)} MB` : "");

function kartu(butir, nomor) {
  const a = document.createElement("a");
  a.className = "kartu";
  a.href = butir.tonton;
  a.dataset.slug = butir.slug;
  a.setAttribute("aria-label", `${butir.judul} — buka pemutar`);

  const layar = document.createElement("div");
  layar.className = "kartu__layar";
  const gradien = [
    "linear-gradient(160deg,#ffe6bd,#f6a6b2 55%,#1fa99b)",
    "linear-gradient(160deg,#cfe3dc,#1fa99b 60%,#2b2a4c)",
    "linear-gradient(160deg,#fff4e0,#ffc145 55%,#ff6b5b)",
    "linear-gradient(160deg,#f6a6b2,#ff6b5b 60%,#2b2a4c)",
  ];
  layar.style.background = gradien[nomor % gradien.length];

  if (butir.posterUrl) {
    const img = document.createElement("img");
    img.src = butir.posterUrl;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    layar.appendChild(img);
  } else {
    const kosong = document.createElement("div");
    kosong.className = "kartu__kosong";
    kosong.innerHTML = `<span>${String(nomor).padStart(2, "0")}</span>`;
    layar.appendChild(kosong);
  }

  const nomorEl = document.createElement("span");
  nomorEl.className = "kartu__nomor";
  nomorEl.textContent = String(nomor).padStart(2, "0");
  layar.appendChild(nomorEl);

  const putar = document.createElement("span");
  putar.className = "kartu__putar";
  putar.textContent = "▶";
  layar.appendChild(putar);

  const judul = document.createElement("div");
  judul.className = "kartu__judul";
  judul.textContent = butir.judul;

  const meta = document.createElement("div");
  meta.className = "kartu__meta";
  const bagian = [];
  if (butir.durasi) bagian.push(waktu(butir.durasi));
  if (butir.ukuran) bagian.push(ukuran(butir.ukuran));
  if ((butir.tag || []).length) bagian.push(butir.tag[0]);
  bagian.forEach((t) => {
    const s = document.createElement("span");
    s.textContent = t;
    meta.appendChild(s);
  });

  a.append(layar, judul, meta);
  return a;
}

function gambarChips(daftarTag) {
  wadahTag.innerHTML = "";
  const semua = document.createElement("button");
  semua.className = "chip";
  semua.textContent = "Semua";
  semua.setAttribute("aria-pressed", String(!tagAktif));
  semua.addEventListener("click", () => {
    tagAktif = "";
    gambarChips(daftarTag);
    muatUlang();
  });
  wadahTag.appendChild(semua);

  daftarTag.forEach((tag) => {
    const b = document.createElement("button");
    b.className = "chip";
    b.textContent = tag;
    b.setAttribute("aria-pressed", String(tagAktif === tag));
    b.addEventListener("click", () => {
      tagAktif = tagAktif === tag ? "" : tag;
      gambarChips(daftarTag);
      muatUlang();
    });
    wadahTag.appendChild(b);
  });
}

function tampilkanPesan(teks) {
  pesan.hidden = !teks;
  pesan.textContent = teks || "";
}

async function ambil(halamanBaru) {
  if (sedangMuat) return;
  sedangMuat = true;
  tampilkanPesan("");
  tombolMuat.disabled = true;

  const params = new URLSearchParams({hal: halamanBaru, per: PER, urut: pilihUrut.value});
  const q = inputCari.value.trim();
  if (q) params.set("q", q);
  if (tagAktif) params.set("tag", tagAktif);

  try {
    const jawab = await fetch(`/api/katalog?${params}`);
    const data = await jawab.json();
    if (!jawab.ok) throw new Error(data.error || "Katalog gagal dimuat.");

    total = data.total;
    jumlah.textContent = data.total;
    if (halamanBaru === 1) {
      kisi.innerHTML = "";
      semuaButir = [];
    }

    const mulai = semuaButir.length;
    semuaButir = semuaButir.concat(data.butir);
    data.butir.forEach((butir, i) => kisi.appendChild(kartu(butir, mulai + i + 1)));

    tombolMuat.hidden = semuaButir.length >= data.total;
    if (!data.total) tampilkanPesan("Belum ada video yang cocok. Coba kata lain.");
    else if (!data.butir.length) tampilkanPesan("Tidak ada lagi.");
    hal = halamanBaru;
  } catch (e) {
    tampilkanPesan(e.message || "Katalog gagal dimuat.");
  } finally {
    sedangMuat = false;
    tombolMuat.disabled = false;
    tombolMuat.textContent = "Muat video lain";
  }
}

async function muatUlang() {
  semuaButir = [];
  await ambil(1);
  await isiTag();
}

async function isiTag() {
  const jawab = await fetch("/api/katalog?per=1");
  const data = await jawab.json().catch(() => ({tag: []}));
  if (data.tag) gambarChips(data.tag);
}

/* ---------------------------------------------------------------- caption */
function pakaiCaption(plat) {
  platAktif = plat;
  tiraiCaption.value = captionAktif[plat] || "";
  tiraiCaption.style.height = "auto";
  tiraiCaption.style.height = tiraiCaption.scrollHeight + 2 + "px";
  tiraiPlat.querySelectorAll("[data-plat]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.plat === plat));
  });
}

tiraiPlat.addEventListener("click", (e) => {
  const b = e.target.closest("[data-plat]");
  if (b) pakaiCaption(b.dataset.plat);
});

tiraiSalinCaption.addEventListener("click", async () => {
  const isi = tiraiCaption.value;
  try {
    await navigator.clipboard.writeText(isi);
  } catch {
    tiraiCaption.focus();
    tiraiCaption.select();
    document.execCommand("copy");
  }
  tiraiSalinCaption.textContent = "Tersalin";
  setTimeout(() => (tiraiSalinCaption.textContent = "Salin caption"), 1500);
});

/* ---------------------------------------------------------------- pemutar */
function buka(butir, dorongSejarah) {
  tirai.hidden = false;
  document.body.style.overflow = "hidden";
  tiraiVideo.src = butir.videoUrl;
  tiraiVideo.poster = butir.posterUrl || "";
  tiraiJudul.textContent = butir.judul;
  tiraiRingkas.textContent = butir.ringkas || "";
  tiraiTag.innerHTML = "";
  (butir.tag || []).forEach((t) => {
    const s = document.createElement("span");
    s.className = "chip";
    s.textContent = t;
    tiraiTag.appendChild(s);
  });
  tiraiUnduh.href = butir.videoUrl.includes("/berkas/") ? `${butir.videoUrl}?unduh=1` : butir.videoUrl;
  captionAktif = butir.caption || {};
  pakaiCaption(platAktif);
  tiraiSalin.dataset.tautan = `${location.origin}${butir.tonton}`;
  tiraiVideo.play().catch(() => {});
  if (dorongSejarah) history.pushState({slug: butir.slug}, "", butir.tonton);
}

function tutup(dorong) {
  tirai.hidden = true;
  tiraiVideo.pause();
  tiraiVideo.removeAttribute("src");
  tiraiVideo.load();
  document.body.style.overflow = "";
  if (dorong) history.pushState({}, "", "/");
}

kisi.addEventListener("click", (e) => {
  const a = e.target.closest(".kartu");
  if (!a) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  const butir = semuaButir.find((b) => b.slug === a.dataset.slug);
  if (!butir) return;
  e.preventDefault();
  buka(butir, true);
});

document.getElementById("tutup").addEventListener("click", () => tutup(true));
tirai.addEventListener("click", (e) => {
  if (e.target === tirai) tutup(true);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !tirai.hidden) tutup(true);
});
window.addEventListener("popstate", () => {
  if (!tirai.hidden) tutup(false);
});

tiraiSalin.addEventListener("click", async () => {
  const tautan = tiraiSalin.dataset.tautan;
  try {
    await navigator.clipboard.writeText(tautan);
  } catch {
    window.prompt("Salin manual:", tautan);
    return;
  }
  const asli = tiraiSalin.textContent;
  tiraiSalin.textContent = "Tersalin";
  setTimeout(() => (tiraiSalin.textContent = asli), 1500);
});

/* ---------------------------------------------------------------- saringan */
let jedaCari;
inputCari.addEventListener("input", () => {
  clearTimeout(jedaCari);
  jedaCari = setTimeout(muatUlang, 260);
});
pilihUrut.addEventListener("change", muatUlang);
tombolMuat.addEventListener("click", () => {
  tombolMuat.textContent = "Memuat…";
  ambil(hal + 1);
});

/* kalau halaman dibuka langsung di /v/<slug>, tampilkan pemutar di atas katalog */
(async function mulai() {
  await ambil(1);
  await isiTag();

  const cocok = location.pathname.match(/^\/v\/(.+)$/);
  if (cocok) {
    const slug = decodeURIComponent(cocok[1]);
    const jawab = await fetch(`/api/katalog?q=${encodeURIComponent(slug)}&per=60`);
    const data = await jawab.json().catch(() => ({butir: []}));
    const butir = (data.butir || []).find((b) => b.slug === slug);
    if (butir) buka(butir, false);
  }
})();
