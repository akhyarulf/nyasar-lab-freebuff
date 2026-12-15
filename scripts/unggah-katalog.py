# DARURAT SAJA: ganti berkas entri katalog yang sudah ada di R2 situs.
# Untuk video baru, pakai scripts/unggah-baru.py (GitHub Releases + katalog).
# Unggah hasil render ke penyimpanan situs lalu perbarui entri katalog yang sudah ada.
# Pakai: python3 scripts/unggah-katalog.py <slug-folder> <id-katalog> <berkas.mp4>
# Kunci lab dibaca dari kunci-lab.txt (tidak pernah dicetak).
import json
import sys
import urllib.request
import pathlib

BASE = "https://nyasar-lab-video-pt0bm7.freebuff.site"
slug, vid_id, berkas = sys.argv[1], sys.argv[2], sys.argv[3]
kunci = pathlib.Path("kunci-lab.txt").read_text().strip()
UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/126.0 Mobile Safari/537.36"

# 1. Data lama dari katalog (judul, ringkas, tag, poster tetap dipakai).
with urllib.request.urlopen(urllib.request.Request(f"{BASE}/api/katalog", headers={"user-agent": UA})) as r:
    katalog = json.load(r)
lama = next((b for b in katalog["butir"] if b["id"] == vid_id), None)
if not lama:
    sys.exit(f"id {vid_id} tidak ada di katalog")

# 2. Unggah berkas video.
isi = pathlib.Path(berkas).read_bytes()
req = urllib.request.Request(
    f"{BASE}/api/unggah?nama={slug}.mp4",
    data=isi,
    method="POST",
    headers={"x-kunci": kunci, "content-type": "application/octet-stream", "user-agent": UA},
)
with urllib.request.urlopen(req) as r:
    hasil = json.load(r)
if not hasil.get("ok"):
    sys.exit(f"unggah gagal: {hasil}")
print(f"unggah ok: {hasil['key']} ({hasil['ukuran']} byte)")

# 3. Simpan entri katalog dengan berkas baru.
butir = {
    "id": vid_id,
    "key": hasil["key"],
    "judul": lama["judul"],
    "ringkas": lama["ringkas"],
    "tag": lama["tag"],
    "durasi": lama["durasi"],
    "poster": (lama.get("posterUrl") or "").split("/berkas/")[-1] or None,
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
