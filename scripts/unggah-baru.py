#!/usr/bin/env python3
"""unggah-baru.py — unggah satu video BARU ke GitHub Releases lalu daftarkan entri baru di katalog situs.

Pakai:
  python3 scripts/unggah-baru.py <mp4> <poster> <nama-dasar> "<Judul>" "<Ringkasan>" "<tag1,tag2>"

Butuh:
  - GH_TOKEN di lingkungan (atau Secrets Freebuff): token GitHub dengan izin tulis isi repo.
    GH_REPO boleh diisi, bawaannya akhyarulf/nyasar-lab-freebuff.
  - KUNCI_LAB di lingkungan (Secrets Freebuff) untuk menulis katalog situs;
    kalau tidak ada, dipakai isi kunci-lab.txt.

Yang dilakukan:
  1. Periksa mp4 dengan ffprobe (h264, 1080x1920, 30 fps, audio aac) dan poster (png/jpg/webp).
  2. Tolak kalau judul atau slug sudah ada di katalog (tidak menimpa, tidak menghapus).
  3. Buat rilis GitHub dengan tag video/<nama-dasar>, unggah <nama-dasar>.mp4 dan <nama-dasar>-poster.<ext>.
  4. Daftarkan entri katalog situs dengan tautan video/poster dari Releases.
Aman diulang: rilis dan lampiran yang sudah ada dipakai ulang.
"""
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE = "https://nyasar-lab-video-pt0bm7.freebuff.site"
GH_API = "https://api.github.com"
GH_UPLOAD = "https://uploads.github.com"
UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36"
BATAS_GITHUB = 2 * 1024 * 1024 * 1024
ROOT = pathlib.Path(__file__).resolve().parent.parent


def mati(pesan, kode=1):
    print(f"X  {pesan}", file=sys.stderr)
    sys.exit(kode)


def baca(path):
    try:
        return json.loads(pathlib.Path(path).read_text())
    except Exception as e:
        mati(f"gagal membaca {path}: {e}")


def slugkan(teks):
    s = re.sub(r"[^a-z0-9]+", "-", str(teks or "").lower()).strip("-")
    return s[:60] or "video"


# ------------------------------------------------------------------ ffprobe
def cari_ffprobe():
    calon = [os.environ.get("FFPROBE"), str(ROOT / "lemo" / ".bin" / "ffprobe"), shutil.which("ffprobe")]
    for c in calon:
        if c and pathlib.Path(c).is_file() and os.access(c, os.X_OK):
            return c
    mati("ffprobe tidak ditemukan; jalankan dulu: sh scripts/siapkan-vm.sh")


