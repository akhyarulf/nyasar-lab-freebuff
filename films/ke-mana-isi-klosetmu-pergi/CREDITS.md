# Kredit film — "Ke Mana Isi Klosetmu Pergi?" (Blueprint, mesin Lemo)

## Lemo-Opuscar
- Gaya **Blueprint**: dokumen `STYLE.md`/`DEMO.md` dan kode demo asalnya di `lemo/styles/blueprint/`
  dari [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) oleh Lemomo / LemoLab.
  Dokumen dan gaya berlisensi **CC BY-NC 4.0**.
- Mesin **core/** (`lib.js`, `render/video.mjs`, `render/still.mjs`, `render/events.mjs`, `render/readcheck.mjs`,
  `render/mux.sh`, `render/srt.py`, `audio/*`) disalin dari repo yang sama, kode berlisensi **MIT**.
- Lisensi lengkap ada di `lemo/LICENSE`.

## Perubahan dari Lemo
- Halaman film ini (`index.html`, `main.js`) menggambar ulang film Blueprint kita yang semula dibuat di
  Remotion/React (`videos/uji-blueprint-kloset/Video.tsx`) menjadi Canvas 2D dengan kontrak halaman Lemo:
  `window.READY`, `window.render(t)`, `window.DUR`, `window.EV`, `window.TEXTS(t)`.
- Naskah, voice over (ElevenLabs), skor, foley, waktu, teks, dan tata letak adalah milik Nyasar Lab
  (`timeline.mjs` di folder ini, sama dengan `videos/uji-blueprint-kloset/timeline.mjs`).
- Suara dicampur dengan mixer kita `scripts/campur.py` (tidak diganti dengan `mix.py` demo Lemo), lalu
  dinormalkan oleh `lemo/core/render/mux.sh` (Lemo) ke −14 LUFS dengan grain.

## Font (SIL Open Font License 1.1, di `fonts/`)
- Architects Daughter — Kimberly Geswein
- B612 dan B612 Mono — Airbus / Intactile DESIGN

## Aset
- `assets/kertas.png` — tekstur kertas sianotipe, dibuat sendiri (`scripts/kertas-blueprint.py`).
- `assets/logo.png` — logo Nyasar Lab.
- `assets/voiceover.mp3` — VO lama "Ke Mana Isi Klosetmu Pergi?" (ElevenLabs).
