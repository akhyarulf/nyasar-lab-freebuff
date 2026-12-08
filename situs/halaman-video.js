// Halaman satu video (dibuat di server supaya tautannya bisa dibagikan
// dengan judul dan gambar yang benar).
const aman = (teks) =>
  String(teks || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const detik = (d) => {
  if (!d) return "";
  const m = Math.floor(d / 60);
  const s = Math.round(d % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

export function halamanVideo(butir, jumlahSemua) {
  const judul = aman(butir.judul);
  const ringkas = aman(butir.ringkas || "Video pendek dari Nyasar Lab.");
  const gambar = butir.posterUrl ? aman(butir.posterUrl) : "";
  const tag = (butir.tag || []).map((t) => `<span class="chip">${aman(t)}</span>`).join("");

  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${judul} — Nyasar Lab</title>
<meta name="description" content="${ringkas}" />
<meta property="og:type" content="video.other" />
<meta property="og:title" content="${judul}" />
<meta property="og:description" content="${ringkas}" />
${gambar ? `<meta property="og:image" content="${gambar}" />` : ""}
<meta property="og:video" content="${aman(butir.videoUrl)}" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,900&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="/gaya.css" />
</head>
<body class="halaman-tonton">
  <header class="kepala">
    <a class="merek" href="/">
      <span class="cap">Nyasar</span>
      <span class="cap cap--lab">Lab</span>
    </a>
    <a class="tautan-kecil" href="/">← Semua video</a>
  </header>

  <main class="tonton">
    <div class="tonton__layar">
      <video src="${aman(butir.videoUrl)}" controls playsinline preload="metadata" ${gambar ? `poster="${gambar}"` : ""}></video>
    </div>
    <div class="tonton__info">
      <p class="eyebrow">Video ${butir.durasi ? `· ${detik(butir.durasi)}` : ""}</p>
      <h1>${judul}</h1>
      ${butir.ringkas ? `<p class="ringkas">${ringkas}</p>` : ""}
      <div class="chips">${tag}</div>
      <div class="tombol-baris">
        <a class="tombol" href="${aman(butir.videoUrl)}?unduh=1">Unduh video</a>
        <button class="tombol tombol--garis" data-salin="${aman(butir.videoUrl)}">Salin tautan berkas</button>
      </div>
      <p class="kecil">Tautan halaman ini tetap: <span class="mono">/v/${aman(butir.slug)}</span></p>
    </div>
  </main>

  <footer class="kaki">
    <p>${jumlahSemua} video di lab ini. <a href="/">Lihat semuanya</a>.</p>
  </footer>

  <script>
    document.querySelectorAll("[data-salin]").forEach(function (t) {
      t.addEventListener("click", async function () {
        var teks = t.getAttribute("data-salin");
        try {
          await navigator.clipboard.writeText(teks);
          var asli = t.textContent;
          t.textContent = "Tersalin";
          setTimeout(function () { t.textContent = asli; }, 1600);
        } catch (e) {
          window.prompt("Salin manual:", teks);
        }
      });
    });
  </script>
</body>
</html>`;
}
