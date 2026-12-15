// Halaman kelola: unggah, ubah, hapus video. Kunci lab disimpan di peramban ini saja.
const SIMPAN = "nyasar-lab-kunci";

const el = (id) => document.getElementById(id);
const panelKunci = el("panel-kunci");
const panelUnggah = el("panel-unggah");
const panelSuara = el("panel-suara");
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
  panelSuara.classList.toggle("sembunyi", !punya);
  panelDaftar.classList.toggle("sembunyi", !punya);
  statusKunci.textContent = punya ? "Kunci tersimpan di peramban ini." : "Belum ada kunci tersimpan.";
  if (punya) {
    muatDaftar();
    muatSuara();
  }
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
    if (!confirm(`Hapus "${butir.judul}" dari katalog? Berkas di R2 ikut dihapus; berkas di GitHub Releases tidak.`)) return;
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

function unggahBerkas(berkas, nama, batang = bar) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/unggah?nama=${encodeURIComponent(nama)}`);
    xhr.setRequestHeader("x-kunci", kunci);
    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) batang.style.width = `${Math.round((e.loaded / e.total) * 100)}%`;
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

/* ---------------------------------------------------------------- suara */
const barSuara = el("bar-suara");
const statusSuara = el("status-suara");
const hasilSuara = el("hasil-suara");
const daftarSuara = el("daftar-suara");
const statusDaftarSuara = el("status-daftar-suara");
const EKSTEN_SUARA = ["mp3", "wav", "m4a", "ogg"];

function slugSuara(teks) {
  return String(teks || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

el("berkas-suara").addEventListener("change", () => {
  const f = el("berkas-suara").files[0];
  if (!f) return;
  if (!el("slug-suara").value.trim()) {
    el("slug-suara").value = slugSuara(f.name.replace(/\.[^.]+$/, ""));
  }
});

function putarSuara(key) {
  hasilSuara.innerHTML = "";
  const audio = document.createElement("audio");
  audio.controls = true;
  audio.style.width = "100%";
  audio.src = `/berkas/${key.split("/").map(encodeURIComponent).join("/")}`;
  hasilSuara.appendChild(audio);
  audio.play().catch(() => {});
}

function barisSuara(berkas) {
  const wadah = document.createElement("div");
  wadah.className = "baris-kelola";

  const tengah = document.createElement("div");
  const judul = document.createElement("strong");
  judul.textContent = berkas.key.split("/").pop();
  const info = document.createElement("small");
  info.textContent = ukuran(berkas.ukuran);
  tengah.append(judul, info);
  wadah.appendChild(tengah);

  const aksi = document.createElement("div");
  aksi.className = "aksi";

  const putar = document.createElement("button");
  putar.className = "ikon";
  putar.textContent = "Putar";
  putar.addEventListener("click", () => putarSuara(berkas.key));
  aksi.appendChild(putar);

  const salin = document.createElement("button");
  salin.className = "ikon";
  salin.textContent = "Salin kunci";
  salin.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(berkas.key);
      salin.textContent = "Tersalin";
      setTimeout(() => (salin.textContent = "Salin kunci"), 1400);
    } catch {
      window.prompt("Salin manual:", berkas.key);
    }
  });
  aksi.appendChild(salin);

  const hapus = document.createElement("button");
  hapus.className = "ikon ikon--bahaya";
  hapus.textContent = "Hapus";
  hapus.addEventListener("click", async () => {
    if (!confirm(`Hapus ${judul.textContent}?`)) return;
    const jawab = await fetch("/api/hapus", {
      method: "POST",
      headers: {"content-type": "application/json", ...kepala()},
      body: JSON.stringify({key: berkas.key}),
    });
    if (!jawab.ok) {
      const data = await jawab.json().catch(() => ({}));
      statusDaftarSuara.textContent = data.error || "Gagal menghapus.";
      return;
    }
    const pemutar = hasilSuara.querySelector("audio");
    if (pemutar && pemutar.src.includes(berkas.key.split("/").pop())) hasilSuara.innerHTML = "";
    muatSuara();
  });
  aksi.appendChild(hapus);

  wadah.appendChild(aksi);
  return wadah;
}

async function ambilSuara() {
  const jawab = await fetch("/api/berkas?awalan=audio/", {headers: kepala()});
  if (!jawab.ok) throw new Error("Daftar suara gagal dibaca. Kunci mungkin salah.");
  const data = await jawab.json();
  return (data.berkas || []).filter((b) => EKSTEN_SUARA.some((e) => b.key.toLowerCase().endsWith(`.${e}`)));
}

async function muatSuara() {
  if (!kunci) return;
  statusDaftarSuara.textContent = "Membaca suara…";
  try {
    const semua = await ambilSuara();
    daftarSuara.innerHTML = "";
    semua.forEach((b) => daftarSuara.appendChild(barisSuara(b)));
    statusDaftarSuara.textContent = semua.length ? "" : "Belum ada suara tersimpan.";
  } catch (e) {
    statusDaftarSuara.textContent = e.message;
  }
}

el("unggah-suara").addEventListener("click", async () => {
  if (!kunci) return;
  const f = el("berkas-suara").files[0];
  if (!f) {
    statusSuara.textContent = "Pilih berkas suaranya dulu.";
    return;
  }
  const ext = (f.name.split(".").pop() || "").toLowerCase();
  if (!EKSTEN_SUARA.includes(ext)) {
    statusSuara.textContent = `Jenis .${ext || "?"} tidak didukung. Pakai mp3, wav, m4a, atau ogg.`;
    return;
  }
  const slug = slugSuara(el("slug-suara").value) || slugSuara(f.name.replace(/\.[^.]+$/, ""));
  if (!slug) {
    statusSuara.textContent = "Nama topik belum diisi.";
    return;
  }

  const tombol = el("unggah-suara");
  tombol.disabled = true;
  barSuara.style.width = "0%";
  statusSuara.textContent = "Mengunggah suara…";
  try {
    const hasil = await unggahBerkas(f, `${slug}.${ext}`, barSuara);
    barSuara.style.width = "100%";
    statusSuara.textContent = `Tersimpan: ${hasil.key}`;
    putarSuara(hasil.key);
    el("berkas-suara").value = "";

    // Buang versi lama dengan nama topik yang sama, supaya tidak menumpuk.
    const lama = (await ambilSuara()).filter(
      (b) => b.key !== hasil.key && b.key.endsWith(`-${slug}.${ext}`)
    );
    for (const b of lama) {
      await fetch("/api/hapus", {
        method: "POST",
        headers: {"content-type": "application/json", ...kepala()},
        body: JSON.stringify({key: b.key}),
      });
    }
    if (lama.length) statusSuara.textContent += ` (versi lama diganti)`;
    barSuara.style.width = "0%";
    muatSuara();
  } catch (e) {
    statusSuara.textContent = e.message;
  } finally {
    tombol.disabled = false;
  }
});

/* ---------------------------------------------------------------- mulai */
bukaPanel();
if (kunci) el("kunci").value = kunci;
