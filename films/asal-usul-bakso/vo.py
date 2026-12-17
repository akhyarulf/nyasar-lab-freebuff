#!/usr/bin/env python3
"""vo.py — rakit voiceover.mp3 film "asal-usul-bakso" dari rekaman manual ElevenLabs.

Rekaman mentah satu bacaan penuh ada di films/asal-usul-bakso/assets/vo-mentah.mp3.
Tiap kalimat dipotong di celah heningnya (suara tidak diubah), lalu dipasang di waktu
ucapan (s0) yang cocok dengan timeline.mjs. Hasil: videos/asal-usul-bakso/voiceover.mp3.
Pakai dari root repo:  python3 films/asal-usul-bakso/vo.py
"""
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FILM = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(FILM, "assets", "vo-mentah.mp3")
OUT = os.path.join(ROOT, "videos", "asal-usul-bakso", "voiceover.mp3")
SR = 48000

# (awal potong, akhir potong, waktu pasang di film) dalam detik rekaman mentah
SEGMEN = [
    (0.06, 1.82, 0.10),    # Kenapa bakso disebut bakso?
    (2.42, 7.90, 3.85),    # Namanya datang dari bahasa Hokkien: bak-so, artinya daging giling.
    (8.56, 12.38, 10.90),  # Dulu, para perantau Tionghoa membawa bakso ke Nusantara.
    (12.80, 15.74, 15.15), # Resepnya lalu berubah mengikuti lidah di sini.
    (16.22, 20.88, 18.80), # Dagingnya diganti sapi, lalu ditambah tepung tapioka supaya kenyal.
    (21.38, 25.18, 24.75), # Bakso disajikan dengan kuah panas, mie, dan sambal.
    (25.66, 30.38, 30.85), # Sekarang bakso ada di mana-mana, dari gerobak keliling sampai restoran.
    (30.88, 37.80, 38.00), # Jadi, setiap kali kamu menyeruput kuah bakso, ... satu mangkuk.
]


def find_ffmpeg():
    for c in [os.environ.get("FF"), os.path.join(ROOT, "lemo", ".bin", "ffmpeg"), "ffmpeg"]:
        if c and os.path.isfile(c) and os.access(c, os.X_OK):
            return c
    sys.exit("X  ffmpeg tidak ditemukan")


def main():
    ff = find_ffmpeg()
    raw = subprocess.run([ff, "-v", "error", "-i", SRC, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         stdout=subprocess.PIPE, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    total = max(p0 + (b - a) for a, b, p0 in SEGMEN) + 0.05
    out = np.zeros(int(round(total * SR)))
    fade = int(0.005 * SR)
    for a, b, p0 in SEGMEN:
        seg = x[int(round(a * SR)):int(round(b * SR))].copy()
        seg[:fade] *= np.linspace(0, 1, fade)
        seg[-fade:] *= np.linspace(1, 0, fade)
        i0 = int(round(p0 * SR))
        out[i0:i0 + len(seg)] += seg
        print(f"VO {p0:5.2f}-{p0 + len(seg) / SR:5.2f} dtk  ({len(seg) / SR:.2f} dtk)")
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
    print("tulis:", os.path.relpath(OUT, ROOT), f"({len(out) / SR:.2f} dtk)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
