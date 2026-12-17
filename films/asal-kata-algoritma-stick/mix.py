#!/usr/bin/env python3
"""mix.py — campur suara film ini (skor + foley + ambience + VO manual) memakai scripts/campur.py.
Jalankan dari root repo:  python3 films/asal-kata-algoritma-stick/mix.py
Hasil: films/asal-kata-algoritma-stick/mix.wav (48 kHz, stereo).
"""
import os
import shutil
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SLUG = "asal-kata-algoritma-stick"
FILM = os.path.dirname(os.path.abspath(__file__))

subprocess.run(["node", "scripts/ekspor-timeline.mjs", SLUG], cwd=ROOT, check=True)
subprocess.run([sys.executable, "scripts/campur.py", SLUG], cwd=ROOT, check=True)
shutil.copyfile(os.path.join(ROOT, "out", f"mix-{SLUG}.wav"), os.path.join(FILM, "mix.wav"))
print("mix.wav diperbarui")
