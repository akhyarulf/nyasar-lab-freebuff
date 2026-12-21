#!/usr/bin/env python3
"""vo.py — siapkan voiceover.mp3 film "kenapa-jawa-padat" dari rekaman manual ElevenLabs.

Rekaman mentah satu bacaan penuh (tanpa rename) ada di videos/kenapa-jawa-padat/*.mp3.
Rekaman dipakai utuh, hanya digeser 0,40 dtk supaya kalimat pertama tidak mulai di detik nol.
Suara tidak diubah. Hasil: videos/kenapa-jawa-padat/voiceover.mp3.
Pakai dari root repo:  python3 films/kenapa-jawa-padat/vo.py
"""
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FILM = os.path.dirname(os.path.abspath(__file__))
VDIR = os.path.join(ROOT, "videos", "kenapa-jawa-padat")
OUT = os.path.join(VDIR, "voiceover.mp3")
SR = 48000
OFFSET = 0.40


def find_ffmpeg():
    for c in [os.environ.get("FF"), os.path.join(ROOT, "lemo", ".bin", "ffmpeg"), "ffmpeg"]:
        if c and os.path.isfile(c) and os.access(c, os.X_OK):
            return c
    sys.exit("X  ffmpeg tidak ditemukan")


def find_src():
    cand = sorted(f for f in os.listdir(VDIR) if f.lower().endswith(".mp3") and f != "voiceover.mp3" and not f.startswith("."))
    if not cand:
        sys.exit("X  rekaman VO tidak ada: taruh satu berkas .mp3 di videos/kenapa-jawa-padat/")
    return os.path.join(VDIR, cand[0])


def main():
    ff = find_ffmpeg()
    src = find_src()
    raw = subprocess.run([ff, "-v", "error", "-i", src, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         stdout=subprocess.PIPE, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    lead = int(round(OFFSET * SR))
    out = np.zeros(lead + len(x))
    out[lead:] = x
    out *= 0.89 / (np.max(np.abs(out)) + 1e-9)
    wav = tempfile.mktemp(suffix=".wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run([ff, "-y", "-v", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "192k",
                    "-ar", str(SR), "-ac", "1", OUT], check=True)
    os.remove(wav)
    print("sumber:", os.path.basename(src))
    print("tulis:", os.path.relpath(OUT, ROOT), f"({len(out) / SR:.2f} dtk, mulai {OFFSET:.2f} dtk)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
