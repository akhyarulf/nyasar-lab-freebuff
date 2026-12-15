#!/usr/bin/env python3
"""mix.py — campur suara film ini (skor + foley + ambience + VO manual) memakai mixer kita scripts/campur.py.
Karena bentuk film tidak berubah, campuran suara sama dengan versi Remotion; ini menjaga perbandingan tetap adil.
Jalankan dari root repo:  python3 films/ke-mana-isi-klosetmu-pergi/mix.py
Hasil: films/ke-mana-isi-klosetmu-pergi/mix.wav (48 kHz, stereo).
"""
import os
import shutil
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SLUG = "uji-blueprint-kloset"
FILM = os.path.dirname(os.path.abspath(__file__))

# 1) ekspor timeline film ini (timeline.mjs -> out/timeline-<slug>.json) lewat timeline film sendiri
import json
from pathlib import Path
src = Path(FILM, "timeline.mjs").read_text()
# timeline film ini identik dengan videos/uji-blueprint-kloset/timeline.mjs; pakai skrip ekspor repo
subprocess.run(["node", "scripts/ekspor-timeline.mjs", SLUG], cwd=ROOT, check=True)

# 2) mixer numpy kita (VO manual: videos/uji-blueprint-kloset/voiceover.mp3 = salinan assets/voiceover.mp3)
subprocess.run([sys.executable, "scripts/campur.py", SLUG], cwd=ROOT, check=True)

# 3) salin hasil ke folder film
shutil.copyfile(os.path.join(ROOT, "out", f"mix-{SLUG}.wav"), os.path.join(FILM, "mix.wav"))
print("mix.wav diperbarui")
