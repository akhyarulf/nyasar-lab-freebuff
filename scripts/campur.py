#!/usr/bin/env python3
"""campur.py — mixer untuk video timeline: skor + foley + ambience disintesis dengan numpy,
voice over ditaruh di tempatnya, musik di-duck di bawah suara, lalu ditulis out/mix-<slug>.wav.

Pakai: python3 scripts/campur.py <slug> [--tanpa-vo]
Bahan: out/timeline-<slug>.json (dari scripts/ekspor-timeline.mjs) + videos/<slug>/voiceover.mp3
(atau satu-satunya .mp3 di videos/<slug>/ kalau namanya lain)
Tidak memakai API, tidak memakai library audio di luar numpy + ffmpeg (untuk decode mp3).
"""
import json
import os
import subprocess
import sys
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(7)
SLUG = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "uji-blueprint-kloset"
TANPA_VO = "--tanpa-vo" in sys.argv
ROOT = os.getcwd()
OUT = os.path.join(ROOT, "out")


def find_ffmpeg():
    for c in [os.environ.get("FF"), "ffmpeg",
              "/tmp/pylibs/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2"]:
        if c and (os.path.isfile(c) and os.access(c, os.X_OK)):
            return c
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None


# ------------------------------------------------------------------ utilitas
def midi2f(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def band_noise(n, lo, hi):
    """Derau putih yang disaring kotak di domain frekuensi (tepi halus)."""
    x = rng.standard_normal(int(n))
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(int(n), 1.0 / SR)
    hi = min(hi, SR / 2 - 200)
    w = np.zeros_like(f)
    m = (f >= lo) & (f <= hi)
    w[m] = 1.0
    k = max(1, int(len(f) / max(1.0, (hi - lo) / 2.0) * 0.08))
    if k > 1:
        w = np.convolve(w, np.ones(k) / k, mode="same")
    y = np.fft.irfft(X * w, n=int(n))
    s = np.sqrt(np.mean(y * y)) + 1e-9
    return y / s


def env_ad(n, a=0.02, r=0.08, curve=1.5):
    e = np.ones(n)
    na = min(n, max(1, int(a * SR)))
    nr = min(n, max(1, int(r * SR)))
    e[:na] = np.linspace(0, 1, na) ** 2
    e[-nr:] *= np.linspace(1, 0, nr) ** curve
    return e


def norm(x):
    p = np.max(np.abs(x)) + 1e-9
    return x / p


def place(bus, t, sig, gain=1.0, pan=0.0):
    i0 = int(round(t * SR))
    if i0 >= bus.shape[1] or i0 + len(sig) <= 0:
        return
    a = max(0, -i0)
    b = min(len(sig), bus.shape[1] - i0)
    if b <= a:
        return
    gl = np.cos((pan + 1) * np.pi / 4)
    gr = np.sin((pan + 1) * np.pi / 4)
    bus[0, i0 + a:i0 + b] += sig[a:b] * gain * gl
    bus[1, i0 + a:i0 + b] += sig[a:b] * gain * gr


# ------------------------------------------------------------------ instrumen skor
def note(inst, midi, dur, vel):
    f = midi2f(midi)
    if inst == "harp":  # harpsichord: pluk tajam, banyak harmonik, cepat surut
        n = int(min(2.4, dur + 0.4) * SR)
        t = np.arange(n) / SR
        out = np.zeros(n)
        for k in range(1, 14):
            fk = f * k * np.sqrt(1 + 0.0004 * k * k)
            if fk > SR * 0.45:
                break
            out += (1.0 / k ** 1.05) * np.sin(2 * np.pi * fk * t + 0.3 * k) * np.exp(-t * (2.2 + 1.5 * k) / max(0.35, dur))
        nc = int(0.012 * SR)
        out[:nc] += band_noise(nc, 1500, 6500) * np.exp(-np.arange(nc) / (0.003 * SR)) * 0.45
        rel = int((dur + 0.08) * SR)
        if rel < n:
            out[rel:] *= np.exp(-(t[rel:] - t[rel]) * 30)
        return out * 0.2 * vel
    if inst == "bsn":  # bassoon: harmonik ganjil, serak, lembut
        n = int(min(3.6, dur + 0.6) * SR)
        t = np.arange(n) / SR
        out = np.zeros(n)
        for k in range(1, 11):
            fk = f * k
            if fk > SR * 0.45:
                break
            out += (1.0 / k ** 1.35) * (1.6 if k % 2 else 0.55) * np.sin(2 * np.pi * fk * t + 0.25 * k)
        out += band_noise(n, 250, 900) * 0.35
        env = (1 - np.exp(-t / 0.03)) * np.exp(-t * 0.7 / max(0.3, dur))
        m = t > dur
        env[m] *= np.exp(-(t[m] - dur) * 16)
        return out * env * 0.13 * vel
    if inst == "spic":  # string spiccato: pendek, berdesir
        n = int(min(0.7, dur + 0.35) * SR)
        t = np.arange(n) / SR
        out = np.zeros(n)
        for k in range(1, 8):
            fk = f * k
            if fk > SR * 0.45:
                break
            out += (1.0 / k) * np.sin(2 * np.pi * fk * t + 0.5 * k)
        nz = band_noise(n, 900, 5200)
        env = np.exp(-t * 26) * (1 - np.exp(-t * 900))
        return (out * 0.45 + nz * 0.85) * env * 0.17 * vel
    if inst == "box":  # celesta / music box
        n = int(min(2.0, dur + 0.7) * SR)
        t = np.arange(n) / SR
        out = np.zeros(n)
        for r, a, dec in [(1, 1.0, 3.0), (2.76, 0.42, 5.2), (5.4, 0.2, 8.0)]:
            out += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dec)
        return out * (1 - np.exp(-t * 1500)) * 0.17 * vel
    return np.zeros(1)