def periksa_video(path):
    ffprobe = cari_ffprobe()
    hasil = subprocess.run(
        [ffprobe, "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(path)],
        capture_output=True, text=True,
    )
    if hasil.returncode != 0:
        mati(f"ffprobe gagal membaca video: {hasil.stderr.strip()[:200]}")
    data = json.loads(hasil.stdout)
    video = next((s for s in data.get("streams", []) if s.get("codec_type") == "video"), None)
    audio = next((s for s in data.get("streams", []) if s.get("codec_type") == "audio"), None)
    if not video:
        mati("berkas tidak punya aliran video")
    if video.get("codec_name") != "h264":
        mati(f"codec video harus h264, ini {video.get('codec_name')}")
    if (video.get("width"), video.get("height")) != (1080, 1920):
        mati(f"ukuran harus 1080x1920, ini {video.get('width')}x{video.get('height')}")
    fps = video.get("r_frame_rate", "")
    if fps not in ("30/1", "30"):
        mati(f"fps harus 30, ini {fps}")
    if not audio or audio.get("codec_name") != "aac":
        mati("audio harus aac")
    durasi = float(data.get("format", {}).get("duration") or 0)
    if durasi <= 0:
        mati("durasi video tidak terbaca")
    return int(round(durasi)), pathlib.Path(path).stat().st_size


def periksa_poster(path):
    p = pathlib.Path(path)
    ext = p.suffix.lower().lstrip(".")
    if ext not in ("png", "jpg", "jpeg", "webp"):
        mati(f"poster harus png/jpg/webp, ini .{ext}")
    if p.stat().st_size > 25 * 1024 * 1024:
        mati("poster lebih dari 25 MB")
    return p


# ------------------------------------------------------------------ GitHub
def github(method, url, data=None, mentah=None, jenis=None, timeout=300):
    token = os.environ.get("GH_TOKEN", "").strip()
    if not token:
        mati("GH_TOKEN belum diisi. Simpan token GitHub (izin Contents: read & write) di Secrets Freebuff.")
    header = {
        "authorization": f"Bearer {token}",
        "accept": "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        "user-agent": UA,
    }
    if mentah is not None:
        header["content-type"] = jenis or "application/octet-stream"
        body = mentah
    elif data is not None:
        header["content-type"] = "application/json"
        body = json.dumps(data).encode()
    else:
        body = None
    req = urllib.request.Request(url, data=body, method=method, headers=header)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            isi = r.read()
            return r.status, (json.loads(isi) if isi else None)
    except urllib.error.HTTPError as e:
        pesan = e.read().decode(errors="replace")[:300]
        try:
            pesan = json.loads(pesan).get("message", pesan)
        except Exception:
            pass
        return e.code, {"message": pesan}
    except urllib.error.URLError as e:
        mati(f"tidak bisa menghubungi GitHub: {e.reason}")


def cari_atau_buat_rilis(repo, tag, judul, ringkasan):
    kode, rilis = github("GET", f"{GH_API}/repos/{repo}/releases/tags/{urllib.parse.quote(tag, safe='')}")
    if kode == 200:
        print(f"rilis sudah ada: {rilis['html_url']}")
        return rilis
    if kode != 404:
        mati(f"gagal membaca rilis {tag}: {rilis.get('message')}")
    kode, rilis = github("POST", f"{GH_API}/repos/{repo}/releases", {
        "tag_name": tag,
        "name": judul,
        "body": (ringkasan + "\n\n") if ringkasan else "",
        "draft": False,
        "prerelease": False,
    })
    if kode not in (200, 201):
        mati(f"gagal membuat rilis {tag}: {rilis.get('message')}")
    print(f"rilis dibuat: {rilis['html_url']}")
    return rilis


def unggah_lampiran(repo, rilis, path, nama_berkas, jenis):
    for a in rilis.get("assets", []):
        if a.get("name") == nama_berkas:
            print(f"lampiran sudah ada: {nama_berkas}")
            return a["browser_download_url"]
    url = f"{GH_UPLOAD}/repos/{repo}/releases/{rilis['id']}/assets?name={urllib.parse.quote(nama_berkas)}"
    mentah = pathlib.Path(path).read_bytes()
    print(f"mengunggah {nama_berkas} ({len(mentah) / 1024 / 1024:.1f} MB) ke GitHub Releases…")
    kode, hasil = github("POST", url, mentah=mentah, jenis=jenis, timeout=900)
    if kode not in (200, 201):
        mati(f"gagal mengunggah {nama_berkas}: {hasil.get('message')}")
    print(f"lampiran ok: {nama_berkas}")
    return hasil["browser_download_url"]


# ------------------------------------------------------------------ situs
def kunci_situs():
    """Kunci katalog: utamakan Secret KUNCI_LAB, cadangan kunci-lab.txt. Yang lolos /api/stat dipakai."""
    calon = [("KUNCI_LAB", os.environ.get("KUNCI_LAB", "").strip())]
    kunci_path = ROOT / "kunci-lab.txt"
    if kunci_path.exists():
        calon.append(("kunci-lab.txt", kunci_path.read_text().strip()))
    for asal, nilai in calon:
        if not nilai:
            continue
        req = urllib.request.Request(f"{BASE}/api/stat", headers={"x-kunci": nilai, "user-agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                if r.status == 200:
                    return nilai
        except urllib.error.HTTPError as e:
            if e.code == 401:
                print(f"!  kunci dari {asal} ditolak situs (401), coba sumber lain")
            else:
                mati(f"gagal memeriksa kunci situs: HTTP {e.code}")
        except urllib.error.URLError as e:
            mati(f"tidak bisa menghubungi situs: {e.reason}")
    mati("tidak ada kunci situs yang benar: isi Secret KUNCI_LAB dengan nilai yang sama seperti di situs, atau kunci-lab.txt (lihat PANDUAN-BIKIN-VIDEO.md langkah 3)")


def katalog_situs():
    semua = []
    hal = 1
    while True:
        req = urllib.request.Request(f"{BASE}/api/katalog?per=60&hal={hal}&urut=baru", headers={"user-agent": UA})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = json.load(r)
        semua.extend(data.get("butir", []))
        if len(semua) >= data.get("total", 0) or not data.get("butir"):
            return semua
        hal += 1


def main():
    if len(sys.argv) < 7:
        mati("Pakai: python3 scripts/unggah-baru.py <mp4> <poster> <nama-dasar> \"<Judul>\" \"<Ringkasan>\" \"<tag1,tag2>\"", 2)
    mp4, poster, nama, judul, ringkas, tag = sys.argv[1:7]
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", nama):
        mati("nama-dasar hanya huruf kecil, angka, dan tanda hubung, contoh: kenapa-langit-biru")

    kunci = kunci_situs()

    repo = os.environ.get("GH_REPO", "akhyarulf/nyasar-lab-freebuff").strip()
    tag_rilis = f"video/{nama}"

    # 1. periksa bahan
    durasi, ukuran = periksa_video(mp4)
    poster_p = periksa_poster(poster)
    if ukuran >= BATAS_GITHUB:
        mati("video harus di bawah 2 GiB")
    daftar_tag = [t.strip() for t in tag.split(",") if t.strip()][:8]
    if not daftar_tag:
        mati("isi minimal satu tag")

    # 2. tolak judul/slug kembar
    slug = slugkan(judul)
    try:
        katalog = katalog_situs()
    except Exception as e:
        mati(f"gagal membaca katalog situs: {e}")
    for b in katalog:
        if b.get("slug") == slug or b.get("judul", "").strip().lower() == judul.strip().lower():
            mati(f"judul sudah ada di katalog: \"{b.get('judul')}\" ({BASE}{b.get('tonton')}). Pakai judul lain.")

    print(f"video: {durasi} dtk, {ukuran / 1024 / 1024:.1f} MB; katalog sekarang {len(katalog)} entri")

    # 3. GitHub Releases
    rilis = cari_atau_buat_rilis(repo, tag_rilis, judul, ringkas)
    video_url = unggah_lampiran(repo, rilis, mp4, f"{nama}.mp4", "video/mp4")
    jenis_poster = {"png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "webp": "image/webp"}[poster_p.suffix.lower().lstrip(".")]
    poster_url = unggah_lampiran(repo, rilis, poster_p, f"{nama}-poster{poster_p.suffix.lower()}", jenis_poster)

    # 4. katalog situs
    butir = {
        "judul": judul,
        "ringkas": ringkas,
        "tag": daftar_tag,
        "durasi": durasi,
        "rasio": "9/16",
        "sumber": video_url,
        "poster": poster_url,
        "ukuran": ukuran,
    }
    req = urllib.request.Request(
        f"{BASE}/api/katalog",
        data=json.dumps(butir).encode(),
        method="POST",
        headers={"x-kunci": kunci, "content-type": "application/json", "user-agent": UA},
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            hasil = json.load(r)
    except urllib.error.HTTPError as e:
        pesan = e.read().decode(errors="replace")[:300]
        try:
            pesan = json.loads(pesan).get("error", pesan)
        except Exception:
            pass
        mati(f"video dan poster sudah di GitHub Releases, tetapi katalog menolak: {pesan}")
    if not hasil.get("ok"):
        mati(f"katalog menolak: {hasil}")

    # 5. pastikan entri masuk dan entri lain tidak hilang
    try:
        sesudah = katalog_situs()
    except Exception as e:
        mati(f"katalog tersimpan, tetapi gagal diverifikasi: {e}")
    cocok = next((b for b in sesudah if b.get("slug") == slug), None)
    if not cocok:
        mati("entri tidak ditemukan di katalog setelah unggah")
    if len(sesudah) != len(katalog) + 1:
        print(f"!  jumlah katalog {len(katalog)} -> {len(sesudah)}, periksa halaman kelola")
    print(f"katalog: {len(katalog)} -> {len(sesudah)} entri")
    print(f"tonton: {BASE}{cocok['tonton']}")
    print(f"rilis : {rilis['html_url']}")


if __name__ == "__main__":
    main()
