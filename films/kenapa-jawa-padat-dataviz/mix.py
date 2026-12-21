#!/usr/bin/env python3
"""mix.py — campur suara film "kenapa-jawa-padat-dataviz" (skor sonifikasi + foley + ambience + VO manual) memakai scripts/campur.py.
Jalankan dari root repo:  python3 films/kenapa-jawa-padat-dataviz/mix.py
Hasil: films/kenapa-jawa-padat-dataviz/mix.wav (48 kHz, stereo).
"""
import os
import shutil
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SLUG = "kenapa-jawa-padat-dataviz"
FILM = os.path.dirname(os.path.abspath(__file__))

subprocess.run(["node", "scripts/ekspor-timeline.mjs", SLUG], cwd=ROOT, check=True)
subprocess.run([sys.executable, "scripts/campur.py", SLUG], cwd=ROOT, check=True)
shutil.copyfile(os.path.join(ROOT, "out", f"mix-{SLUG}.wav"), os.path.join(FILM, "mix.wav"))
print("mix.wav diperbarui")
