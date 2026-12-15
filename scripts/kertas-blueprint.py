#!/usr/bin/env python3
"""Kertas sianotipe untuk lembar Blueprint (gaya Lemo-Opuscar, diadaptasi ke PNG 1200x2600).
Pakai: python3 scripts/kertas-blueprint.py videos/<slug>/foto/kertas.png
Menghasilkan satu gambar latar (biru Prusia tidak rata + coretan pelapisan + serat + lipatan + tepi pudar + bintik).
Dipakai sebagai <img> dan juga sebagai pola isi "kertas" untuk menutup arsir di balik benda.
"""
import sys
import numpy as np
import zlib
import struct

W, H = 1200, 2600
OUT = sys.argv[1] if len(sys.argv) > 1 else "kertas.png"
rng = np.random.default_rng(7)


def blur1d(a, n, axis):
    k = np.ones(n) / n
    pad = [(0, 0), (0, 0)]
    pad[axis] = (n // 2, n - n // 2 - 1)
    ap = np.pad(a, pad, mode="edge")
    c = np.cumsum(ap, axis=axis)
    if axis == 0:
        c = np.concatenate([np.zeros((1, c.shape[1])), c], axis=0)
        return (c[n:] - c[:-n]) / n
    c = np.concatenate([np.zeros((c.shape[0], 1)), c], axis=1)
    return (c[:, n:] - c[:, :-n]) / n


def blur(a, n):
    return blur1d(blur1d(a, n, 0), n, 1)


def value_noise(cell):
    gh, gw = H // cell + 2, W // cell + 2
    g = rng.random((gh, gw))
    ys = np.linspace(0, gh - 1.001, H)
    xs = np.linspace(0, gw - 1.001, W)
    y0 = ys.astype(int); x0 = xs.astype(int)
    fy = (ys - y0)[:, None]; fx = (xs - x0)[None, :]
    fy = fy * fy * (3 - 2 * fy); fx = fx * fx * (3 - 2 * fx)
    a = g[y0][:, x0]; b = g[y0][:, x0 + 1]
    c = g[y0 + 1][:, x0]; d = g[y0 + 1][:, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


# ---- fbm biru Prusia (nilai 0..1)
v = 0.55 * value_noise(220) + 0.28 * value_noise(70) + 0.17 * value_noise(18)
v = (v - v.min()) / (v.max() - v.min())
# pelapisan horizontal: garis-garis tipis searah sapuan kuas
streak = rng.random((H, 1)) * 0.6 + rng.random((H, 6)).mean(axis=1, keepdims=True) * 0.8
streak = blur(streak * np.ones((1, W)), 5)
streak = (streak - streak.mean()) / (streak.std() + 1e-9)
t = np.clip(v + 0.045 * streak, 0, 1)

c1 = np.array([0x18, 0x33, 0x6B]) / 255.0  # biru tua
c2 = np.array([0x2A, 0x58, 0xA6]) / 255.0  # biru lebih terang
img = c1[None, None, :] + (c2 - c1)[None, None, :] * t[:, :, None]

# ---- serat dan bintik halus
fine = rng.normal(0, 1, (H, W)) * 0.012
img += fine[:, :, None]

# ---- lipatan: mendatar di y=1300 (utama), tegak di x=600 (ringan)
yy, xx = np.mgrid[0:H, 0:W].astype(float)
for yc, k in ((1300, 1.0), (600, 0.45)):
    d = yy - yc
    crease = 0.10 * np.exp(-(d / 1.4) ** 2) - 0.06 * np.exp(-((d - 2.6) / 1.8) ** 2) + 0.05 * np.exp(-(np.abs(d) / 22.0) ** 1.5) * rng.random((H, W)) ** 2
    img += (crease * k)[:, :, None] * np.array([0.85, 0.93, 1.0])[None, None, :]

# ---- tepi pudar / tercemar cahaya di tepi dan sudut
de = np.minimum.reduce([xx, W - 1 - xx, yy, H - 1 - yy])
edge = np.clip((46 - de) / 46.0, 0, 1) ** 2
corner = np.zeros((H, W))
for cx, cy in ((0, 0), (W, 0), (0, H), (W, H)):
    corner += np.exp(-(((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * 190.0 ** 2)))
edge = np.clip(edge + 0.55 * corner, 0, 1)
img = img * (1 - 0.42 * edge[:, :, None]) + np.array([0.66, 0.78, 0.92])[None, None, :] * (0.42 * edge[:, :, None])

# ---- noda / genangan tipis
stains = np.zeros((H, W))
for _ in range(7):
    cx, cy = rng.uniform(60, W - 60), rng.uniform(60, H - 60)
    rx, ry = rng.uniform(70, 220), rng.uniform(70, 220)
    stains += rng.uniform(-1, 1) * np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
img += (stains * 0.035)[:, :, None]

# ---- bintik & serat pendek
img8 = np.clip(img * 255, 0, 255).astype(np.uint8)
for _ in range(900):
    px, py = rng.integers(2, W - 2), rng.integers(2, H - 2)
    img8[py, px] = np.clip(img8[py, px].astype(int) + rng.integers(-16, 26), 0, 255)
for _ in range(140):
    px, py = rng.integers(10, W - 30), rng.integers(10, H - 30)
    ln = rng.integers(4, 16)
    img8[py:py + 1, px:px + ln] = np.clip(img8[py:py + 1, px:px + ln].astype(int) + 26, 0, 255)

# ---- tulis PNG (RGB 8-bit) tanpa pustaka luar
raw = b"".join(b"\x00" + img8[y].tobytes() for y in range(H))


def chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", W, H, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
with open(OUT, "wb") as f:
    f.write(png)
print(f"{OUT}  {W}x{H}  {len(png) // 1024} KB")
