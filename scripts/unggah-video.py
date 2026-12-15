# Unggah satu video baru ke situs Nyasar Lab, sekalian poster dan entri katalog.
# Pakai: python3 scripts/unggah-video.py <berkas.mp4> <berkas-poster.png> <judul> <ringkas> <tag1,tag2>
# Kunci lab dibaca dari kunci-lab.txt (tidak pernah dicetak).
import json
import pathlib
import sys
import urllib.request

BASE = "https://nyasar-lab-video-pt0bm7.freebuff.site"
UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36"

mp4, poster, judul, ringkas, tag = sys.argv[1:6]
kunci = pathlib.Path("kunci-lab.txt").read_text().strip()
if not kunci:
    sys.exit("kunci-lab.txt kosong")


def unggah(berkas, nama, jenis):
    isi = pathlib.Path(berkas).read_bytes()
    req = urllib.request.Request(
        f"{BASE}/api/unggah?nama={nama}",
        data=isi,
        method="POST",
        headers={"x-kunci": kunci, "content-type": jenis, "user-agent": UA},
    )
    with urllib.request.urlopen(req) as r:
        hasil = json.load(r)
    if not hasil.get("ok"):
        sys.exit(f"unggah {nama} gagal: {hasil}")
    print(f"unggah ok: {hasil['key']} ({hasil['ukuran']} byte)")
    return hasil["key"]


key_video = unggah(mp4, "kenapa-bawang-bikin-nangis.mp4", "video/mp4")
key_poster = unggah(poster, "kenapa-bawang-bikin-nangis.png", "image/png")

butir = {
    "judul": judul,
    "ringkas": ringkas,
    "tag": [t.strip() for t in tag.split(",") if t.strip()],
    "durasi": 42,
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
    simpan = json.load(r)
print("katalog:", simpan.get("ok"), simpan.get("butir", {}).get("tonton"))
