// Halaman satu video (dibuat di server supaya tautannya bisa dibagikan
// dengan judul dan gambar yang benar).
const aman = (teks) =>
  String(teks || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const teksJs = (isi) => JSON.stringify(isi).replace(/</g, "\\u003c");

const unduhan = (u) => (String(u).includes("/berkas/") ? `${u}?unduh=1` : String(u));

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
        <a class="tombol" href="${aman(unduhan(butir.videoUrl))}">Unduh video</a>
        <button class="tombol tombol--garis" data-salin="${aman(butir.videoUrl)}">Salin tautan berkas</button>
      </div>
      <p class="kecil">Tautan halaman ini tetap: <span class="mono">/v/${aman(butir.slug)}</span></p>

      <section class="caption">
        <p class="eyebrow">Caption siap tempel</p>
        <div class="caption__tab" id="plat-caption">
          <button type="button" class="chip" data-plat="ig" aria-pressed="true">Instagram</button>
          <button type="button" class="chip" data-plat="fb" aria-pressed="false">Facebook</button>
          <button type="button" class="chip" data-plat="tt" aria-pressed="false">TikTok</button>
          <button type="button" class="chip" data-plat="yt" aria-pressed="false">YouTube</button>
        </div>
        <textarea class="caption__teks" id="teks-caption" rows="8" readonly spellcheck="false" style="overflow:hidden" aria-label="Caption untuk platform terpilih"></textarea>
        <div class="tombol-baris">
          <button type="button" class="tombol" id="salin-caption">Salin caption</button>
        </div>
      </section>
    </div>
  </main>

  <footer class="kaki">
    <p>${jumlahSemua} video di lab ini. <a href="/">Lihat semuanya</a>.</p>
  </footer>

  <script>
    var caption = ${teksJs(butir.caption || {})};
    var teksCaption = document.getElementById("teks-caption");
    var platCaption = document.getElementById("plat-caption");
    var salinCaption = document.getElementById("salin-caption");

    function pakaiCaption(plat) {
      teksCaption.value = caption[plat] || "";
      teksCaption.style.height = "auto";
      teksCaption.style.height = teksCaption.scrollHeight + 2 + "px";
      platCaption.querySelectorAll("[data-plat]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-plat") === plat));
      });
    }

    platCaption.addEventListener("click", function (e) {
      var b = e.target.closest("[data-plat]");
      if (b) pakaiCaption(b.getAttribute("data-plat"));
    });

    salinCaption.addEventListener("click", async function () {
      var isi = teksCaption.value;
      try {
        await navigator.clipboard.writeText(isi);
        salinCaption.textContent = "Tersalin";
        setTimeout(function () { salinCaption.textContent = "Salin caption"; }, 1600);
      } catch (e) {
        teksCaption.focus();
        teksCaption.select();
        document.execCommand("copy");
        salinCaption.textContent = "Tersalin";
        setTimeout(function () { salinCaption.textContent = "Salin caption"; }, 1600);
      }
    });

    pakaiCaption("ig");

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