# ------------------------------------------------------------------ foley
def foley(ev):
    typ = ev["type"]
    dur = ev.get("dur", 0.0)
    if typ == "pen":
        n = int(dur * SR)
        t = np.arange(n) / SR
        nz = band_noise(n, 1500, 5600)
        am = np.abs(band_noise(n, 2.5, 9.0))
        am = np.clip(am / (np.percentile(am, 90) + 1e-9), 0, 1.2) ** 1.4
        return norm(nz * am * env_ad(n, 0.03, 0.12)) * 0.55
    if typ == "letter":
        n = int(dur * SR)
        t = np.arange(n) / SR
        nz = band_noise(n, 700, 3600)
        am = np.abs(band_noise(n, 1.2, 6.0))
        am = np.clip(am / (np.percentile(am, 90) + 1e-9), 0, 1.2) ** 1.2
        sig = nz * am * env_ad(n, 0.03, 0.15)
        fl = int(0.04 * SR)
        sig[:fl] += band_noise(fl, 1800, 5200) * np.linspace(1, 0, fl) ** 2 * 0.5
        return norm(sig) * 0.45
    if typ == "hatch":
        rate = ev.get("rate", 10)
        n = int(dur * SR)
        sig = np.zeros(n)
        k = max(2, int(round(dur * rate)))
        for i in range(k):
            ln = int(0.045 * SR)
            pos = int((i + 0.1 * rng.uniform(-1, 1)) / rate * SR)
            pos = max(0, min(n - ln, pos))
            ln = min(ln, n - pos)
            s = band_noise(ln, 1200, 4600) * np.exp(-np.arange(ln) / (0.011 * SR)) * rng.uniform(0.6, 1.0)
            sig[pos:pos + ln] += s[:ln]
        return norm(sig * env_ad(n, 0.02, 0.1)) * 0.42
    if typ == "tick":
        n = int(0.03 * SR)
        t = np.arange(n) / SR
        sig = np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 260) + band_noise(n, 2500, 7000) * np.exp(-t * 500) * 0.5
        return norm(sig) * 0.55
    if typ == "click":
        n = int(0.05 * SR)
        t = np.arange(n) / SR
        sig = np.sin(2 * np.pi * 760 * t) * np.exp(-t * 150) + band_noise(n, 1200, 5000) * np.exp(-t * 420) * 0.6
        return norm(sig) * 0.5
    if typ == "drop":
        hz = ev.get("hz", 520)
        n = int(0.14 * SR)
        t = np.arange(n) / SR
        f = hz * (0.72 + 0.85 * np.clip(t / 0.05, 0, 1))
        ph = 2 * np.pi * np.cumsum(f) / SR
        sig = np.sin(ph) * np.exp(-t * 38)
        b = int(0.065 * SR)
        sig[b:] += np.sin(ph[:n - b] * 1.12) * np.exp(-t[:n - b] * 60) * 0.35
        return norm(sig) * 0.5
    if typ == "slide":
        n = int(dur * SR)
        u = np.linspace(0, 1, n)
        nz = band_noise(n, 500, 2200)
        return norm(nz * np.sin(np.pi * u) ** 1.3) * 0.4
    if typ == "squeak":
        n = int(dur * SR)
        t = np.arange(n) / SR
        f = (1500 - 520 * np.clip(t / dur, 0, 1)) * (1 + 0.03 * np.sin(2 * np.pi * 36 * t))
        sig = np.sin(2 * np.pi * np.cumsum(f) / SR) + band_noise(n, 1500, 4000) * 0.25
        return norm(sig * env_ad(n, 0.03, 0.12)) * 0.35
    if typ == "bubbles":
        n = int(dur * SR)
        sig = np.zeros(n)
        k = max(3, int(dur * 16))
        for _ in range(k):
            bl = int(rng.uniform(0.028, 0.07) * SR)
            tt = np.arange(bl) / SR
            f0 = rng.uniform(260, 900)
            ph = 2 * np.pi * np.cumsum(f0 * (0.8 + 1.1 * tt / (bl / SR))) / SR
            s = np.sin(ph) * np.exp(-tt * 55)
            pos = int(rng.uniform(0, max(0.001, dur - bl / SR)) * SR)
            pos = min(pos, n - bl)
            sig[pos:pos + bl] += s * rng.uniform(0.5, 1.0)
        return norm(sig * env_ad(n, 0.02, 0.1)) * 0.4
    if typ == "trickle":
        n = int(dur * SR)
        nz = band_noise(n, 900, 3800)
        am = np.abs(band_noise(n, 8, 26))
        am = np.clip(am / (np.percentile(am, 85) + 1e-9), 0, 1.3)
        sig = nz * (0.35 + 0.65 * am)
        k = max(2, int(dur * 5))
        for _ in range(k):
            bl = int(0.05 * SR)
            tt = np.arange(bl) / SR
            f0 = rng.uniform(450, 1000)
            ph = 2 * np.pi * np.cumsum(f0 * (0.8 + tt / 0.05 * 0.8)) / SR
            s = np.sin(ph) * np.exp(-tt * 50) * 0.5
            pos = int(rng.uniform(0, max(0.001, dur - 0.06)) * SR)
            sig[pos:pos + bl] += s[:max(0, min(bl, n - pos))]
        return norm(sig * env_ad(n, 0.08, 0.25)) * 0.4
    if typ == "suck":
        n = int(dur * SR)
        t = np.arange(n) / SR
        u = t / dur
        nz = band_noise(n, 120, 900)
        f1 = 190 - 70 * u
        f2 = 260 - 90 * u
        tone = 0.5 * np.sin(2 * np.pi * np.cumsum(f1) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(f2) / SR)
        am = 1 + 0.4 * np.clip(np.abs(band_noise(n, 10, 26)), 0, 2)
        env = np.sin(np.pi * u) ** 0.8
        sig = (nz * 0.8 + tone * 0.7) * am * env
        return norm(sig) * 0.5
    if typ == "wet":
        n = int(dur * SR)
        nz = band_noise(n, 250, 1500)
        am = np.abs(band_noise(n, 4, 16))
        am = np.clip(am / (np.percentile(am, 85) + 1e-9), 0, 1.3)
        sig = nz * (0.4 + 0.6 * am)
        return norm(sig * env_ad(n, 0.06, 0.25)) * 0.45
    if typ == "flow":
        n = int(dur * SR)
        nz = band_noise(n, 300, 2600)
        am = np.abs(band_noise(n, 3, 12))
        am = np.clip(am / (np.percentile(am, 85) + 1e-9), 0, 1.3)
        return norm(nz * (0.5 + 0.5 * am) * env_ad(n, 0.1, 0.3)) * 0.48
    if typ == "seep":
        n = int(dur * SR)
        nz = band_noise(n, 1800, 5200)
        am = np.abs(band_noise(n, 1.5, 5))
        am = np.clip(am / (np.percentile(am, 85) + 1e-9), 0, 1.3)
        return norm(nz * (0.4 + 0.6 * am) * env_ad(n, 0.1, 0.3)) * 0.36
    if typ == "splash":
        n = int(0.35 * SR)
        t = np.arange(n) / SR
        sig = band_noise(n, 600, 6500) * np.exp(-t * 26) + band_noise(n, 150, 800) * np.exp(-t * 40) * 0.5
        for d, hz in [(0.05, 640), (0.1, 820), (0.17, 560)]:
            bl = int(0.07 * SR)
            tt = np.arange(bl) / SR
            ph = 2 * np.pi * np.cumsum(hz * (0.75 + 0.9 * tt / 0.07)) / SR
            i0 = int(d * SR)
            sig[i0:i0 + bl] += np.sin(ph) * np.exp(-tt * 45) * 0.5
        return norm(sig * env_ad(n, 0.004, 0.08)) * 0.55
    if typ == "stamp":
        n = int(0.5 * SR)
        t = np.arange(n) / SR
        thump = np.sin(2 * np.pi * np.cumsum(92 * np.exp(-t * 9) + 48) / SR) * np.exp(-t * 15)
        slap = band_noise(n, 150, 1900) * np.exp(-t * 65)
        ink = band_noise(n, 700, 2800) * np.exp(-((t - 0.02) / 0.025) ** 2) * 0.35
        return norm(thump * 0.95 + slap * 0.7 + ink) * 0.9
    if typ == "rattle":
        n = int(dur * SR)
        sig = np.zeros(n)
        k = max(3, int(dur * 10))
        for _ in range(k):
            bl = int(rng.uniform(0.012, 0.028) * SR)
            pos = int(rng.uniform(0, max(0.001, dur - bl / SR)) * SR)
            pos = min(pos, n - bl)
            sig[pos:pos + bl] += band_noise(bl, 1800, 6500) * np.exp(-np.arange(bl) / (0.006 * SR)) * rng.uniform(0.4, 1.0)
        return norm(sig * env_ad(n, 0.01, 0.08)) * 0.45
    return np.zeros(1)


