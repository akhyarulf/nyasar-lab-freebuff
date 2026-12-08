// Halaman kelola: unggah, ubah, hapus video. Kunci lab disimpan di peramban ini saja.
const SIMPAN = "nyasar-lab-kunci";

const el = (id) => document.getElementById(id);
const panelKunci = el("panel-kunci");
const panelUnggah = el("panel-unggah");
const panelDaftar = el("panel-daftar");
const statusKunci = el("status-kunci");
const statusUnggah = el("status-unggah");
const statusDaftar = el("status-daftar");
const bar = el("bar");
const daftarKelola = el("daftar-kelola");
const statistik = el("statistik");
const batalUbah = el("batal-ubah");
const judulForm = el("judul-form");

let kunci = localStorage.getItem(SIMPAN) || "";
let sedangUbah = null;

const ukuran = (b) => (b ? `${(b / 1024 / 1024).toFixed(1)} MB` : "—");
const waktu = (d) => {
  if (!d) return "";
  const m = Math.floor(d / 60);
  const s = Math.round(d % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

function kepala() {
  return kunci ? {"x-kunci": kunci} : {};
}

function bukaPanel() {
  const punya = Boolean(kunci);
  panelUnggah.classList.toggle("sembunyi", !punya);
  panelDaftar.classList.toggle("sembunyi", !punya);
  statusKunci.textContent = punya ? "Kunci tersimpan di peramban ini." : "Belum ada kunci tersimpan.";
  if (punya) muatDaftar();
}

el("simpan-kunci").addEventListener("click", () => {
  const isi = el("kunci").value.trim();
  if (!isi) {
    statusKunci.textContent = "Isi dulu kata kuncinya.";
    return;
  }
  kunci = isi;
  localStorage.setItem(SIMPAN, kunci);
  bukaPanel();
});

el("lupakan-kunci").addEventListener("click", () => {
  kunci = "";
  localStorage.removeItem(SIMPAN);
  el("kunci").value = "";
  daftarKelola.innerHTML = "";
  bukaPanel();
});

/* ---------------------------------------------------------------- daftar */
async function ambilSemua() {
  const kumpulan = [];
  let hal = 1;
  for (;;) {
    const jawab = await fetch(`/api/katalog?per=60&hal=${hal}&urut=baru`);
    if (!jawab.ok) throw new Error("Katalog gagal dibaca.");
    const data = await jawab.json();
    kumpulan.push(...data.butir);
    if (kumpulan.length >= data.total || !data.butir.length) break;
    hal += 1;
  }
  return kumpulan;
}

function baris(butir) {
  const wadah = document.createElement("div");
  wadah.className = "baris-kelola";

  if (butir.posterUrl) {
    const img = document.createElement("img");
    img.src = butir.posterUrl;
    img.alt = "";
    wadah.appendChild(img);
  } else {
    const kotak = document.createElement("div");
    kotak.className = "tanpa-poster";
    wadah.appendChild(kotak);
  }

  const tengah = document.createElement("div");
  const judul = document.createElement("strong");
  judul.textContent = butir.judul;
  const info = document.createElement("small");
  info.textContent = [waktu(butir.durasi), ukuran(butir.ukuran), (butir.tag || []).join(", ")]
    .filter(Boolean)
    .join(" · ");
  tengah.append(judul, info);
  wadah.appendChild(tengah);

  const aksi = document.createElement("div");
  aksi.className = "aksi";

  const ubah = document.createElement("button");
  ubah.className = "ikon";
  ubah.textContent = "Ubah";
  ubah.addEventListener("click", () => masukUbah(butir));
  aksi.appendChild(ubah);

  const salin = document.createElement("button");
  salin.className = "ikon";
  salin.textContent = "Tautan";
  salin.addEventListener("click", async () => {
    const tautan = `${location.origin}${butir.tonton}`;
    try {
      await navigator.clipboard.writeText(tautan);
      salin.textContent = "Tersalin";
      setTimeout(() => (salin.textContent = "Tautan"), 1400);
    } catch {
      window.prompt("Salin manual:", tautan);
    }
  });
  aksi.appendChild(salin);

  const hapus = document.createElement("button");
  hapus.className = "ikon ikon--bahaya";
  hapus.textContent = "Hapus";
  hapus.addEventListener("click", async () => {
    if (!confirm(`Hapus "${butir.judul}" beserta berkasnya?`)) return;
    const jawab = await fetch("/api/hapus", {
      method: "POST",
      headers: {"content-type": "application/json", ...kepala()},
      body: JSON.stringify({id: butir.id, berkas: true}),
    });
    const data = await jawab.json().catch(() => ({}));
    if (!jawab.ok) {
      statusDaftar.textContent = data.error || "Gagal menghapus.";
      return;
    }
    muatDaftar();
  });
  aksi.appendChild(hapus);

  wadah.appendChild(aksi);
  return wadah;
}

async function muatDaftar() {
  if (!kunci) return;
  statusDaftar.textContent = "Membaca katalog…";
  try {
    const semua = await ambilSemua();
    daftarKelola.innerHTML = "";
    semua.forEach((b) => daftarKelola.appendChild(baris(b)));
    const totalUkuran = semua.reduce((n, b) => n + (b.ukuran || 0), 0);
    statistik.textContent = `${semua.length} video · ${ukuran(totalUkuran)}`;
    statusDaftar.textContent = semua.length ? "" : "Katalog masih kosong. Unggah video pertama.";
  } catch (e) {
    statusDaftar.textContent = e.message;
  }
}

/* ---------------------------------------------------------------- unggah */
let durasiTerbaca = 0;

el("berkas").addEventListener("change", () => {
  const f = el("berkas").files[0];
  if (!f) return;
  durasiTerbaca = 0;
  const url = URL.createObjectURL(f);
  const v = document.createElement("video");
  v.preload = "metadata";
  v.src = url;
  v.addEventListener("loadedmetadata", () => {
    durasiTerbaca = Math.round(v.duration || 0);
    if (!el("durasi").value) el("durasi").value = String(durasiTerbaca);
    URL.revokeObjectURL(url);
  });
  if (!el("judul").value) el("judul").value = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
});

function unggahBerkas(berkas, nama) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/unggah?nama=${encodeURIComponent(nama)}`);
    xhr.setRequestHeader("x-kunci", kunci);
    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) bar.style.width = `${Math.round((e.loaded / e.total) * 100)}%`;
    });
    xhr.addEventListener("load", () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(data.error || `Unggahan gagal (${xhr.status}).`));
    });
    xhr.addEventListener("error", () => reject(new Error("Jaringan terputus saat mengunggah.")));
    xhr.send(berkas);
  });
}

function masukUbah(butir) {
  sedangUbah = butir;
  judulForm.textContent = "Ubah video";
  el("judul").value = butir.judul;
  el("ringkas").value = butir.ringkas || "";
  el("tag").value = (butir.tag || []).join(", ");
  el("durasi").value = butir.durasi || "";
  el("berkas").value = "";
  el("poster").value = "";
  batalUbah.classList.remove("sembunyi");
  panelUnggah.scrollIntoView({behavior: "smooth", block: "start"});
  statusUnggah.textContent = `Mengubah: ${butir.judul}`;
}

batalUbah.addEventListener("click", () => {
  sedangUbah = null;
  judulForm.textContent = "Unggah video baru";
  ["judul", "ringkas", "tag", "durasi", "berkas", "poster"].forEach((id) => (el(id).value = ""));
  batalUbah.classList.add("sembunyi");
  statusUnggah.textContent = "";
});

el("unggah").addEventListener("click", async () => {
  if (!kunci) return;
  const judul = el("judul").value.trim();
  if (!judul) {
    statusUnggah.textContent = "Judul belum diisi.";
    return;
  }

  const berkasVideo = el("berkas").files[0];
  const berkasPoster = el("poster").files[0];
  if (!sedangUbah && !berkasVideo) {
    statusUnggah.textContent = "Pilih berkas videonya dulu.";
    return;
  }

  const tombol = el("unggah");
  tombol.disabled = true;
  bar.style.width = "0%";

  try {
    let key = sedangUbah ? sedangUbah.key : "";
    let poster = sedangUbah ? sedangUbah.poster : null;
    let ukuranVideo = sedangUbah ? sedangUbah.ukuran : 0;

    if (berkasVideo) {
      statusUnggah.textContent = "Mengunggah video…";
      const hasil = await unggahBerkas(berkasVideo, berkasVideo.name);
      key = hasil.key;
      ukuranVideo = hasil.ukuran;
      bar.style.width = "100%";
    }

    if (berkasPoster) {
      statusUnggah.textContent = "Mengunggah sampul…";
      const hasil = await unggahBerkas(berkasPoster, berkasPoster.name);
      poster = hasil.key;
    }

    statusUnggah.textContent = "Menyimpan ke katalog…";
    const jawab = await fetch("/api/katalog", {
      method: "POST",
      headers: {"content-type": "application/json", ...kepala()},
      body: JSON.stringify({
        id: sedangUbah ? sedangUbah.id : undefined,
        judul,
        ringkas: el("ringkas").value.trim(),
        tag: el("tag").value,
        durasi: Number(el("durasi").value || durasiTerbaca || ukuranVideo || 0),
        key,
        poster,
      }),
    });
    const data = await jawab.json().catch(() => ({}));
    if (!jawab.ok) throw new Error(data.error || "Katalog menolak perubahan.");

    statusUnggah.textContent = sedangUbah ? "Perubahan tersimpan." : `Tersimpan: ${judul}`;
    sedangUbah = null;
    judulForm.textContent = "Unggah video baru";
    ["judul", "ringkas", "tag", "durasi", "berkas", "poster"].forEach((id) => (el(id).value = ""));
    batalUbah.classList.add("sembunyi");
    bar.style.width = "0%";
    muatDaftar();
  } catch (e) {
    statusUnggah.textContent = e.message;
  } finally {
    tombol.disabled = false;
  }
});

/* ---------------------------------------------------------------- mulai */
bukaPanel();
if (kunci) el("kunci").value = kunci;
