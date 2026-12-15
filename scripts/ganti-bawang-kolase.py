# Ganti video bawang lama dengan versi kolase: unggah berkas baru, lalu timpa butir katalog.
# Pakai: python3 scripts/ganti-bawang-kolase.py <mp4> <poster.png>
import json
import pathlib
import sys
import urllib.request

BASE = "https://nyasar-lab-video-pt0bm7.freebuff.site"
UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36"
mp4, poster = sys.argv[1:3]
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


key_video = unggah(mp4, "kenapa-bawang-bikin-nangis-kolase.mp4", "video/mp4")
key_poster = unggah(poster, "kenapa-bawang-bikin-nangis-kolase.png", "image/png")

# Cari butir lama supaya ditimpa, bukan ditambah.
req = urllib.request.Request(f"{BASE}/api/katalog", headers={"x-kunci": kunci, "user-agent": UA})
with urllib.request.urlopen(req) as r:
    katalog = json.load(r)
lama = next((b for b in katalog.get("butir", []) if "bawang" in (b.get("slug") or "")), None)
if not lama:
    sys.exit("butir bawang lama tidak ditemukan")

butir = {
    "id": lama["id"],
    "judul": lama["judul"],
    "ringkas": "Kenapa mengiris bawang bikin mata menangis. Gaya kolase kertas: foto, potongan melintang, dan alur gas sampai air mata.",
    "tag": ["sains dapur", "bawang", "mata", "kolase kertas"],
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
    hasil = json.load(r)
print("katalog:", hasil.get("ok"), hasil.get("butir", {}).get("tonton"))