# ------------------------------------------------------------------ ambience
def ambience(kind, n):
    t = np.arange(n) / SR
    if kind == "room":
        sig = band_noise(n, 30, 230) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.07 * t)) + band_noise(n, 300, 1200) * 0.05
        return sig
    if kind == "underground":
        sig = band_noise(n, 25, 150) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * t)) + band_noise(n, 150, 600) * 0.12
        return sig
    if kind == "water":
        am = np.abs(band_noise(n, 0.3, 3.0))
        am = np.clip(am / (np.percentile(am, 85) + 1e-9), 0, 1.3)
        return band_noise(n, 350, 1500) * (0.4 + 0.6 * am)
    return np.zeros(n)


# ------------------------------------------------------------------ main
def main():
    tl = json.load(open(os.path.join(OUT, f"timeline-{SLUG}.json")))
    DUR = float(tl["DUR"])
    N = int(round(DUR * SR))
    music = np.zeros((2, N))
    fol = np.zeros((2, N))
    amb = np.zeros((2, N))
    vo = np.zeros(N)

    # --- voice over
    vo_len = 0.0
    if not TANPA_VO:
        ff = find_ffmpeg()
        vdir = os.path.join(ROOT, "videos", SLUG)
        mp3 = os.path.join(vdir, "voiceover.mp3")
        if not os.path.isfile(mp3):
            # Tanpa rename: pakai satu-satunya .mp3 di videos/<slug>/ (misalnya nama unduhan ElevenLabs).
            kandidat = sorted(f for f in os.listdir(vdir) if f.lower().endswith(".mp3")) if os.path.isdir(vdir) else []
            kandidat = [f for f in kandidat if not f.startswith(".")]
            if not kandidat:
                sys.exit(f"X  VO tidak ada: taruh satu berkas .mp3 di videos/{SLUG}/")
            mp3 = os.path.join(vdir, kandidat[0])
            if len(kandidat) > 1:
                print(f"VO: ada {len(kandidat)} mp3 di videos/{SLUG}/, dipakai {kandidat[0]}")
        if not ff:
            sys.exit("X  ffmpeg tidak ditemukan (set env FF)")
        raw = subprocess.run([ff, "-v", "error", "-i", mp3, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                             stdout=subprocess.PIPE, check=True).stdout
        v = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
        vo_len = len(v) / SR
        if vo_len > DUR + 0.02:
            sys.exit(f"X  voiceover {vo_len:.2f} dtk lebih panjang dari DUR {DUR:.2f} dtk")
        m = min(len(v), N)
        vo[:m] = v[:m]
        vo *= 0.89 / (np.max(np.abs(vo)) + 1e-9)

    # --- skor
    MUSIK = {"harp": 1.0, "bsn": 1.0, "spic": 0.9, "box": 1.0}
    PAN = {"harp": -0.28, "bsn": 0.05, "spic": 0.32, "box": 0.4}
    MUSIC_GAIN = 1.3
    own_m = []  # (t, panjang jendela, rms kontribusi nada itu sendiri di bus musik)
    for nt in tl["SCORE"]:
        sig = note(nt["inst"], nt["midi"], nt["dur"], nt["vel"])
        g = MUSIK.get(nt["inst"], 1.0) * MUSIC_GAIN
        pan = PAN.get(nt["inst"], 0.0)
        place(music, nt["t"], sig, g, pan)
        w = min(len(sig), int(0.12 * SR))
        gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        own = np.sqrt(0.5 * (gl * gl + gr * gr)) * g * np.sqrt(np.mean(sig[:w] ** 2))
        own_m.append((nt["t"], 0.12, own))

    # --- foley
    FOLEY_GAIN = 1.05
    own_f = []
    for ev in tl["EVENTS"]:
        sig = foley(ev)
        g = ev.get("gain", 0.5) * FOLEY_GAIN
        place(fol, ev["t"], sig, g, rng.uniform(-0.25, 0.25))
        dur = ev.get("dur")
        if dur is None:
            dur = {"tick": 0.03, "click": 0.05, "drop": 0.1, "stamp": 0.3, "splash": 0.3}.get(ev["type"], 0.2)
        w = min(len(sig), max(int(0.03 * SR), int(dur * SR)))
        own_f.append((ev["t"], w / SR, g * np.sqrt(np.mean(sig[:max(1, w)] ** 2))))

    # --- ambience
    AMB_GAIN = 0.0095
    for a in tl["AMB"]:
        n = int((a["t1"] - a["t0"]) * SR)
        sig = ambience(a["type"], n) * env_ad(n, 0.4, 0.5) * a.get("gain", 0.5) * AMB_GAIN
        i0 = int(a["t0"] * SR)
        i1 = min(N, i0 + n)
        amb[:, i0:i1] += sig[:i1 - i0]

    # --- ducking musik di bawah suara
    if TANPA_VO:
        duck = np.zeros(N)
    else:
        win = int(0.06 * SR)
        ker = np.ones(win) / win
        env = np.sqrt(np.convolve(vo * vo, ker, mode="same"))
        p95 = np.percentile(env, 97) + 1e-9
        d = np.clip(env / p95 * 2.2, 0, 1)
        ker2 = np.ones(int(0.2 * SR)) / int(0.2 * SR)
        duck = np.convolve(d, ker2, mode="same")
    # ducking: faktor per sampel (0.62 saat suara penuh .. 0.98 saat hening)
    dfac = 0.62 - 0.36 * duck
    music_d = music * dfac[None, :]

    mix = np.zeros((2, N))
    mix += music_d + fol + amb
    mix[0] += vo
    mix[1] += vo

    peak = np.max(np.abs(mix)) + 1e-9
    print(f"mix: {N / SR:.2f} dtk, puncak sebelum skala {20 * np.log10(peak):.1f} dBFS")
    if peak > 0.98:
        mix *= 0.98 / peak
        print("mix: diskalakan turun supaya tidak klip")

    def rms_db(x):
        return 20 * np.log10(np.sqrt(np.mean(x * x)) + 1e-12)

    # --- verifikasi: setiap nada & foley benar-benar menyumbang di stem-nya
    def stem_rms(bus, t0, t1):
        i0 = max(0, int(t0 * SR))
        i1 = min(N, int(t1 * SR))
        if i1 <= i0:
            return 1e-9
        return np.sqrt(np.mean(bus[:, i0:i1] ** 2))

    bad = 0
    nbad = []
    ratios = []
    for i, nt in enumerate(tl["SCORE"]):
        t, w, own = own_m[i]
        i0, i1 = int(t * SR), min(N, int((t + w) * SR))
        dmean = float(np.mean(dfac[max(0, i0):i1])) if i1 > i0 else 1.0
        own_d = own * dmean
        tot = stem_rms(music_d, t, t + w)
        ratio = own_d / (tot + 1e-9)
        ratios.append(ratio)
        if own_d < 0.0012 or ratio < 0.05:
            bad += 1
            nbad.append(f"nada {i} {nt['inst']}@{nt['t']:.3f} vel={nt['vel']} milik={own_d:.4f} total={tot:.4f} porsi={ratio:.2f}")
    print(f"verifikasi skor: {len(tl['SCORE']) - bad}/{len(tl['SCORE'])} nada menyumbang di stem musik (porsi terkecil {min(ratios):.2f}, median {np.median(ratios):.2f})")
    for x in nbad[:10]:
        print("   X", x)

    ebad = []
    eratios = []
    for i, ev in enumerate(tl["EVENTS"]):
        t, w, own = own_f[i]
        tot = stem_rms(fol, t, t + w)
        ratio = own / (tot + 1e-9)
        eratios.append(ratio)
        if own < 0.002 or ratio < 0.08:
            ebad.append(f"foley {i} {ev['type']}@{ev['t']:.3f} milik={own:.4f} total={tot:.4f} porsi={ratio:.2f}")
    print(f"verifikasi foley: {len(tl['EVENTS']) - len(ebad)}/{len(tl['EVENTS'])} event menyumbang di stem foley (porsi terkecil {min(eratios):.2f}, median {np.median(eratios):.2f})")
    for x in ebad[:10]:
        print("   X", x)

    # --- keheningan musik
    print("keheningan musik (stem musik sesudah ducking):")
    qbad = 0
    for q in tl["QUIET"]:
        r = rms_db(music_d[:, int(q["t0"] * SR):int(q["t1"] * SR)])
        flag = "OK " if r < -34.0 else "BAD"
        if r >= -34.0:
            qbad += 1
        print(f"   {flag} {q['t0']:5.2f}-{q['t1']:5.2f} dtk  {r:6.1f} dBFS  ({q.get('why', '')})")

    print(f"stem: vo {rms_db(vo):6.1f} dBFS | musik {rms_db(music_d):6.1f} | foley {rms_db(fol):6.1f} | amb {rms_db(amb):6.1f} | mix {rms_db(mix):6.1f} dBFS")
    print(f"puncak akhir mix {20 * np.log10(np.max(np.abs(mix)) + 1e-9):.1f} dBFS")

    def write_wav(path, x):
        x = np.clip(x, -0.999, 0.999)
        d = (x.T * 32767.0).astype(np.int16)
        w = wave.open(path, "wb")
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(d.tobytes())
        w.close()

    write_wav(os.path.join(OUT, f"mix-{SLUG}.wav"), mix)
    write_wav(os.path.join(OUT, f"stem-{SLUG}-musik.wav"), music_d)
    write_wav(os.path.join(OUT, f"stem-{SLUG}-foley.wav"), fol)
    write_wav(os.path.join(OUT, f"stem-{SLUG}-amb.wav"), amb)
    print(f"tulis: out/mix-{SLUG}.wav (+ 3 stem)")
    if bad or ebad or qbad:
        print(f"GAGAL: nada hilang {bad}, foley hilang {len(ebad)}, hening bocor {qbad}")
        return 1
    print("SEMUA BUNYI ADA DI MIX.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
