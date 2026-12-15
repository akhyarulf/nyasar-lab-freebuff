# Unggah satu video baru ke situs Nyasar Lab sebagai entri baru (tidak menimpa yang lain).
# Pakai: python3 scripts/unggah-baru.py <mp4> <poster.png> <nama-dasar> <judul> <ringkas> <tag1,tag2> [durasi]
import json
import pathlib
import sys
import urllib.request

BASE = "https://nyasar-lab-video-pt0bm7.freebuff.site"
UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36"
mp4, poster, nama, judul, ringkas, tag = sys.argv[1:7]
durasi = int(float(sys.argv[7])) if len(sys.argv) > 7 else 42
kunci = pathlib.Path("kunci-lab.txt").read_text().strip()
if not kunci:
    sys.exit("kunci-lab.txt kosong")


def unggah(berkas, nama_berkas, jenis):
    isi = pathlib.Path(berkas).read_bytes()
    req = urllib.request.Request(
        f"{BASE}/api/unggah?nama={nama_berkas}",
        data=isi,
        method="POST",
        headers={"x-kunci": kunci, "content-type": jenis, "user-agent": UA},
    )
    with urllib.request.urlopen(req) as r:
        hasil = json.load(r)
    if not hasil.get("ok"):
        sys.exit(f"unggah {nama_berkas} gagal: {hasil}")
    print(f"unggah ok: {hasil['key']} ({hasil['ukuran']} byte)")
    return hasil["key"]


key_video = unggah(mp4, f"{nama}.mp4", "video/mp4")
key_poster = unggah(poster, f"{nama}.png", "image/png")

butir = {
    "judul": judul,
    "ringkas": ringkas,
    "tag": [t.strip() for t in tag.split(",") if t.strip()],
    "durasi": durasi,
    "rasio": "9/16",
    "key": key_video,
    "poster": key_poster,
}
req = urllib.request.Request(
    f"{BASE}/api/katalog",
    data=json.dumps(butir).encode(),
    method="POST",
    headers={"x-kunci": kunci, "content-type": "application/json", "user-agent": UA},
)
with urllib.request.urlopen(req) as r:
    hasil = json.load(r)
print("katalog:", hasil.get("ok"), hasil.get("butir", {}).get("tonton"))
